<script setup>
/** PersonaCard — one research persona: who they are, what they need. */
import BaseCard from '@/components/BaseCard/BaseCard.vue';

defineProps({
  name: { type: String, required: true },
  need: { type: String, required: true },
});
</script>

<template>
  <BaseCard class="persona-card">
    <h4>{{ name }}</h4>
    <p>{{ need }}</p>
  </BaseCard>
</template>

<style scoped lang="scss" src="./PersonaCard.scss"></style>
