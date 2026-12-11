# HERMES_HANDOFF.md — Corrected & Completed

> **Note on this revision:** The file you provided was a *prompt template* (the instructions for Hermes), not the handoff document itself. I have treated it as such and produced the actual deliverable: the full Hermes handoff that OpenCode will consume. I have also fixed latent defects in the template (ambiguous "both-or-neither", undefined virtualization threshold, missing composition rules) by resolving them explicitly below.

---

## Executive Summary

OpenCode will build a stateless, client-side SPA (Vite + React + TypeScript + Tailwind) that reconciles a Source workbook into a Target workbook by normalized identifier key, with a conflict-review panel, live preview, and `.xlsx`/`.csv` export plus clipboard copy of the final column. All parsing uses SheetJS (`xlsx`) in-browser. The computation pipeline is seven pure functions (parse → index → match → detect → apply → sort → export) so every step is unit-testable and the UI is a thin renderer. Every ambiguity in the spec has been decided below; OpenCode implements verbatim. Read Sections A–G in order; Section H contains one low-risk open question with a safe default.

---

## Section A — Stack & Architecture Decisions

| Decision | Rationale |
|---|---|
| **Vite + React 18 + TypeScript (strict) + Tailwind CSS** | No SSR needed (C1, C3 stateless SPA); Vite gives instant HMR and a minimal build; React has the richest virtualization/table ecosystem. |
| **Spreadsheet engine: `xlsx` (SheetJS, community edition)** | Reads `.xlsx/.xls/.csv` in one API (C4). ExcelJS cannot read `.xls` legacy (violates C4) and is heavier. SheetJS preserves sheet structure we re-emit. |
| **Export strategy (C5): clone original Target `Workbook` in memory, mutate only the mapped fill column, re-write** | Guarantees headers, column order, and all untouched columns are byte-for-byte preserved because we never rebuild the sheet — we edit `worksheet[cellRef].v` for the fill column only, then `XLSX.writeFile`. |
| **Copy strategy (C6): derive from `FinalRow[]` (not the worksheet)** | Only final values, newline-separated, sorted order — no headers, no keys. |
| **State: `useReducer` for the pipeline state machine; `useState` for pure UI toggles** | Pipeline is a deterministic 7-step transition (idle → parsed → mapped → matched → decided → exported); a reducer makes illegal transitions unrepresentable. UI toggles (`showEmptyOnly`, `sortMode`) are isolated `useState`. |
| **Virtualization threshold: 200 rows** | Below 200, plain table is faster (no scroll container overhead). Above 200, use `@tanstack/react-virtual` (headless, works with Tailwind). C8 requires 1,000+ rows without freeze; TanStack Table + react-virtual handles 50k+. |
| **No router** | C3: single page, single route `/`. |
| **No persistence** | C1/C2: nothing leaves memory; refresh = full reset. |

### File tree

```
monthly-reconciler/
├── index.html                         # Vite entry
├── package.json
├── tsconfig.json                      # strict: true
├── vite.config.ts
├── tailwind.config.js
├── src/
│   ├── main.tsx                       # React root
│   ├── App.tsx                        # Stage orchestrator (reducer host)
│   ├── pipeline/
│   │   ├── types.ts                   # §B interfaces + MatchStatus
│   │   ├── normalize.ts               # normalizeKey + normalizeValue
│   │   ├── parseFile.ts               # C1
│   │   ├── buildMatchIndex.ts         # C2
│   │   ├── matchRows.ts               # C3
│   │   ├── detectConflicts.ts         # C4
│   │   ├── applyDecisions.ts          # C5
│   │   ├── sortRows.ts                # C6
│   │   └── buildExportWorkbook.ts     # C7
│   ├── state/
│   │   └── appReducer.ts              # Pipeline state machine + actions
│   ├── components/
│   │   ├── Dropzone.tsx               # Stage 1 (reusable L/R)
│   │   ├── SheetSelector.tsx          # Stage 1
│   │   ├── MappingBar.tsx             # Stage 2
│   │   ├── ConflictPanel.tsx          # Stage 3
│   │   ├── PreviewTable.tsx           # Stage 4 (virtualized)
│   │   ├── SummaryCounters.tsx        # Stage 4
│   │   └── ExportBar.tsx              # Stage 5
│   ├── lib/
│   │   ├── clipboard.ts               # copy with fallback
│   │   └── download.ts                # blob download helper
│   └── styles.css                     # Tailwind directives
├── public/fixtures/
│   ├── source-with-conflicts.xlsx     # QA fixture
│   ├── target-with-conflicts.xlsx     # QA fixture
│   └── clean-pair.xlsx                # QA fixture
└── README.md
```

