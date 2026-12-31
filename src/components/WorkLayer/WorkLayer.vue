<script setup>
/**
 * WorkLayer — Selected Work as a horizontal track of case-study blocks.
 *
 * Two blocks are visible at a time. Scrolling (handled in App via
 * useLayerDive) slides the track by one block: Aura+Savoria →
 * Savoria+Shopora → Shopora+Amora. Only after the last pair does the
 * next scroll dive to Services. Prev/next arrows mirror the same steps.
 */
import { computed } from 'vue';
import { projects } from '@/data/projects.js';
import CaseStudyCard from '@/components/CaseStudyCard/CaseStudyCard.vue';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
import BaseButton from '@/components/BaseButton/BaseButton.vue';
import ProgressDots from '@/components/ProgressDots/ProgressDots.vue';

const props = defineProps({
  /** Current pair stop: 0, 1 or 2 (see useLayerDive.WORK_PAIR_COUNT). */
  pair: { type: Number, default: 0 },
});
const emit = defineEmits(['expand', 'step']);

/** Track offset: each stop slides exactly one block (50% + half gap). */
const trackStyle = computed(() => ({
  transform: `translateX(calc(${-props.pair} * (50% + 0.75rem)))`,
}));

const pairCount = projects.length - 1;
</script>

<template>
  <div class="work-layer">
    <div class="work-layer__head">
      <SectionHeading eyebrow="Selected Work" title="Case studies" />
      <div class="work-layer__controls">
        <BaseButton variant="icon" aria-label="Previous case studies" @click="emit('step', -1)">
          ←
        </BaseButton>
        <ProgressDots :total="pairCount" :current="pair" />
        <BaseButton variant="icon" aria-label="Next case studies" @click="emit('step', 1)">
          →
        </BaseButton>
      </div>
    </div>

    <div class="work-layer__viewport">
      <div class="work-layer__track" :style="trackStyle" data-testid="work-track">
        <CaseStudyCard
          v-for="project in projects"
          :key="project.id"
          :project="project"
          @expand="emit('expand', $event)"
        />
      </div>
    </div>

    <p class="work-layer__note">
      Concept projects — real client work is under NDA. Keep scrolling to reveal the rest,
      then dive to Services.
    </p>
  </div>
</template>

<style scoped lang="scss" src="./WorkLayer.scss"></style>
