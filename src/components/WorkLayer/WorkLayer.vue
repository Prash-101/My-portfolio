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
  transform: `translateX(calc(${-props.pair} * (50% + 9px)))`,
}));

const pairCount = projects.length - 1;
</script>

<template>
  <div class="work-layer">
    <div class="work-layer__head">
      <SectionHeading eyebrow="Selected Work · Concept Projects">Work that <em>goes deep.</em></SectionHeading>
      <div class="work-layer__controls"><span class="work-layer__scroll-label">{{ pair >= pairCount - 1 ? 'Scroll to dive deeper' : 'Scroll for more' }}</span>
        <BaseButton variant="icon" aria-label="Previous case studies" :disabled="pair <= 0" @click="emit('step', -1)">
          ←
        </BaseButton>
        <BaseButton variant="icon" aria-label="Next case studies" :disabled="pair >= pairCount - 1" @click="emit('step', 1)">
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

    <div class="work-layer__progress"><div class="work-layer__bar"><span :style="{transform:`scaleX(${pair/(pairCount-1)})`}"></span></div><ProgressDots :total="projects.length" :current="pair" :window="2" /></div>
  </div>
</template>

<style scoped lang="scss" src="./WorkLayer.scss"></style>
