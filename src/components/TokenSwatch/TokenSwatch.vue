<script setup>
/** TokenSwatch — one design-token colour: swatch, name, hex. */
import BaseCard from '@/components/BaseCard/BaseCard.vue';

defineProps({
  name: { type: String, required: true },
  hex: { type: String, required: true },
});
</script>

<template>
  <BaseCard class="token-swatch">
    <span class="token-swatch__chip" :style="{ background: hex }" aria-hidden="true" />
    <h4>{{ name }}</h4>
    <p>{{ hex }}</p>
  </BaseCard>
</template>

<style scoped lang="scss" src="./TokenSwatch.scss"></style>
