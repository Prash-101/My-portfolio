# Prashant Shrestha — 3D Depth Portfolio (Vue 3 + SCSS)

A layer-diving portfolio: scrolling doesn't move a page down, it dives
**through** stacked layers in Z-space — Hero → About → Selected Work →
Services → Process → Contact — with particles streaking past the camera
in motion blur on every dive. The colour sinks with you: cold dark
navy surface water at the Hero, deepening layer by layer to a
near-black blue abyss with a bioluminescent cyan accent at Contact
(per-layer palette in `src/data/depthPalette.js`, interpolated
smoothly during dive and ascent; case-study cards keep their own
project palettes).

Built with **Vue 3 (Composition API, `<script setup>`)**, **Vite** and
**SCSS**. No animation library: the dive is CSS transitions driven by a
small state machine, and the particles are a hand-rolled canvas field —
deliberately lightweight for low-spec phones.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Unit tests (Vitest + Vue Test Utils) |
| `npm run test:watch` | Unit tests in watch mode |
| `npm run test:e2e` | End-to-end tests (Playwright, starts the dev server itself) |
| `npm run lint` | ESLint over `.js` and `.vue` files |

First e2e run only: `npx playwright install chromium` to fetch the browser.

## How the experience works

- **One layer at a time.** Layers are borderless and only the current
  layer is visible at rest — no frames, no background numbers, no depth
  tracker. Scrolling settles exactly onto the next layer, never between.
- **Particle motion blur.** A canvas particle field drifts at rest; each
  dive spikes its velocity so particles streak radially past the camera,
  then ease back. Pointer movement adds subtle parallax.
- **Work layer is a stacking deck.** One full-layout V2 case-study
  card is on top; each scroll raises the next card so it stacks on
  top of the previous one (covered cards scale back and peek at the
  top, like Portfolio V2 Selected Work). Only after the last card
  (Amora) is on top does the next scroll dive to Services.
  Scrolling up unstacks in reverse, then back to About.
- **Scrollable content finishes first.** If a layer's content overflows
  the viewport, wheel/swipe/keyboard scrolls that content to its end
  (or back to its top) before any gesture may change the layer
  (`useScrollChain`, with a momentum guard so one gesture never does
  both). The expanded case-study box and lightbox chain the same way.
- **Back to the surface ascends.** The Contact button animates up
  through every layer in reverse (Work unstacking included) at
  350ms/step with particle bursts; any scroll/tap/key interrupts it.
- **Case studies expand, they don't modal.** Clicking a block grows the
  box itself to fill the viewport; the full V2 process (research with
  personas/competitor snapshot/insights → pain points → ideate with
  chosen direction → user flow → wireframes → masonry hi-fi with real
  final screens, tap-to-enlarge → final design + design system,
  annotated screens, variants) scrolls inside it. Screen imagery lives
  in `src/assets/case-studies/<project>/*.webp`, cropped from the
  final-design boards. Collapse shrinks it back into its slot.
- **Background never scrolls.** While a box is expanded, dive input is
  locked, body scroll is frozen, and the sheet uses
  `overscroll-behavior: contain` — reading can't drag the layer behind.
- **Input:** mouse wheel, touch swipe, ↑/↓, PageUp/PageDown, Space,
  Home/End, plus prev/next arrows on the Work layer.
- **Accessibility:** inactive layers are `inert` + `aria-hidden`;
  `prefers-reduced-motion` disables dive/particle animation and switches
  layers instantly.

## Folder structure

```
prashant-portfolio-3d-depth-vue/
├── index.html                  # Vite entry
├── package.json
├── vite.config.js              # Vue plugin + @ alias → src/
├── vitest.config.js            # unit tests (jsdom, co-located specs)
├── playwright.config.js        # e2e tests (auto-starts dev server)
├── eslint.config.js
├── docs/
│   ├── ARCHITECTURE.md         # dive state machine, data flow
│   └── COMPONENTS.md           # component catalogue & props/emits
├── tests/
│   └── e2e/
│       └── portfolio.spec.js   # full dive journey, card stacking,
│                               # expand/collapse, scroll-lock, keyboard
└── src/
    ├── main.js                 # createApp + global SCSS
    ├── App.vue                 # composition root + dive input handling
    ├── App.scss
    ├── App.spec.js
    ├── assets/
    │   └── avatar.webp
    ├── styles/                 # GLOBAL SCSS (one folder, in src/)
    │   ├── _variables.scss     # design tokens: palette, type, motion
    │   ├── _mixins.scss        # breakpoints, eyebrow, panel, reduced-motion
    │   ├── _reset.scss
    │   ├── _typography.scss
    │   └── main.scss           # global entry, imported once in main.js
    ├── data/
    │   ├── projects.js         # 4 concept case studies, full process
    │   ├── content.js          # profile, skills, services, process, layers
    │   └── projects.spec.js
    ├── composables/
    │   ├── useLayerDive.js     # dive state machine (layers + work stack)
    │   ├── useLayerDive.spec.js
    │   ├── useParticles.js     # particle maths (pure, unit-tested)
    │   ├── useParticles.spec.js
    │   ├── useScrollLock.js    # body scroll freeze for expanded box
    │   └── useScrollLock.spec.js
    └── components/             # one folder per component:
        ├── BaseButton/         # reusable primitives: BaseButton, BaseChip,
        ├── BaseChip/           # BaseCard, SectionHeading, ProgressDots,
        ├── BaseCard/           # MasonryGrid, Lightbox, PersonaCard,
        ├── SectionHeading/     # PainPointList, FlowSteps, TokenSwatch
        ├── ProgressDots/
        ├── MasonryGrid/
        ├── Lightbox/
        ├── PersonaCard/
        ├── PainPointList/
        ├── FlowSteps/
        ├── TokenSwatch/
        ├── ParticleCanvas/     #   ComponentName.vue  (main file)
        │   ├── ParticleCanvas.vue
        │   ├── ParticleCanvas.scss
        │   ├── ParticleCanvas.spec.js
        │   └── index.js        #   barrel export
        ├── LayerShell/         # one depth layer, active-only visibility
        ├── HeroLayer/
        ├── AboutLayer/
        ├── WorkLayer/          # V2 stacking-deck of case-study cards
        ├── CaseStudyCard/      # one full-layout card in the stack
        ├── CaseStudyExpanded/  # the box expanded in place (not a modal)
        ├── ServicesLayer/
        ├── ProcessLayer/
        ├── ContactLayer/
        └── ScrollHint/
```