---

## Section B — Data Model

```ts
// pipeline/types.ts
export type MatchStatus = 'matched' | 'unmatched' | 'source_blank';
export type SortMode = 'original' | 'key_asc';
export type ConflictChoice = 'keep' | 'overwrite';
export type CellValue = string | number | boolean | null;

export interface ParsedSheet {
  name: string;
  headers: string[];          // row 0, trimmed
  rows: CellValue[][];        // data rows, aligned to headers
  rowCount: number;           // = rows.length
}

export interface ParsedWorkbook {
  fileName: string;
  sheets: ParsedSheet[];
  original: ArrayBuffer;      // for Target export clone (C5)
}

export interface ColumnMapping {
  sourceKeyCol: string;
  targetKeyCol: string;
  sourceValueCol: string;
  targetFillCol: string;
}

export interface RowMatch {
  targetRowIndex: number;     // index into parsed target rows
  keyRaw: CellValue;
  keyNormalized: string;
  targetOriginal: CellValue;  // existing value in targetFillCol
  sourceValue: CellValue;     // matched source value (or null)
  status: MatchStatus;
  hasConflict: boolean;       // targetOriginal non-empty AND differs (normalized) from sourceValue
}

export interface ConflictRow {
  matchIndex: number;         // index into RowMatch[]
  keyRaw: CellValue;
  existingValue: CellValue;
  incomingValue: CellValue;
  choice: ConflictChoice;     // default 'keep'
}

export interface FinalRow {
  targetRowIndex: number;
  keyRaw: CellValue;
  targetOriginal: CellValue;
  sourceValue: CellValue;
  finalValue: CellValue;
  status: MatchStatus;
}

export interface FinalColumnResult {
  rows: FinalRow[];           // sorted per SortMode
  filledCount: number;        // empty→non-empty transitions
  emptyCount: number;         // still blank
}
```

### Normalization

```ts
export function normalizeKey(raw: CellValue): string;
export function normalizeValue(raw: CellValue): string; // for conflict equality only
```

**Spec (decided):**
- `null`/`undefined`/whitespace-only → `""`.
- Convert to string; `trim()`; collapse internal runs of whitespace to a single space (**Decision:** collapse — rationale: corporate IDs/names sometimes have double spaces from copy-paste; collapsing prevents false mismatches).
- Case-fold with `toLowerCase()` (**Decision:** case-insensitive matching — spec §Stage 2 mandates case normalization on identifiers; we extend to value comparison for conflict detection, per Stage 3 intent).
- **Numbers stay strings:** `7` → `"7"`, `"007"` → `"007"` (leading zeros preserved — never parse as number).
- **Dates:** SheetJS gives `Date` objects; convert via `toISOString()` only for comparison, never mutate stored `CellValue`.
- **Booleans:** `"true"` / `"false"` lowercase.

---

## Section C — Computation Pipeline

### C1. `parseFile(file: File): Promise<ParsedWorkbook>`
- **Input:** `File` (`.xlsx`, `.xls`, `.csv`).
- **Output:** `ParsedWorkbook` with `original: ArrayBuffer` captured via `file.arrayBuffer()` **before** SheetJS consumes it (needed for C5 export clone).
- **Behavior:** `XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true })`; for each sheet use `XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: null })`; first non-empty row = headers (trimmed); remaining rows = data.
- **Edge cases:** empty file → throw `EmptyFileError`; header-only → `rows: []`, `rowCount: 0`; no header row detected (all rows look like data) → **Decision:** treat first non-empty row as headers anyway and surface a warning toast `"No header row detected — first row was used as headers."`; duplicate headers → **Decision:** keep first occurrence, append `" (2)"`, `" (3)"` to subsequent duplicates and warn; trailing empty rows → strip rows where every cell is `null`/`""`; missing key col later → caught in C3.
- **CSV delimiter:** SheetJS auto-detects `,` `;` `\t`; **Decision:** do not override — rationale: community `xlsx` handles RFC 4180 and `;` correctly; manual override risks breaking quoted fields.
- **CSV BOM:** strip `\uFEFF` from first header cell.

