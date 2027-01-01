import { describe, expect, it } from 'vitest';
import { burstVelocity, clampFrameScale, createParticles, decayVelocity, IDLE_RUSH, MAX_TRAIL_PX, MAX_VELOCITY, particleMotion, particleProfile, POINTER_MAX_PUSH_PX, projectParticle, resetParticleTrails, stepParticles, trailCapPx, transitionBlur, transitionTrailCapPx, MAX_TRANSITION_TRAIL_PX } from './useParticles.js';

describe('createParticles', () => {
  it('creates artifact-shaped particles', () => {
    const ps = createParticles(50, () => 0.5);
    expect(ps).toHaveLength(50);
    for (const p of ps) { expect(p.z).toBeGreaterThan(0); expect(p.z).toBeLessThanOrEqual(1); expect(typeof p.accent).toBe('boolean'); }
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
    const ps = [{ x: 0, y: 0, z: 0.021, s: 2, accent: true, px: 0, py: 0, init: true }];
    stepParticles(ps, 0, () => 0.5);
    expect(ps[0].z).toBeGreaterThan(0.7); // respawn spread, not all at z=1 expect(ps[0].init).toBe(false);
  });
});

describe('scroll motion blur', () => {
  it('stretch and rush grow with scroll velocity', () => {
    expect(particleMotion(0.05).stretch).toBeGreaterThan(particleMotion(0).stretch * 1.4);
    expect(particleMotion(0.05).rush).toBeGreaterThanOrEqual(IDLE_RUSH * 1.25);
    expect(particleMotion(1).stretch).toBeCloseTo(1.5); // capped: elegant blur, no shards
  });
  it('trail tail stretches back along path when scrolling', () => {
    const pt = { x: 0.4, y: 0, z: 0.5, s: 1, accent: true, px: 722, py: 400, init: true };
    const idle = projectParticle(pt, 1000, 800, 0);
    const fast = projectParticle(pt, 1000, 800, 0.05);
    expect(Math.abs(fast.x - fast.x2)).toBeGreaterThan(Math.abs(idle.x - idle.x2) * 1.4);
  });
  it('surfacing reverses direction', () => {
    expect(particleMotion(-0.05).dir).toBe(-1);
    const ps = createParticles(1, () => 0.5); const z = ps[0].z;
    stepParticles(ps, -0.05, () => 0.5);
    expect(ps[0].z).toBeGreaterThan(z);
  });
  it('trail length is capped in px even on reversal', () => {
    const pt = { x: 0.9, y: 0.9, z: 0.1, s: 2, accent: true, px: -2000, py: -2000, init: true };
    const p = projectParticle(pt, 390, 844, -0.05);
    expect(Math.hypot(p.x - p.x2, p.y - p.y2)).toBeLessThanOrEqual(MAX_TRAIL_PX);
    expect(p.trailLength).toBeLessThanOrEqual(trailCapPx(390, 844));
    expect(p.alpha).toBeLessThanOrEqual(0.34);
    expect(p.r).toBeLessThanOrEqual(1.7);
  });
  it('cyan and ice colours, alpha by depth', () => {
    const cyan = projectParticle({ x: 0, y: 0, z: 0.2, s: 1, accent: true, px: 0, py: 0, init: false }, 1000, 800, 0);
    const ice = projectParticle({ x: 0, y: 0, z: 0.9, s: 1, accent: false, px: 0, py: 0, init: false }, 1000, 800, 0);
    expect(cyan.color).toBe('110, 225, 240'); expect(ice.color).toBe('225, 248, 255');
    expect(cyan.alpha).toBeGreaterThan(ice.alpha);
  });
});

describe('decayVelocity', () => {
  it('eases to idle', () => { expect(decayVelocity(0.03)).toBeCloseTo(MAX_VELOCITY * 0.82); expect(decayVelocity(1)).toBeLessThanOrEqual(MAX_VELOCITY); expect(decayVelocity(0.0001)).toBe(0); });
});

describe('elongation hardening (minimize/restore bug)', () => {
  it('absolute trail cap is <=18px on any viewport', () => {
    for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1440, 900], [2560, 1440]]) {
      expect(trailCapPx(w, h)).toBeLessThanOrEqual(18);
      const pt = { x: 1, y: 1, z: 0.03, s: 2.1, accent: true, px: -5000, py: 5000, init: true };
      expect(projectParticle(pt, w, h, -1).trailLength).toBeLessThanOrEqual(18);
    }
  });
  it('frame time is clamped; long hidden gaps move nothing', () => {
    expect(clampFrameScale(16.667)).toBeCloseTo(1);
    expect(clampFrameScale(33)).toBeCloseTo(1.25); // capped, not 2x
    expect(clampFrameScale(5000)).toBe(0); // minimized: re-seed only
    expect(clampFrameScale(Number.NaN)).toBe(1);
    const ps = createParticles(5, () => 0.5);
    const before = ps.map((p) => p.z);
    stepParticles(ps, MAX_VELOCITY, () => 0.5, clampFrameScale(60_000));
    ps.forEach((p, i) => expect(p.z).toBe(before[i]));
  });
  it('resetParticleTrails drops every stale previous position', () => {
    const ps = createParticles(10, () => 0.5);
    ps.forEach((p) => { p.init = true; p.px = 9999; p.py = -9999; });
    resetParticleTrails(ps);
    for (const p of ps) {
      expect(p.init).toBe(false);
      expect(projectParticle(p, 390, 844, MAX_VELOCITY).trailLength).toBe(0);
    }
  });
  it('burst velocity is capped and reversal never spikes', () => {
    let v = 0;
    for (let i = 0; i < 20; i += 1) v = burstVelocity(v, 1); // ascent spam
    expect(v).toBeLessThanOrEqual(MAX_VELOCITY);
    const reversed = burstVelocity(v, -1);
    expect(reversed).toBeLessThan(0);
    expect(Math.abs(reversed)).toBeLessThan(MAX_VELOCITY * 0.3);
    for (let i = 0; i < 20; i += 1) v = burstVelocity(v, -1);
    expect(v).toBeGreaterThanOrEqual(-MAX_VELOCITY);
    expect(burstVelocity(Number.NaN, 1)).toBeGreaterThan(0);
  });
});

