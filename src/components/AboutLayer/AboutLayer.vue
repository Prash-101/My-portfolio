<script setup>
/** AboutLayer — short bio plus skill chips. */
import { profile, skills } from '@/data/content.js';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
import BaseChip from '@/components/BaseChip/BaseChip.vue';
</script>

<template>
  <div class="about-layer">
    <SectionHeading eyebrow="About">
      Design judgment,<br />frontend precision.
    </SectionHeading>
    <p class="about-layer__bio">
      {{ profile.name }} is a {{ profile.role.toLowerCase() }} based in {{ profile.location }},
      currently {{ profile.currentRole.toLowerCase() }}. Real client work is under NDA, so the
      case studies in the next layer are concept projects that show the same skills end to end.
    </p>
    <ul class="about-layer__skills" aria-label="Skills">
      <li v-for="skill in skills" :key="skill"><BaseChip tone="soft">{{ skill }}</BaseChip></li>
    </ul>
  </div>
</template>

<style scoped lang="scss" src="./AboutLayer.scss"></style>
