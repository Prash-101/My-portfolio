<script setup>
/**
 * LayerShell — one depth layer. Only current visible at rest.
 * During a dive the outgoing layer rushes past the camera
 * (scale→3.1, blur, fade) while the incoming rises from the deep
 * (scale .62→1, blur→0) — artifact curves. Surfacing reverses.
 * The inner is a contained scroll region: overflowing layer content
 * scrolls to its end first, only then does a gesture dive on
 * (see useScrollChain).
 */
defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  active: { type: Boolean, default: false },
  leaving: { type: Boolean, default: false },
  direction: { type: Number, default: 1 },
});
</script>
<template>
  <section
    class="layer-shell"
    :class="{ 'is-active': active, 'is-leaving': leaving, 'from-deep': direction >= 0, 'from-surface': direction < 0 }"
    :data-layer="id" :aria-label="label" :aria-hidden="!active" :inert="!active"
  >
    <div class="layer-shell__inner" data-scroll-chain><slot /></div>
  </section>
</template>
<style scoped lang="scss" src="./LayerShell.scss"></style>