Every component follows the same pattern:
`components/ComponentName/{ComponentName.vue, ComponentName.scss, ComponentName.spec.js, index.js}`.
Component SCSS is scoped and imports global tokens explicitly:

```scss
@use '../../styles/variables' as *;
@use '../../styles/mixins' as *;
```

## Customising

- **Copy & content:** edit `src/data/content.js` (profile, skills,
  services, process, layer order) — no component changes needed.
- **Case studies:** edit/add entries in `src/data/projects.js`. The Work
  stack stops and expanded process sections all render from data.
  Projects are labelled **concept** (real work is under NDA) and carry no
  invented metrics — keep it that way.
- **Look & feel:** palette, type and dive timing are tokens in
  `src/styles/_variables.scss` (`$dive-duration`, `$dive-easing`, colours).
- **Particle density:** `count` prop on `<ParticleCanvas>` in `App.vue`
  (default 140, tuned for low-spec phones).
- **Profile portrait:** replace `src/assets/avatar.webp`.

## Push to GitHub

This folder is already a local Git repo with an initial commit.
To publish it under your own account:

1. Create an empty repository on GitHub (no README/.gitignore — this
   project already has them), e.g. `prashant-portfolio-3d-depth`.
2. Then, from this folder:

```bash
git remote add origin https://github.com/<your-username>/prashant-portfolio-3d-depth.git
git branch -M main
git push -u origin main
```

(SSH alternative: `git@github.com:<your-username>/prashant-portfolio-3d-depth.git`.)

After the first push, CI (`.github/workflows/ci.yml`) runs lint, unit
tests, build, `npm audit` and Playwright e2e on every push/PR, and
Dependabot opens weekly dependency-update PRs. Recommended repo
settings: branch protection on `main` (require PR + passing CI) and
2FA/passkey on your GitHub account.

## Scalability

- **Data-driven content:** a new case study is one entry in
  `src/data/projects.js` — stack stops and the expanded
  process sections derive from data. Copy changes live in
  `src/data/content.js`. Adding a layer = one entry in `layers` plus
  one component folder.
- **Modular components:** one folder per component
  (`.vue` + `.scss` + co-located `.spec.js` + barrel `index.js`);
  shared logic in composables (`useLayerDive`, `useParticles`,
  `useScrollLock`), each unit-tested in isolation.
- **Code-splitting:** deeper layers and the expanded case-study box are
  `defineAsyncComponent` lazy chunks — first paint ships Hero/About/Work
  only. Vite splits automatically; check chunk sizes in build output.
- **Extension points:** swap the dive for scroll-scrubbed motion at the
  `useLayerDive` seam (e.g. GSAP ScrollTrigger); add real project imagery
  by importing images in `projects.js` (Vite hashes + lazy-loads them);
  add a layer component following the folder convention and register it
  in `App.vue`'s `layerComponents` map. See `docs/ARCHITECTURE.md`.

## Security

Static by architecture: no backend, forms, accounts, keys, analytics
or storage — nothing to breach, no user data to leak. CSP + security
headers ship in `public/_headers` (Netlify/Cloudflare) and
`vercel.json`; no `v-html` anywhere; external links use
`rel="noopener noreferrer"`; dependencies are lockfile-pinned and
audited in CI. Full posture and residual risks: [SECURITY.md](SECURITY.md).

## Deployment

`npm run build` outputs a static `dist/` — deploy it to any static host
(Netlify, Vercel, GitHub Pages, Cloudflare Pages). No server, no env vars.
Fonts load from Fontshare with system fallbacks, so the site still works
offline of the font CDN.

## Testing notes

- **Unit** (`npm test`): dive state machine transitions (including the
  stack-then-dive rule and expanded lock), particle maths, scroll
  lock, data integrity, and every component's rendering/emits.
- **E2E** (`npm run test:e2e`): real browser journey — dive to Contact,
  card stacking and unstacking, expand → internal scroll → collapse
  with the background layer provably unchanged, keyboard navigation.
  Runs on desktop Chrome and Pixel 7 emulation.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and
[docs/COMPONENTS.md](docs/COMPONENTS.md) for the deep dive.
