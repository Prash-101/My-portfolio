<script setup>
/**
 * CaseStudyCard — one case-study block on the Work layer track.
 * Clicking Expand grows the box itself (CaseStudyExpanded) — no modal.
 * Emits `expand` with the project.
 */
import BaseButton from '@/components/BaseButton/BaseButton.vue';
import BaseChip from '@/components/BaseChip/BaseChip.vue';

defineProps({
  project: { type: Object, required: true },
});
defineEmits(['expand']);
</script>

<template>
  <article
    class="case-study-card"
    :style="{ '--card-bg': project.palette.bg, '--card-accent': project.palette.accent }"
    :data-project="project.id"
  >
    <p class="case-study-card__category">{{ project.category }}</p>
    <h3 class="case-study-card__name">{{ project.name }}</h3>
    <p class="case-study-card__tagline">{{ project.tagline }}</p>
    <ul class="case-study-card__deliverables">
      <li v-for="item in project.deliverables.slice(0, 3)" :key="item">
        <BaseChip>{{ item }}</BaseChip>
      </li>
    </ul>
    <div class="case-study-card__foot">
      <span v-if="project.concept" class="case-study-card__badge">Concept project</span>
      <BaseButton
        class="case-study-card__open"
        :aria-label="`Expand ${project.name} case study`"
        @click="$emit('expand', project)"
      >
        Expand case study →
      </BaseButton>
    </div>
  </article>
</template>

<style scoped lang="scss" src="./CaseStudyCard.scss"></style>
