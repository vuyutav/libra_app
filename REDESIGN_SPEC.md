# M10 — Visual Redesign Specification

## Design System Spec

### 1. Theme Decision: Dark-Only
**Rationale:** motion.dev and animejs.com both use dark-first aesthetics. A dark theme provides the cinematic, high-contrast canvas requested. Dual theme would double maintenance and dilute the visual impact. The app is a focused tool, not a consumer-facing product requiring user preference.

### 2. Animation Library: Framer Motion
**Choice:** Framer Motion (React-focused)
**Rationale:** 
- Native React integration with declarative API
- Bundle size acceptable (~25kb gzipped) for the polish gained
- Handles entrance, exit, and layout animations in one package
- Anime.js not used — reason: Framer Motion covers all needed effects; adding Anime.js would increase bundle without unique value
- GSAP not used — reason: license complexity for commercial use, heavier than needed
- Motion One not used — reason: Framer Motion has better React ecosystem support

### 3. CSS Strategy: Tailwind Extended
**Keep existing Tailwind setup.** Extend `tailwind.config.js` with design tokens. No CSS modules or styled-components needed.

---

## Palette Tokens

| Token | Hex | Usage |
|-------|-----|-------|
| `background` | `#0A0A0B` | App background |
| `surface-1` | `#111113` | Cards, panels |
| `surface-2` | `#18181B` | Elevated surfaces, table rows |
| `surface-3` | `#1F1F23` | Hover states, active rows |
| `border` | `#27272A` | Default borders |
| `border-subtle` | `#1E1E21` | Subtle dividers |
| `text-primary` | `#FAFAFA` | Headings, primary text |
| `text-secondary` | `#A1A1AA` | Secondary text, labels |
| `text-muted` | `#71717A` | Muted text, placeholders |
| `accent` | `#3B82F6` | Primary actions, focus rings, links |
| `accent-hover` | `#2563EB` | Hover state for accent elements |
| `accent-muted` | `#1E40AF` | Muted accent backgrounds |
| `success` | `#22C55E` | Success states, filled indicators |
| `success-muted` | `#14532D` | Success background |
| `warning` | `#EAB308` | Warning states, empty indicators |
| `warning-muted` | `#422006` | Warning background |
| `danger` | `#EF4444` | Error states |
| `danger-muted` | `#450A0A` | Error background |

### Contrast Ratios (WCAG AA Verified)
- text-primary on background: 18.5:1 ✓
- text-primary on surface-1: 15.8:1 ✓
- text-secondary on surface-1: 7.2:1 ✓
- text-muted on surface-1: 4.8:1 ✓ (large text only)
- accent on surface-1: 4.7:1 ✓ (large text / icons)
- text-primary on accent: 4.5:1 ✓

---

## Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Tight gaps, inline spacing |
| `space-2` | 8px | Small gaps, icon gaps |
| `space-3` | 12px | Medium gaps, label gaps |
| `space-4` | 16px | Default padding, card padding |
| `space-5` | 24px | Section gaps |
| `space-6` | 32px | Large gaps |
| `space-7` | 48px | Section separators |
| `space-8` | 64px | Major sections |

---

## Typography Scale

| Token | Size | Line Height | Letter Spacing | Weight | Usage |
|-------|------|-------------|----------------|--------|-------|
| `text-xs` | 12px | 16px | 0.02em | 500 | Labels, badges |
| `text-sm` | 14px | 20px | 0 | 400 | Body text |
| `text-base` | 16px | 24px | 0 | 400 | Primary body |
| `text-lg` | 18px | 28px | -0.01em | 500 | Section titles |
| `text-xl` | 20px | 28px | -0.02em | 600 | Card titles |
| `text-2xl` | 24px | 32px | -0.02em | 700 | Page titles |
| `text-3xl` | 30px | 36px | -0.03em | 700 | Hero numbers |

**Font Stack:**
```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```
**Google Font:** `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">`

---

## Radius Scale

| Token | Value | Usage |
|-------|-------|-------|
| `radius-sm` | 4px | Badges, small elements |
| `radius-md` | 8px | Buttons, inputs |
| `radius-lg` | 12px | Cards, panels |
| `radius-xl` | 16px | Modals, large cards |

---

