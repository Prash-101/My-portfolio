<script setup>
/**
 * LayerShell — one depth layer of the dive.
 *
 * Only the current layer is visible at rest (no borders, no peeking
 * neighbours). When it becomes current it rises from the deep:
 * scale + blur + fade, direction-aware. Inactive layers are removed
 * from tab order and assistive tech via `inert` + `aria-hidden`.
 */
defineProps({
  /** Layer id from data/content.js, e.g. "work". */
  id: { type: String, required: true },
  /** Accessible label for the section. */
  label: { type: String, required: true },
  /** True when this is the layer the user is currently on. */
  active: { type: Boolean, default: false },
  /** +1 diving deeper, -1 surfacing — flips the entry animation. */
  direction: { type: Number, default: 1 },
});
</script>

<template>
  <section
    class="layer-shell"
    :class="{ 'is-active': active, 'from-deep': direction >= 0, 'from-surface': direction < 0 }"
    :data-layer="id"
    :aria-label="label"
    :aria-hidden="!active"
    :inert="!active"
  >
    <div class="layer-shell__inner">
      <slot />
    </div>
  </section>
</template>

<style scoped lang="scss" src="./LayerShell.scss"></style>
