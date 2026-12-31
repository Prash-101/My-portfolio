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
      <ul class="case-study-expanded__list">
        <li v-for="idea in project.ideate" :key="idea">{{ idea }}</li>
      </ul>
    </section>

    <section aria-label="User flow">
      <h3>04 · User flow</h3>
      <FlowSteps :steps="project.flow" />
    </section>

    <section aria-label="Wireframes">
      <h3>05 · Wireframes</h3>
      <div class="case-study-expanded__grid">
        <div v-for="frame in project.wireframes" :key="frame" class="tile tile--wireframe">
          <span>{{ frame }}</span>
        </div>
      </div>
    </section>

    <section aria-label="Hi-fi design">
      <h3>06 · Hi-fi design</h3>
      <MasonryGrid>
        <button
          v-for="(screen, index) in project.hifi"
          :key="screen"
          type="button"
          class="tile tile--hifi"
          :class="{ 'tile--tall': index % 3 === 0 }"
          @click="enlargedTile = screen"
        >
          <span>{{ screen }}</span>
          <small>Tap to enlarge</small>
        </button>
      </MasonryGrid>
    </section>

    <section aria-label="Final design">
      <h3>07 · Final design</h3>
      <div class="case-study-expanded__grid">
        <TokenSwatch
          v-for="token in project.finalDesign.tokens"
          :key="token.name"
          :name="token.name"
          :hex="token.hex"
        />
      </div>
      <p><strong>Typography:</strong> {{ project.finalDesign.type }}</p>
      <ul class="case-study-expanded__chips">
        <li v-for="component in project.finalDesign.components" :key="component">
          <BaseChip>{{ component }}</BaseChip>
        </li>
      </ul>
      <p><strong>Variants:</strong> {{ project.variants.join(' · ') }}</p>
    </section>

    <Lightbox
      :open="Boolean(enlargedTile)"
      label="Enlarged screen"
      @close="enlargedTile = null"
    >
      <div class="tile tile--hifi tile--enlarged">
        <span>{{ project.name }} — {{ enlargedTile }}</span>
        <small>Tap anywhere to close</small>
      </div>
    </Lightbox>
  </article>
</template>

<style scoped lang="scss" src="./CaseStudyExpanded.scss"></style>
