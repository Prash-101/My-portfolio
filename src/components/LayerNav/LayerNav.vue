<script setup>
/**
 * LayerNav — right-hand layer navigation.
 *
 * Vertical dot rail fixed at the right centre: one dot per layer
 * (Surface → Contact), current layer lit in the sea accent with its
 * label shown; other labels appear on hover/focus (desktop).
 * Emits `go` with the target layer index — App travels there step
 * by step through every layer in between (Work stack included),
 * so the dive/surface transition and particle swim play as usual.
 * Native buttons: Tab + Enter/Space work out of the box.
 */
defineProps({
  layers: { type: Array, required: true },
  current: { type: Number, default: 0 },
});
defineEmits(['go']);
</script>

<template>
  <nav class="layer-nav" aria-label="Layer navigation" data-testid="layer-nav">
    <ul class="layer-nav__list">
      <li v-for="(layer, index) in layers" :key="layer.id">
        <button
          type="button"
          class="layer-nav__dot"
          :class="{ 'is-current': index === current }"
          :data-nav-layer="layer.id"
          :aria-label="`Go to ${layer.navLabel ?? layer.label} layer`"
          :aria-current="index === current ? 'true' : undefined"
          @click="$emit('go', index)"
        >
          <span class="layer-nav__label">{{ layer.navLabel ?? layer.label }}</span>
          <span class="layer-nav__pip" aria-hidden="true" />
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped lang="scss" src="./LayerNav.scss"></style>