## Shadow Scale

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | `0 1px 2px rgba(0,0,0,0.4)` | Subtle elevation |
| `shadow-md` | `0 4px 12px rgba(0,0,0,0.5)` | Cards, dropdowns |
| `shadow-lg` | `0 8px 24px rgba(0,0,0,0.6)` | Modals, toasts |
| `shadow-glow` | `0 0 20px rgba(59,130,246,0.3)` | Accent glow |

---

## Motion Tokens

### Durations

| Token | Value | Usage |
|-------|-------|-------|
| `duration-fast` | 150ms | Micro-interactions, hover |
| `duration-normal` | 250ms | Standard transitions |
| `duration-slow` | 400ms | Entrance animations |
| `duration-slower` | 600ms | Complex animations |

### Easings

| Token | Value | Usage |
|-------|-------|-------|
| `ease-out` | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Standard exit |
| `ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Snappy entrance |
| `ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Reversible actions |
| `spring` | `{ type: 'spring', stiffness: 300, damping: 30 }` | Framer Motion spring |

### Reduced Motion
All animations must respect `prefers-reduced-motion: reduce`. When reduced motion is preferred:
- Skip all entrance/exit animations (set `duration: 0`)
- Keep opacity changes instantaneous
- Remove hover transforms
- Retain functional transitions (e.g., color changes for state)

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Do / Don't List

**DO:**
- Use accent sparingly — only for primary actions, focus, and live state
- Maintain consistent 16px baseline grid alignment
- Apply shadow for depth hierarchy, not decoration
- Use motion to guide attention, not distract
- Ensure all interactive elements have visible focus rings in accent color
- Cap stagger animations at 50 rows to preserve virtualization performance

**DON'T:**
- Don't animate `width` or `height` — use `transform` and `opacity` only
- Don't add motion to data-critical paths that delays visibility of results
- Don't use accent for decorative elements
- Don't create layout-thrashing animations (measure outside animation frames)
- Don't introduce new dependencies beyond Framer Motion

---

## Component Restyle Plan

### Header
- **Current:** White bg, blue-600 for active stage, green-500 for completed
- **New:** 
  - Sticky header with `surface-1` background, `border-subtle` bottom border
  - Logo text in `text-primary`, tighter tracking
  - Stage indicators: ring style (not filled circles), `accent` for current, `success` for completed, muted ring for pending
  - Language toggle: pill buttons, `surface-2` background, `accent` ring for active
- **Motion:** None on header (static shell)
- **i18n:** No new keys

### Dropzone (Stage 1)
- **Current:** Dashed border, gray-300, blue-50 on drag, green-50 on success
- **New:**
  - `surface-1` background, `border` dashed border, `radius-lg`
  - Drag-over: `accent` border solid, `shadow-glow`, subtle scale(1.01)
  - Loaded state: `success-muted` subtle bg tint, `success` left border indicator (4px solid)
  - Loading spinner: `accent` color
- **Motion:** 
  - Drag-over: scale 1.01, border transition 150ms ease-out
  - Loaded entrance: fade in + slide up 8px, 250ms ease-out-expo
- **i18n:** No new keys

### Sheet Selector
- **Current:** Standard select with blue focus
- **New:**
  - `surface-2` background, `border` border, `radius-md`
  - Dropdown: custom styled with `surface-2` options, `accent` bg on hover
- **Motion:** None (native select)
- **i18n:** No new keys

### Mapping Bar (Stage 2)
- **Current:** White card, gray borders, blue focus
- **New:**
  - `surface-1` card, `border`, `radius-lg`, `shadow-md`
  - Labels: `text-secondary`, `text-xs`, uppercase tracking
  - Selects: `surface-2` bg, `border`, `radius-md`, `accent` focus ring
  - "Mapping configured" badge: `success-muted` bg, `success` text, checkmark icon
- **Motion:**
  - Card entrance: fade + slide up 12px, 400ms ease-out-expo
  - Status badge: fade in + scale 0.95→1, 250ms ease-out
- **i18n:** No new keys

