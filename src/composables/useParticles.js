/**
 * Particle maths for the floating depth field.
 *
 * Particles are always floating: even at rest they drift toward the
 * camera and recycle. Scrolling adds a capped velocity, stretching
 * each short trail into an elegant motion-blur streak.
 *
 * Elongation safety (mobile minimize/restore bug): every quantity
 * that can create a long shard is hard-capped here, in one place —
 * velocity, stretch, absolute trail length in px, radius and alpha.
 * Frame time is clamped too, so a long hidden/minimized gap can
 * never be replayed as one huge movement on restore.
 */
export const IDLE_RUSH = 0.0011;
/** Absolute ceiling for any single trail segment at rest, in CSS px. */
export const MAX_TRAIL_PX = 18;
/**
 * Ceiling ONLY during an active layer transition: radial motion-blur
 * streaks (forward/backward through the water). The 18px rest cap
 * killed the dive feel (user report); this restores it while the
 * envelope below guarantees it exists only mid-transition and can
 * never appear on minimize/restore (suppression cancels it).
 */
export const MAX_TRANSITION_TRAIL_PX = 56;
/** Layer transition duration the blur envelope follows (ms). */
export const TRANSITION_BLUR_MS = 760;
/** Velocity ceiling: bursts can never exceed this, however spammed. */
export const MAX_VELOCITY = 0.018;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function createParticles(count, random = Math.random) {
  // Stratified grid + jitter: even marine-snow spread, no shard columns.
  const cols = Math.ceil(Math.sqrt(count * 1.6));
  const rows = Math.ceil(count / cols);
  return Array.from({ length: count }, (_, i) => ({
    x: ((i % cols) + 0.15 + random() * 0.7) / cols * 2 - 1,
    y: (Math.floor(i / cols) + 0.15 + random() * 0.7) / rows * 2 - 1,
    z: Math.max(random(), 0.03),
    s: 0.6 + random() * 1.5,
    accent: random() < 0.55,
    px: 0, py: 0, init: false,
  }));
}

/**
 * Drop every stored previous position. Call after resize,
 * orientation change, URL-bar show/hide and visibility restore:
 * old coordinates belong to a different viewport, and drawing a
 * trail from them is exactly what produced the long shards.
 */
export function resetParticleTrails(particles) {
  for (const pt of particles) { pt.init = false; pt.px = 0; pt.py = 0; }
  return particles;
}

/**
 * Convert a rAF timestamp gap into a movement scale.
 * Normal frames scale ~1. A gap over 80ms (minimized, tab switch,
 * long jank) returns 0: that frame only re-seeds positions, it
 * never replays the hidden time as movement.
 */
export function clampFrameScale(dtMs) {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return 1;
  if (dtMs > 80) return 0;
  return clamp(dtMs / 16.667, 0, 1.25);
}

/** Rush + trail stretch for a frame velocity, all capped. */
export function particleMotion(velocity) {
  const v = clamp(Number.isFinite(velocity) ? velocity : 0, -MAX_VELOCITY, MAX_VELOCITY);
  return {
    rush: IDLE_RUSH + Math.abs(v) * 0.018,
    // Max 1.5x: a soft blur streak, never a shard.
    stretch: 1 + Math.min(0.5, Math.abs(v) * 28),
    dir: v < -0.002 ? -1 : 1,
  };
}

/**
 * Next velocity after a dive/surface burst. Reversal blends from a
 * small value instead of flipping sign at full strength, and the
 * result is always inside ±MAX_VELOCITY however often it fires
 * (e.g. every step of the back-to-surface ascent).
 */
export function burstVelocity(current, direction) {
  const target = MAX_VELOCITY * (direction < 0 ? -1 : 1);
  const now = clamp(Number.isFinite(current) ? current : 0, -MAX_VELOCITY, MAX_VELOCITY);
  if (now !== 0 && Math.sign(now) !== Math.sign(target)) return target * 0.25;
  return clamp(now + target * 0.3, -MAX_VELOCITY, MAX_VELOCITY);
}

