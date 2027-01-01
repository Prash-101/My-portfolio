<script setup>
/**
 * LayerShell — one depth layer. Only current visible at rest.
 *
 * Mirror-symmetric dive/surface: a layer's idle position is keyed
 * to its depth RELATIVE to the current layer, never to travel
 * direction (direction flips in the same frame as the step, so an
 * incoming layer would transition from the wrong scale).
 *  - deeper than current (`position` > 0): waits in the deep,
 *    scale .62 — diving, it zooms out from centre to normal.
 *  - shallower than current (`position` < 0): already rushed past
 *    the camera, scale 3.1 — surfacing, it settles back from
 *    large/zoomed-in to normal, the exact reverse of the dive.
 * The outgoing layer flips to its new relative position in the
 * step frame, so it rushes past (dive) or shrinks back toward
 * centre (surface) — each direction is the other's mirror.
 * The inner is a contained scroll region: overflowing layer
 * content scrolls to its end first, only then does a gesture
 * dive on (see useScrollChain).
 */
defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  active: { type: Boolean, default: false },
  leaving: { type: Boolean, default: false },
  /** Sign of (this layer − current layer): -1 above, 0 current, +1 below. */
  position: { type: Number, default: 1 },
});
</script>
<template>
  <section
    class="layer-shell"
    :class="{ 'is-active': active, 'is-leaving': leaving, 'is-above': position < 0, 'is-below': position > 0 }"
    :data-layer="id" :aria-label="label" :aria-hidden="!active" :inert="!active"
  >
    <div class="layer-shell__inner" data-scroll-chain><slot /></div>
  </section>
</template>
<style scoped lang="scss" src="./LayerShell.scss"></style>