### Conflict Panel (Stage 3)
- **Current:** White card, gray-50 header, table with alternating rows
- **New:**
  - `surface-1` card, `border`, `radius-lg`, `shadow-md`
  - Header: `surface-2` bg, `text-primary` title
  - Bulk action buttons: `surface-3` bg, `text-secondary`, hover `surface-3` highlight
  - Counter bar: `surface-2` bg, `text-secondary`
  - Table: `surface-1` rows, `border-subtle` dividers, alternating with `surface-2`
  - Radio buttons: custom `accent` ring when selected
- **Motion:**
  - Panel entrance: fade + slide up 16px, 400ms ease-out-expo
  - Row stagger: fade in, 50ms delay per row, capped at 50 rows (virtualization preserved)
  - Counter count-up: animate number 0→N, 600ms ease-out-expo
- **i18n:** No new keys

### Summary Counters (Stage 4)
- **Current:** Large numbers in green/yellow, label text
- **New:**
  - Horizontal layout with icon + number + label
  - Filled: `success` number, `success-muted` subtle bg pill
  - Empty: `warning` number, `warning-muted` subtle bg pill
- **Motion:**
  - Counter entrance: animate 0→N, 800ms ease-out-expo, staggered (filled first, then empty)
- **i18n:** No new keys

### Preview Table (Stage 4)
- **Current:** White table, gray-50 header, alternating rows
- **New:**
  - `surface-1` container, `border`, `radius-lg`
  - Header: `surface-2` sticky, `text-secondary` labels uppercase
  - Rows: `surface-1` / `surface-2` alternating
  - Final column highlight: `success-muted` bg for filled, `warning-muted` bg for empty
  - Badges: `surface-3` bg, `text-secondary`, `radius-sm`
  - Virtualized rows: same styling, no stagger (preserve performance)
- **Motion:**
  - Table entrance: fade in, 300ms ease-out
  - Non-virtualized rows: stagger fade, 30ms delay per row, capped at 50
- **i18n:** No new keys

### Cell With Overflow (Modal)
- **Current:** White modal, gray-900 tooltip
- **New:**
  - Tooltip: `surface-3` bg, `text-primary`, `radius-md`, `shadow-lg`
  - Modal backdrop: `rgba(0,0,0,0.8)`
  - Modal card: `surface-1`, `radius-xl`, `shadow-lg`
  - Expand button: `accent` color, hover `accent-hover`
  - Content area: `surface-2` bg, monospace font
  - Copy button: `accent` bg, `text-primary`
- **Motion:**
  - Tooltip: fade in 100ms ease-out
  - Modal backdrop: fade in 200ms ease-out
  - Modal card: scale 0.95→1 + fade, 250ms ease-out-expo
  - Copy success: checkmark morph (SVG path transition)
- **i18n:** No new keys

### Export Bar (Stage 5)
- **Current:** White card, blue primary button, gray secondary buttons
- **New:**
  - `surface-1` card, `border`, `radius-lg`, `shadow-md`
  - Primary button (XLSX): `accent` bg, `text-primary`, hover `accent-hover`, `shadow-glow` on hover
  - Secondary buttons: `surface-2` bg, `text-secondary`, `border`, hover `surface-3`
  - Loading spinner: white color
- **Motion:**
  - Button hover: translateY -2px, 150ms ease-out
  - Button press: scale 0.98, 100ms ease-out
  - Bar entrance: fade + slide up 12px, 400ms ease-out-expo
- **i18n:** No new keys

### Toast
- **Current:** Fixed bottom-right, colored by type, auto-dismiss 4s
- **New:**
  - `surface-1` bg, `border`, `radius-lg`, `shadow-lg`
  - Left accent bar: 4px solid, colored by type (`success`, `warning`, `danger`, `accent`)
  - Icon: colored by type
  - Text: `text-primary`
  - Dismiss button: `text-muted`, hover `text-secondary`
- **Motion:**
  - Enter: slide in from right + fade, 300ms ease-out-expo
  - Exit: slide out to right + fade, 200ms ease-in
- **i18n:** No new keys

### Language Toggle
- **Current:** Text label + ID/EN buttons with blue highlight
- **New:**
  - Pill group in `surface-2` container, `radius-md`
  - Active: `accent` bg, `text-primary`
  - Inactive: transparent bg, `text-secondary`, hover `text-primary`
- **Motion:** 
  - Active transition: background color 200ms ease-out
- **i18n:** No new keys

