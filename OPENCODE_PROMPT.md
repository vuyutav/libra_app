=== BEGIN OPENCODE PROMPT ===

# M10 — Visual Redesign: Monthly Reconciler SPA

Execute a visual-only redesign of the Monthly Reconciler client-side workbook reconciliation app at /mnt/data/code/libra_app. Do NOT change any behavior, data logic, i18n strings (other than adding new ones for redesigned UI), parsing, matching, conflict resolution, filtering, sorting, export, copy-to-clipboard, virtualization, or the bilingual toggle. Default language remains Indonesian. This is a visual-only redesign.

The full Design System Spec lives at /mnt/data/code/libra_app/DESIGN_SYSTEM_SPEC.md and the Component Restyle Plan at /mnt/data/code/libra_app/COMPONENT_RESTYLE_PLAN.md. Both are source of truth. This OpenCode prompt operationalizes them.

Run tasks in order: tokens → layout shell → per-stage restyle → micro-interactions → accessibility & reduced-motion pass → regression check against all prior milestones. Verify each acceptance criterion. Report back results.

---

## 1. THE DESIGN SYSTEM (implement exactly)

### Animation library
- Install `framer-motion` (latest stable) as the only new runtime dependency. Do NOT install Anime.js, GSAP, or Motion One.
- Justification already decided: Framer Motion for React component motion + CSS for tokens; Anime.js not used because Framer Motion covers every needed effect without growing the bundle further.

