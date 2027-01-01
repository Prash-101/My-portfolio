<script setup>
/**
 * LayerNav — right-hand layer navigation.
 *
 * Vertical rail of line indicators fixed at the right centre: one
 * line per layer (Surface → Contact). Size/opacity follow distance
 * from the current layer — current is the longest line, lit in the
 * sea accent with a glow and its label shown; immediate neighbours
 * are medium; the rest shrink and fade. Other labels appear on
 * hover/focus (desktop).
 * Emits `go` with the target layer index — App travels there step
 * by step through every layer in between (Work stack included),
 * so the dive/surface transition and particle swim play as usual.
 * Native buttons: Tab + Enter/Space work out of the box.
 */
const props = defineProps({
  layers: { type: Array, required: true },
  current: { type: Number, default: 0 },
});
defineEmits(['go']);

/** Distance tier from current: 0 current, 1 neighbour, 2, 3+ far. */
const tier = (index) => Math.min(Math.abs(index - props.current), 3);
</script>

<template>
  <nav class="layer-nav" aria-label="Layer navigation" data-testid="layer-nav">
    <ul class="layer-nav__list">
      <li v-for="(layer, index) in layers" :key="layer.id">
        <button
          type="button"
          class="layer-nav__item"
          :class="[`is-tier-${tier(index)}`, { 'is-current': index === current }]"
          :data-nav-layer="layer.id"
          :data-distance="tier(index)"
          :aria-label="`Go to ${layer.navLabel ?? layer.label} layer`"
          :aria-current="index === current ? 'true' : undefined"
          @click="$emit('go', index)"
        >
          <span class="layer-nav__label">{{ layer.navLabel ?? layer.label }}</span>
          <span class="layer-nav__line" aria-hidden="true" />
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped lang="scss" src="./LayerNav.scss"></style>
