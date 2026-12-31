/**
 * Particle maths for the motion-blur dive effect.
 *
 * Particles live in a shallow 3D field around the camera. At rest they
 * drift slowly; when the user dives between layers, `velocity` spikes
 * and each particle is drawn as a streak pointing away from the centre
 * of the screen — the classic "rushing past the camera" motion blur.
 *
 * The pure helpers here are unit-tested; ParticleCanvas.vue owns the
 * canvas, animation loop and pointer reaction.
 */

/**
 * Create a particle field.
 * @param {number} count
 * @param {() => number} [random] injectable for deterministic tests
 * @returns {Array<{angle:number, radius:number, depth:number, size:number}>}
 *   angle/radius position the particle around screen centre,
 *   depth (0 far → 1 near) drives size, alpha and streak length.
 */
export function createParticles(count, random = Math.random) {
  return Array.from({ length: count }, () => ({
    angle: random() * Math.PI * 2,
    radius: 0.08 + random() * 0.92,
    depth: random(),
    size: 0.6 + random() * 1.8,
  }));
}

/**
 * Advance particles one frame.
 * Positive velocity = diving deeper (particles rush outward past the
 * camera); negative = surfacing (they stream back inward).
 * @param {ReturnType<typeof createParticles>} particles mutated in place
 * @param {number} velocity current dive velocity, roughly -1..1
 * @returns {number} streak length factor for the renderer
 */
export function stepParticles(particles, velocity) {
  const speed = Math.abs(velocity);
  for (const particle of particles) {
    particle.depth += velocity * 0.012 * (0.4 + particle.depth);
    // Recycle particles that pass the camera (or retreat too far).
    if (particle.depth > 1) particle.depth -= 1;
    if (particle.depth < 0) particle.depth += 1;
    // Gentle idle drift so the field is alive at rest.
    particle.angle += 0.0004;
  }
  return speed;
}

/**
 * Project a particle to screen space with its motion-blur streak.
 * @returns {{x:number,y:number,x2:number,y2:number,alpha:number,width:number}}
 *   (x,y) head, (x2,y2) tail of the streak.
 */
export function projectParticle(particle, width, height, velocity) {
  const cx = width / 2;
  const cy = height / 2;
  const maxRadius = Math.hypot(cx, cy);
  const r = particle.radius * maxRadius * (0.25 + particle.depth * 0.95);
  const x = cx + Math.cos(particle.angle) * r;
  const y = cy + Math.sin(particle.angle) * r;
  // Streak points radially: outward when diving, inward when surfacing.
  const streak = Math.abs(velocity) * 90 * particle.depth;
  const sign = velocity >= 0 ? 1 : -1;
  return {
    x,
    y,
    x2: x - Math.cos(particle.angle) * streak * sign,
    y2: y - Math.sin(particle.angle) * streak * sign,
    alpha: 0.12 + particle.depth * 0.65,
    width: particle.size * (0.5 + particle.depth),
  };
}

/** Ease velocity back toward idle drift after a dive burst. */
export function decayVelocity(velocity, factor = 0.94) {
  const next = velocity * factor;
  return Math.abs(next) < 0.001 ? 0 : next;
}
