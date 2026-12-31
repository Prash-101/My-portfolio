<script setup>
/** HeroLayer — surface layer: profile image, name, role, intro. */
import { profile } from '@/data/content.js';
import profileImage from '@/assets/profile.jpg';
</script>

<template>
  <div class="hero-layer">
    <img class="hero-layer__photo" :src="profileImage" :alt="profile.name" width="112" height="112" />
    <p class="eyebrow">{{ profile.role }} · {{ profile.yearsExperience }}</p>
    <h1>Hi, I'm {{ profile.name.split(' ')[0] }}.</h1>
    <p class="hero-layer__intro">{{ profile.intro }}</p>
    <p class="hero-layer__meta">{{ profile.currentRole }} · {{ profile.location }}</p>
  </div>
</template>

<style scoped lang="scss" src="./HeroLayer.scss"></style>
