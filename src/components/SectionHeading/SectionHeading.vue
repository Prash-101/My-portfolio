<script setup>
/**
 * SectionHeading — eyebrow + heading pair used by every layer.
 * Props: `eyebrow`, `title`, `align` ('left' | 'center').
 * Use the default slot instead of `title` for multi-line headings.
 */
defineProps({
  eyebrow: { type: String, required: true },
  title: { type: String, default: '' },
  align: { type: String, default: 'left', validator: (v) => ['left', 'center'].includes(v) },
});
</script>

<template>
  <div class="section-heading" :class="`section-heading--${align}`">
    <p class="eyebrow">{{ eyebrow }}</p>
    <h2><slot>{{ title }}</slot></h2>
  </div>
</template>

<style scoped lang="scss" src="./SectionHeading.scss"></style>
