<script setup>
/**
 * CaseStudyCard — V2 Selected Work card: huge condensed number + name,
 * outlined CONCEPT PROJECT pill, subtitle, masonry collage of mini
 * tiles, short description and a white "Read case study ↗" pill.
 * Clicking the card (or the button) expands the box itself in place
 * (page-push: case page slides in from the right).
 */
import CaseStudyCollage from '@/components/CaseStudyCollage/CaseStudyCollage.vue';

const props = defineProps({
  project: { type: Object, required: true },
  /** Only the top card of the stack is interactive/focusable. */
  active: { type: Boolean, default: true },
});
const emit = defineEmits(['expand']);

function expand(e) {
  if (!props.active) return;
  const card = e.currentTarget.closest('[data-project]');
  emit('expand', props.project, card?.getBoundingClientRect());
}
</script>

<template>
  <article
    class="case-study-card"
    :data-project="project.id"
    :aria-hidden="!active"
    :inert="!active"
    :style="{ background: project.card.bg }"
    @click="expand"
  >
    <div class="case-study-card__top">
      <span class="case-study-card__num">{{ project.card.number }}</span>
      <h3>{{ project.name }}</h3>
      <span class="case-study-card__concept">Concept project</span>
    </div>
    <p class="case-study-card__sub">{{ project.card.subtitle }}</p>

    <CaseStudyCollage :project="project" />

    <div class="case-study-card__foot">
      <p>{{ project.card.description }}</p>
      <button
        class="case-study-card__read"
        :tabindex="active ? 0 : -1"
        :aria-label="`Read ${project.name} case study`"
        @click.stop="expand"
      >
        Read case study ↗
      </button>
    </div>
  </article>
</template>

<style scoped lang="scss" src="./CaseStudyCard.scss"></style>
