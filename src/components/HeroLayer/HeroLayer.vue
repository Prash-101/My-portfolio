<script setup>
/** HeroLayer — Surface: thin/bold two-line name, halo portrait right, stats row. */
import { profile } from '@/data/content.js';
import profileImage from '@/assets/avatar.webp';
defineEmits(['dive']);
const stats=[['7+ yrs','Experience'],['Since 2022','UI Developer · UBA Solutions'],['6 crafts','Logo to motion graphics']];
</script>
<template>
 <div class="hero-layer">
  <div class="hero-layer__grid">
   <div>
    <p class="eyebrow">Surface</p>
    <h1><span class="hero-layer__first">Prashant</span><br /><span class="hero-layer__last">Shrestha<span class="hero-layer__dot">.</span></span></h1>
    <p class="hero-layer__role">UI Developer <span>/</span> Designer</p>
    <p class="lede">{{ profile.intro }}</p>
    <button class="hero-layer__dive" @click="$emit('dive')">Dive deeper <span aria-hidden="true">↓</span></button>
   </div>
   <div class="hero-layer__photo"><img :src="profileImage" :alt="profile.name" width="270" height="270" /></div>
  </div>
  <dl class="hero-layer__stats">
   <div v-for="[v,l] in stats" :key="l"><dt>{{ l }}</dt><dd>{{ v }}</dd></div>
  </dl>
 </div>
</template>
<style scoped lang="scss" src="./HeroLayer.scss"></style>
