/**
 * Particle maths — ported 1:1 from the approved artifact.
 *
 * Particles live in a perspective field (x, y in -1..1, z depth).
 * They are ALWAYS floating: even at rest z decreases by the base
 * drift, so they slowly rush toward the camera and recycle. When
 * the user scrolls/dives, velocity spikes, the rush multiplies and
 * each particle's trail stretches back along its path — the
 * motion-blur streak. Gold + cream mix, pointer shifts the centre.
 */
export const IDLE_RUSH = 0.0016;

export function createParticles(count, random = Math.random) {
  return Array.from({ length: count }, () => ({
    x: random() * 2 - 1,
    y: random() * 2 - 1,
    z: Math.max(random(), 0.03),
    s: 0.6 + random() * 1.5,
    gold: random() < 0.55,
    px: 0, py: 0, init: false,
  }));
}

/** Rush + trail stretch for a frame velocity (artifact formulas). */
export function particleMotion(velocity) {
  return {
    rush: IDLE_RUSH + Math.abs(velocity) * 0.05,
    stretch: 1 + Math.min(7, Math.abs(velocity) * 110),
    dir: velocity < -0.002 ? -1 : 1,
  };
}

/**
 * Advance one frame. Idle (velocity 0) still moves every particle
 * toward the camera — floating is never switched off. Recycles
 * particles that pass the camera or retreat too far.
 */
export function stepParticles(particles, velocity, random = Math.random) {
  const { rush, stretch, dir } = particleMotion(velocity);
  for (const pt of particles) {
    pt.z -= rush * dir * (0.4 + pt.s * 0.5);
    if (pt.z <= 0.02) { pt.z = 1; pt.x = random() * 2 - 1; pt.y = random() * 2 - 1; pt.init = false; }
    if (pt.z > 1) { pt.z = 0.03; pt.x = random() * 2 - 1; pt.y = random() * 2 - 1; pt.init = false; }
  }
  return { rush, stretch, dir };
}

/** Project to screen space: head dot, trail tail, radius, alpha. */
export function projectParticle(pt, width, height, velocity, pointerX = 0, pointerY = 0) {
  const { stretch } = particleMotion(velocity);
  const cx = width / 2 + pointerX * 26;
  const cy = height / 2 + pointerY * 20;
  const k = 0.55 / pt.z;
  const x = cx + pt.x * k * width * 0.52;
  const y = cy + pt.y * k * height * 0.52;
  const tx = pt.init ? x - (x - pt.px) * stretch : x;
  const ty = pt.init ? y - (y - pt.py) * stretch : y;
  return {
    x, y, x2: tx, y2: ty,
    r: pt.s * (1.15 - pt.z) * 1.9 + 0.3,
    alpha: Math.min(0.9, Math.max(0.06, (1 - pt.z) * 0.95)),
    stretch,
    color: pt.gold ? '216,185,120' : '243,234,217',
    onScreen: x >= -60 && x <= width + 60 && y >= -60 && y <= height + 60,
  };
}

/** Ease dive velocity back toward idle after a burst. */
export function decayVelocity(velocity, factor = 0.93) {
  const next = velocity * factor;
  return Math.abs(next) < 0.0004 ? 0 : next;
}
