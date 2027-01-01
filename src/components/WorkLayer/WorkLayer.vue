<script setup>
/**
 * WorkLayer — Selected Work as a V2-style stacking deck.
 *
 * One full-layout V2 case-study card is on top. Each scroll
 * (App via useLayerDive) raises the next card from below so it
 * stacks on top of the previous one; covered cards scale/tip
 * back slightly and peek out at the top edge, exactly like the
 * Portfolio V2 Selected Work stack. Only after the last card
 * (Amora) is on top does the next scroll dive to Services;
 * scrolling up unstacks in reverse, then back to About.
 * Up/down arrows mirror the same steps.
 */
import { computed } from 'vue';
import { projects } from '@/data/projects.js';
import CaseStudyCard from '@/components/CaseStudyCard/CaseStudyCard.vue';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
import BaseButton from '@/components/BaseButton/BaseButton.vue';
import ProgressDots from '@/components/ProgressDots/ProgressDots.vue';

const props = defineProps({
  /** Top card of the deck: 0..projects.length-1. */
  index: { type: Number, default: 0 },
});
const emit = defineEmits(['expand', 'step']);

const lastIndex = computed(() => projects.length - 1);
const isLast = computed(() => props.index >= lastIndex.value);

/**
 * Per-card stack geometry. Every card's top edge sits one peek
 * step lower than the card beneath it, so covered cards show a
 * strip at the top; covered cards also scale back a touch per
 * level of depth. Upcoming cards wait below the deck and rise.
 */
function cardStyle(i) {
  const depth = props.index - i; // >0 covered, 0 top, <0 upcoming
  return {
    '--stack-top': `calc(var(--stack-peek) * ${i})`,
    '--stack-scale': depth > 0 ? String(1 - depth * 0.025) : '1',
    '--stack-dim': depth > 0 ? String(1 - depth * 0.14) : '1',
    zIndex: i + 1,
  };
}
function cardClass(i) {
  return {
    'is-top': i === props.index,
    'is-stacked': i < props.index,
    'is-upcoming': i > props.index,
  };
}
</script>

<template>
  <div class="work-layer" :class="{ 'is-last-card': isLast }">
    <div class="work-layer__head">
      <SectionHeading eyebrow="Selected Work · Concept Projects">Work that <em>goes deep.</em></SectionHeading>
      <div class="work-layer__controls">
        <span class="work-layer__scroll-label">{{ isLast ? 'Scroll to dive deeper' : 'Scroll to stack next' }}</span>
        <span class="work-layer__count" aria-live="polite">{{ index + 1 }} / {{ projects.length }}</span>
        <BaseButton variant="icon" aria-label="Previous case study" :disabled="index <= 0" @click="emit('step', -1)">
          ↑
        </BaseButton>
        <BaseButton variant="icon" aria-label="Next case study" :disabled="isLast" @click="emit('step', 1)">
          ↓
        </BaseButton>
      </div>
    </div>

    <div class="work-layer__deck" data-testid="work-deck" :data-index="index">
      <CaseStudyCard
        v-for="(project, i) in projects"
        :key="project.id"
        :project="project"
        :active="i === index"
        :class="cardClass(i)"
        :style="cardStyle(i)"
        @expand="(p, rect) => emit('expand', p, rect)"
      />
    </div>

    <div class="work-layer__progress">
      <div class="work-layer__bar"><span :style="{ transform: `scaleX(${index / lastIndex})` }"></span></div>
      <ProgressDots :total="projects.length" :current="index" :window="1" />
    </div>
  </div>
</template>

<style scoped lang="scss" src="./WorkLayer.scss"></style>
