<script setup>
import { processSteps } from '@/data/content.js';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
</script>
<template><div class="process-layer">
 <SectionHeading eyebrow="Process">How a project <em>dives.</em></SectionHeading>
 <ol class="process-layer__steps">
  <li v-for="(step,i) in processSteps" :key="step.title">
   <span class="process-layer__num">{{ String(i+1).padStart(2,'0') }}</span>
   <h3>{{ step.title }}</h3><p>{{ step.detail }}</p></li>
 </ol></div></template>
<style scoped lang="scss" src="./ProcessLayer.scss"></style>
