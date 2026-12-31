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
/**
 * Below-fold sections (02-07 + footer) mount only after the grow
 * finishes: laying out the full sheet (masonry, grids, 20+ images)
 * inside the opening animation was the main mobile long-task source,
 * and scrolling is locked during the grow anyway. No origin (tests /
 * reduced motion) renders everything immediately.
 */
const detailsStage = ref(props.origin ? 0 : 2);
let detailsTimer = null;
/** True while the FLIP transition runs (will-change only then). */
const animating = ref(true);
let settleTimer = null;

/**
 * Compositor-only FLIP: the sheet is laid out ONCE at its final
 * geometry; opening animates only `transform: translate` +
 * `clip-path: inset()` from the card rect, so the box visibly
 * expands and details are revealed with no layout, no scaling
 * re-raster, and no text squash. (Animating left/top/width/height
 * forced full layout + masonry reflow every frame; scaling the
 * huge sheet forced re-raster every frame — both lagged on mobile.)
 */
function finalGeometry() {
  const mobile = window.innerWidth <= 820;
  const width = mobile ? window.innerWidth - 16 : Math.min(1040, window.innerWidth * 0.94);
  const top = mobile ? 8 : window.innerHeight * 0.03;
  return { left: (window.innerWidth - width) / 2, top, width, height: window.innerHeight - top * 2 };
}
const flip = computed(() => {
  const o = props.origin;
  const f = finalGeometry();
  const base = { left: `${f.left}px`, top: `${f.top}px`, width: `${f.width}px`, height: `${f.height}px` };
  if (!o || (grown.value && !props.closing)) return { outer: base, inner: {} };
  const radius = window.innerWidth <= 820 ? 20 : 28;
  return {
    outer: {
      ...base,
      transform: `translate(${o.left - f.left}px, ${o.top - f.top}px)`,
      clipPath: `inset(0 ${Math.max(0, f.width - o.width)}px ${Math.max(0, f.height - o.height)}px 0 round ${radius}px)`,
    },
    inner: {},
  };
});
watch(() => props.closing, (c) => {
  if (c) { grown.value = false; animating.value = true; }
});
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
  // Drop will-change once settled so the huge sheet doesn't hold a
  // permanent compositor layer while scrolling.
  settleTimer = setTimeout(() => { animating.value = false; }, 600);
  if (detailsStage.value === 0) {
    // Two stages so no single mount lays out the whole sheet at once.
    detailsTimer = setTimeout(() => {
      detailsStage.value = 1;
      detailsTimer = setTimeout(() => { detailsStage.value = 2; }, 180);
    }, 540);
  }
  sheetRef.value?.focus();
});
onBeforeUnmount(() => { clearTimeout(settleTimer); clearTimeout(detailsTimer); window.removeEventListener('keydown', onKeydown); });
</script>

