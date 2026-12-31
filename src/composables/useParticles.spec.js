import { describe, expect, it } from 'vitest';
import { createParticles, decayVelocity, projectParticle, stepParticles } from './useParticles.js';

describe('createParticles', () => {
  it('creates the requested count within sane ranges', () => {
    const particles = createParticles(50, () => 0.5);
    expect(particles).toHaveLength(50);
    for (const p of particles) {
      expect(p.depth).toBeGreaterThanOrEqual(0);
      expect(p.depth).toBeLessThanOrEqual(1);
      expect(p.radius).toBeGreaterThan(0);
    }
  });
});

describe('stepParticles', () => {
  it('moves particles toward the camera when diving', () => {
    const particles = createParticles(1, () => 0.5);
    const before = particles[0].depth;
    stepParticles(particles, 1);
    expect(particles[0].depth).toBeGreaterThan(before);
  });

  it('recycles particles that pass the camera', () => {
    const particles = [{ angle: 0, radius: 0.5, depth: 0.999, size: 1 }];
    stepParticles(particles, 1);
    expect(particles[0].depth).toBeLessThan(0.1);
  });
});

describe('projectParticle', () => {
  it('draws longer streaks at higher velocity (motion blur)', () => {
    const particle = { angle: 0, radius: 0.6, depth: 0.9, size: 1.5 };
    const calm = projectParticle(particle, 1000, 800, 0.05);
    const fast = projectParticle(particle, 1000, 800, 1);
    const calmStreak = Math.abs(calm.x - calm.x2);
    const fastStreak = Math.abs(fast.x - fast.x2);
    expect(fastStreak).toBeGreaterThan(calmStreak * 5);
  });

  it('reverses streak direction when surfacing', () => {
    const particle = { angle: 0, radius: 0.6, depth: 0.9, size: 1.5 };
    const diving = projectParticle(particle, 1000, 800, 1);
    const surfacing = projectParticle(particle, 1000, 800, -1);
    expect(diving.x2).toBeLessThan(diving.x);
    expect(surfacing.x2).toBeGreaterThan(surfacing.x);
  });
});

describe('decayVelocity', () => {
  it('eases velocity to rest', () => {
    expect(decayVelocity(1)).toBeCloseTo(0.94);
    expect(decayVelocity(0.0005)).toBe(0);
  });
});
