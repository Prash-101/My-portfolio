<script setup>
/**
 * CaseStudyExpanded — the case-study box, expanded in place.
 *
 * Not a modal: the clicked block grows to fill the viewport and the
 * full V2-style process scrolls inside it (research → pain points →
 * ideate → user flow → wireframes → masonry hi-fi → final design),
 * composed from reusable primitives (PersonaCard, PainPointList,
 * FlowSteps, MasonryGrid, TokenSwatch, Lightbox).
 * `overscroll-behavior: contain` + App-level scroll lock guarantee
 * the background layer never moves while reading. Collapse (button
 * or Escape) shrinks it back into its track slot.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import BaseButton from '@/components/BaseButton/BaseButton.vue';
import BaseChip from '@/components/BaseChip/BaseChip.vue';
import PersonaCard from '@/components/PersonaCard/PersonaCard.vue';
import PainPointList from '@/components/PainPointList/PainPointList.vue';
import FlowSteps from '@/components/FlowSteps/FlowSteps.vue';
import MasonryGrid from '@/components/MasonryGrid/MasonryGrid.vue';
import TokenSwatch from '@/components/TokenSwatch/TokenSwatch.vue';
import Lightbox from '@/components/Lightbox/Lightbox.vue';
import aura from '@/assets/projects/aura.jpg';
import savoria from '@/assets/projects/savoria.jpg';
import shopora from '@/assets/projects/shopora.jpg';
import amora from '@/assets/projects/amora.jpg';
/** Same photo as the card — visual continuity while the box grows. */
const images = { aura, savoria, shopora, amora };
/** Real final-design screens cropped from the V2 boards, per project. */
const screenImages = import.meta.glob('../../assets/case-studies/**/*.webp', {
  eager: true, query: '?url', import: 'default',
});
function screenSrc(image) {
  return screenImages[`../../assets/case-studies/${props.project.id}/${image}.webp`];
}

const props = defineProps({
  project: { type: Object, required: true },
  /** Card rect the box grows from / shrinks back into (FLIP). */
  origin: { type: Object, default: null },
  closing: { type: Boolean, default: false },
});
const grown = ref(false);
const flipStyle = computed(() => {
  const o = props.origin;
  if (!o) return {};
  if (grown.value && !props.closing) {
    const mx = window.innerWidth <= 820 ? 8 : window.innerWidth * 0.03;
    const my = window.innerWidth <= 820 ? 8 : window.innerHeight * 0.03;
    return { left: `${mx}px`, top: `${my}px`, width: `${window.innerWidth - mx * 2}px`, height: `${window.innerHeight - my * 2}px` };
  }
  return { left: `${o.left}px`, top: `${o.top}px`, width: `${o.width}px`, height: `${o.height}px` };
});
watch(() => props.closing, (c) => { if (c) grown.value = false; });
const emit = defineEmits(['collapse']);

/** Hi-fi tile currently enlarged in the lightbox, or null. */
const enlargedTile = ref(null);
const sheetRef = ref(null);

