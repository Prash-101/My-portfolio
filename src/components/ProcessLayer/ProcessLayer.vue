<script setup>
/** ProcessLayer — how a project moves from research to tested build. */
import { processSteps } from '@/data/content.js';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
import BaseCard from '@/components/BaseCard/BaseCard.vue';
</script>

<template>
  <div class="process-layer">
    <SectionHeading eyebrow="Process" title="How I work" />
    <ol class="process-layer__steps">
      <BaseCard v-for="step in processSteps" :key="step.title" as="li">
        <h3>{{ step.title }}</h3>
        <p>{{ step.detail }}</p>
      </BaseCard>
    </ol>
  </div>
</template>

<style scoped lang="scss" src="./ProcessLayer.scss"></style>
