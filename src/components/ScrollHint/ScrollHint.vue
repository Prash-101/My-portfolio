<script setup>
/**
 * ScrollHint — the only navigation chrome: a subtle "Scroll to dive"
 * prompt. (No background numbers, no depth tracker — by design.)
 * Hidden on the last layer and while a case study is expanded.
 */
defineProps({
  visible: { type: Boolean, default: true },
  text: { type: String, default: 'Scroll to dive' },
});
</script>

<template>
  <p v-if="visible" class="scroll-hint" data-testid="scroll-hint">
    <span class="scroll-hint__line" aria-hidden="true" />
    {{ text }}
  </p>
</template>

<style scoped lang="scss" src="./ScrollHint.scss"></style>