describe('desktop prominence + cursor tracking', () => {
  const pt = { x: 0.2, y: 0.1, z: 0.35, s: 1.4, accent: true, px: 0, py: 0, init: false };
  it('desktop profile is more prominent, mobile unchanged', () => {
    expect(particleProfile(1440).count).toBeGreaterThan(particleProfile(390).count * 2.5);
    expect(particleProfile(390)).toEqual({ count: 60, radiusScale: 1, alphaScale: 1, alphaCap: 0.34, glow: 0, dotScale: 0.62 });
    const mobile = projectParticle(pt, 390, 844, 0);
    const desktop = projectParticle(pt, 1440, 900, 0, 0, 0, undefined, { profile: particleProfile(1440) });
    expect(desktop.alpha).toBeGreaterThan(mobile.alpha * 1.6);
    expect(desktop.r).toBeGreaterThan(mobile.r * 1.4);
    expect(mobile.alpha).toBeLessThanOrEqual(0.34);
  });
  it('cursor field pushes particles away, brightens near, capped push', () => {
    const base = projectParticle(pt, 1440, 900, 0, 0, 0, undefined, { profile: particleProfile(1440) });
    const near = projectParticle(pt, 1440, 900, 0, 0, 0, undefined, {
      profile: particleProfile(1440),
      pointer: { x: base.x - 40, y: base.y, strength: 1 },
    });
    expect(near.x).toBeGreaterThan(base.x); // repelled right, away from cursor
    expect(near.x - base.x).toBeLessThanOrEqual(POINTER_MAX_PUSH_PX);
    expect(near.alpha).toBeGreaterThan(base.alpha);
    expect(near.pointerGlow).toBeGreaterThan(0);
    const far = projectParticle(pt, 1440, 900, 0, 0, 0, undefined, {
      profile: particleProfile(1440),
      pointer: { x: 0, y: 0, strength: 1 },
    });
    expect(far.pointerGlow).toBe(0);
  });
  it('trail stays capped even when cursor jumps across the screen', () => {
    const jumped = { ...pt, px: -3000, py: 3000, init: true };
    const p = projectParticle(jumped, 1440, 900, MAX_VELOCITY, 1, 1, undefined, {
      profile: particleProfile(1440),
      pointer: { x: 720, y: 450, strength: 1 },
    });
    expect(p.trailLength).toBeLessThanOrEqual(18);
  });
  it('depth parallax: near particles shift more with pointer than far', () => {
    const nearPt = { ...pt, z: 0.15 };
    const farPt = { ...pt, z: 0.9 };
    const shift = (q) => projectParticle(q, 1440, 900, 0, 1, 0).x
      - projectParticle(q, 1440, 900, 0, 0, 0).x;
    expect(shift(nearPt)).toBeGreaterThan(shift(farPt));
  });
});

describe('directional transition motion blur', () => {
  const pt = { x: 0.8, y: 0.3, z: 0.25, s: 1.4, accent: true, px: 0, py: 0, init: true };
  const proj = (blur) => {
    const base = projectParticle({ ...pt, init: false }, 390, 844, 0);
    return projectParticle({ ...pt, px: base.x, py: base.y }, 390, 844, 0, 0, 0, undefined, { blur });
  };
  it('envelope is 0 at both ends, peaks mid-transition', () => {
    expect(transitionBlur(0, 1).intensity).toBe(0);
    expect(transitionBlur(1, 1).intensity).toBeCloseTo(0);
    expect(transitionBlur(0.5, 1).intensity).toBeGreaterThan(0.95);
    expect(transitionBlur(0.5, -1).direction).toBe(-1);
    expect(transitionBlur(2, 1).active).toBe(false);
  });
  it('dive streaks radially outward well past rest cap, capped at transition cap', () => {
    const p = proj(transitionBlur(0.5, 1));
    expect(p.trailLength).toBeGreaterThan(18);
    expect(p.trailLength).toBeLessThanOrEqual(transitionTrailCapPx(390, 844));
    expect(p.trailLength).toBeLessThanOrEqual(MAX_TRANSITION_TRAIL_PX);
    expect(p.radialStreak).toBeGreaterThan(10); // tail toward centre
    const rest = proj(null);
    expect(rest.trailLength).toBeLessThanOrEqual(18);
  });
  it('surface streaks inward: exact reverse sign', () => {
    const p = proj(transitionBlur(0.5, -1));
    expect(p.trailLength).toBeGreaterThan(18);
    expect(p.radialStreak).toBeLessThan(-10); // tail outward, head inward
  });
  it('centre particles barely streak; no blur without init (restore-safe)', () => {
    const cBase = projectParticle({ x: 0.02, y: 0.02, z: 0.9, s: 1.4, accent: true, px: 0, py: 0, init: false }, 390, 844, 0);
    const centre = { x: 0.02, y: 0.02, z: 0.9, s: 1.4, accent: true, px: cBase.x, py: cBase.y, init: true };
    expect(projectParticle(centre, 390, 844, 0, 0, 0, undefined,
      { blur: transitionBlur(0.5, 1) }).trailLength).toBeLessThan(12);
    expect(projectParticle({ ...pt, init: false }, 390, 844, 0, 0, 0, undefined,
      { blur: transitionBlur(0.5, 1) }).blurLength).toBe(0);
  });
});
