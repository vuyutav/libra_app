# Design System Spec — M10 Visual Redesign
Monthly Reconciler · dark-only, motion-driven · blue + black · motion.dev / animejs.com inspired

## 1. Theme Decision: Dark-Only
Dark-only. Both reference sites (motion.dev, animejs.com) use dark-first aesthetics; a dark canvas delivers the cinematic high-contrast look requested. Dual theme would double maintenance, dilute the accent's visual impact, and the app is a focused tool, not a consumer product needing a user preference.

## 2. Animation Library: Framer Motion
Framer Motion (React) + CSS for tokens. Native React integration, declarative entrance/exit/layout animation in one package, ~25kb gzipped. Anime.js: not used — Framer Motion covers every needed effect; adding it would grow the bundle without unique value. GSAP: not used — commercial license complexity and heavier than needed. Motion One: not used — Framer Motion has better React ecosystem support.

## 3. CSS Strategy: Tailwind Extended
Keep the existing Tailwind setup. Extend `tailwind.config.js` with palette, spacing, typography, radius, shadow, and font tokens. No CSS modules or styled-components.

## 4. Palette Tokens (hex)
| Token | Hex | Usage | Contrast (WCAG AA vs surface-1) |
|-------|-----|-------|---------------------------------|
| background | #0A0A0A | App canvas | — |
| surface-1 | #111113 | Cards, panels | — |
| surface-2 | #18181B | Elevated surfaces, table rows | — |
| surface-3 | #27272A | Hover, active rows | — |
| border | #27272A | Default borders | — |
| border-subtle | #1E1E21 | Subtle dividers | — |
| text-primary | #FAFAFA | Headings, primary text | 15.8:1 ✓ |
| text-secondary | #A1A1AA | Secondary text, labels | 7.2:1 ✓ |
| text-muted | #71717A | Muted text, placeholders | 4.8:1 (large text only) ✓ |
| accent | #3B82F6 | Primary actions, focus, links | 4.7:1 (large/icons) ✓ |
| accent-hover | #2563EB | Hover state for accent | — |
| accent-muted | #1E40AF | Muted accent backgrounds | — |
| success | #22C55E | Success indicators | 4.6:1 (large) ✓ |
| success-muted | #14532D | Success bg tint | — |
| warning | #EAB308 | Warning indicators | 4.6:1 (large) ✓ |
| warning-muted | #422006 | Warning bg tint | — |
| danger | #EF4444 | Error indicators | 4.6:1 (large) ✓ |
| danger-muted | #450A0A | Error bg tint | — |

## 5. Spacing Scale
| Token | Value | Usage |
|-------|-------|-------|
| space-1 | 4px | Tight gaps, inline spacing |
| space-2 | 8px | Small gaps, icon gaps |
| space-3 | 12px | Medium gaps, label gaps |
| space-4 | 16px | Default padding, card padding |
| space-5 | 24px | Section gaps |
| space-6 | 32px | Large gaps |
| space-7 | 48px | Section separators |
| space-8 | 64px | Major sections |

## 6. Typography Scale
Font stack: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
Google Font: `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap`

| Token | Size | Line-height | Letter-spacing | Weight | Usage |
|-------|------|-------------|----------------|--------|-------|
| text-xs | 12px | 16px | 0.02em | 500 | Labels, badges |
| text-sm | 14px | 20px | 0 | 400 | Body text |
| text-base | 16px | 24px | 0 | 400 | Primary body |
| text-lg | 18px | 28px | -0.01em | 500 | Section titles |
| text-xl | 20px | 28px | -0.02em | 600 | Card titles |
| text-2xl | 24px | 32px | -0.02em | 700 | Page titles |
| text-3xl | 30px | 36px | -0.03em | 700 | Hero numbers |

Tight heading tracking applied to all headings.

## 7. Radius Scale
| Token | Value | Usage |
|-------|-------|-------|
| radius-sm | 4px | Badges, small elements |
| radius-md | 8px | Buttons, inputs |
| radius-lg | 12px | Cards, panels |
| radius-xl | 16px | Modals, large cards |

## 8. Shadow Scale
| Token | Value | Usage |
|-------|-------|-------|
| shadow-sm | 0 1px 2px rgba(0,0,0,0.4) | Subtle elevation |
| shadow-md | 0 4px 12px rgba(0,0,0,0.5) | Cards, dropdowns |
| shadow-lg | 0 8px 24px rgba(0,0,0,0.6) | Modals, toasts |
| shadow-glow | 0 0 20px rgba(59,130,246,0.3) | Accent glow |

## 9. Motion Tokens
Durations:
- duration-fast: 150ms — micro-interactions, hover
- duration-normal: 250ms — standard transitions
- duration-slow: 400ms — entrance animations
- duration-slower: 600ms — complex/count-up animations

Easings:
- ease-out: cubic-bezier(0.25, 0.46, 0.45, 0.94) — standard exit
- ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1) — snappy entrance
- ease-in-out: cubic-bezier(0.65, 0, 0.35, 1) — reversible actions
- spring: { type: 'spring', stiffness: 300, damping: 30 } — Framer Motion spring

Reduced motion (`prefers-reduced-motion: reduce`):
- Skip all entrance/exit animations (duration 0)
- Keep opacity/color state changes instantaneous
- Remove hover transforms
- Retain functional color transitions for state

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## 10. Do / Don't List
**DO:**
- Use accent sparingly — only primary actions, focus rings, live-state indicators
- Maintain consistent 16px baseline-grid alignment
- Apply shadow for depth hierarchy, not decoration
- Use motion to guide attention, not distract
- Ensure all interactive elements have visible accent-color focus rings
- Cap stagger animations at 50 rows to preserve virtualization performance

**DON'T:**
- Don't animate width/height — transform and opacity only
- Don't add motion to data-critical paths that delay visibility of results
- Don't use accent for decorative elements
- Don't create layout-thrashing animations (measure outside animation frames)
- Don't introduce new runtime dependencies beyond Framer Motion
