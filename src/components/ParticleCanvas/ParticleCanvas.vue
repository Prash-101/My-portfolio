<script setup>
/**
 * ParticleCanvas — marine snow BEHIND all content (z-index 0,
 * layers sit at z-10+), pointer-events none.
 *
 * Idle: gentle floating snow. Dive: particles rush TOWARD the
 * camera — faster, growing, denser (swimming forward). Surface:
 * they recede away, shrink and thin out. Dots with at most slight
 * elongation; no streak lines.
 *
 * Elongation hardening: trails are dropped and velocity reset on
 * every viewport/visibility transition (resize, orientation,
 * visualViewport URL-bar show/hide, minimize/restore, blur/focus,
 * pageshow). Frame time is clamped, so hidden time is never
 * replayed as movement. Absolute trail cap lives in useParticles.
 * The canvas exposes data-trail-cap-px / data-max-trail-px so e2e
 * can assert no segment ever exceeds the cap.
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  burstVelocity, clampFrameScale, createParticles, decayVelocity,
  particleProfile, projectParticle, resetParticleTrails, stepParticles,
  trailCapPx, TRANSITION_BLUR_MS, swimFlow, swimDensity,
} from '@/composables/useParticles.js';

const props = defineProps({
  burst: { type: Number, default: 0 },
  direction: { type: Number, default: 1 },
  /** Pause the backdrop field while a case study is expanded: the
   *  expanded page runs its own panel-variant field instead. */
  paused: { type: Boolean, default: false },
  /** 'backdrop' = fixed behind layers. 'panel' = absolute inside the
   *  expanded case-study page, behind its scroll content: capped
   *  count, softer alpha, no glow/cursor — gentle floating only,
   *  so panel scrolling stays smooth and text stays readable. */
  variant: { type: String, default: 'backdrop' },
  /** [accent, ice] RGB triplets for the current depth; lerped. */
  colors: { type: Array, default: () => ['110, 225, 240', '225, 248, 255'] },
});
const canvasRef = ref(null);
let ctx = null, particles = [], velocity = 0, rafId = null, running = true;
let W = 0, H = 0, dpr = 1, pointerX = 0, pointerY = 0, tPointerX = 0, tPointerY = 0;
// Cursor field (desktop mouse only): smoothed px position + strength
// that eases in on move and out when the pointer leaves the window.
let cursorX = -9999, cursorY = -9999, tCursorX = -9999, tCursorY = -9999;
let cursorStrength = 0, tCursorStrength = 0;
let lastTimestamp = null, maxTrailObserved = 0, frameMaxTrail = 0;
/** Active swim flow {direction, start} or null.
 *  Driven by the burst prop (actual layer-change events), envelope
 *  follows the 760ms layer transition; cancelled on any reset. */
let transition = null; // swim flow {direction,start}
/** After any restore transition, dots only for ~600ms: no streak can
 *  be drawn from a stale position while the browser settles. */
let suppressStreaksUntil = 0;
/** Current particle colours, eased toward props.colors each frame
 *  so sinking/surfacing shifts hue as smoothly as the background. */
let colorNow = null;
const parseRgb = (s) => s.split(',').map(Number);
function easedColors() {
  const target = props.colors.map(parseRgb);
  if (!colorNow) colorNow = target.map((c) => [...c]);
  colorNow = colorNow.map((c, i) => c.map((v, j) => v + (target[i][j] - v) * 0.045));
  return colorNow.map((c) => c.map(Math.round).join(', '));
}
const reducedMotion = typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Forget trails + velocity: the only safe state across transitions. */
function resetField(reseed = false) {
  velocity = 0;
  transition = null; // restore/resize: flow cancelled, dots only
  suppressStreaksUntil = performance.now() + 600;
  if (reseed && particles.length) particles = createParticles(particles.length);
  lastTimestamp = null;
  maxTrailObserved = 0;
  pointerX = 0; pointerY = 0; tPointerX = 0; tPointerY = 0;
  cursorStrength = 0; tCursorStrength = 0; cursorX = -9999; cursorY = -9999;
  resetParticleTrails(particles);
  if (ctx) ctx.clearRect(0, 0, W, H);
  publishTrailStats();
}

