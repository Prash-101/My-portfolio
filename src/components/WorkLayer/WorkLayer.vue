<script setup>
/**
 * WorkLayer — Selected Work as a horizontal track of case-study blocks.
 *
 * Desktop: two blocks visible, 3 pair stops. Mobile: one full block
 * plus a 1/4 peek of the next, 4 stops — every case study is fully
 * shown, and at the last stop the final block grows to cover the
 * whole track width (no empty peek gap). Scrolling (App via
 * useLayerDive) slides the track by one
 * block; only after the last stop does the next scroll dive to
 * Services. Prev/next arrows mirror the same steps.
 */
import { computed } from 'vue';
import { projects } from '@/data/projects.js';
import CaseStudyCard from '@/components/CaseStudyCard/CaseStudyCard.vue';
import SectionHeading from '@/components/SectionHeading/SectionHeading.vue';
import BaseButton from '@/components/BaseButton/BaseButton.vue';
import ProgressDots from '@/components/ProgressDots/ProgressDots.vue';

const props = defineProps({
  /** Current stop: 0..stops-1 (see useLayerDive work stops). */
  pair: { type: Number, default: 0 },
  /** Total stops: 3 desktop pairs, 4 mobile singles. */
  stops: { type: Number, default: 3 },
  /** Lit progress dots: blocks (fully) visible at once. */
  window: { type: Number, default: 2 },
});
const emit = defineEmits(['expand', 'step']);

/**
 * Track offset: each stop slides exactly one block + gap. The step
 * length is a CSS variable (--work-step) so the mobile 1 + 1/4-peek
 * geometry and desktop 2-up geometry share this one transform.
 */
const trackStyle = computed(() => ({ '--pair': props.pair }));

const pairCount = computed(() => props.stops);
</script>

<template>
  <div class="work-layer" :class="{ 'is-last-stop': pair >= pairCount - 1 }">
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
      <div class="work-layer__track" :style="trackStyle" data-testid="work-track" :data-pair="pair">
        <CaseStudyCard
          v-for="project in projects"
          :key="project.id"
          :project="project"
          @expand="emit('expand', $event)"
        />
      </div>
    </div>

    <div class="work-layer__progress"><div class="work-layer__bar"><span :style="{transform:`scaleX(${pair/(pairCount-1)})`}"></span></div><ProgressDots :total="projects.length" :current="pair" :window="window" /></div>
  </div>
</template>

<style scoped lang="scss" src="./WorkLayer.scss"></style>