function onKeydown(event) {
  // Lightbox handles its own Escape while open; here Escape collapses.
  if (event.key === 'Escape' && !enlargedTile.value) emit('collapse');
  // While the lightbox is open, scroll keys belong to it, not the sheet.
  if (enlargedTile.value && ['ArrowDown','ArrowUp','PageDown','PageUp',' '].includes(event.key)) {
    event.preventDefault();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  requestAnimationFrame(() => requestAnimationFrame(() => { grown.value = true; }));
  sheetRef.value?.focus();
});
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <article
    ref="sheetRef"
    class="case-study-expanded"
    :class="{ 'is-grown': grown && !closing, 'is-closing': closing }"
    :style="{ '--card-bg': project.palette.bg, '--card-accent': project.palette.accent, ...flipStyle }"
    :data-expanded="project.id"
    data-scroll-chain
    tabindex="-1"
    :aria-label="`${project.name} case study`"
  >
    <header class="case-study-expanded__header">
      <img class="case-study-expanded__photo" :src="images[project.id]" :alt="`${project.name} design`" />
      <div class="case-study-expanded__title">
        <p class="eyebrow">{{ project.category }} · Concept project</p>
        <h2>{{ project.name }}</h2>
        <p class="case-study-expanded__tagline">{{ project.tagline }}</p>
      </div>
      <BaseButton class="case-study-expanded__collapse" aria-label="Collapse case study" @click.stop="$emit('collapse')">
        Collapse ✕
      </BaseButton>
    </header>

    <p class="case-study-expanded__summary">{{ project.summary }}</p>
    <p><strong>Role:</strong> {{ project.role }}</p>
    <ul class="case-study-expanded__chips" aria-label="Deliverables">
      <li v-for="item in project.deliverables" :key="item"><BaseChip>{{ item }}</BaseChip></li>
    </ul>

    <section aria-label="Research">
      <h3>01 · Research</h3>
      <div class="case-study-expanded__grid">
        <PersonaCard
          v-for="persona in project.research.personas"
          :key="persona.name"
          :name="persona.name"
          :need="persona.need"
        />
      </div>
      <h4 class="case-study-expanded__subhead">Competitor snapshot</h4>
      <div class="case-study-expanded__grid">
        <article v-for="rival in project.research.competitors" :key="rival.name" class="info-card">
          <h5>{{ rival.name }}</h5><p>{{ rival.note }}</p>
        </article>
      </div>
      <h4 class="case-study-expanded__subhead">Key insights</h4>
      <ul class="case-study-expanded__list">
        <li v-for="insight in project.research.insights" :key="insight">{{ insight }}</li>
      </ul>
    </section>

    <section aria-label="Pain points">
      <h3>02 · Pain points</h3>
      <PainPointList :items="project.painPoints" />
    </section>

    <section aria-label="Ideate">
      <h3>03 · Ideate</h3>
      <div class="case-study-expanded__grid">
        <article
          v-for="idea in project.ideate" :key="idea.title"
          class="info-card" :class="{ 'info-card--chosen': idea.chosen }"
        >
          <p v-if="idea.chosen" class="info-card__badge">Chosen direction</p>
          <h5>{{ idea.title }}</h5><p>{{ idea.detail }}</p>
        </article>
      </div>
    </section>

    <section aria-label="User flow">
      <h3>04 · User flow</h3>
      <FlowSteps :steps="project.flow" />
    </section>

    <section aria-label="Wireframes">
      <h3>05 · Wireframes</h3>
      <div class="case-study-expanded__grid case-study-expanded__grid--frames">
        <figure v-for="(frame, i) in project.wireframes" :key="frame.title" class="wireframe">
          <div class="wireframe__screen" aria-hidden="true">
            <span class="wireframe__bar wireframe__bar--head"></span>
            <span class="wireframe__block" :class="{ 'wireframe__block--tall': i % 2 === 0 }"></span>
            <span class="wireframe__bar"></span>
            <span class="wireframe__bar wireframe__bar--short"></span>
            <span class="wireframe__cta"></span>
          </div>
          <figcaption><strong>{{ frame.title }}</strong><small>{{ frame.note }}</small></figcaption>
        </figure>
      </div>
    </section>

    <section aria-label="Hi-fi design">
      <h3>06 · Hi-fi design</h3>
      <p class="case-study-expanded__hint">Real final screens from the design boards — tap any screen to enlarge.</p>
      <MasonryGrid>
        <button
          v-for="screen in project.hifi"
          :key="screen.image"
          type="button"
          class="tile tile--hifi"
          @click="enlargedTile = screen"
        >
          <img :src="screenSrc(screen.image)" :alt="`${project.name} — ${screen.title}`" loading="lazy" />
          <span class="tile__caption"><strong>{{ screen.title }}</strong><small>{{ screen.note }}</small></span>
        </button>
      </MasonryGrid>
    </section>

    <section aria-label="Final design">
      <h3>07 · Final design</h3>
      <button type="button" class="final-hero" @click="enlargedTile = project.finalDesign.screens[0]">
        <img :src="screenSrc(project.finalDesign.screens[0].image)" :alt="`${project.name} final design — ${project.finalDesign.screens[0].title}`" loading="lazy" />
      </button>
      <p class="case-study-expanded__notes">{{ project.finalDesign.notes }}</p>

      <h4 class="case-study-expanded__subhead">Design system · Colour tokens</h4>
      <div class="case-study-expanded__grid">
        <TokenSwatch
          v-for="token in project.finalDesign.tokens"
          :key="token.name"
          :name="token.name"
          :hex="token.hex"
        />
      </div>
      <h4 class="case-study-expanded__subhead">Typography scale</h4>
      <p>{{ project.finalDesign.type }}</p>
      <ul class="type-scale">
        <li v-for="step in project.finalDesign.typeScale" :key="step.label">
          <span>{{ step.label }}</span><strong>{{ step.size }}</strong>
        </li>
      </ul>
      <p><strong>Spacing &amp; radius:</strong> {{ project.finalDesign.spacing }}</p>

      <h4 class="case-study-expanded__subhead">Key components</h4>
      <div class="case-study-expanded__grid">
        <article v-for="c in project.finalDesign.componentDetails" :key="c.name" class="info-card">
          <h5>{{ c.name }}</h5><p>{{ c.detail }}</p>
        </article>
      </div>

      <h4 class="case-study-expanded__subhead">Final screens, annotated</h4>
      <div class="case-study-expanded__grid case-study-expanded__grid--screens">
        <button
          v-for="screen in project.finalDesign.screens" :key="screen.image"
          type="button" class="annotated" @click="enlargedTile = screen"
        >
          <img :src="screenSrc(screen.image)" :alt="`${project.name} — ${screen.title}`" loading="lazy" />
          <span><strong>{{ screen.title }}</strong><small>{{ screen.annotation }}</small></span>
        </button>
      </div>

      <h4 class="case-study-expanded__subhead">Responsive &amp; state variants</h4>
      <div class="case-study-expanded__grid">
        <article v-for="variant in project.variants" :key="variant.name" class="info-card">
          <h5>{{ variant.name }}</h5><p>{{ variant.detail }}</p>
        </article>
      </div>
      <p class="case-study-expanded__concept-note">Concept project — imagery AI-generated for this case study. No client metrics are claimed; outcomes above are design goals.</p>
    </section>

    <Lightbox
      :open="Boolean(enlargedTile)"
      :label="enlargedTile ? `${project.name} — ${enlargedTile.title}` : 'Enlarged screen'"
      @close="enlargedTile = null"
    >
      <figure v-if="enlargedTile" class="enlarged-screen">
        <img :src="screenSrc(enlargedTile.image)" :alt="`${project.name} — ${enlargedTile.title}`" />
        <figcaption><strong>{{ project.name }} — {{ enlargedTile.title }}</strong><small>{{ enlargedTile.note || enlargedTile.annotation }} · Tap anywhere to close</small></figcaption>
      </figure>
    </Lightbox>
  </article>
</template>

<style scoped lang="scss" src="./CaseStudyExpanded.scss"></style>
