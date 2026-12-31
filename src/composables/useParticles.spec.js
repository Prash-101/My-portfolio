import { describe, expect, it } from 'vitest';
import { createParticles, decayVelocity, IDLE_RUSH, particleMotion, projectParticle, stepParticles } from './useParticles.js';

describe('createParticles', () => {
  it('creates artifact-shaped particles', () => {
    const ps = createParticles(50, () => 0.5);
    expect(ps).toHaveLength(50);
    for (const p of ps) { expect(p.z).toBeGreaterThan(0); expect(p.z).toBeLessThanOrEqual(1); expect(typeof p.gold).toBe('boolean'); }
  });
});

describe('idle floating (user-reported bug)', () => {
  it('particles move toward camera at rest, velocity 0', () => {
    const ps = createParticles(20, () => 0.5);
    const before = ps.map((p) => p.z);
    stepParticles(ps, 0, () => 0.5);
    ps.forEach((p, i) => expect(p.z).toBeLessThan(before[i]));
  });
  it('idle rush is the artifact base drift, never zero', () => {
    expect(particleMotion(0).rush).toBe(IDLE_RUSH);
    expect(IDLE_RUSH).toBeGreaterThan(0);
  });
  it('recycles particles passing the camera', () => {
    const ps = [{ x: 0, y: 0, z: 0.021, s: 2, gold: true, px: 0, py: 0, init: true }];
    stepParticles(ps, 0, () => 0.5);
    expect(ps[0].z).toBeGreaterThan(0.7); // respawn spread, not all at z=1 expect(ps[0].init).toBe(false);
  });
});

describe('scroll motion blur', () => {
  it('stretch and rush grow with scroll velocity', () => {
    expect(particleMotion(0.05).stretch).toBeGreaterThan(particleMotion(0).stretch * 3);
    expect(particleMotion(0.05).rush).toBeGreaterThanOrEqual(IDLE_RUSH * 2);
    expect(particleMotion(1).stretch).toBeCloseTo(4.2); // capped: elegant blur, no shards
  });
  it('trail tail stretches back along path when scrolling', () => {
    const pt = { x: 0.4, y: 0, z: 0.5, s: 1, gold: true, px: 760, py: 400, init: true };
    const idle = projectParticle(pt, 1000, 800, 0);
    const fast = projectParticle(pt, 1000, 800, 0.05);
    expect(Math.abs(fast.x - fast.x2)).toBeGreaterThan(Math.abs(idle.x - idle.x2) * 3);
  });
  it('surfacing reverses direction', () => {
    expect(particleMotion(-0.05).dir).toBe(-1);
    const ps = createParticles(1, () => 0.5); const z = ps[0].z;
    stepParticles(ps, -0.05, () => 0.5);
    expect(ps[0].z).toBeGreaterThan(z);
  });
  it('trail length is capped in px even on reversal', () => {
    const pt = { x: 0.9, y: 0.9, z: 0.1, s: 2, gold: true, px: -2000, py: -2000, init: true };
    const p = projectParticle(pt, 390, 844, -0.05);
    expect(Math.hypot(p.x - p.x2, p.y - p.y2)).toBeLessThanOrEqual(390 * 0.16 + 0.01);
    expect(p.alpha).toBeLessThanOrEqual(0.62);
  });
  it('gold and cream colours, alpha by depth', () => {
    const gold = projectParticle({ x: 0, y: 0, z: 0.2, s: 1, gold: true, px: 0, py: 0, init: false }, 1000, 800, 0);
    const cream = projectParticle({ x: 0, y: 0, z: 0.9, s: 1, gold: false, px: 0, py: 0, init: false }, 1000, 800, 0);
    expect(gold.color).toBe('216,185,120'); expect(cream.color).toBe('243,234,217');
    expect(gold.alpha).toBeGreaterThan(cream.alpha);
  });
});

describe('decayVelocity', () => {
  it('eases to idle', () => { expect(decayVelocity(1)).toBeCloseTo(0.93); expect(decayVelocity(0.0001)).toBe(0); });
});