/**
 * Advance one frame. `dtScale` comes from clampFrameScale, so a
 * restore-after-minimize frame (scale 0) moves nothing. Idle
 * (velocity 0) still drifts — floating is never switched off.
 */
export function stepParticles(particles, velocity, random = Math.random, dtScale = 1) {
  const { rush, stretch, dir } = particleMotion(velocity);
  const scale = clamp(Number.isFinite(dtScale) ? dtScale : 1, 0, 1.25);
  for (const pt of particles) {
    pt.z -= rush * dir * (0.4 + pt.s * 0.5) * scale;
    if (pt.z <= 0.02) { pt.z = 0.72 + random() * 0.28; pt.x = random() * 2 - 1; pt.y = random() * 2 - 1; pt.init = false; }
    if (pt.z > 1) { pt.z = 0.05 + random() * 0.2; pt.x = random() * 2 - 1; pt.y = random() * 2 - 1; pt.init = false; }
  }
  return { rush, stretch, dir };
}

/**
 * Prominence by viewport. Desktop marine snow was too faint to see
 * (user report): more, larger, brighter dots there. Mobile keeps
 * the exact tuned values — appearance there must not regress.
 */
export function particleProfile(width) {
  if (width >= 1024) {
    return { count: 190, radiusScale: 1.6, alphaScale: 2.0, alphaCap: 0.62, glow: 0.16, dotScale: 0.88 };
  }
  if (width >= 640) {
    return { count: 140, radiusScale: 1.3, alphaScale: 1.5, alphaCap: 0.5, glow: 0.1, dotScale: 0.78 };
  }
  return { count: 60, radiusScale: 1, alphaScale: 1, alphaCap: 0.34, glow: 0, dotScale: 0.62 };
}

/** Cursor field radius / max push in px (desktop pointer only). */
export const POINTER_RADIUS_PX = 190;
export const POINTER_MAX_PUSH_PX = 30;

/** Absolute trail cap for a viewport: <=18px, smaller on tiny screens. */
export function trailCapPx(width, height) {
  return Math.min(MAX_TRAIL_PX, Math.max(10, Math.min(width, height) * 0.045));
}

/** Transition streak cap: <=56px, scaled down on small screens. */
export function transitionTrailCapPx(width, height) {
  return Math.min(MAX_TRANSITION_TRAIL_PX,
    Math.max(28, Math.min(width, height) * 0.13));
}

/**
 * Motion-blur envelope for a layer transition. Intensity follows a
 * sine over the transition (0 at both ends, peak mid-dive) so
 * streaks grow as you accelerate through the layer and melt back
 * to dots as you settle. Direction +1 = dive (streak radially
 * outward, moving forward), -1 = surface (streak inward, reverse).
 */
export function transitionBlur(progress, direction) {
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  return {
    intensity: Math.sin(Math.PI * p) ** 1.2,
    direction: direction < 0 ? -1 : 1,
    active: p > 0 && p < 1,
  };
}

/** Fade near viewport edges so streaks never pile into columns. */
function edgeFade(x, y, width, height) {
  const fx = clamp(Math.min(x, width - x) / (width * 0.14), 0, 1);
  const fy = clamp(Math.min(y, height - y) / (height * 0.1), 0, 1);
  return 0.25 + 0.75 * Math.min(fx, fy);
}

/**
 * Project to screen space: head dot, trail tail, radius, alpha.
 * `options.profile` scales prominence (desktop brighter/bigger);
 * `options.pointer` = { x, y, strength } in px adds a gentle
 * repulsion + brightening field around the cursor. Defaults keep
 * the original mobile look exactly.
 */
