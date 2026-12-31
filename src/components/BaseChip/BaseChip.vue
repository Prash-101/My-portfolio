<script setup>
/**
 * BaseChip — small pill label (skills, deliverables, components).
 * Props: `tone` ('soft' filled | 'outline'). Content via default slot.
 */
defineProps({
  tone: { type: String, default: 'outline', validator: (v) => ['soft', 'outline'].includes(v) },
});
</script>

<template>
  <span class="base-chip" :class="`base-chip--${tone}`"><slot /></span>
</template>

<style scoped lang="scss" src="./BaseChip.scss"></style>
