<script setup>
/** ContactLayer — deepest layer: invitation + profile links. */
import { profile } from '@/data/content.js';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
</script>

<template>
  <div class="contact-layer">
    <SectionHeading eyebrow="Contact" title="Let's build the next layer." align="center" />
    <p>
      Available for UI development and design work — websites, WooCommerce stores,
      mobile apps, brands and motion.
    </p>
    <div class="contact-layer__links">
      <a :href="profile.links.linkedin" target="_blank" rel="noopener noreferrer">
        Connect on LinkedIn
      </a>
      <a :href="profile.links.dribbble" target="_blank" rel="noopener noreferrer">
        See Dribbble
      </a>
    </div>
    <p class="contact-layer__foot">{{ profile.name }} · {{ profile.role }} · {{ profile.location }}</p>
  </div>
</template>

<style scoped lang="scss" src="./ContactLayer.scss"></style>
