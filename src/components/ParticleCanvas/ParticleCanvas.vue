<script setup>
/**
 * ParticleCanvas — actively floating field ABOVE the layers
 * (artifact z-index 30, below vignette), pointer-events none.
 * Idle: base drift rush toward camera, visible gold/cream dots
 * with short trails. Scroll/dive burst: velocity spike stretches
 * trails into motion-blur streaks (halo + core), then decays.
 * Pointer smoothly shifts the field centre. Pauses when tab hidden.
 * Reduced motion: static field, no loop.
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createParticles, decayVelocity, projectParticle, stepParticles } from '@/composables/useParticles.js';

const props = defineProps({
  burst: { type: Number, default: 0 },
  direction: { type: Number, default: 1 },
});
const canvasRef = ref(null);
let ctx = null, particles = [], velocity = 0, rafId = null, running = true;
let W = 0, H = 0, pointerX = 0, pointerY = 0, tPointerX = 0, tPointerY = 0;
const reducedMotion = typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function resize() {
  const canvas = canvasRef.value; if (!canvas || !ctx) return;
  const dpr = Math.min(1.6, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = createParticles(W < 640 ? 95 : 170);
}
function draw() {
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  pointerX += (tPointerX - pointerX) * 0.04;
  pointerY += (tPointerY - pointerY) * 0.04;
  stepParticles(particles, velocity);
  for (const pt of particles) {
    const p = projectParticle(pt, W, H, velocity, pointerX, pointerY);
    if (!p.onScreen) { pt.init = false; continue; }
    if (pt.init) {
      ctx.lineCap = 'round';
      if (p.stretch > 1.4) { // soft wide halo, only while streaking
        ctx.strokeStyle = `rgba(${p.color},${p.alpha * 0.08})`;
        ctx.lineWidth = p.r * 1.8;
        ctx.beginPath(); ctx.moveTo(p.x2, p.y2); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      ctx.strokeStyle = `rgba(${p.color},${p.alpha * 0.5})`;
      ctx.lineWidth = p.r;
      ctx.beginPath(); ctx.moveTo(p.x2, p.y2); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.62, 0, 6.2832); ctx.fill();
    pt.px = p.x; pt.py = p.y; pt.init = true;
  }
  velocity = decayVelocity(velocity);
}
function frame() { rafId = requestAnimationFrame(frame); if (running) draw(); }
function onPointerMove(e) { tPointerX = (e.clientX / W - 0.5) * 2; tPointerY = (e.clientY / H - 0.5) * 2; }
function onVisibility() { running = !document.hidden; }

watch(() => props.burst, () => {
  if (reducedMotion) return;
  // Smooth reversal: never flip velocity instantly (that drew shard
  // clusters during ascent); blend toward a capped target instead.
  const target = 0.042 * props.direction;
  if (Math.sign(velocity) !== Math.sign(target)) {
    for (const pt of particles) pt.init = false; // drop stale trails
    velocity = target * 0.35;
  } else {
    velocity = Math.max(-0.045, Math.min(0.045, velocity + target * 0.55));
  }
});

onMounted(() => {
  try { ctx = canvasRef.value?.getContext('2d') ?? null; } catch { ctx = null; }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  if (reducedMotion) draw(); else frame();
});
onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId);
  window.removeEventListener('resize', resize);
  window.removeEventListener('pointermove', onPointerMove);
  document.removeEventListener('visibilitychange', onVisibility);
});
</script>
<template>
  <canvas ref="canvasRef" class="particle-canvas" aria-hidden="true" data-testid="particle-canvas" />
</template>
<style scoped lang="scss" src="./ParticleCanvas.scss"></style>
