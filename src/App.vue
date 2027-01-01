<script setup>
/**
 * App — composition root and dive input handling.
 *
 * Responsibilities:
 *  - render the particle field + one visible layer at a time
 *  - translate wheel / touch-swipe / keyboard into dive steps
 *    (one gesture = one step, debounced to the dive duration),
 *    but only after scrollable content in the current layer has
 *    been scrolled to its boundary (useScrollChain)
 *  - burst particles with motion blur on every successful step
 *  - expand/collapse case-study boxes with background scroll-lock
 *
 * All navigation rules live in useLayerDive; this file only feeds it
 * input and reacts to what moved.
 */
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue';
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
const loadCaseStudyExpanded = () => import('@/components/CaseStudyExpanded/CaseStudyExpanded.vue');
const CaseStudyExpanded = defineAsyncComponent(loadCaseStudyExpanded);
import ScrollHint from '@/components/ScrollHint/ScrollHint.vue';
import LayerNav from '@/components/LayerNav/LayerNav.vue';
import auraHero from '@/assets/projects/aura.jpg';
import savoriaHero from '@/assets/projects/savoria.jpg';
import shoporaHero from '@/assets/projects/shopora.jpg';
import amoraHero from '@/assets/projects/amora.jpg';
import { layers } from '@/data/content.js';
import { depthParticles, depthStyle } from '@/data/depthPalette.js';
import { useLayerDive } from '@/composables/useLayerDive.js';
import { useScrollLock } from '@/composables/useScrollLock.js';
import {
  canScrollInDirection,
  createScrollChainGuard,
  findScrollChainTarget,
  isScrollable,
  wheelDeltaPx,
} from '@/composables/useScrollChain.js';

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
/** Per-layer deep-sea palette as CSS variables (interpolated). */
const seaStyle = computed(() => depthStyle(dive.layerIndex.value));
const seaParticles = computed(() => depthParticles(dive.layerIndex.value));
const leavingIndex = ref(-1);
let leavingTimer = null;
function markLeaving(prevIndex, nextIndex) {
  if (prevIndex === nextIndex) return;
  leavingIndex.value = prevIndex;
  clearTimeout(leavingTimer);
  leavingTimer = setTimeout(() => { leavingIndex.value = -1; }, traveling.value ? 380 : 520);
}
const hintText = computed(() =>
  'Scroll to dive ↓',
);

/** One gesture = one step: ignore input until the dive settles. */
let lastStepAt = 0;
const STEP_COOLDOWN_MS = 780;

/**
 * Scroll-chaining: scrollable content in the current layer is
 * finished first; only a fresh gesture at its boundary dives.
 * The guard swallows trackpad momentum so one gesture never both
 * finishes the content and changes the layer.
 */
const chainGuard = createScrollChainGuard();

/** The active layer's scroll region (its inner), if present. */
function activeScrollRegion() {
  return document.querySelector('.layer-shell.is-active [data-scroll-chain]');
}

/**
 * Try to give a gesture to scrollable content instead of the layer.
 * Looks at the gesture target's ancestors first (nested regions),
 * then the active layer's region (gestures over padding/particles).
 * @returns {boolean} true when content consumed the gesture, or it
 *   was momentum tail at a boundary that must not dive yet.
 */
function consumeByContent(direction, deltaPx, target) {
  const region =
    findScrollChainTarget(target, direction) ??
    (() => {
      const active = activeScrollRegion();
      return canScrollInDirection(active, direction) ? active : null;
    })();
  if (region) {
    region.scrollTop += deltaPx;
    chainGuard.noteContentScroll(direction);
    return true;
  }
  // At a boundary: swallow momentum tail, allow a fresh gesture.
  const active = activeScrollRegion();
  if (isScrollable(active) && chainGuard.shouldSwallowBoundary(direction)) return true;
  return false;
}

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

/** Step bypassing the gesture cooldown (programmatic ascent). */
function stepForce(delta) {
  const prevIndex = dive.layerIndex.value;
  const moved = delta > 0 ? dive.next() : dive.prev();
  if (moved) {
    markLeaving(prevIndex, dive.layerIndex.value);
    lastStepAt = Date.now();
    particleBurst.value += 1;
  }
  return moved;
}

/**
 * Programmatic travel (right-hand layer nav + back-to-surface):
 * step through EVERY layer between here and the target — Work
 * stack included, so leaving Work deeper stacks the remaining
 * cards first, leaving it shallower unstacks in reverse, and
 * arriving at Work lands on Aura from above / Amora from below,
 * exactly like scrolling there. One transition + particle swim
 * burst per step, paced at 350ms/step (user-requested ascent pace);
 * layer transitions shorten while traveling (see .is-traveling)
 * so each layer visibly passes through instead of strobing.
 * Any wheel / swipe / key / tap interrupts it.
 */
const traveling = ref(false);
let travelTimer = null;
let travelTarget = 0;
const TRAVEL_STEP_MS = 350;
function stopTravel() {
  traveling.value = false;
  clearTimeout(travelTimer);
  travelTimer = null;
}
function travelTo(index) {
  if (expandedProject.value) return;
  const target = Math.min(Math.max(index, 0), layers.length - 1);
  if (target === dive.layerIndex.value && !traveling.value) return;
  travelTarget = target;
  traveling.value = true;
  clearTimeout(travelTimer);
  const tick = () => {
    if (!traveling.value) return;
    if (dive.layerIndex.value === travelTarget) {
      // Arrived: keep shortened transitions until the settle ends.
      travelTimer = setTimeout(stopTravel, 380);
      return;
    }
    if (!stepForce(Math.sign(travelTarget - dive.layerIndex.value))) {
      stopTravel();
      return;
    }
    travelTimer = setTimeout(tick, TRAVEL_STEP_MS);
  };
  tick();
}
/** Back to the surface: travel up through every layer in reverse. */
function ascend() {
  travelTo(0);
}
/** Interrupt travel; returns true when the gesture was swallowed. */
function interruptTravel() {
  if (!traveling.value) return false;
  stopTravel();
  return true;
}