export function projectParticle(pt, width, height, velocity, pointerX = 0, pointerY = 0, colors = ['110, 225, 240', '225, 248, 255'], options = {}) {
  const { stretch } = particleMotion(velocity);
  const profile = options.profile ?? particleProfile(0);
  const depth = 1 - clamp(pt.z, 0, 1); // near particles react most
  // Depth parallax: near snow shifts more with the cursor than far.
  const parallax = options.parallax ?? 1;
  const cx = width / 2 + pointerX * (14 + 34 * depth) * parallax;
  const cy = height / 2 + pointerY * (10 + 26 * depth) * parallax;
  const k = 0.55 / Math.max(pt.z, 0.03);
  let x = cx + pt.x * k * width * 0.52;
  let y = cy + pt.y * k * height * 0.52;
  // Cursor field: smooth quadratic falloff push away + glow boost.
  let pointerGlow = 0;
  const pointer = options.pointer;
  if (pointer && pointer.strength > 0.01) {
    const dxp = x - pointer.x;
    const dyp = y - pointer.y;
    const dist = Math.hypot(dxp, dyp);
    if (dist < POINTER_RADIUS_PX) {
      const falloff = (1 - dist / POINTER_RADIUS_PX) ** 2;
      const push = Math.min(POINTER_MAX_PUSH_PX,
        falloff * POINTER_MAX_PUSH_PX * pointer.strength * (0.45 + depth));
      const ux = dist > 0.001 ? dxp / dist : 1;
      const uy = dist > 0.001 ? dyp / dist : 0;
      x += ux * push;
      y += uy * push;
      pointerGlow = falloff * pointer.strength;
    }
  }
  let dx = pt.init ? (x - pt.px) * stretch : 0;
  let dy = pt.init ? (y - pt.py) * stretch : 0;
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) { dx = 0; dy = 0; }
  // Directional motion blur, only while a layer transition runs
  // (options.blur from transitionBlur). Streak is radial from the
  // viewport centre: dive = head rushing outward, tail toward
  // centre; surface = exact reverse. Length scales with envelope
  // intensity, nearness and distance from centre (centre particles
  // barely streak, edge particles sweep past) — even, no clusters.
  const blur = options.blur;
  let blurLength = 0;
  let radialX = 0; let radialY = 0;
  if (blur && blur.intensity > 0.01 && pt.init) {
    const rx = x - width / 2;
    const ry = y - height / 2;
    const dist = Math.hypot(rx, ry);
    if (dist > 1) {
      radialX = rx / dist; radialY = ry / dist;
      const radialFactor = 0.35 + 0.65 * clamp(dist / (Math.min(width, height) * 0.55), 0, 1);
      blurLength = blur.intensity * transitionTrailCapPx(width, height)
        * (0.55 + 0.45 * depth) * radialFactor;
      dx += radialX * blur.direction * blurLength;
      dy += radialY * blur.direction * blurLength;
    }
  }
  const maxTrail = blurLength > 0
    ? transitionTrailCapPx(width, height)
    : trailCapPx(width, height);
  const len = Math.hypot(dx, dy);
  if (len > maxTrail) { const k2 = (maxTrail / len) * 0.999999; dx *= k2; dy *= k2; }
  return {
    x, y, x2: x - dx, y2: y - dy,
    trailLength: Math.hypot(dx, dy),
    blurLength,
    // Signed radial alignment of the streak: + dive/outward, - surface.
    radialStreak: dx * radialX + dy * radialY,
    // Radius capped so near-camera particles stay dots, not wedges;
    // desktop profile scales the cap up, cursor proximity swells a touch.
    r: Math.min(1.7 * profile.radiusScale,
      (pt.s * (1.15 - pt.z) * 1.05 + 0.2) * profile.radiusScale * (1 + pointerGlow * 0.35)),
    alpha: Math.min(profile.alphaCap + pointerGlow * 0.25,
      Math.max(0.04, (1 - pt.z) * 0.45) * profile.alphaScale + pointerGlow * 0.3)
      * Math.min(1, pt.z / 0.14) * edgeFade(x, y, width, height),
    pointerGlow,
    stretch,
    color: pt.accent ? colors[0] : colors[1],
    onScreen: x >= -60 && x <= width + 60 && y >= -60 && y <= height + 60,
  };
}

/** Ease dive velocity back toward idle after a burst. */
export function decayVelocity(velocity, factor = 0.82) {
  const v = clamp(Number.isFinite(velocity) ? velocity : 0, -MAX_VELOCITY, MAX_VELOCITY);
  const next = v * factor;
  return Math.abs(next) < 0.0004 ? 0 : next;
}
