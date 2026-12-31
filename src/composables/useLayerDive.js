import { computed, ref } from 'vue';
import { layers } from '@/data/content.js';
import { projects } from '@/data/projects.js';

/**
 * useLayerDive — the scroll state machine for the whole portfolio.
 *
 * The page is a stack of layers in Z-space. One scroll gesture dives
 * one step deeper (or back). The Work layer is special: it first
 * slides horizontally through case-study pairs, and only when the
 * last pair is shown does the next scroll dive to Services.
 *
 *   Hero → About → Work [Aura+Savoria → Savoria+Shopora → Shopora+Amora]
 *        → Services → Process → Contact
 *
 * Scrolling up reverses the exact same path. While a case-study box
 * is expanded, dive input is ignored (see `setExpanded`) so the
 * background layer can never change under the reader.
 */

/** Index of the Work layer within `layers`. */
export const WORK_LAYER_INDEX = layers.findIndex((layer) => layer.id === 'work');

/** Horizontal stops on the Work layer: 2 blocks visible, slide by one. */
export const WORK_PAIR_COUNT = projects.length - 1; // 4 projects → 3 pairs

export function useLayerDive() {
  /**
   * Horizontal stops on Work. Desktop shows 2 blocks → 3 pair stops.
   * Mobile shows 1 full block + 1/4 peek of the next → 4 stops, so
   * every case study gets fully shown before diving to Services.
   * App sets this from the viewport breakpoint.
   */
  const workStopCount = ref(WORK_PAIR_COUNT);
  /** Current layer index (0 = surface). */
  const layerIndex = ref(0);
  /** Current horizontal pair on the Work layer (0 = first two blocks). */
  const workPair = ref(0);
  /** +1 diving deeper, -1 surfacing. Drives animation/particle direction. */
  const direction = ref(1);
  /** True while a case-study box is expanded — dive input is locked. */
  const isExpanded = ref(false);

  const currentLayer = computed(() => layers[layerIndex.value]);
  const isWorkLayer = computed(() => layerIndex.value === WORK_LAYER_INDEX);
  const canGoNext = computed(
    () => isWorkLayer.value && workPair.value < workStopCount.value - 1
      ? true
      : layerIndex.value < layers.length - 1,
  );
  const canGoPrev = computed(
    () => (isWorkLayer.value && workPair.value > 0) || layerIndex.value > 0,
  );

  /**
   * Advance one step: slide the Work track first, dive layers otherwise.
   * @returns {boolean} whether anything moved (App uses this to burst particles)
   */
  function next() {
    if (isExpanded.value) return false;
    direction.value = 1;
    if (isWorkLayer.value && workPair.value < workStopCount.value - 1) {
      workPair.value += 1;
      return true;
    }
    if (layerIndex.value < layers.length - 1) {
      layerIndex.value += 1;
      return true;
    }
    return false;
  }

  /** Reverse one step, mirroring `next()` exactly. */
  function prev() {
    if (isExpanded.value) return false;
    direction.value = -1;
    if (isWorkLayer.value && workPair.value > 0) {
      workPair.value -= 1;
      return true;
    }
    if (layerIndex.value > 0) {
      layerIndex.value -= 1;
      // Surfacing back into Work lands on the last pair, so the
      // horizontal journey replays in reverse.
      if (isWorkLayer.value) workPair.value = workStopCount.value - 1;
      return true;
    }
    return false;
  }

  /** Jump straight to a layer (keyboard Home/End, deep links). */
  function goTo(index) {
    if (isExpanded.value) return false;
    const target = Math.min(Math.max(index, 0), layers.length - 1);
    if (target === layerIndex.value) return false;
    direction.value = target > layerIndex.value ? 1 : -1;
    layerIndex.value = target;
    if (isWorkLayer.value) workPair.value = direction.value === 1 ? 0 : workStopCount.value - 1;
    return true;
  }

  /** Set Work stops for the viewport (3 desktop pairs / 4 mobile singles). */
  function setWorkStopCount(count) {
    workStopCount.value = Math.max(1, count);
    if (workPair.value > workStopCount.value - 1) workPair.value = workStopCount.value - 1;
  }

  /** Lock/unlock dive input while a case-study box is expanded. */
  function setExpanded(value) {
    isExpanded.value = Boolean(value);
  }

  return {
    layerIndex,
    workPair,
    direction,
    isExpanded,
    currentLayer,
    isWorkLayer,
    canGoNext,
    canGoPrev,
    next,
    prev,
    goTo,
    setExpanded,
    workStopCount,
    setWorkStopCount,
  };
}
