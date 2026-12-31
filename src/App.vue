<script setup>
/**
 * App — composition root and dive input handling.
 *
 * Responsibilities:
 *  - render the particle field + one visible layer at a time
 *  - translate wheel / touch-swipe / keyboard into dive steps
 *    (one gesture = one step, debounced to the dive duration)
 *  - burst particles with motion blur on every successful step
 *  - expand/collapse case-study boxes with background scroll-lock
 *
 * All navigation rules live in useLayerDive; this file only feeds it
 * input and reacts to what moved.
 */
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue';
import ParticleCanvas from '@/components/ParticleCanvas/ParticleCanvas.vue';
import LayerShell from '@/components/LayerShell/LayerShell.vue';
import HeroLayer from '@/components/HeroLayer/HeroLayer.vue';
import AboutLayer from '@/components/AboutLayer/AboutLayer.vue';
import WorkLayer from '@/components/WorkLayer/WorkLayer.vue';
// Code-splitting: deeper layers and the (heaviest) expanded case-study
// box are lazy-loaded, so first paint ships only Hero/About/Work.
// Vite emits each async component as its own chunk automatically.
const ServicesLayer = defineAsyncComponent(
  () => import('@/components/ServicesLayer/ServicesLayer.vue'),
);
const ProcessLayer = defineAsyncComponent(
  () => import('@/components/ProcessLayer/ProcessLayer.vue'),
);
const ContactLayer = defineAsyncComponent(
  () => import('@/components/ContactLayer/ContactLayer.vue'),
);
const CaseStudyExpanded = defineAsyncComponent(
  () => import('@/components/CaseStudyExpanded/CaseStudyExpanded.vue'),
);
import ScrollHint from '@/components/ScrollHint/ScrollHint.vue';
import { layers } from '@/data/content.js';
import { useLayerDive } from '@/composables/useLayerDive.js';
import { useScrollLock } from '@/composables/useScrollLock.js';

const dive = useLayerDive();
const scrollLock = useScrollLock();

/** Incremented on every successful step to burst the particles. */
const particleBurst = ref(0);
/** Project whose box is currently expanded, or null. */
const expandedProject = ref(null);

const layerComponents = {
  hero: HeroLayer,
  about: AboutLayer,
  work: WorkLayer,
  services: ServicesLayer,
  process: ProcessLayer,
  contact: ContactLayer,
};

const showHint = computed(() => !expandedProject.value && dive.canGoNext.value);
const hintText = computed(() =>
  'Scroll to dive ↓',
);

/** One gesture = one step: ignore input until the dive settles. */
let lastStepAt = 0;
const STEP_COOLDOWN_MS = 780;

function step(delta) {
  const now = Date.now();
  if (now - lastStepAt < STEP_COOLDOWN_MS) return;
  const moved = delta > 0 ? dive.next() : dive.prev();
  if (moved) {
    lastStepAt = now;
    particleBurst.value += 1;
  }
}

function onWheel(event) {
  if (expandedProject.value) return; // expanded box scrolls itself
  if (Math.abs(event.deltaY) < 8) return;
  step(event.deltaY > 0 ? 1 : -1);
}

let touchStartY = null;
function onTouchStart(event) {
  touchStartY = event.touches[0]?.clientY ?? null;
}
function onTouchEnd(event) {
  if (expandedProject.value || touchStartY === null) return;
  const endY = event.changedTouches[0]?.clientY ?? touchStartY;
  const delta = touchStartY - endY;
  touchStartY = null;
  if (Math.abs(delta) > 48) step(delta > 0 ? 1 : -1);
}

function onKeydown(event) {
  if (expandedProject.value) return; // Escape handled by the expanded box
  if (['ArrowDown', 'PageDown', ' '].includes(event.key)) {
    event.preventDefault();
    step(1);
  } else if (['ArrowUp', 'PageUp'].includes(event.key)) {
    event.preventDefault();
    step(-1);
  } else if (event.key === 'Home') {
    if (dive.goTo(0)) particleBurst.value += 1;
  } else if (event.key === 'End') {
    if (dive.goTo(layers.length - 1)) particleBurst.value += 1;
  }
}

/** Expand a case-study box in place and freeze the background. */
function expandProject(project) {
  expandedProject.value = project;
  dive.setExpanded(true);
  scrollLock.lock();
}

/** Collapse back into the track slot; dive input resumes. */
function collapseProject() {
  expandedProject.value = null;
  dive.setExpanded(false);
  scrollLock.unlock();
}

onMounted(() => {
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('wheel', onWheel);
  window.removeEventListener('touchstart', onTouchStart);
  window.removeEventListener('touchend', onTouchEnd);
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <main class="app" :data-current-layer="dive.currentLayer.value.id">
    <ParticleCanvas :burst="particleBurst" :direction="dive.direction.value" />

    <LayerShell
      v-for="(layer, index) in layers"
      :key="layer.id"
      :id="layer.id"
      :label="layer.label"
      :active="index === dive.layerIndex.value"
      :direction="dive.direction.value"
    >
      <WorkLayer
        v-if="layer.id === 'work'"
        :pair="dive.workPair.value"
        @expand="expandProject"
        @step="step"
      />
      <component :is="layerComponents[layer.id]" v-else @dive="step(1)" @surface="dive.goTo(0); particleBurst += 1" />
    </LayerShell>

    <CaseStudyExpanded
      v-if="expandedProject"
      :project="expandedProject"
      @collapse="collapseProject"
    />

    <ScrollHint :visible="showHint" :text="hintText" />
  </main>
</template>

<style lang="scss" src="./App.scss"></style>
