=== BEGIN OPENCODE PROMPT ===

# M11 — Regression Triage & Fix

This milestone fixes regressions from the M10 Visual Redesign. OpenCode MUST complete Phase 1 (diagnosis) FIRST and emit the filled Regression Report BEFORE writing any fixes. Then proceed to Phase 2 (fixes) and Phase 3 (verification).

---

## Phase 1 — Diagnostic Protocol

### Triage Protocol (what OpenCode inspects, in what order)

For each milestone M1–M10, walk the acceptance criteria and mark:
- **PASS**: Visual and functional behavior matches the specification
- **FAIL**: Symptom observed with reproduction steps
- **UNVERIFIED**: Not explicitly tested

### Evidence Required Per FAIL
- **Symptom**: What the user sees (screenshot DOM or console output)
- **Reproduction steps**: Exact user actions to trigger the issue
- **Suspected file/component**: Based on code inspection
- **Severity**: blocker (prevents proceeding), major (broken feature), minor (cosmetic/behavior)

### Regression Report Table Template

| ID | Milestone | Criterion | Status (PASS/FAIL/UNVERIFIED) | Evidence | Suspected file |
|----|-----------|-----------|-------------------------------|----------|----------------|
| M11-001 | M1 | Dropzone file name displayed correctly after load | UNVERIFIED | | src/components/Dropzone.tsx |
| M11-002 | M1 | Row count displayed correctly after load | UNVERIFIED | | src/components/Dropzone.tsx |
| M11-003 | M1 | Dropzone drag-over glow effect | UNVERIFIED | | src/components/Dropzone.tsx |
| M11-004 | M1 | Sheet selector shows sheet name and row count | UNVERIFIED | | src/components/SheetSelector.tsx |
| M11-005 | M2 | Column picker labels correct | UNVERIFIED | | src/components/MappingBar.tsx |
| M11-006 | M2 | Column picker shows "Column Letter — Header — e.g. sample" format | UNVERIFIED | | src/components/MappingBar.tsx |
| M11-007 | M2 | Configured badge appears when mapping is complete | UNVERIFIED | | src/components/MappingBar.tsx |
| M11-008 | M3 | Conflict panel diff table values correct | UNVERIFIED | | src/components/ConflictPanel.tsx |
| M11-009 | M3 | Keep/Overwrite toggles work on each row | UNVERIFIED | | src/components/ConflictPanel.tsx |
| M11-010 | M3 | Conflict counter bar shows correct counts | UNVERIFIED | | src/components/ConflictPanel.tsx |
| M11-011 | M4 | Preview table cell rendering - empty cells | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-012 | M4 | Preview table cell rendering - null values | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-013 | M4 | Preview table cell rendering - numbers | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-014 | M4 | Preview table cell rendering - dates | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-015 | M4 | Preview table cell rendering - booleans | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-016 | M4 | Preview table cell rendering - long strings | UNVERIFIED | | src/components/CellWithOverflow.tsx |
| M11-017 | M4 | Long-cell expand/collapse (tooltip) works | UNVERIFIED | | src/components/CellWithOverflow.tsx |
| M11-018 | M4 | Long-cell tooltip shows full value | UNVERIFIED | | src/components/CellWithOverflow.tsx |
| M11-019 | M4 | Long-cell modal shows full value | UNVERIFIED | | src/components/CellWithOverflow.tsx |
| M11-020 | M4 | Filled/Empty counters correct | UNVERIFIED | | src/components/SummaryCounters.tsx |
| M11-021 | M4 | Soft-yellow highlight on empty final cells | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-022 | M4 | Preview table virtualization scroll works | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-023 | M5 | Export XLSX file integrity (headers, column order) | UNVERIFIED | | src/pipeline/buildExportWorkbook.ts |
| M11-024 | M5 | Export XLSX target column values match preview | UNVERIFIED | | src/pipeline/buildExportWorkbook.ts |
| M11-025 | M5 | Export CSV content correct | UNVERIFIED | | src/pipeline/buildExportWorkbook.ts |
| M11-026 | M5 | Copy Final Column output is newline-separated | UNVERIFIED | | src/components/ExportBar.tsx |
| M11-027 | M5 | Copy Final Column output is sorted order | UNVERIFIED | | src/components/ExportBar.tsx |
| M11-028 | M5 | Copy Final Column output contains only final column values | UNVERIFIED | | src/components/ExportBar.tsx |
| M11-029 | A11y | i18n: No raw key tokens on screen | UNVERIFIED | | src/lib/i18n.tsx |
| M11-030 | A11y | Dark theme contrast: text-primary on background/surface | UNVERIFIED | | src/components/*.tsx |
| M11-031 | A11y | Focus rings visible on all interactive elements | UNVERIFIED | | src/components/*.tsx |
| M11-032 | Motion | Staggered row reveal does not hide rows permanently | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-033 | Motion | prefers-reduced-motion path works | UNVERIFIED | | src/lib/useReducedMotion.ts |
| M11-034 | Motion | Animation does not delay data visibility | UNVERIFIED | | src/components/PreviewTable.tsx |
| M11-035 | Reg | Toast notifications display correctly | UNVERIFIED | | src/components/Toast.tsx |
| M11-036 | Reg | Language toggle works (ID/EN) | UNVERIFIED | | src/App.tsx |

---

## Phase 2 — Regression-Specific Acceptance Criteria

### Visual Data Cell Rendering Checkpoints
- **Empty cells**: Should display as empty string in preview table (no "undefined" or "null")
- **Null values**: Should display as empty string in preview table
- **Numbers**: Should display without formatting or trailing zeros
- **Dates**: Should display in ISO format (YYYY-MM-DDTHH:mm:ss.sssZ) or appropriate locale format
- **Booleans**: Should display as "true" or "false" (lowercase)
- **Long strings**: Should truncate at 40 chars with expand button showing full value

### Long-Cell Treatment (from M9)
- Hover on truncated cell shows tooltip with full value
- Click expand button opens modal with full value
- Modal can be dismissed via ESC or click outside
- Copy button copies the full value

### Column Picker Labels (M10)
- Each option in select dropdown shows: "Column Letter — Header Name — e.g. sample value"
- Example: "A — ID — e.g. A001"

### i18n Checks (ALL visible strings)
- Every string in id mode is translated
- Every string in en mode is translated
- No raw key tokens like "mapping.sourceKey" appear on screen

### Conflict Panel Checks
- Diff table shows target original (left) and source incoming (right) correctly
- Keep/Overwrite radio buttons toggle correctly
- Counter shows "N Kept • M Overwritten"

### Counters & Highlights
- Filled counter shows count of rows with finalValue non-empty
- Empty counter shows count of rows with finalValue empty
- Empty final cells have soft-yellow background (`warning-muted`)
- Filled final cells have soft-green background (`success-muted`)

### Dropzone Checks
- File name displays after load
- Row count displays after load (format: "filename.xlsx — N rows")
- Sheet selector shows sheet name and row count

### Export Integrity
- XLSX: Headers preserved, column order preserved, all untouched columns unchanged
- XLSX: Target fill column contains final values in sorted order
- CSV: Same as XLSX content

### Copy Final Column
- Output is newline-separated (no commas between values)
- Output is in sorted order (same as export)
- Output contains ONLY the final column values (no keys, no headers)

### Motion Checks
- Row stagger does not permanently hide rows
- When prefers-reduced-motion is set, animations are skipped but data is still visible
- Stagger is capped at 50 rows for virtualization performance

### Dark Theme & Focus
- All text has proper contrast (WCAG AA)
- All interactive elements have visible focus ring in accent color

---

## Fix-Plan Template

For each FAIL identified:

### Root Cause: [Brief description]

### Fix: [Exact change to make]

### Files to Change:
- [file path]: [specific line/section]

### Acceptance Criterion:
- After fix, [criterion] must PASS

### Regression Guard:
- [Optional: Add a test/fixture to catch this in future]

---

## Phase 3 — Verification Loop

After fixes are applied:
1. Re-run the full Regression Report
2. Confirm every previously FAIL item is now PASS
3. Confirm no new FAIL items appeared
4. Explicitly verify: "some visual data is broken" symptom is gone

---

## M11 — Milestone Tasks (Numbered)

1. [DIAGNOSTIC] Execute Phase 1 and populate the full Regression Report table above. Submit report before any fixes.
2. [DIAGNOSTIC] Document each FAIL with symptom, reproduction steps, suspected file, and severity.
3. [FIX] Group failures by root cause and apply fixes using the Fix-Plan template.
4. [FIX] Add regression guards where cheap (fixture rows, i18n checks).
5. [VERIFY] Re-run full Regression Report and confirm all PASS.
6. [VERIFY] Report final state: filled report, fix list, post-fix report.
7. [STOP] If any FAIL is a blocker (cannot fix without product decision), stop and report instead of guessing.

---

## Updated Definition of Done (M11)

- [ ] Full Regression Report populated with PASS/FAIL status for M1–M10 criteria
- [ ] All FAIL items diagnosed with symptom, reproduction, suspected file, severity
- [ ] All regressions fixed (no blocker remains unresolved)
- [ ] Regression Report re-run shows all items PASS
- [ ] No new regressions introduced
- [ ] Original "visual data is broken" symptom is verified fixed

---

=== END OPENCODE PROMPT ===

Execute M11 — Regression Triage & Fix in this exact order:

(1) **PHASE 1 – Diagnose first, no fixes yet:** OpenCode must load the app in dev mode at http://localhost:5173/, systematically inspect each acceptance criterion from milestones M1–M10 (per the Triage Protocol), and populate the full Regression Report table with PASS/FAIL/UNVERIFIED status. For each FAIL, record: symptom (what user sees), reproduction steps, suspected file/component, and severity (blocker/major/minor). **Emit this filled report as the first output** — do not begin fixing anything during Phase 1.

(2) **PHASE 2 – Fix the failures:** Group failures by root cause (not symptom). For each root cause, state the fix, list files to change, and cite the acceptance criterion that proves it's fixed. Do NOT paper over symptoms; if a redesign token broke a component, fix the component/token, not a one-off override. Add cheap regression guards (fixture rows with dates, i18n key checks) for each fix.

(3) **PHASE 3 – Verify:** Re-run the full Regression Report. Confirm every previously FAIL item is now PASS and no new FAIL appeared. Explicitly verify the original "visual data is broken" symptom is gone, with evidence.

**After Phase 1 completes, report back:** the filled Regression Report table. **After Phase 2 completes, report back:** the fix list with file changes. **After Phase 3 completes, report back:** the post-fix Regression Report and confirmation that "visual data is broken" is verified fixed. **If any FAIL is a blocker requiring product decision, stop and report instead of guessing.**

Do not proceed with fixes until Phase 1 report is emitted.