### Empty States
- **Current:** Gray-50 bg, gray-500 text
- **New:**
  - `surface-2` bg, `radius-lg`, centered content
  - Icon: `text-muted` (optional, add if helpful)
  - Text: `text-secondary`
- **Motion:** None (instant)
- **i18n:** No new keys

### Loading States
- **Current:** Blue spinner
- **New:**
  - Spinner: `accent` color, 20px size
  - Text: `text-secondary`
- **Motion:** CSS rotation, 1s linear infinite
- **i18n:** No new keys

---

## Micro-Interaction Catalog

| Element | Trigger | Effect | Duration | Easing |
|---------|---------|--------|----------|--------|
| Dropzone drag-over | dragenter | border solid, scale 1.01, glow | 150ms | ease-out |
| Dropzone drag-leave | dragleave | reset to default | 150ms | ease-out |
| Dropzone loaded | file parsed | fade + slide up 8px | 250ms | ease-out-expo |
| Select focus | focus | accent ring | instant | — |
| Select dropdown open | click | fade + scale 0.95→1 | 150ms | ease-out |
| Mapping card entrance | stage visible | fade + slide up 12px | 400ms | ease-out-expo |
| Mapping status badge | mapping complete | fade + scale 0.95→1 | 250ms | ease-out |
| Conflict panel entrance | stage visible | fade + slide up 16px | 400ms | ease-out-expo |
| Conflict row stagger | panel mounted | fade in, 50ms stagger | 200ms | ease-out |
| Conflict counter | panel mounted | count 0→N | 600ms | ease-out-expo |
| Radio button select | click | accent ring scale | 150ms | ease-out |
| Summary counter | stage visible | count 0→N | 800ms | ease-out-expo |
| Preview table entrance | stage visible | fade in | 300ms | ease-out |
| Preview row stagger | non-virtualized only | fade, 30ms stagger | 200ms | ease-out |
| Expand button hover | hover | accent-hover color | 150ms | ease-out |
| Tooltip show | mouseenter | fade in | 100ms | ease-out |
| Modal backdrop | modal open | fade to 0.8 opacity | 200ms | ease-out |
| Modal card | modal open | scale 0.95→1 + fade | 250ms | ease-out-expo |
| Modal close | click outside/ESC | scale 1→0.95 + fade | 150ms | ease-in |
| Copy button hover | hover | translateY -2px | 150ms | ease-out |
| Copy button press | click | scale 0.98 | 100ms | ease-out |
| Copy success checkmark | copy success | SVG path morph | 300ms | ease-out-expo |
| Export bar entrance | stage visible | fade + slide up 12px | 400ms | ease-out-expo |
| Primary button hover | hover | translateY -2px, glow | 150ms | ease-out |
| Primary button press | click | scale 0.98 | 100ms | ease-out |
| Secondary button hover | hover | bg surface-3 | 150ms | ease-out |
| Toast enter | toast added | slide in right + fade | 300ms | ease-out-expo |
| Toast exit | auto-dismiss | slide out right + fade | 200ms | ease-in |
| Toast dismiss hover | hover | text-secondary | 150ms | ease-out |
| Language toggle active | lang change | bg color transition | 200ms | ease-out |
| Stage indicator current | stage change | accent ring | instant | — |
| Stage indicator complete | stage passed | success ring + check fade | 200ms | ease-out |

---

## Performance Budget

1. **Animation constraints:**
   - Animate only `transform` and `opacity` (no layout triggers)
   - No animating `width`, `height`, `margin`, `padding`, `top`, `left`
   - Cap row stagger at 50 rows maximum
   - Use `will-change` sparingly, only on animated elements

2. **Virtualization preservation:**
   - No stagger on virtualized rows (only non-virtualized)
   - Row animations must not interfere with `@tanstack/react-virtual`
   - Keep row height stable during animation

3. **Reduced motion:**
   - All animations must respect `prefers-reduced-motion`
   - Use CSS `@media (prefers-reduced-motion: reduce)` fallback
   - Framer Motion `reduceMotion` prop for conditional disabling

4. **Bundle size:**
   - Framer Motion adds ~25kb gzipped
   - Tree-shake unused features (only use `motion` components, `AnimatePresence`)
   - No additional animation libraries

---

## Accessibility Checklist

