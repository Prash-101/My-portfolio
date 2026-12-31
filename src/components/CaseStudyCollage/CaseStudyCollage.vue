<script setup>
/**
 * CaseStudyCollage — V2 Selected Work masonry collage of mini tiles.
 * Data-driven from project.card.tiles: photo tiles (real case-study
 * screens), logo/orb, palette swatches, type and feature tiles.
 * Decorative (aria-hidden): the card title/description carry meaning.
 */
const props = defineProps({
  project: { type: Object, required: true },
});

// Real screens cropped from the final-design boards.
const screens = import.meta.glob('@/assets/case-studies/*/*.webp', {
  eager: true,
  import: 'default',
});
function screen(tile) {
  return screens[`/src/assets/case-studies/${props.project.id}/${tile.image}.webp`];
}
</script>

<template>
  <div class="case-collage" aria-hidden="true">
    <div
      v-for="(tile, i) in project.card.tiles"
      :key="i"
      class="case-collage__tile"
      :class="[tile.span, { 'has-photo': tile.image }]"
      :style="{ background: tile.bg, color: tile.color }"
    >
      <img v-if="tile.image" class="case-collage__photo" :src="screen(tile)" alt="" loading="lazy" />
      <span class="case-collage__cap" :class="{ 'is-overlay': tile.image }">
        <small>{{ tile.label }}</small>
        <span v-if="tile.orb" class="case-collage__orb" :style="{ background: tile.orb }" />
        <span v-if="tile.swatches" class="case-collage__swatches">
          <i v-for="c in tile.swatches" :key="c" :style="{ background: c }" />
        </span>
        <strong v-if="tile.title">{{ tile.title }}</strong>
        <span v-if="tile.text" class="case-collage__text">{{ tile.text }}</span>
        <span
          v-if="tile.pill"
          class="case-collage__pill"
          :style="{ background: tile.pillBg, color: tile.pillColor || '#fff' }"
        >{{ tile.pill }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./CaseStudyCollage.scss"></style>