### C2. `buildMatchIndex(sheet: ParsedSheet, keyCol: string): Map<string, CellValue[]>`
- **Output:** map `normalizeKey(cell) → [values...]` preserving source row order.
- **Duplicate-key policy (Decision):** `last-wins` — store only the last value per key. **Rationale:** monthly reports are append-only; the most recent source row is the authoritative value, and surfacing ambiguity in the UI would require a whole extra decision surface the spec does not budget for. We *do* count duplicates and warn: `"N duplicate source keys found — last value used."`
- **Blank key rows:** skipped (never indexed).
- **Edge:** empty sheet → empty map.

### C3. `matchRows(target: ParsedSheet, index: Map<string, CellValue[]>, mapping: ColumnMapping): RowMatch[]`
- For each target row, normalize its `targetKeyCol` cell; look up in index.
- `status = 'matched'` if key found and source value non-empty; `'source_blank'` if key found but value `null`/`""`; `'unmatched'` if key not found or target key blank.
- `hasConflict = status === 'matched' && isNonEmpty(targetOriginal) && normalizeValue(targetOriginal) !== normalizeValue(sourceValue)`.
- **Decision (conflict strictness):** `"PT ABC"` vs `"pt abc"` → **not** a conflict (same normalization as identifiers). **Rationale:** consistent with Stage 2 matching rules; a case-only difference is not a data conflict.
- **Edge:** missing `targetKeyCol` or `targetFillCol` header → throw `MappingError` caught by UI (see E).

### C4. `detectConflicts(matches: RowMatch[]): ConflictRow[]`
- Filter `matches.filter(m => m.hasConflict)`; map to `ConflictRow` with `choice: 'keep'`.
- **Default choice (Decision):** `'keep'` (safe default per spec).

### C5. `applyDecisions(matches: RowMatch[], decisions: Map<number, ConflictChoice>): FinalRow[]`
- For each match: `finalValue = hasConflict ? (decisions.get(i) ?? 'keep') === 'overwrite' ? sourceValue : targetOriginal : (status === 'matched' && isEmpty(targetOriginal) ? sourceValue : targetOriginal)`.
- **Empty distinction (Decision):** both `unmatched` and `source_blank` yield `finalValue = targetOriginal` (unchanged) and count as `Empty`; badge text differs (`No match` vs `Source blank`).

### C6. `sortRows(rows: FinalRow[], mode: SortMode): FinalRow[]`
- `'original'` → stable sort by `targetRowIndex`.
- `'key_asc'` → `localeCompare(..., { numeric: true, sensitivity: 'base' })` on normalized key; **ties broken by** `targetRowIndex` (stable).
- Blank keys sort last.

### C7. `buildExportWorkbook(originalTarget: ParsedWorkbook, finalRows: FinalRow[], fillCol: string): XLSX.WorkBook`
- Clone `originalTarget.original` via `XLSX.read`; on the sheet matching the active `ParsedSheet.name`, write `finalValue` into `fillCol` for each `finalRow.targetRowIndex` (offset +1 for header row).
- **Only** that column is written; all other cells untouched (C5).
- **Row order (Decision):** because sort mode may reorder, we rebuild the data region in `finalRows` order **but preserve the original column count/order**. Implementation: read `!ref`, capture every cell by `(r, c)`, then reassemble in new row order, substituting the fill column. **Rationale:** C5 requires preserving other columns; C6 requires sorted order; this reconciles both.

---

## Section D — UI Behavior Spec