### Tailwind config (tailwind.config.js)
Replace the entire `theme.extend` block with:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0A0A0A',
        'surface-1': '#111113',
        'surface-2': '#18181B',
        'surface-3': '#27272A',
        border: '#27272A',
        'border-subtle': '#1E1E21',
        'text-primary': '#FAFAFA',
        'text-secondary': '#A1A1AA',
        'text-muted': '#71717A',
        accent: '#3B82F6',
        'accent-hover': '#2563EB',
        'accent-muted': '#1E40AF',
        success: '#22C55E',
        'success-muted': '#14532D',
        warning: '#EAB308',
        'warning-muted': '#422006',
        danger: '#EF4444',
        'danger-muted': '#450A0A',
      },
      spacing: {
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        5: '24px',
        6: '32px',
        7: '48px',
        8: '64px',
      },
      fontFamily: {
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'text-xs': ['12px', { lineHeight: '16px', letterSpacing: '0.02em' }],
        'text-sm': ['14px', { lineHeight: '20px' }],
        'text-base': ['16px', { lineHeight: '24px' }],
        'text-lg': ['18px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
        'text-xl': ['20px', { lineHeight: '28px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'text-2xl': ['24px', { lineHeight: '32px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'text-3xl': ['30px', { lineHeight: '36px', letterSpacing: '-0.03em', fontWeight: '700' }],
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(0,0,0,0.4)',
        md: '0 4px 12px rgba(0,0,0,0.5)',
        lg: '0 8px 24px rgba(0,0,0,0.6)',
        glow: '0 0 20px rgba(59,130,246,0.3)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
      transitionDuration: {
        fast: '150ms',
        normal: '250ms',
        slow: '400ms',
        slower: '600ms',
      },
      transitionTimingFunction: {
        'ease-out': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        'ease-out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'ease-in-out': 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
    },
    plugins: [],
  },
};
```

### CSS variables (src/styles.css)
Append these CSS variable definitions at the top of src/styles.css (keep existing content intact):

```css
:root {
  --color-background: #0A0A0A;
  --color-surface-1: #111113;
  --color-surface-2: #18181B;
  --color-surface-3: #27272A;
  --color-border: #27272A;
  --color-border-subtle: #1E1E21;
  --color-text-primary: #FAFAFA;
  --color-text-secondary: #A1A1AA;
  --color-text-muted: #71717A;
  --color-accent: #3B82F6;
  --color-accent-hover: #2563EB;
  --color-accent-muted: #1E40AF;
  --color-success: #22C55E;
  --color-success-muted: #14532D;
  --color-warning: #EAB308;
  --color-warning-muted: #422006;
  --color-danger: #EF4444;
  --color-danger-muted: #450A0A;

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;

  --shadow-sm: 0 1px 2px rgba(0,0,0,0.4);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.5);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.6);
  --shadow-glow: 0 0 20px rgba(59,130,246,0.3);

  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 400ms;
  --duration-slower: 600ms;

  --ease-out: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### Inter font
Add to index.html `<head>`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### Body/app canvas
Set `html, body, #root` to `background`, `text-primary`, `min-h-screen`, `font-sans`, and `text-sm` baseline.

---

## 2. MICRO-INTERACTION CATALOG

Every animated element below. trigger → effect → duration → easing.

| # | Element | Trigger | Effect | Duration | Easing | Reduced-motion path |
|---|---------|---------|--------|----------|--------|---------------------|
| 1 | Header logo + wordmark + toggle | App mount | Staggered fade-in + slight y lift | 400ms | ease-out-expo | Instant (no animation) |
| 2 | Dropzone card | Drag enter | Border glows accent, bg lifts to surface-2 | 150ms | ease-out | Border color change only (instant) |
| 3 | Dropzone card | Drag leave | Border returns, bg returns | 150ms | ease-out | Instant |
| 4 | Sheet selector dropdown | Open | Scale + opacity spring, chevron rotates 180° | spring (stiffness 300, damping 30) | spring | Instant show/hide |
| 5 | Mapping dropdown | Open | Scale + opacity spring | spring | spring | Instant show/hide |
| 6 | Configured badge | Mapping set | Scale-up entrance | 150ms | ease-out-expo | Instant appear |
| 7 | Conflict table row | Panel mount | Stagger per row, fade + y lift | 30ms stagger × row index, capped at 50 rows | ease-out-expo | All rows visible instantly |
| 8 | Keep/Overwrite choice | Mousedown | Button scale 0.98 | 150ms | ease-out | No scale change |
| 9 | Keep/Overwrite choice | Hover | Lift y -2 | 150ms | ease-out | No lift |
| 10 | Summary counter (Filled/Empty/Conflict) | Results appear | Count-up 0 → final value | 600ms | ease-out-expo | Number appears at final value instantly |
| 11 | Toast | Added | Slide-in from right (x:100→0) + fade + scale 0.95→1 | 300ms | ease-out-expo | Instant appear |
| 12 | Toast | Dismissed | Slide-out right + fade + scale | 300ms | ease-out-expo | Instant remove |
| 13 | Export button (XLSX/CSV/Copy) | Mousedown | Scale 0.98 | 150ms | ease-out | No scale change |
| 14 | Export button | Hover | Lift y -2, glow shadow | 150ms | ease-out | No lift |
| 15 | Copy button | Success | Checkmark morph (SVG path) | 200ms | ease-out-expo | Icon swaps instantly |
| 16 | CellWithOverflow modal | Open | Slide-up + fade + backdrop fade | 250ms | ease-out | Instant appear |
| 17 | CellWithOverflow modal | Close | Slide-down + fade | 250ms | ease-out | Instant remove |
| 18 | Long-cell expand | Click | Cross-fade | 150ms | ease-out | Instant |
| 19 | Empty state | Mount | Fade-in | 250ms | ease-out | Instant |
| 20 | Language toggle | Open | Scale + opacity spring | spring | spring | Instant show/hide |

No animation on data-critical paths that delay visibility of results (e.g., conflict table data renders immediately; only the reveal motion is staggered and capped).

---

## 3. REDUCED-MOTION HANDLING

Create `src/lib/useReducedMotion.ts`:

```ts
import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mql.matches);
    const handler = () => setReduced(mql.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);
  return reduced;
}
```

All `motion` components must guard animations with `reducedMotion ? {} : { ... }`. All CSS transitions/animations are zeroed by the `@media (prefers-reduced-motion: reduce)` block in styles.css. Focus rings and color state changes are retained under reduced motion.

---

## 4. ACCESSIBILITY CHECKLIST (verify each)

- [ ] WCAG AA contrast: text-primary on background/surface-1/surface-2 (verified in Design System Spec table)
- [ ] Visible focus ring in accent color on all interactive elements (`focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface-1`)
- [ ] Keyboard focus order unchanged (no tabindex reordering)
- [ ] `role="alert"` on error toasts, `role="status"` on others (already in Toast)
- [ ] `aria-label` on icon buttons (language toggle, dismiss, copy)
- [ ] `prefers-reduced-motion` honored everywhere motion appears (per catalog)
- [ ] All new i18n strings present in both `id` and `en` dictionaries

---

## 5. NEW I18N ENTRIES

Add to BOTH `id` and `en` dictionaries in src/lib/i18n.tsx:

- `appTitle`: id = "Monthly Reconciler", en = "Monthly Reconciler"

No other strings change. Existing strings reused unchanged.

---

## 6. COMPONENT-BY-COMPONENT INSTRUCTIONS

Restyle each file. Preserve all props, hooks, logic, and behavior. Only change className, add motion props, add Framer Motion wrappers where noted, and add new i18n keys.

### A. App.tsx (layout shell + header)
- Wrap app in dark canvas: `bg-background text-text-primary min-h-screen font-sans`.
- Add sticky top bar header: `fixed top-0 left-0 right-0 h-16 border-b border-border bg-surface-1/95 backdrop-blur z-40 flex items-center justify-between px-6`.
- Left: logo SVG (abstract workbook icon, accent color) + wordmark "Monthly Reconciler" using `t('appTitle')`, text-xl font-bold tracking-tight.
- Right: language toggle pill: `flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-surface-2 text-sm font-medium text-text-secondary focus:ring-2 focus:ring-accent` showing current lang ("ID" / "EN") + `t('languageToggle')`.
- Main content: `pt-20 px-6 pb-12 max-w-7xl mx-auto space-y-8`.
- Motion: staggered entrance on mount using `motion.div` variants for logo → wordmark → toggle (duration-slow, ease-out-expo), guarded by useReducedMotion.

### B. src/components/Dropzone.tsx
- Card: `bg-surface-1 border border-border rounded-lg p-4 shadow-sm` → on drag-over add `border-accent shadow-glow bg-surface-2`.
- Restyle hint text to `text-sm text-text-secondary`.
- File-loaded row: accent dot + `text-text-primary` filename + `text-text-muted` row count.
- Motion: entrance stagger for source card then target card (80ms delay), duration-slow ease-out-expo; drag-over glow via CSS class transition (150ms ease-out), guarded by useReducedMotion.
- Do not change onDrop/onFileSelect logic.

### C. src/components/SheetSelector.tsx
- Select wrapper: `relative`; select: `bg-surface-2 border border-border rounded-md px-3 py-2 text-sm text-text-primary focus:ring-2 focus:ring-accent focus:outline-none appearance-none`.
- Chevron SVG accent color, rotates on open.
- Motion: dropdown open scale + opacity spring (Framer Motion `AnimatePresence` + `motion.div`), guarded by useReducedMotion.

### D. src/components/MappingBar.tsx
- Each column picker: `bg-surface-2 border border-border rounded-md px-3 py-2 text-sm text-text-primary focus:ring-2 focus:ring-accent`.
- Configured badge: `inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-medium` with accent dot.
- Legend text: `text-xs text-text-muted tracking-tight`.
- Motion: dropdown open spring; badge scale-up entrance 150ms ease-out-expo; all guarded by useReducedMotion.

### E. src/components/ConflictPanel.tsx
- Table rows: `bg-surface-2 border-b border-border-subtle`.
- Keep button: `bg-accent text-text-primary`; Overwrite button: `bg-surface-2 border border-border text-text-secondary hover:bg-surface-3`.
- Conflict count badge: `bg-accent/10 text-accent border border-accent/20`.
- Diff cells: left accent bar `w-1 bg-accent` on incoming column.
- Motion: row stagger on mount capped at 50 rows (30ms stagger, ease-out-expo); choice button press scale 0.98 on mousedown; all guarded by useReducedMotion.

### F. src/components/PreviewTable.tsx + CellWithOverflow.tsx
- Header labels: `text-xs font-medium text-text-secondary uppercase tracking-tighter`.
- Row hover: `hover:bg-surface-3`.
- Sort-active column: accent underline.
- CellWithOverflow modal: backdrop `bg-black/60 backdrop-blur-sm`, panel `bg-surface-1 border border-border rounded-xl shadow-lg p-6`, value text mono `text-sm`, close button accent.
- Motion: row stagger on first paint capped at 50 visible rows (30ms stagger); modal slide-up + fade 250ms ease-out; long-cell expand cross-fade 150ms; all guarded by useReducedMotion.

### G. src/components/SummaryCounters.tsx
- Each counter: `bg-surface-2 border border-border rounded-md p-3` with accent dot indicator.
- Number: `text-2xl font-bold text-text-primary`; label: `text-xs text-text-muted`.
- Motion: animated count-up 0 → final value over 600ms ease-out-expo when results first appear, guarded by useReducedMotion (instant final value if reduced).

### H. src/components/ExportBar.tsx
- XLSX button: `bg-accent text-text-primary hover:bg-accent-hover hover:shadow-glow`.
- CSV / Copy buttons: `bg-surface-2 border border-border text-text-secondary hover:bg-surface-3 hover:text-text-primary`.
- All: `inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md focus:ring-2 focus:ring-accent focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed`.
- Motion: press scale 0.98 on mousedown; hover lift y -2; copy-success checkmark morph 200ms ease-out-expo; all guarded by useReducedMotion. Export spinner (`animate-spin`) unchanged.

### I. src/components/Toast.tsx
- Container: `fixed bottom-4 right-4 z-50 flex flex-col gap-2`.
- Toast: `relative pl-4 pr-4 py-3 rounded-lg shadow-lg bg-surface-1 border border-border flex items-center gap-3 min-w-[280px]`.
- Left accent bar colored by type (success/danger/warning/accent).
- Motion: slide-in from right x:100→0 + fade + scale 0.95→1 over 300ms ease-out-expo; exit reverse; `AnimatePresence mode="popLayout"`; all guarded by useReducedMotion.

---

## 7. MILESTONE M10 — VISUAL REDESIGN (numbered tasks)

1. Install `framer-motion` and add to package.json dependencies.
2. Extend `tailwind.config.js` with palette, spacing, typography, radius, shadow, motion tokens (exact values above).
3. Add CSS variables + reduced-motion media query to `src/styles.css`; add Inter font preconnect to `index.html`; set body/app canvas classes.
4. Create `src/lib/useReducedMotion.ts`.
5. Restyle App.tsx: dark canvas, sticky header with logo + wordmark + language toggle, main content shell; staggered mount entrance.
6. Restyle Dropzone.tsx: stage cards, drag-over glow, file-loaded state; entrance stagger.
7. Restyle SheetSelector.tsx: dark select, accent focus, rotating chevron; spring open.
8. Restyle MappingBar.tsx: dark pickers, configured badge, accent focus; spring open + badge scale-up.
9. Restyle ConflictPanel.tsx: dark table rows, accent keep button, conflict badge, diff accent bar; row stagger capped at 50.
10. Restyle PreviewTable.tsx + CellWithOverflow.tsx: dark headers, row hover, accent sort underline, dark modal; row stagger capped at 50; modal slide-up.
11. Restyle SummaryCounters.tsx: stat-card chips, accent dot; animated count-up.
12. Restyle ExportBar.tsx: accent primary button, surface secondary buttons, press scale, hover lift, checkmark morph.
13. Restyle Toast.tsx: dark toast stack, type-colored accent bar, slide-in/exit with popLayout.
14. Add `appTitle` to both i18n dictionaries; wire header wordmark to `t('appTitle')`.
15. Accessibility & reduced-motion pass: focus rings, contrast spot-check, keyboard order, reduced-motion guard on every motion component.
16. Regression QA: run `npm run test`, `npm run lint`, `npm run build`; manual regression checklist below.

---

## 8. UPDATED DEFINITION OF DONE (M10)

- [ ] Framer Motion installed; only new runtime dependency
- [ ] Tailwind config extended with all tokens (palette, spacing, typography, radius, shadow, motion)
- [ ] CSS variables defined in styles.css; Inter font loaded; body canvas dark
- [ ] useReducedMotion hook created and used by every motion component
- [ ] Sticky header with logo, wordmark (t('appTitle')), language toggle
- [ ] All 8 components restyled per Component Restyle Plan
- [ ] Micro-interaction catalog implemented (all 20 entries)
- [ ] Reduced-motion path verified: animations zeroed, focus/color states retained
- [ ] WCAG AA contrast maintained; visible accent focus rings on all interactive elements
- [ ] appTitle added to both id and en i18n dictionaries
- [ ] No behavior changes to parsing, matching, conflicts, filtering, sorting, export, copy, virtualization
- [ ] Bilingual toggle still works, defaults to Indonesian
- [ ] `npm run test` passes
- [ ] `npm run lint` passes
- [ ] `npm run build` passes
- [ ] No new console errors

---

## 9. REGRESSION QA CHECKLIST (run manually after implementation)

- [ ] Upload source and target files
- [ ] Map columns (source key, target key, source value, target fill)
- [ ] Review conflicts; toggle keep/overwrite; keep-all / overwrite-all
- [ ] Use "Show Empty Only" filter
- [ ] Export as XLSX (Path A fidelity)
- [ ] Export as CSV
- [ ] Copy Final Column
- [ ] Toggle language ID/EN (default Indonesian)
- [ ] Test with large file (1000+ rows) to verify virtualization + long-cell readability
- [ ] Confirm no visual change breaks data visibility or interaction

=== END OPENCODE PROMPT ===

=== COMMAND TO OPENCODE ===
Execute milestone M10 — Visual Redesign of the Monthly Reconciler SPA in this exact order: (1) tokens — install framer-motion, extend tailwind.config.js with the palette/spacing/typography/radius/shadow/motion tokens, add CSS variables and the prefers-reduced-motion block to styles.css, add the Inter font preconnect to index.html, and create src/lib/useReducedMotion.ts; (2) layout shell — restyle App.tsx with the dark canvas, sticky header (logo, wordmark via t('appTitle'), language toggle), and main content shell with staggered mount entrance; (3) per-stage restyle — restyle Dropzone, SheetSelector, MappingBar, ConflictPanel, PreviewTable + CellWithOverflow, SummaryCounters, ExportBar, and Toast exactly per the Component Restyle Plan, preserving all existing props, hooks, logic, and i18n strings (only appTitle is new, added to both id and en dictionaries); (4) micro-interactions — implement all 20 catalog entries with the specified durations, easings, and reduced-motion fallbacks, capping row staggers at 50 rows; (5) accessibility & reduced-motion pass — verify accent focus rings, WCAG AA contrast, unchanged keyboard focus order, and that every motion component guards with useReducedMotion; (6) regression check — run npm run test, npm run lint, and npm run build, and complete the manual regression QA checklist (upload/map/review conflicts/filter/export XLSX/export CSV/copy/toggle language/1000+ row virtualization). Verify each Definition of Done criterion and report back which pass and which, if any, fail. This is a visual-only redesign: no changes to parsing, matching, conflict resolution, filtering, sorting, export, copy-to-clipboard, virtualization, or the bilingual toggle.
=== END COMMAND TO OPENCODE ===
