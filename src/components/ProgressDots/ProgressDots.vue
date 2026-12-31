<script setup>
/**
 * ProgressDots — position indicator for stepped tracks (Work pairs).
 * Props: `total` stops, `current` index. Decorative; the track itself
 * carries the accessible state.
 */
defineProps({
  total: { type: Number, required: true },
  current: { type: Number, default: 0 },
  /** How many consecutive dots are lit (Work: 2 blocks visible). */
  window: { type: Number, default: 1 },
});
</script>

<template>
  <span class="progress-dots" aria-hidden="true">
    <i v-for="stop in total" :key="stop" :class="{ 'is-on': stop - 1 >= current && stop - 1 < current + window }" />
  </span>
</template>

<style scoped lang="scss" src="./ProgressDots.scss"></style>
