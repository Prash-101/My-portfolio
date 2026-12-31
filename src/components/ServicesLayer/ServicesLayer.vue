<script setup>
import { services } from '@/data/content.js';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
</script>
<template><div class="services-layer">
 <SectionHeading eyebrow="Services">Six ways I can <em>help you.</em></SectionHeading>
 <ol class="services-layer__list">
  <li v-for="(service,i) in services" :key="service.title">
   <span class="services-layer__index">{{ String(i+1).padStart(2,'0') }}</span>
   <h3>{{ service.title }}</h3><p>{{ service.detail }}</p></li>
 </ol></div></template>
<style scoped lang="scss" src="./ServicesLayer.scss"></style>