### Stage 1 — Dual File Dropzone
- **Components:** `<Dropzone side="source" | "target" />`, `<SheetSelector />`.
- **Copy:** Left label `"Source File"`, hint `"Drag & drop or click to upload (.xlsx, .xls, .csv)"`; Right `"Target / Master File"`, same hint. After load: `"{fileName} — {rowCount} rows"`. Sheet selector label `"Sheet"`.
- **State:** `sourceWorkbook`, `targetWorkbook`, `sourceSheetName`, `targetSheetName`.
- **Interaction:** drop or file-pick → `parseFile`; on error toast `role="alert"`: `"Could not read file: {message}"`. Sheet selector appears only if `sheets.length > 1`.
- **A11y:** dropzone is `<button role="button" aria-label="Upload {Source|Target} file">`; file input hidden but focusable via button.
- **Reset (Decision):** re-uploading either file triggers **full reset** of mapping, conflicts, decisions, preview, and sort mode; the invariant is "both files loaded or neither is actionable". **Rationale:** avoids stale cross-file state; simplest correct behavior.

### Stage 2 — Column Mapping Bar
- **Components:** `<MappingBar />` with 4 labeled `<select>`s: `"Source Identifier Key"`, `"Target Identifier Key"`, `"Source Value Column"`, `"Target Column to Fill"`, plus sort toggle `"Sort final Target by"` with options `"Keep Original Target Order"` (default) / `"Identifier Key (A–Z / 0–9)"`.
- **State:** `mapping: ColumnMapping`, `sortMode: SortMode` (default `'original'`).
- **Interaction:** recompute pipeline on every mapping/sort change; debounce 150 ms.
- **Copy (sort toggle):** options exactly `"Keep Original Target Order"` and `"Identifier Key (A–Z / 0–9)"`.

### Stage 3 — Overwrite Conflict Comparison
- **Components:** `<ConflictPanel />`.
- **Show condition:** `conflicts.length > 0`. Hidden entirely otherwise.
- **Copy:** header `"{n} rows already have values in the Target column"`; table headers `"Identifier Key"`, `"Existing Target Value (Keep)"`, `"New Source Value (Overwrite)"`, `"Action"`; bulk buttons `"Keep All Existing"`, `"Overwrite All"`.
- **State:** `conflicts: ConflictRow[]`, per-row `choice`.
- **Composition (Decision):** **Show Empty Only filter does NOT apply** to conflict panel — it always shows all conflicts. **Rationale:** conflicts are decisions, not a data view.
- **Interaction:** toggling a row updates live preview immediately (no debounce on toggle — the recompute is O(n) on already-matched rows).
- **A11y:** panel `aria-live="polite"` on counter; each toggle a labeled radio group `name="conflict-{i}"` with `Keep` / `Overwrite`.

### Stage 4 — Side-by-Side Visual Preview
- **Components:** `<SummaryCounters />`, `<PreviewTable />`.
- **Copy:** counters `"Filled: {n}"` and `"Empty: {n}"`; filter toggle `"Show Empty Only"`; table headers `"Identifier Key"`, `"Original Target Value"`, `"Source Value"`, `"Final Output Column"`; badges `"No match"` / `"Source blank"`.
- **State:** `showEmptyOnly: boolean`.
- **Styling:** empty rows `bg-yellow-100`; final column `bg-green-50 font-medium`.
- **Virtualization:** if `rows.length > 200`, render via `useVirtualizer`; else plain table.
- **A11y:** counters in `aria-live="polite"`; filter toggle is `<input type="checkbox">` with `<label>`.

### Stage 5 — Export & Quick-Copy
- **Components:** `<ExportBar />`.
- **Copy:** primary button `"Download Updated File (.xlsx)"`, secondary `"Download as .csv"`, tertiary `"Copy Final Column"`; toast `"Copied!"` (`role="status"`), error toast `"Copy failed — please copy manually."` (`role="alert"`).
- **Interaction:** export disabled until pipeline reaches `decided` state; both downloads use `sortRows` order and final values; only the mapped target column is modified.
- **Clipboard:** `navigator.clipboard.writeText`; on reject, fallback to hidden `<textarea>` + `document.execCommand('copy')`; on second failure show error toast.

---

## Section E — Edge Cases & Guardrails Checklist

