# Component Restyle Plan — M10 Visual Redesign

One subsection per component: current → new visual treatment, motion added, new i18n keys. All functional behavior is unchanged.

---

## Header (sticky top bar, rendered in App.tsx)
**Current → New:** Replaced "old website" top band with a modern app shell: dark canvas (`background`), logo mark + "Monthly Reconciler" wordmark on the left, language toggle on the right, soft `border-bottom` separation. Logo uses a simple abstract workbook icon (SVG) with accent color on the active element.
**Motion:** Staggered entrance on app mount (logo → wordmark → toggle), `duration-slow` `ease-out-expo`.
**New i18n keys:** `appTitle` (id: "Monthly Reconciler", en: "Monthly Reconciler") — title already hardcoded in index.html; move to i18n for consistency.

---

## Dropzone (Stage 1 — Source & Target upload)
**Current → New:** Stage cards with `surface-1` fill, `border` soft border, `radius-lg`, `shadow-sm`; drag-over triggers `accent` border glow (`shadow-glow`) and `surface-2` background lift; file-loaded state shows filename + row count with subtle pulse.
**Motion:** Drag-over glow via CSS transition on `box-shadow` (150ms `ease-out`); entrance stagger of the two dropzone cards (card 1 → card 2, 80ms delay); file-loaded checkmark appear.
**New i18n keys:** None new (reuses `sourceFileLabel`, `targetFileLabel`, `dropzoneHint`, `fileLoaded`).

---

## SheetSelector
**Current → New:** Compact sheet dropdown restyled: `surface-2` background, `border`, `radius-md`, accent ring on focus, chevron icon with rotate-on-open.
**Motion:** Dropdown open: scale + opacity spring animation (`duration-fast`, `spring`); chevron rotates 180°.
**New i18n keys:** None new (reuses `sheetLabel`, `uploadAriaLabel`).

---

## MappingBar (Stage 2 — column picker)
**Current → New:** Column pickers restyled as accent-border-focused selects with `surface-2` fill; mapping-configured badge with accent dot; legend text uses `text-secondary` with tight tracking.
**Motion:** Dropdown open: scale + opacity spring; configured badge appears with scale-up entrance (150ms `ease-out-expo`).
**New i18n keys:** `mappingConfigured` already exists — reused.

---

## ConflictPanel (Stage 3 — conflict resolution)
**Current → New:** Conflict table rows use `surface-2` with `border-subtle` dividers; keep/overwrite buttons become accent-filled primary vs. surface secondary; conflict count badge uses accent background; diff cells use subtle left accent bar.
**Motion:** Panel entrance stagger per conflict row (capped at 50 rows, 30ms stagger); choice toggle uses scale press (0.98) on mousedown.
**New i18n keys:** None new (reuses `conflictHeader`, `conflictKeep`, `conflictOverwrite`, `conflictKeepAll`, `conflictOverwriteAll`).

---

## PreviewTable (Stage 4 — long-cell treatment)
**Current → New:** Virtualized table unchanged functionally; header uses `text-xs` labels with accent underline on sort-active column; row hover lifts to `surface-3`; `CellWithOverflow` modal restyled dark with `radius-xl`, `shadow-lg`, accent close button; long-cell "Show Full Value" trigger styled as subtle accent link.
**Motion:** Row stagger on first paint capped at 50 visible rows (30ms stagger, `ease-out-expo`); modal slide-up + fade-in (`duration-normal`, `ease-out`); long-cell expand cross-fade (150ms).
**New i18n keys:** `showFullValue`, `closeModal` already exist — reused.

---

## SummaryCounters
**Current → New:** Filled/Empty/Conflict counters as stat-card style chips (`surface-2`, `radius-md`, accent dot indicator); numbers animated count-up.
**Motion:** Animated counters count-up from 0 to final value over `duration-slower` (600ms `ease-out-expo`) when results first appear; only when not reduced-motion.
**New i18n keys:** `summaryFilled`, `summaryEmpty` already exist — reused.

---

## ExportBar (Stage 5)
**Current → New:** Primary XLSX button `bg-accent` with hover glow; CSV and Copy as secondary surface buttons; disabled states at `opacity-50`; all buttons `radius-md`, `px-4 py-2.5`, accent focus ring.
**Motion:** Button press scale 0.98 on mousedown (skipped if reduced motion); hover lift `y: -2`; copy-success checkmark morph (SVG path morph, 200ms `ease-out-expo`); exporting spinner continues to work unchanged.
**New i18n keys:** `exportXlsx`, `exportCsv`, `copyFinal`, `toastCopied`, `toastCopyFailed` already exist — reused.

---

## Toast
**Current → New:** Bottom-right stack, `surface-1` with `border`, `shadow-lg`, `radius-lg`; left accent bar colored by type (success/danger/warning/accent); dismiss button subtle.
**Motion:** Slide-in from right + fade + slight scale (`duration-normal` 300ms, `ease-out-expo`); `AnimatePresence` exit reverse; popLayout for stack reflow; animated toast per type bar color.
**New i18n keys:** None new (reuses `toastCopied`, `toastCopyFailed`).

---

## Language Toggle
**Current → New:** Pill-shaped toggle (`radius-md`, `surface-2`), accent ring on focus, shows "ID"/"EN" or full label with flag-like indicator; sits in header right.
**Motion:** Smooth dropdown open (scale + opacity, `duration-fast` `spring`).
**New i18n keys:** `languageToggle` already exists — reused.

---

## Empty States
**Current → New:** Empty list states centered in stage card, `text-muted` icon + heading `text-lg` + body `text-sm`, accent-colored icon.
**Motion:** Fade-in entrance `duration-normal` `ease-out`.
**New i18n keys:** `noRowsToDisplay`, `noEmptyRows` already exist — reused.

---

## Loading States
**Current → New:** Inline "Loading..." (`text-secondary`) with accent spinner in buttons/areas where data loads.
**Motion:** Spinner `animate-spin` continues unchanged; loading text fades in/out (150ms).
**New i18n keys:** `loading` already exists — reused.

---

## Long-Cell Pattern (CellWithOverflow)
**Current → New:** Dark modal backdrop (`rgba(0,0,0,0.6)`), `radius-xl` panel, monospace value text, accent close button, copy button secondary.
**Motion:** Slide-up + fade modal entrance; backdrop fade; close cross-fade.
**New i18n keys:** `showFullValue`, `closeModal`, `copyValue`, `valueCopied` already exist — reused.
