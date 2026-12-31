<script setup>
/** CaseStudyCard — photo block; clicking expands the box itself (no modal). */
import { computed } from 'vue';
import aura from '@/assets/projects/aura.jpg';import savoria from '@/assets/projects/savoria.jpg';
import shopora from '@/assets/projects/shopora.jpg';import amora from '@/assets/projects/amora.jpg';
const props=defineProps({project:{type:Object,required:true}});
const emit=defineEmits(['expand']);
function expand(e){const card=e.currentTarget.closest('[data-project]');emit('expand',props.project,card?.getBoundingClientRect());}
const images={aura,savoria,shopora,amora};
const image=computed(()=>images[props.project.id]);
</script>
<template><article class="case-study-card" :data-project="project.id" @click="expand">
 <img class="case-study-card__photo" :src="image" :alt="`${project.name} design`" loading="lazy" />
 <div class="case-study-card__body">
  <p class="case-study-card__tag">Concept · {{ project.category }}</p>
  <h3>{{ project.name }}</h3>
  <p class="case-study-card__tagline">{{ project.tagline }}</p>
  <button class="case-study-card__open" :aria-label="`Expand ${project.name} case study`" @click.stop="expand">Tap to expand case study ⤢</button>
 </div></article></template>
<style scoped lang="scss" src="./CaseStudyCard.scss"></style>
