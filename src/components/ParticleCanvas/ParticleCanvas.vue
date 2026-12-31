<script setup>
/**
 * ParticleCanvas — full-screen particle field behind the layers.
 *
 * At rest particles drift; every dive (`burst` increments) spikes the
 * velocity so particles streak past the camera with motion-blur trails,
 * then ease back to idle. Pointer movement adds a subtle parallax.
 * Honours prefers-reduced-motion by rendering a static field.
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createParticles, decayVelocity, projectParticle, stepParticles } from '@/composables/useParticles.js';

const props = defineProps({
  /** Increment to trigger a motion-blur burst. */
  burst: { type: Number, default: 0 },
  /** +1 diving deeper, -1 surfacing. */
  direction: { type: Number, default: 1 },
  /** Particle count — keep modest for low-spec phones. */
  count: { type: Number, default: 140 },
});

const canvasRef = ref(null);
let ctx = null;
let particles = [];
let velocity = 0;
let rafId = null;
let pointerX = 0;
let pointerY = 0;
const reducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function resize() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
}

function draw() {
  const canvas = canvasRef.value;
  if (!canvas || !ctx) return;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  stepParticles(particles, velocity);
  for (const particle of particles) {
    const p = projectParticle(particle, width, height, velocity);
    ctx.strokeStyle = `rgba(201, 169, 106, ${p.alpha})`;
    ctx.lineWidth = p.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x + pointerX * particle.depth * 14, p.y + pointerY * particle.depth * 14);
    ctx.lineTo(p.x2 + pointerX * particle.depth * 14, p.y2 + pointerY * particle.depth * 14);
    ctx.stroke();
  }
  velocity = decayVelocity(velocity);
  if (!reducedMotion) rafId = requestAnimationFrame(draw);
}

function onPointerMove(event) {
  pointerX = event.clientX / window.innerWidth - 0.5;
  pointerY = event.clientY / window.innerHeight - 0.5;
}

watch(
  () => props.burst,
  () => {
    if (!reducedMotion) velocity = props.direction;
  },
);

onMounted(() => {
  try {
    ctx = canvasRef.value?.getContext('2d') ?? null;
  } catch {
    ctx = null; // canvas unsupported (e.g. jsdom) — degrade silently
  }
  particles = createParticles(props.count);
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  draw();
});

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId);
  window.removeEventListener('resize', resize);
  window.removeEventListener('pointermove', onPointerMove);
});
</script>

<template>
  <canvas ref="canvasRef" class="particle-canvas" aria-hidden="true" data-testid="particle-canvas" />
</template>

<style scoped lang="scss" src="./ParticleCanvas.scss"></style>
