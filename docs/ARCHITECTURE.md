# Architecture

## The dive state machine (`src/composables/useLayerDive.js`)

All navigation rules live in one composable; `App.vue` only feeds it
input (wheel / touch / keyboard, debounced to one step per gesture)
and bursts particles when a step succeeds.

State:

- `layerIndex` — current layer (0 Hero … 5 Contact)
- `workPair` — horizontal stop on the Work layer (0, 1, 2)
- `direction` — +1 diving, −1 surfacing (drives animation + particles)
- `isExpanded` — while true, all dive input is ignored

Transitions:

```
next():  if expanded → no-op
         if on Work and workPair < 2 → workPair++        (slide)
         else if layerIndex < 5     → layerIndex++       (dive)

prev():  if expanded → no-op
         if on Work and workPair > 0 → workPair--        (slide back)
         else if layerIndex > 0     → layerIndex--
              (landing back on Work sets workPair = 2, so the
               horizontal journey replays in reverse)
```

This gives the exact journey: Hero → About →
Work [Aura+Savoria → Savoria+Shopora → Shopora+Amora] →
Services → Process → Contact, fully reversible.

## Rendering layers

`LayerShell` wraps each section. Only the active layer is visible
(opacity/visibility), interactive (`pointer-events`, `inert`,
`aria-hidden` on the rest) and borderless. Becoming active animates
scale 0.92 → 1 with blur 14px → 0 over `$dive-duration`, so the layer
rises out of the deep; surfacing mirrors it. `prefers-reduced-motion`
removes the animation entirely.

## Particles (`useParticles.js` + `ParticleCanvas.vue`)

Pure maths, separated from canvas rendering so it is unit-testable:

- `createParticles(count)` — angle/radius/depth/size per particle
- `stepParticles(particles, velocity)` — depth advances with velocity;
  particles recycle past the camera; idle angular drift
- `projectParticle(...)` — screen position plus a radial streak whose
  length scales with |velocity| × depth: that streak *is* the motion
  blur. Direction flips the streak when surfacing.
- `decayVelocity` — eases a dive burst back to idle drift.

`ParticleCanvas` owns the rAF loop, DPR-capped resize, pointer parallax,
and watches the `burst` prop from App (incremented per successful step).

## Expand/collapse + scroll lock

Clicking a `CaseStudyCard` emits `expand(project)`. App stores the
project, calls `dive.setExpanded(true)` and `scrollLock.lock()`, and
renders `CaseStudyExpanded` — the box grown to fill the viewport with
its own `overflow-y: auto` + `overscroll-behavior: contain`. Three
independent guards keep the background frozen:

1. dive input ignored while expanded (`useLayerDive`),
2. body overflow locked (`useScrollLock`, restored exactly),
3. overscroll containment on the sheet itself.

Collapse (button / Escape) reverses all three and returns to the exact
pair/slot the user left. Hi-fi tiles open a lightbox inside the sheet;
Escape closes the lightbox first, then the box.

## Data flow

```
data/content.js ─┐
data/projects.js ┼→ layer components (props / direct import)
                 └→ useLayerDive (layer order, pair count)

App.vue ── wheel/touch/keys ─→ useLayerDive.next()/prev()
        └─ burst++ ───────────→ ParticleCanvas (motion blur)
WorkLayer ── expand(project) ─→ App ─→ CaseStudyExpanded + locks
```

Content is data, not markup: adding a case study or reordering layers
is a `src/data/` edit. Pair count derives from `projects.length - 1`.

## Scalability & extension points

- **Add a case study:** one object in `src/data/projects.js`. The Work
  track, pair stops (`projects.length - 1`), expanded sections and data
  tests all derive from it — zero component changes.
- **Add a layer:** one entry in `layers` (`src/data/content.js`), one
  component folder following the convention, one line in App's
  `layerComponents` map. Dive order follows the array.
- **Code-splitting:** Services/Process/Contact layers and
  `CaseStudyExpanded` are `defineAsyncComponent` lazy chunks, so the
  initial bundle stays small as content grows. Keep heavy/future
  features (galleries, video) behind async components the same way.
- **Images:** import real screenshots in `projects.js`; Vite content-
  hashes them for far-future caching. Add `loading="lazy"` on any
  below-the-fold imagery.
- **Styling at scale:** tokens/mixins are global (`src/styles/`),
  component SCSS is scoped and co-located — no global leakage, safe to
  delete a component folder wholesale.
- **Testing at scale:** specs are co-located, so coverage travels with
  the component; CI gates every change (lint, unit, build, audit, e2e).

## Why no GSAP?

The motion system is two CSS transitions (layer dive, track slide),
one keyframe (box expand) and a canvas loop. GSAP would add weight
without adding capability here; if scroll-scrubbed (rather than
stepped) motion is ever wanted, GSAP ScrollTrigger is the natural
upgrade path and `useLayerDive` is the seam to swap.
