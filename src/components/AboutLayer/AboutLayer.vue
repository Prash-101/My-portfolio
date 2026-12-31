<script setup>
/** AboutLayer — lede + career timeline left, toolbox chips right. */
import { skills } from '@/data/content.js';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
import BaseChip from '@/components/BaseChip/BaseChip.vue';
const timeline=[['UBA Solutions','UI Developer','2022 — now'],['STTN Nepal','Sr. UI/UX Designer',''],['Digital Product Labs · Codewing','UI/UX Designer',''],['Pixel · Knockout System','Frontend / UI','']];
</script>
<template><div class="about-layer">
 <SectionHeading eyebrow="About & Skills">Designer who <em>ships code.</em></SectionHeading>
 <div class="about-layer__grid">
  <div><p class="lede">Based in Kathmandu, Nepal. I build reusable web components with frontend teams by day, and craft concept brands, apps and motion pieces that show where my craft is heading. Real client work stays under NDA — the work in the next layer is concept, labelled as such.</p>
  <ul class="about-layer__timeline"><li v-for="[c,r,y] in timeline" :key="c"><strong>{{c}}</strong><span>{{r}}<template v-if="y"> · {{y}}</template></span></li></ul></div>
  <div><p class="about-layer__toolbox">Toolbox</p>
  <ul class="about-layer__skills" aria-label="Skills"><li v-for="skill in skills" :key="skill"><BaseChip>{{skill}}</BaseChip></li></ul></div>
 </div></div></template>
<style scoped lang="scss" src="./AboutLayer.scss"></style>
