/**
 * Particle maths for the floating depth field.
 *
 * Particles are always floating: even at rest they drift toward the
 * camera and recycle. Scrolling adds a capped velocity, stretching
 * Swimming through a layer speeds the depth motion: dive = snow
 * rushes toward you and densifies; surface = it recedes and thins.
 * Dots only, slight elongation — never streak lines.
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
/** Elongation ceiling comment above. */
/** Elongation ceiling: a dot may stretch to at most ~2x its radius. */
export const MAX_ELONGATION = 2;
/** Layer transition duration the swim-flow envelope follows (ms). */
export const TRANSITION_BLUR_MS = 760;
/** Peak depth speed (z/frame) while swimming through a layer. */
export const MAX_SWIM_SPEED = 0.011;
/** Fraction of the pool visible at rest / dive peak / surface peak. */
export const REST_DENSITY = 0.7;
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
    gate: (i + random()) / count, // density gate: dive reveals more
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
export function stepParticles(particles, velocity, random = Math.random, dtScale = 1, flow = null) {
  const { rush, stretch, dir } = particleMotion(velocity);
  const scale = clamp(Number.isFinite(dtScale) ? dtScale : 1, 0, 1.25);
  // True z-depth swim: dive (flow dir +1) particles rush TOWARD the
  // camera (z falls, they grow + drift radially out as they pass);
  // surface (dir -1) they move AWAY (z rises, shrink to centre).
  const swim = flow && flow.intensity > 0
    ? flow.direction * flow.intensity * MAX_SWIM_SPEED : 0;
  const speed = swim !== 0 ? swim : rush * dir;
  for (const pt of particles) {
    pt.z -= speed * (0.45 + pt.s * 0.45) * scale;
    if (pt.z <= 0.03) { // passed the camera: respawn far ahead
      pt.z = 0.82 + random() * 0.18; pt.x = random() * 2 - 1; pt.y = random() * 2 - 1; pt.init = false;
    }
    if (pt.z > 1) { // receded into the deep: recycle nearer, keep receding
      pt.z = 0.12 + random() * 0.25; pt.x = random() * 2 - 1; pt.y = random() * 2 - 1; pt.init = false;
    }
  }
  return { rush, stretch, dir, speed };
}

/** Visible fraction of the pool: dive denser, surface thinner. */
export function swimDensity(flow) {
  if (!flow || !(flow.intensity > 0)) return REST_DENSITY;
  return flow.direction > 0
    ? REST_DENSITY + (1 - REST_DENSITY) * flow.intensity
    : REST_DENSITY - 0.28 * flow.intensity;
}

/**
 * Prominence by viewport. Desktop marine snow was too faint to see
 * (user report): more, larger, brighter dots there. Mobile keeps
 * the exact tuned values — appearance there must not regress.
 */
export function particleProfile(width) {
  if (width >= 1024) {
    return { count: 330, radiusScale: 1.6, alphaScale: 2.0, alphaCap: 0.62, glow: 0.16, dotScale: 0.88 };
  }
  if (width >= 640) {
    return { count: 240, radiusScale: 1.3, alphaScale: 1.5, alphaCap: 0.5, glow: 0.1, dotScale: 0.78 };
  }
  return { count: 105, radiusScale: 1.15, alphaScale: 1.45, alphaCap: 0.46, glow: 0, dotScale: 0.72 };
}

/** Cursor field radius / max push in px (desktop pointer only). */
export const POINTER_RADIUS_PX = 190;
export const POINTER_MAX_PUSH_PX = 30;

/** Absolute trail cap for a viewport: <=18px, smaller on tiny screens. */
export function trailCapPx(width, height) {
  return Math.min(MAX_TRAIL_PX, Math.max(10, Math.min(width, height) * 0.045));
}


/**
 * Swim-flow envelope for a layer transition. Intensity follows a
 * sine over the transition (0 at both ends, peak mid-swim).
 * Direction +1 = dive (particles rush toward camera, denser),
 * -1 = surface (particles recede away, thinner).
 */
export function swimFlow(progress, direction) {
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  return {
    intensity: Math.sin(Math.PI * p) ** 1.2,
    direction: direction < 0 ? -1 : 1,
    active: p > 0 && p < 1,
  };
}
/** Back-compat alias. */
export const transitionBlur = swimFlow;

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
  // Radius grows strongly as the particle approaches the camera
  // (z -> 0) and shrinks as it recedes — the swim-past cue. Soft
  // cap so near particles are plump dots, never blobs/wedges.
  const r = Math.min(3.1 * profile.radiusScale,
    (pt.s * (0.35 + 0.85 / Math.max(pt.z, 0.05)) * 0.62) * profile.radiusScale
      * (1 + pointerGlow * 0.3));
  // Slight elongation ONLY: an ellipse at most ~2x its radius along
  // the radial direction of travel. No streak lines (lightsaber
  // feedback) — motion reads from speed, scale and density.
  const flow = options.flow ?? options.blur;
  const rx = x - width / 2; const ry = y - height / 2;
  const distC = Math.hypot(rx, ry) || 1;
  const radialX = rx / distC; const radialY = ry / distC;
  const intensity = flow?.intensity ?? 0;
  const elongation = 1 + Math.min(MAX_ELONGATION - 1,
    intensity * (0.45 + 0.55 * depth) + Math.abs(velocity) * 12);
  const trailLength = r * (elongation - 1); // <= ~1x radius, <= ~5px
  const angle = Math.atan2(radialY, radialX);
  return {
    x, y,
    x2: x - radialX * trailLength, y2: y - radialY * trailLength,
    trailLength,
    elongation,
    angle,
    radialStreak: trailLength * (flow?.direction ?? 1),
    r,
    // Soft alpha; fade very near the camera so passers melt past
    // instead of flashing, and far snow stays faint.
    alpha: Math.min(profile.alphaCap + pointerGlow * 0.2,
      Math.max(0.04, (1.05 - pt.z) * 0.42) * profile.alphaScale + pointerGlow * 0.25)
      * clamp(pt.z / 0.1, 0, 1) * edgeFade(x, y, width, height),
    pointerGlow,
    stretch: elongation,
    color: pt.accent ? colors[0] : colors[1],
    visible: (pt.gate ?? 0) <= swimDensity(flow),
    onScreen: x >= -60 && x <= width + 60 && y >= -60 && y <= height + 60,
  };
}

/** Ease dive velocity back toward idle after a burst. */
export function decayVelocity(velocity, factor = 0.82) {
  const v = clamp(Number.isFinite(velocity) ? velocity : 0, -MAX_VELOCITY, MAX_VELOCITY);
  const next = v * factor;
  return Math.abs(next) < 0.0004 ? 0 : next;
}
