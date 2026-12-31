<script setup>
/**
 * Lightbox — full-screen enlarged view of one tile/image.
 * Props: `open`, `label`. Emits `close` on backdrop click or Escape.
 * Content via default slot.
 */
import { onBeforeUnmount, watch } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  label: { type: String, default: 'Enlarged view' },
});
const emit = defineEmits(['close']);

function onKeydown(event) {
  if (event.key === 'Escape') emit('close');
}

// Listen only while open — no idle global listeners.
watch(
  () => props.open,
  (open) => {
    if (open) window.addEventListener('keydown', onKeydown);
    else window.removeEventListener('keydown', onKeydown);
  },
);
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div
    v-if="open"
    class="lightbox"
    data-scroll-chain
    role="dialog"
    :aria-label="label"
    @click="emit('close')"
  >
    <slot />
  </div>
</template>

<style scoped lang="scss" src="./Lightbox.scss"></style>