<template>
  <article
    ref="sheetRef"
    class="case-study-expanded"
    :class="{ 'is-grown': grown && !closing, 'is-closing': closing, 'is-animating': animating }"
    :style="{ '--card-bg': project.palette.bg, '--card-accent': project.palette.accent, ...flip.outer }"
    :data-expanded="project.id"
    tabindex="-1"
    :aria-label="`${project.name} case study`"
  >
   <div class="case-study-expanded__scroll" data-scroll-chain :style="flip.inner">
    <BaseButton class="case-study-expanded__collapse" aria-label="Collapse case study" @click.stop="$emit('collapse')">
      Collapse ✕
    </BaseButton>
    <header class="case-study-expanded__header">
      <p class="eyebrow">{{ project.category }} · Concept project</p>
      <h2>{{ project.name }}</h2>
      <p class="case-study-expanded__tagline">{{ project.tagline }}</p>
      <p class="case-study-expanded__tradeoff">{{ project.summary }}</p>
      <ul class="case-study-expanded__meta" aria-label="Role and deliverables">
        <li><strong>Role</strong> {{ project.role }}</li>
        <li v-for="item in project.deliverables" :key="item">{{ item }}</li>
      </ul>
      <img class="case-study-expanded__photo" fetchpriority="high" decoding="async" :src="images[project.id]" :alt="`${project.name} design`" />
    </header>

    <section aria-label="Research">
      <h3 class="sec"><span class="sec__no">01</span> · Research</h3>
      <div class="case-study-expanded__grid">
        <PersonaCard
          v-for="persona in project.research.personas"
          :key="persona.name"
          :name="persona.name"
          :need="persona.need"
        />
      </div>
      <h4 class="case-study-expanded__subhead">Competitor snapshot</h4>
      <div class="case-study-expanded__grid case-study-expanded__grid--3">
        <article v-for="rival in project.research.competitors" :key="rival.name" class="info-card">
          <h5>{{ rival.name }}</h5><p>{{ rival.note }}</p>
        </article>
      </div>
      <h4 class="case-study-expanded__subhead">Key insights</h4>
      <div class="case-study-expanded__grid case-study-expanded__grid--3">
        <article v-for="(insight, i) in project.research.insights" :key="insight" class="insight-card">
          <span class="insight-card__no">{{ String(i + 1).padStart(2, '0') }}</span><p>{{ insight }}</p>
        </article>
      </div>
    </section>

    <template v-if="detailsStage >= 1">
    <section aria-label="Pain points">
      <h3 class="sec"><span class="sec__no">02</span> · Pain points</h3>
      <PainPointList :items="project.painPoints" />
    </section>

    <section aria-label="Ideate">
      <h3 class="sec"><span class="sec__no">03</span> · Ideate</h3>
      <div class="case-study-expanded__grid case-study-expanded__grid--3">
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
      <h3 class="sec"><span class="sec__no">04</span> · User flow</h3>
      <FlowSteps :steps="project.flow" />
    </section>

    <section aria-label="Wireframes">
      <h3 class="sec"><span class="sec__no">05</span> · Wireframes</h3>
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

    </template>
    <template v-if="detailsStage >= 2">
    <section aria-label="Hi-fi design">
      <h3 class="sec"><span class="sec__no">06</span> · Hi-fi design</h3>
      <p class="case-study-expanded__hint">Real final screens from the design boards — tap any screen to enlarge.</p>
      <MasonryGrid>
        <button
          v-for="screen in project.hifi"
          :key="screen.image"
          type="button"
          class="tile tile--hifi"
          @click="enlargedTile = screen"
        >
          <img :src="screenSrc(screen.image)" :alt="`${project.name} — ${screen.title}`" loading="lazy" decoding="async" />
          <span class="tile__caption"><strong>{{ screen.title }}</strong><small>{{ screen.note }}</small></span>
        </button>
      </MasonryGrid>
    </section>

    <section aria-label="Final design">
      <h3 class="sec"><span class="sec__no">07</span> · Final design</h3>
      <div class="final-hero">
        <button type="button" class="final-hero__screen" @click="enlargedTile = project.finalDesign.screens[0]">
          <img :src="screenSrc(project.finalDesign.screens[0].image)" :alt="`${project.name} final design — ${project.finalDesign.screens[0].title}`" loading="lazy" decoding="async" />
        </button>
        <div class="final-hero__side">
          <span class="final-hero__float"><small>Role</small><b>{{ project.role }}</b></span>
          <span class="final-hero__float"><small>Deliverables</small><b>{{ project.deliverables.join(' · ') }}</b></span>
        </div>
      </div>
      <p class="case-study-expanded__notes">{{ project.finalDesign.notes }}</p>

      <div class="ds-grid">
      <div class="ds-panel">
      <h4 class="case-study-expanded__subhead">Design system · Colour tokens</h4>
      <div class="token-list">
        <TokenSwatch
          v-for="token in project.finalDesign.tokens"
          :key="token.name"
          :name="token.name"
          :hex="token.hex"
        />
      </div>
      </div>
      <div class="ds-panel">
      <h4 class="case-study-expanded__subhead">Typography scale</h4>
      <p>{{ project.finalDesign.type }}</p>
      <ul class="type-scale">
        <li v-for="step in project.finalDesign.typeScale" :key="step.label">
          <span>{{ step.label }}</span><strong>{{ step.size }}</strong>
        </li>
      </ul>
      <p><strong>Spacing &amp; radius:</strong> {{ project.finalDesign.spacing }}</p>
      </div>
      </div>

      <h4 class="case-study-expanded__subhead">Key components</h4>
      <div class="case-study-expanded__grid case-study-expanded__grid--2">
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
          <img :src="screenSrc(screen.image)" :alt="`${project.name} — ${screen.title}`" loading="lazy" decoding="async" />
          <span><strong>{{ screen.title }}</strong><small>{{ screen.annotation }}</small></span>
        </button>
      </div>

      <h4 class="case-study-expanded__subhead">Responsive &amp; state variants</h4>
      <div class="case-study-expanded__grid case-study-expanded__grid--3">
        <article v-for="variant in project.variants" :key="variant.name" class="info-card">
          <h5>{{ variant.name }}</h5><p>{{ variant.detail }}</p>
        </article>
      </div>
      <p class="case-study-expanded__concept-note">Concept project — imagery AI-generated for this case study. No client metrics are claimed; outcomes above are design goals.</p>
    </section>

    <footer class="case-study-expanded__footer">
      <p>{{ project.name }} · Concept project</p>
      <BaseButton aria-label="Back to work" @click.stop="$emit('collapse')">Back to work ✕</BaseButton>
    </footer>
    </template>
   </div>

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
