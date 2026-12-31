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
const expandOrigin = ref(null);
const expandClosing = ref(false);

const layerComponents = {
  hero: HeroLayer,
  about: AboutLayer,
  work: WorkLayer,
  services: ServicesLayer,
  process: ProcessLayer,
  contact: ContactLayer,
};

const showHint = computed(() => !expandedProject.value && dive.layerIndex.value === 0);
const leavingIndex = ref(-1);
let leavingTimer = null;
function markLeaving(prevIndex, nextIndex) {
  if (prevIndex === nextIndex) return;
  leavingIndex.value = prevIndex;
  clearTimeout(leavingTimer);
  leavingTimer = setTimeout(() => { leavingIndex.value = -1; }, 780);
}
const hintText = computed(() =>
  'Scroll to dive ↓',
);

/** One gesture = one step: ignore input until the dive settles. */
let lastStepAt = 0;
const STEP_COOLDOWN_MS = 780;

function step(delta) {
  const now = Date.now();
  if (now - lastStepAt < STEP_COOLDOWN_MS) return;
  const prevIndex = dive.layerIndex.value;
  const moved = delta > 0 ? dive.next() : dive.prev();
  if (moved) {
    markLeaving(prevIndex, dive.layerIndex.value);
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
    const pi = dive.layerIndex.value; if (dive.goTo(0)) { markLeaving(pi, 0); particleBurst.value += 1; }
  } else if (event.key === 'End') {
    const pi = dive.layerIndex.value; if (dive.goTo(layers.length - 1)) { markLeaving(pi, layers.length - 1); particleBurst.value += 1; }
  }
}

/** Expand a case-study box in place and freeze the background. */
function expandProject(project, rect) {
  expandOrigin.value = rect ?? null;
  expandClosing.value = false;
  expandedProject.value = project;
  dive.setExpanded(true);
  scrollLock.lock();
}

/** Collapse back into the track slot; dive input resumes. */
function collapseProject() {
  if (expandClosing.value) return;
  expandClosing.value = true; // box shrinks back into its slot first
  setTimeout(() => {
    const id = expandedProject.value?.id;
    expandedProject.value = null;
    expandClosing.value = false;
    dive.setExpanded(false);
    scrollLock.unlock();
    document.querySelector(`[data-project="${id}"] button`)?.focus();
  }, 600);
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
      :leaving="index === leavingIndex"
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
      :origin="expandOrigin"
      :closing="expandClosing"
      @collapse="collapseProject"
    />

    <ScrollHint :visible="showHint" :text="hintText" />
  </main>
</template>

<style lang="scss" src="./App.scss"></style>