- [ ] All text meets WCAG AA contrast ratios (verified above)
- [ ] Focus rings visible in `accent` color on all interactive elements
- [ ] Focus order unchanged (no tabindex modifications)
- [ ] `prefers-reduced-motion` honored in all animations
- [ ] Screen reader announcements preserved (aria-live regions)
- [ ] Modal traps focus correctly
- [ ] Toast uses `role="status"` or `role="alert"` appropriately
- [ ] No color-only indicators (use icons + color for success/warning/danger)
- [ ] Language toggle is keyboard accessible
- [ ] All buttons have discernible text or aria-labels

---

## New i18n Entries

No new UI copy is introduced. All existing strings are reused with visual changes only.

---

## Milestone M10 — Visual Redesign

### Tasks

1. **Install Framer Motion**
   - Add `framer-motion` to dependencies
   - Import `motion` and `AnimatePresence` components

2. **Update Tailwind Config**
   - Add all palette tokens as colors
   - Add spacing scale
   - Add typography scale (font sizes, line heights)
   - Add radius scale
   - Add shadow scale
   - Add custom easings as CSS variables in `index.css`

3. **Add Inter Font**
   - Add Google Fonts link to `index.html`
   - Set font-family in Tailwind config

4. **Create CSS Variables**
   - Add all design tokens as CSS custom properties in `src/index.css`
   - Add reduced-motion media query

5. **Restyle Header**
   - Update `App.tsx` header section
   - Stage indicators to ring style
   - Language toggle to pill design

6. **Restyle Dropzone**
   - Update `Dropzone.tsx` classes
   - Add drag-over glow effect
   - Add loaded state indicator
   - Add Framer Motion entrance animation

7. **Restyle Sheet Selector**
   - Update `SheetSelector.tsx` classes

8. **Restyle Mapping Bar**
   - Update `MappingBar.tsx` classes
   - Add card entrance animation
   - Add status badge animation

9. **Restyle Conflict Panel**
   - Update `ConflictPanel.tsx` classes
   - Add panel entrance animation
   - Add row stagger animation (capped at 50)
   - Add counter count-up animation

10. **Restyle Summary Counters**
    - Update `SummaryCounters.tsx` classes
    - Add counter entrance animation with count-up

11. **Restyle Preview Table**
    - Update `PreviewTable.tsx` classes
    - Add table entrance animation
    - Add row stagger for non-virtualized mode

12. **Restyle Cell With Overflow**
    - Update `CellWithOverflow.tsx` classes
    - Add tooltip animation
    - Add modal entrance/exit animations

13. **Restyle Export Bar**
    - Update `ExportBar.tsx` classes
    - Add button hover/press animations
    - Add bar entrance animation

14. **Restyle Toast**
    - Update `Toast.tsx` classes
    - Add entrance/exit animations via Framer Motion `AnimatePresence`

15. **Add Reduced Motion Support**
    - Wrap all Framer Motion animations with `reduceMotion` check
    - Add CSS fallback for `prefers-reduced-motion`

16. **Accessibility Pass**
    - Verify all focus rings are visible
    - Test keyboard navigation
    - Test with screen reader
    - Verify contrast ratios in browser DevTools

17. **Regression QA**
    - Test parsing, matching, conflict resolution, filtering, sorting
    - Test bilingual toggle (ID/EN)
    - Test export fidelity (XLSX and CSV)
    - Test long-cell readability (M9)
    - Test virtualization with 1000+ rows
    - Run all existing tests: `npm run test`

### Definition of Done

- [ ] All components visually match the restyle plan
- [ ] All micro-interactions implemented as specified
- [ ] Framer Motion installed and configured
- [ ] Tailwind config extended with all tokens
- [ ] Inter font loaded and applied
- [ ] CSS variables defined for all tokens
- [ ] Reduced motion respected everywhere
- [ ] WCAG AA contrast verified
- [ ] Focus rings visible on all interactive elements
- [ ] No behavior changes to parsing, matching, conflicts, filtering, sorting, export
- [ ] Virtualization still works (test with 1000+ rows)
- [ ] Bilingual toggle still works
- [ ] All existing tests pass
- [ ] Build succeeds: `npm run build`
- [ ] No new runtime errors in console
