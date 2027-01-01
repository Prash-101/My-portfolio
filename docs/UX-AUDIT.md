# UX/UI Audit — 2027-01-01

Audited all six layers, the Work stacking deck and the expanded case
study on mobile (Pixel 7) and desktop, against standard practice:
visual hierarchy, spacing system, typography, WCAG contrast, touch
targets, consistency, affordances, feedback, cognitive load, Gestalt
grouping, F-pattern scanning, mobile-first layout, accessibility
(focus, ARIA, reduced motion) and perceived performance. Deep-sea
identity, stacking, swim particles, layer nav, content facts and
concept labels preserved throughout.

## Already strong (verified, unchanged)

- **Contrast:** every palette stop passes WCAG AA for normal text —
  text 10.3–16.8:1, muted 7.5–10.4:1, faint 4.5–6.0:1, accent
  6.0–11.2:1 against the layer background centre.
- **Hierarchy:** eyebrow → display heading → lede → content reads in
  one F-pattern sweep per layer; one accent colour, one CTA per layer.
- **Accessibility base:** visible `:focus-visible` rings, ARIA labels
  and `aria-current` on the nav, reduced-motion fallbacks, no
  horizontal overflow at either viewport.
- **Spacing/type systems:** 4px spacing scale and a consistent
  display/body/mono type system were already in place.

## Findings → fixes implemented

1. **Nav label overlapped content (major).** The always-visible
   current-layer pill sat on top of the hero name, the Work card and
   Service cards on mobile. → Label hidden on mobile (the eyebrow
   already names the layer; label still appears on keyboard focus),
   kept on desktop where the rail padding clears it.
2. **Touch targets below 44px.** Nav dots 34–36px, Work arrows 42px,
   "Read case study" 35–43px tall, ghost/back links ~30px. → All
   interactive targets now ≥44px (nav 44, arrows 48, read 48,
   ghost/back 44). Verified by measurement: zero sub-44 targets.
3. **Type below readable minimum.** Real labels at 8–11px (concept
   pill 8px, eyebrows 11px, expanded-case-study labels 10px,
   severity 10px, collage text 10–11px). → Minimum 11px for labels,
   12px for eyebrows/collage text. Remaining 10px is only the
   concept pill and decorative mock-UI inside collage tiles.
4. **Position feedback hidden in Work deck.** The `1 / 4` counter
   sat below the deck, off-screen on mobile. → Moved beside the
   arrows with `aria-live="polite"`.
5. **Hero stats orphan wrap (mobile).** Flex wrap left "6 crafts"
   alone on a second row — broken Gestalt grouping. → Even 3-column
   grid, smaller stat numerals, labels wrap inside their column.
6. **Services cards cramped on mobile.** 13.5px/1.55 copy in narrow
   2-column cards. → 14px/1.6 body, tighter card padding, 18px
   titles with 1.2 line-height.
7. **Disabled state too faint / no cursor cue.** → Disabled opacity
   .28 → .38 plus `cursor: not-allowed`; inactive nav pips more
   visible (alpha .22 → .38) so the rail reads as interactive.

## Deliberately kept

- Hero stats stay left-aligned under the centred hero (owner's
  earlier direction: centre down to the Dive button only).
- Collage tile micro-type inside phone/mock screens is decorative
  imagery, not reading content.
- Layer-dive navigation instead of a conventional scroll page is the
  product identity; nav rail + arrows + keyboard keep it operable.
