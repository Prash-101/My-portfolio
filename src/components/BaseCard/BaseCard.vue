<script setup>
/**
 * BaseCard — frosted panel surface. Content via default slot.
 * Props: `as` (element tag, default 'div'), `padded` (default true).
 */
defineProps({
  as: { type: String, default: 'div' },
  padded: { type: Boolean, default: true },
});
</script>

<template>
  <component :is="as" class="base-card" :class="{ 'base-card--padded': padded }">
    <slot />
  </component>
</template>

<style scoped lang="scss" src="./BaseCard.scss"></style>