| # | Case | Decided Handling |
|---|---|---|
| 1 | Empty file | Reject with `EmptyFileError`; toast `"File is empty."` |
| 2 | Header-only file | Load successfully; `rowCount: 0`; mapping enabled but preview empty; counters `0/0` |
| 3 | No header row detected | First non-empty row used as headers; warning toast |
| 4 | Duplicate headers | Suffix `(2)`, `(3)`; warning toast |
| 5 | Duplicate source keys | Last-wins; warning toast `"N duplicate source keys found — last value used."` |
| 6 | Duplicate target keys | All rows matched independently (no dedupe) |
| 7 | Key in source, not in target | Ignored (source is reference-only) |
| 8 | Key in target, not in source | `status: 'unmatched'`; row highlighted; badge `"No match"` |
| 9 | Leading zeros (`"007"` vs `7`) | Treated as distinct strings; preserved |
| 10 | Whitespace-only cells | Normalize to `""`; treated as blank |
| 11 | CSV BOM | Stripped from first header cell |
| 12 | CSV CRLF | Handled by SheetJS |
| 13 | CSV `;` delimiter | Auto-detected by SheetJS |
| 14 | `.xls` legacy | Supported via SheetJS |
| 15 | >10k rows | Virtualized table; pipeline runs once per mapping change (debounced); no freeze |
| 16 | Clipboard API failure | Fallback `document.execCommand('copy')`; on failure error toast |
| 17 | Concurrent large export | Buttons disabled during `XLSX.writeFile` via `isExporting` flag; spinner shown |
| 18 | Missing key column after mapping | `MappingError`; toast `"Selected key column not found in sheet."` |
| 19 | Source value blank, target blank | `status: 'source_blank'`; `finalValue` blank; counted as Empty |
| 20 | Target blank, source has value | `status: 'matched'`; `finalValue = sourceValue`; counted as Filled |
| 21 | Target non-empty, source differs (case-insensitive) | `hasConflict: false`; keep target |
| 22 | Target non-empty, source differs (real) | `hasConflict: true`; default `keep`; shown in panel |
| 23 | Sort ties on key | Stable by `targetRowIndex` |
| 24 | Numeric cells for keys | Converted to string for normalization; leading zeros preserved |
| 25 | Date cells | Compared via ISO string; stored `CellValue` unchanged |
| 26 | Non-`.xlsx/.xls/.csv` file | Rejected pre-parse with toast `"Unsupported file type."` |

---

## Section F — OpenCode Task Breakdown

### M1 — Parse & Map

**T1. [M1] Scaffold project**
- Files: `package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`
- Implement: Vite + React + TS strict + Tailwind; `xlsx`, `@tanstack/react-virtual` deps.
- Acceptance: `npm run dev` serves blank page; `npm run build` passes; `tsc --noEmit` passes.
- QA: open `localhost:5173`, no console errors.

**T2. [M1] Types + normalize**
- Files: `src/pipeline/types.ts`, `src/pipeline/normalize.ts`
- Implement: §B interfaces; `normalizeKey`, `normalizeValue` per spec.
- Acceptance: unit test (Vitest) covers trim, case-fold, whitespace collapse, leading zeros, null → `""`.

**T3. [M1] `parseFile`**
- Files: `src/pipeline/parseFile.ts`
- Implement: C1; capture `original` ArrayBuffer; CSV BOM strip; header detection; duplicate-header suffixing; trailing-empty-row strip.
- Acceptance: parses `.xlsx`, `.xls`, `.csv` fixtures; throws `EmptyFileError` on empty; returns `original` length > 0.
- QA: upload fixture, see row count.

**T4. [M1] Dropzone + SheetSelector**
- Files: `src/components/Dropzone.tsx`, `src/components/SheetSelector.tsx`, `src/state/appReducer.ts`
- Implement: Stage 1 per §D; full-reset on re-upload; sheet selector conditional.
- Acceptance: both files load; sheet dropdown appears only when >1 sheet; re-upload resets mapping/conflicts.

**T5. [M1] MappingBar**
- Files: `src/components/MappingBar.tsx`
- Implement: Stage 2 per §D; 4 dropdowns + sort toggle; debounced recompute trigger.
- Acceptance: changing any dropdown dispatches recompute; sort toggle default `"Keep Original Target Order"`.

### M2 — Match & Conflict

**T6. [M2] `buildMatchIndex` + `matchRows`**
- Files: `src/pipeline/buildMatchIndex.ts`, `src/pipeline/matchRows.ts`
- Implement: C2 last-wins + duplicate warning; C3 status assignment + `hasConflict` using `normalizeValue`.
- Acceptance: unit tests cover matched/unmatched/source_blank; case-insensitive conflict = false; real conflict = true.

