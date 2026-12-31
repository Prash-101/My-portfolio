<script setup>
/** ServicesLayer — numbered service list. */
import { services } from '@/data/content.js';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
</script>

<template>
  <div class="services-layer">
    <SectionHeading eyebrow="Services" title="What I can build for you" />
    <ol class="services-layer__list">
      <li v-for="(service, index) in services" :key="service.title">
        <span class="services-layer__index">{{ String(index + 1).padStart(2, '0') }}</span>
        <div>
          <h3>{{ service.title }}</h3>
          <p>{{ service.detail }}</p>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped lang="scss" src="./ServicesLayer.scss"></style>
