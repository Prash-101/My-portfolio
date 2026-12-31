<script setup>
/**
 * BaseButton — the one button style for the whole site.
 * Props: `variant` ('pill' | 'icon' | 'ghost'). Content via default slot.
 * Native attributes (aria-label, type, disabled) fall through to <button>.
 */
defineProps({
  variant: { type: String, default: 'pill', validator: (v) => ['pill', 'icon', 'ghost'].includes(v) },
});
</script>

<template>
  <button type="button" class="base-button" :class="`base-button--${variant}`">
    <slot />
  </button>
</template>

<style scoped lang="scss" src="./BaseButton.scss"></style>
