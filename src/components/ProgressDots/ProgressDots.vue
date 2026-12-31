<script setup>
/**
 * ProgressDots — position indicator for stepped tracks (Work pairs).
 * Props: `total` stops, `current` index. Decorative; the track itself
 * carries the accessible state.
 */
defineProps({
  total: { type: Number, required: true },
  current: { type: Number, default: 0 },
});
</script>

<template>
  <span class="progress-dots" aria-hidden="true">
    <i v-for="stop in total" :key="stop" :class="{ 'is-on': stop - 1 === current }" />
  </span>
</template>

<style scoped lang="scss" src="./ProgressDots.scss"></style>