function publishTrailStats() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  canvas.dataset.trailCapPx = String(Math.round(trailCapPx(W || 390, H || 844)));
  canvas.dataset.maxTrailPx = String(Math.round(maxTrailObserved));
  canvas.dataset.currentTrailMaxPx = String(Math.round(frameMaxTrail));
  canvas.dataset.particleCount = String(particles.length);
}

function effectiveProfile(width) {
  const base = particleProfile(width);
  if (props.variant !== 'panel') return base;
  return {
    ...base,
    count: Math.min(base.count, width >= 1024 ? 120 : 70),
    alphaScale: base.alphaScale * 0.65,
    alphaCap: base.alphaCap * 0.6,
    glow: 0,
    dotScale: base.dotScale * 0.9,
  };
}

function resize() {
  const canvas = canvasRef.value; if (!canvas || !ctx) return;
  const nextW = Math.round(window.innerWidth);
  const nextH = Math.round(window.innerHeight);
  const nextDpr = Math.min(1.6, window.devicePixelRatio || 1);
  if (nextW === W && nextH === H && nextDpr === dpr && particles.length) return;
  const countChanged = effectiveProfile(nextW).count !== particles.length;
  W = nextW; H = nextH; dpr = nextDpr;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Keep the same particles across URL-bar resizes (positions are
  // normalized -1..1, so they renormalize to the new viewport for
  // free); only re-seed when crossing the mobile/desktop count.
  if (countChanged || !particles.length) particles = createParticles(effectiveProfile(W).count);
  resetField();
}

function draw(dtScale = 1) {
  if (!ctx || !W || !H) return;
  ctx.clearRect(0, 0, W, H);
  pointerX += (tPointerX - pointerX) * 0.055;
  pointerY += (tPointerY - pointerY) * 0.055;
  cursorX += (tCursorX - cursorX) * 0.14;
  cursorY += (tCursorY - cursorY) * 0.14;
  cursorStrength += (tCursorStrength - cursorStrength) * 0.07;
  const profile = effectiveProfile(W);
  const canvas = canvasRef.value;
  if (canvas) {
    canvas.dataset.pointerX = pointerX.toFixed(2);
    canvas.dataset.pointerY = pointerY.toFixed(2);
    canvas.dataset.pointerStrength = cursorStrength.toFixed(2);
  }
  const now = performance.now();
  let flow = null;
  if (transition && now >= suppressStreaksUntil) {
    flow = swimFlow((now - transition.start) / TRANSITION_BLUR_MS, transition.direction);
    if (!flow.active) { transition = null; flow = null; }
  }
  frameMaxTrail = 0;
  let visibleCount = 0; let radiusSum = 0;
  stepParticles(particles, velocity, Math.random, dtScale, flow);
  const colors = easedColors();
  for (const pt of particles) {
    const p = projectParticle(pt, W, H, velocity, pointerX, pointerY, colors, {
      profile,
      pointer: { x: cursorX, y: cursorY, strength: cursorStrength },
      flow,
    });
    if (!p.onScreen || !p.visible) { pt.init = false; continue; }
    visibleCount += 1; radiusSum += p.r;
    if (p.trailLength > frameMaxTrail) frameMaxTrail = p.trailLength;
    if (p.trailLength > maxTrailObserved) maxTrailObserved = p.trailLength;
    if (profile.glow > 0) { // soft desktop halo so snow reads at a glance
      ctx.fillStyle = `rgba(${p.color},${p.alpha * profile.glow})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.1, 0, 6.2832); ctx.fill();
    }
    // Dot, slightly elongated along travel while swimming. No lines.
    ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r * profile.dotScale * p.elongation,
      p.r * profile.dotScale, p.angle, 0, 6.2832);
    ctx.fill();
    pt.px = p.x; pt.py = p.y; pt.init = true;
  }
  if (canvas) {
    canvas.dataset.flowIntensity = (flow?.intensity ?? 0).toFixed(2);
    canvas.dataset.flowDirection = String(flow?.direction ?? 0);
    canvas.dataset.visibleCount = String(visibleCount);
    canvas.dataset.density = swimDensity(flow).toFixed(2);
    canvas.dataset.meanRadius = (visibleCount ? radiusSum / visibleCount : 0).toFixed(2);
  }
  publishTrailStats();
  velocity = decayVelocity(velocity);
}

function frame(timestamp) {
  rafId = requestAnimationFrame(frame);
  if (!running || props.paused) { lastTimestamp = null; return; }
  const dt = lastTimestamp === null ? 16.667 : timestamp - lastTimestamp;
  lastTimestamp = timestamp;
  const scale = clampFrameScale(dt);
  if (dt > 2500) {
    // Real minimize/restore gap: re-seed, never replay it.
    resetField(true);
  } else if (scale === 0) {
    // Short jank gap (common mid layer-transition): drop stale
    // trails for one frame only. A full reset here cancelled the
    // transition motion blur and suppressed streaks for 600ms —
    // exactly when the blur should peak (user report).
    resetParticleTrails(particles);
  }
  draw(scale);
}

const finePointer = typeof window !== 'undefined' &&
  window.matchMedia?.('(pointer: fine)').matches;
function onPointerMove(e) {
  // Desktop mouse only: touch behaviour stays exactly as before.
  if (props.variant === 'panel') return; // panel snow just floats
  if (!W || !H || e.pointerType !== 'mouse' || !finePointer || reducedMotion) return;
  tPointerX = (e.clientX / W - 0.5) * 2;
  tPointerY = (e.clientY / H - 0.5) * 2;
  if (cursorStrength < 0.02) { cursorX = e.clientX; cursorY = e.clientY; }
  tCursorX = e.clientX; tCursorY = e.clientY; tCursorStrength = 1;
}
function onPointerLeave() {
  tPointerX = 0; tPointerY = 0; tCursorStrength = 0;
}
function onVisibility() {
  running = !document.hidden;
  resetField(true); // both directions: re-seed, no stale trail survives
}
function onBlur() { resetField(true); }
function onFocus() { resetField(true); }
function onPageShow() { running = !document.hidden; resetField(true); }
function onOrientation() { requestAnimationFrame(resize); }

watch(() => props.paused, (paused) => {
  // Clear + reset so resuming never replays stale trails.
  if (paused) resetField();
});
watch(() => props.burst, () => {
  if (reducedMotion || document.hidden || performance.now() < suppressStreaksUntil) return;
  const next = burstVelocity(velocity, props.direction);
  if (velocity !== 0 && Math.sign(next) !== Math.sign(velocity)) {
    resetParticleTrails(particles); // reversal: drop stale trails
  }
  velocity = next;
  transition = { direction: props.direction < 0 ? -1 : 1, start: performance.now() };
});

onMounted(() => {
  try { ctx = canvasRef.value?.getContext('2d') ?? null; } catch { ctx = null; }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', onOrientation);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('blur', onBlur);
  window.addEventListener('focus', onFocus);
  window.addEventListener('pageshow', onPageShow);
  window.visualViewport?.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);
  if (reducedMotion) draw(0); else frame(performance.now());
});
onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId);
  window.removeEventListener('resize', resize);
  window.removeEventListener('orientationchange', onOrientation);
  window.removeEventListener('pointermove', onPointerMove);
  document.documentElement.removeEventListener('pointerleave', onPointerLeave);
  window.removeEventListener('blur', onBlur);
  window.removeEventListener('focus', onFocus);
  window.removeEventListener('pageshow', onPageShow);
  window.visualViewport?.removeEventListener('resize', resize);
  document.removeEventListener('visibilitychange', onVisibility);
});
</script>
<template>
  <canvas
    ref="canvasRef" class="particle-canvas"
    :class="{ 'particle-canvas--panel': variant === 'panel' }"
    aria-hidden="true"
    :data-testid="variant === 'panel' ? 'panel-particle-canvas' : 'particle-canvas'"
    :data-variant="variant"
  />
</template>
<style scoped lang="scss" src="./ParticleCanvas.scss"></style>
