# Component catalogue

Convention: `src/components/Name/{Name.vue, Name.scss, Name.spec.js, index.js}`.
Styles are scoped; global tokens/mixins come from `src/styles/`.

## Reusable primitives

Small, props-driven, slot-based building blocks. Layers and case studies
are composed from these — no duplicated button/chip/heading styles anywhere.

| Component | Purpose | Props | Usage |
|---|---|---|---|
| `BaseButton` | The one button style | `variant`: `pill` \| `icon` \| `ghost` | `<BaseButton variant="icon" aria-label="Next" @click="next">→</BaseButton>` |
| `BaseChip` | Pill label (skills, deliverables) | `tone`: `soft` \| `outline` | `<BaseChip tone="soft">Vue.js</BaseChip>` |
| `BaseCard` | Frosted panel surface | `as` (tag), `padded` | `<BaseCard as="li">…</BaseCard>` |
| `SectionHeading` | Eyebrow + heading pair | `eyebrow`, `title`, `align` | `<SectionHeading eyebrow="About" title="…" />` (slot for multi-line) |
| `ProgressDots` | Stepped-track position | `total`, `current` | `<ProgressDots :total="4" :current="index" />` |
| `MasonryGrid` | CSS-columns masonry | `columns` (default 3, responsive) | `<MasonryGrid><div>…</div></MasonryGrid>` |
| `Lightbox` | Full-screen enlarged view | `open`, `label` · emits `close` | `<Lightbox :open="x" @close="x = null">…</Lightbox>` |
| `PersonaCard` | Research persona | `name`, `need` | `<PersonaCard :name="p.name" :need="p.need" />` |
| `PainPointList` | Ranked pain points | `items`: `[{title, severity, detail}]` | `<PainPointList :items="project.painPoints" />` |
| `FlowSteps` | User-flow pill chain | `steps`: string[] | `<FlowSteps :steps="project.flow" />` |
| `TokenSwatch` | Design-token colour | `name`, `hex` | `<TokenSwatch name="Champagne" hex="#C9A96A" />` |

## Feature components

| Component | Purpose | Props | Emits |
|---|---|---|---|
| `ParticleCanvas` | Full-screen particle field; motion-blur streaks on dive | `burst` (Number, increment to burst), `direction` (+1/−1), `count` (default 140) | — |
| `LayerShell` | One depth layer; only the active one is visible/interactive | `id`, `label`, `active`, `direction` | — (default slot) |
| `HeroLayer` | Surface: profile photo, name, role, intro | — (reads `data/content.js`) | — |
| `AboutLayer` | Bio + skill chips | — | — |
| `WorkLayer` | V2 stacking deck: full-layout cards stack on scroll, arrows + count + dots | `index` (0–3, top card) | `expand(project, rect)`, `step(±1)` |
| `CaseStudyCard` | V2 Selected Work card: number+name, concept pill, subtitle, collage, description, Read case study button | `project`, `active` (top of stack) | `expand(project, rect)` |
| `CaseStudyCollage` | V2 masonry mini-tile collage (photo/logo/palette/type/feature tiles) | `project` (`project.card.tiles`) | — |
| `CaseStudyExpanded` | Box expanded in place; full process, internal scroll, lightbox | `project` | `collapse` |
| `ServicesLayer` | Numbered services list | — | — |
| `ProcessLayer` | Research → build & test cards | — | — |
| `ContactLayer` | Invitation + LinkedIn/Dribbble links | — | — |
| `ScrollHint` | Subtle "Scroll to dive" prompt (only navigation chrome) | `visible`, `text` | — |

## Composables

| Composable | Purpose | Key API |
|---|---|---|
| `useLayerDive` | Dive state machine: layers + Work stacking deck + expanded lock | `layerIndex`, `workIndex`, `direction`, `currentLayer`, `next()`, `prev()`, `goTo(i)`, `setExpanded(bool)` |
| `useParticles` | Pure particle maths for motion-blur streaks | `createParticles`, `stepParticles`, `projectParticle`, `decayVelocity` |
| `useScrollLock` | Freeze/restore body scroll | `isLocked`, `lock()`, `unlock()` |

## Data

| File | Contents |
|---|---|
| `src/data/projects.js` | Aura, Savoria, Shopora (WooCommerce), Amora — concept case studies with research, pain points, ideate, flow, wireframes, hi-fi, final design tokens/components, variants |
| `src/data/content.js` | `profile`, `skills`, `services`, `processSteps`, `layers` (dive order) |
