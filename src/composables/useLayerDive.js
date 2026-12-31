import { computed, ref } from 'vue';
import { layers } from '@/data/content.js';
import { projects } from '@/data/projects.js';

/**
 * useLayerDive — the scroll state machine for the whole portfolio.
 *
 * The page is a stack of layers in Z-space. One scroll gesture dives
 * one step deeper (or back). The Work layer is special: it is a
 * V2-style stacking deck of full-layout case-study cards — each
 * scroll stacks the next card on top of the previous one, and only
 * when the last card (Amora) is on top does the next scroll dive
 * to Services.
 *
 *   Hero → About → Work [Aura → Savoria → Shopora → Amora stacked]
 *        → Services → Process → Contact
 *
 * Scrolling up reverses the exact same path. While a case-study box
 * is expanded, dive input is ignored (see `setExpanded`) so the
 * background layer can never change under the reader.
 */

/** Index of the Work layer within `layers`. */
export const WORK_LAYER_INDEX = layers.findIndex((layer) => layer.id === 'work');

/** Cards in the Work stacking deck: one stop per case study. */
export const WORK_STACK_COUNT = projects.length; // 4 cards, 4 stops

export function useLayerDive() {
  /** Current layer index (0 = surface). */
  const layerIndex = ref(0);
  /** Top card of the Work stacking deck (0 = Aura on top). */
  const workIndex = ref(0);
  /** +1 diving deeper, -1 surfacing. Drives animation/particle direction. */
  const direction = ref(1);
  /** True while a case-study box is expanded — dive input is locked. */
  const isExpanded = ref(false);

  const currentLayer = computed(() => layers[layerIndex.value]);
  const isWorkLayer = computed(() => layerIndex.value === WORK_LAYER_INDEX);
  const canGoNext = computed(
    () => isWorkLayer.value && workIndex.value < WORK_STACK_COUNT - 1
      ? true
      : layerIndex.value < layers.length - 1,
  );
  const canGoPrev = computed(
    () => (isWorkLayer.value && workIndex.value > 0) || layerIndex.value > 0,
  );

  /**
   * Advance one step: stack the next Work card first, dive layers otherwise.
   * @returns {boolean} whether anything moved (App uses this to burst particles)
   */
  function next() {
    if (isExpanded.value) return false;
    direction.value = 1;
    if (isWorkLayer.value && workIndex.value < WORK_STACK_COUNT - 1) {
      workIndex.value += 1;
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
    if (isWorkLayer.value && workIndex.value > 0) {
      workIndex.value -= 1;
      return true;
    }
    if (layerIndex.value > 0) {
      layerIndex.value -= 1;
      // Surfacing back into Work lands on the last card, so the
      // deck unstacks in reverse (Amora → … → Aura → About).
      if (isWorkLayer.value) workIndex.value = WORK_STACK_COUNT - 1;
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
    if (isWorkLayer.value) workIndex.value = direction.value === 1 ? 0 : WORK_STACK_COUNT - 1;
    return true;
  }


  /** Lock/unlock dive input while a case-study box is expanded. */
  function setExpanded(value) {
    isExpanded.value = Boolean(value);
  }

  return {
    layerIndex,
    workIndex,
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
  };
}
