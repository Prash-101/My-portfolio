<script setup>
import { profile } from '@/data/content.js';
defineEmits(['surface']);
</script>
<template><div class="contact-layer">
 <p class="eyebrow">Deepest · Contact</p>
 <h2>Let's build<br />something <em>deep.</em></h2>
 <p class="lede">Have a product, brand or page that needs design — and someone who can build it too? Find me here:</p>
 <div class="contact-layer__links">
  <a class="is-primary" :href="profile.links.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
  <a :href="profile.links.dribbble" target="_blank" rel="noopener noreferrer">Dribbble ↗</a>
 </div>
 <button class="contact-layer__back" @click="$emit('surface')">↑ Back to the surface</button>
 <p class="contact-layer__foot">Prashant Shrestha · UI Developer / Designer · Kathmandu</p>
</div></template>
<style scoped lang="scss" src="./ContactLayer.scss"></style>
