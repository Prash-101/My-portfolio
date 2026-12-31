<script setup>
/**
 * MasonryGrid — CSS-columns masonry layout (hi-fi showcase).
 * Children should use `break-inside: avoid` (see CaseStudyExpanded).
 * Props: `columns` at desktop width (collapses 3 → 2 → 1 responsively
 * when left at the default 3).
 */
defineProps({
  columns: { type: Number, default: 3 },
});
</script>

<template>
  <div class="masonry-grid" :style="{ '--masonry-columns': columns }">
    <slot />
  </div>
</template>

<style scoped lang="scss" src="./MasonryGrid.scss"></style>