**T7. [M2] `detectConflicts` + `applyDecisions`**
- Files: `src/pipeline/detectConflicts.ts`, `src/pipeline/applyDecisions.ts`
- Implement: C4 default `keep`; C5 decision map with `keep`/`overwrite`.
- Acceptance: no conflicts → empty panel; with conflicts → each default `keep`; bulk actions apply.

**T8. [M2] ConflictPanel**
- Files: `src/components/ConflictPanel.tsx`
- Implement: Stage 3 per §D; bulk buttons; per-row radio; `aria-live` counter; panel not affected by `Show Empty Only`.
- Acceptance: toggling row updates preview immediately; bulk buttons update all; counter matches conflict count.

### M3 — Preview & Filter

**T9. [M3] `sortRows` + `applyDecisions` integration**
- Files: `src/pipeline/sortRows.ts`, `src/state/appReducer.ts`
- Implement: C6; reducer composes match → detect → apply → sort.
- Acceptance: `original` preserves target order; `key_asc` sorts A–Z/0–9; ties stable.

**T10. [M3] PreviewTable + SummaryCounters**
- Files: `src/components/PreviewTable.tsx`, `src/components/SummaryCounters.tsx`
- Implement: Stage 4 per §D; virtualization at >200 rows; empty-row yellow highlight; final column green; `Show Empty Only` filter (applies to preview only).
- Acceptance: counters equal filled/empty counts; filter hides non-empty rows; 10k-row fixture scrolls smoothly.

### M4 — Export & Copy

**T11. [M4] `buildExportWorkbook`**
- Files: `src/pipeline/buildExportWorkbook.ts`
- Implement: C7 clone-and-mutate; only fill column written; row order per sort mode; headers/column order preserved.
- Acceptance: downloaded `.xlsx` opens in Excel; untouched columns identical to original; fill column matches preview.

**T12. [M4] ExportBar + clipboard**
- Files: `src/components/ExportBar.tsx`, `src/lib/clipboard.ts`, `src/lib/download.ts`
- Implement: Stage 5 per §D; `.xlsx` primary, `.csv` secondary; copy newline-separated final values in sorted order; fallback; `isExporting` guard.
- Acceptance: copy yields exactly final values (no headers/keys); toast `"Copied!"`; export buttons disabled during write.

### M5 — Polish & Perf

**T13. [M5] A11y + toasts**
- Files: all components
- Implement: `aria-live` on counters; labeled radios; `role="status"`/`role="alert"` toasts.
- Acceptance: axe DevTools zero critical issues; keyboard-only flow completes all 5 stages.

**T14. [M5] Fixtures + README**
- Files: `public/fixtures/*`, `README.md`
- Implement: two fixtures per §G; README with `npm install` / `npm run dev` / `npm run build` / test instructions.
- Acceptance: README steps reproduce working app from clean clone.

**T15. [M5] Final DoD pass**
- Files: —
- Implement: run §G checklist.
- Acceptance: all items checked; `tsc --noEmit` clean; zero console errors; Chrome + Edge verified.

---

## Section G — Definition of Done

- [ ] All 5 stages functional end-to-end.
- [ ] Every Section E case (1–26) handled and manually verified.
- [ ] `tsc --noEmit` passes with `strict: true`.
- [ ] Zero console errors/warnings in Chrome and Edge (latest).
- [ ] Two fixtures in `public/fixtures/`: one with conflicts + blanks, one clean.
- [ ] `README.md` contains run/build/test instructions.
- [ ] Export preserves target headers, column order, and untouched columns (spot-checked in Excel).
- [ ] "Copy Final Column" yields only final values, newline-separated, sorted.
- [ ] 10k-row fixture renders and scrolls without UI freeze.
- [ ] Keyboard-only user can complete all 5 stages.

---

## Section H — Open Questions for Human

```
Q1. Should the CSV export include a header row for the fill column, or match the target file's existing header row exactly?
   Recommended default: Preserve the target file's existing header row verbatim (no new header added), consistent with C5.
   Impact if wrong: Low — cosmetic; data unaffected.
```

---

*End of handoff. OpenCode: implement Section F tasks in order; Section C signatures are authoritative; Section E is your regression checklist.*