function onWheel(event) {
  if (interruptTravel()) return;
  if (expandedProject.value) return; // expanded box scrolls itself (contained)
  const deltaPx = wheelDeltaPx(event, window.innerHeight);
  if (Math.abs(deltaPx) < 8) return;
  const direction = deltaPx > 0 ? 1 : -1;
  // Content first; preventDefault stops native double-scrolling.
  if (consumeByContent(direction, deltaPx, event.target)) {
    event.preventDefault();
    return;
  }
  step(direction);
}

let touchStartY = null;
let touchRegion = null;
let touchStartScrollTop = 0;
function onTouchStart(event) {
  if (interruptTravel()) { touchStartY = null; return; }
  touchStartY = event.touches[0]?.clientY ?? null;
  touchRegion = activeScrollRegion();
  touchStartScrollTop = touchRegion?.scrollTop ?? 0;
}
function onTouchEnd(event) {
  if (expandedProject.value || touchStartY === null) return;
  const endY = event.changedTouches[0]?.clientY ?? touchStartY;
  const delta = touchStartY - endY; // swipe up = scroll down = dive
  touchStartY = null;
  if (Math.abs(delta) <= 48) return;
  const direction = delta > 0 ? 1 : -1;
  // Native pan already scrolled the content during this swipe:
  // that swipe belonged to the content, never to the layer.
  if (touchRegion && Math.abs(touchRegion.scrollTop - touchStartScrollTop) > 2) {
    chainGuard.noteContentScroll(direction);
    return;
  }
  // Swipe began outside the region but content can still move:
  // scroll the content by the swipe distance instead of diving.
  if (consumeByContent(direction, delta, event.target)) return;
  step(direction);
}

function onKeydown(event) {
  if (event.key === ' ' && event.target.closest?.('button, a, [role="button"]')) return;
  if (interruptTravel()) return;
  if (expandedProject.value) return; // Escape handled by the expanded box
  const region = activeScrollRegion();
  const page = Math.max(200, (region?.clientHeight ?? window.innerHeight) * 0.85);
  const keyDelta = {
    ArrowDown: 140, PageDown: page, ' ': event.shiftKey ? -page : page,
    ArrowUp: -140, PageUp: -page,
  }[event.key];
  if (keyDelta !== undefined) {
    event.preventDefault();
    const direction = keyDelta > 0 ? 1 : -1;
    if (!consumeByContent(direction, keyDelta, region)) step(direction);
  } else if (event.key === 'Home') {
    // Finish content first: jump to its top, then surface.
    if (canScrollInDirection(region, -1)) region.scrollTop = 0;
    else { const pi = dive.layerIndex.value; if (dive.goTo(0)) { markLeaving(pi, 0); particleBurst.value += 1; } }
  } else if (event.key === 'End') {
    if (canScrollInDirection(region, 1)) region.scrollTop = region.scrollHeight;
    else { const pi = dive.layerIndex.value; if (dive.goTo(layers.length - 1)) { markLeaving(pi, layers.length - 1); particleBurst.value += 1; } }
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

/** Collapse back into its stack slot; dive input resumes. */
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
  }, 520);
}

/**
 * Preload the expanded case-study chunk + hero photos as soon as the
 * visitor reaches Work, so the first tap doesn't pay chunk download /
 * image decode inside the opening animation.
 */
let expandedPreloaded = false;
watch(() => dive.currentLayer.value.id, (id) => {
  if (id !== 'work' || expandedPreloaded) return;
  expandedPreloaded = true;
  const preload = () => {
    loadCaseStudyExpanded();
    for (const src of [auraHero, savoriaHero, shoporaHero, amoraHero]) {
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => {});
    }
  };
  // Immediately, not idle: the tap often follows within a second.
  preload();
});

onMounted(() => {
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('pointerdown', interruptTravel);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  stopTravel();
  window.removeEventListener('pointerdown', interruptTravel);
  window.removeEventListener('wheel', onWheel);
  window.removeEventListener('touchstart', onTouchStart);
  window.removeEventListener('touchend', onTouchEnd);
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <main class="app" :class="{ 'is-traveling': traveling, 'is-ascending': traveling }" :style="seaStyle" :data-current-layer="dive.currentLayer.value.id">
    <ParticleCanvas :burst="particleBurst" :direction="dive.direction.value" :paused="Boolean(expandedProject)" :colors="seaParticles" />

    <LayerShell
      v-for="(layer, index) in layers"
      :key="layer.id"
      :id="layer.id"
      :label="layer.label"
      :active="index === dive.layerIndex.value"
      :leaving="index === leavingIndex"
      :position="Math.sign(index - dive.layerIndex.value)"
    >
      <WorkLayer
        v-if="layer.id === 'work'"
        :index="dive.workIndex.value"
        @expand="expandProject"
        @step="step"
      />
      <component :is="layerComponents[layer.id]" v-else @dive="step(1)" @surface="ascend" />
    </LayerShell>

    <CaseStudyExpanded
      v-if="expandedProject"
      :project="expandedProject"
      :origin="expandOrigin"
      :closing="expandClosing"
      @collapse="collapseProject"
    />

    <LayerNav
      v-if="!expandedProject"
      :layers="layers"
      :current="dive.layerIndex.value"
      @go="travelTo"
    />

    <ScrollHint :visible="showHint" :text="hintText" />
  </main>
</template>

<style lang="scss" src="./App.scss"></style>
