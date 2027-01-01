import { describe, expect, it } from 'vitest';
import { burstVelocity, clampFrameScale, createParticles, decayVelocity, IDLE_RUSH, MAX_TRAIL_PX, MAX_VELOCITY, particleMotion, particleProfile, POINTER_MAX_PUSH_PX, projectParticle, resetParticleTrails, stepParticles, trailCapPx, swimFlow, swimDensity, MAX_ELONGATION, REST_DENSITY } from './useParticles.js';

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
  it('dots elongate only slightly, never streak lines', () => {
    const pt = { x: 0.4, y: 0, z: 0.5, s: 1, accent: true, px: 722, py: 400, init: true };
    const fast = projectParticle(pt, 1000, 800, 0.05, 0, 0, undefined, { flow: swimFlow(0.5, 1) });
    expect(fast.elongation).toBeLessThanOrEqual(MAX_ELONGATION);
    expect(fast.trailLength).toBeLessThanOrEqual(fast.r * 1.01);
    expect(fast.trailLength).toBeLessThanOrEqual(6);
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
    expect(p.alpha).toBeLessThanOrEqual(0.46);
    expect(p.r).toBeLessThanOrEqual(3.6);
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
      expect(projectParticle(p, 390, 844, MAX_VELOCITY).trailLength).toBeLessThanOrEqual(6);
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
    expect(particleProfile(390).count).toBe(105);
    const mobile = projectParticle(pt, 390, 844, 0);
    const desktop = projectParticle(pt, 1440, 900, 0, 0, 0, undefined, { profile: particleProfile(1440) });
    expect(desktop.alpha).toBeGreaterThan(mobile.alpha * 1.15);
    expect(desktop.r).toBeGreaterThan(mobile.r * 0.95);
    expect(mobile.alpha).toBeLessThanOrEqual(0.46);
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

describe('swim-through-sea particle motion', () => {
  it('envelope 0 at ends, peaks mid-swim; density dive>rest>surface', () => {
    expect(swimFlow(0, 1).intensity).toBe(0);
    expect(swimFlow(0.5, 1).intensity).toBeGreaterThan(0.95);
    expect(swimDensity(swimFlow(0.5, 1))).toBeGreaterThan(0.95);
    expect(swimDensity(null)).toBe(REST_DENSITY);
    expect(swimDensity(swimFlow(0.5, -1))).toBeLessThan(REST_DENSITY - 0.2);
  });
  it('dive: z falls fast, particles grow + move radially outward', () => {
    const ps = createParticles(60, () => 0.5);
    const z0 = ps.reduce((a, p) => a + p.z, 0) / ps.length;
    const r0 = ps.map((p) => projectParticle(p, 390, 844, 0).r);
    for (let i = 0; i < 30; i += 1) stepParticles(ps, 0, () => 0.5, 1, swimFlow(0.5, 1));
    const z1 = ps.reduce((a, p) => a + p.z, 0) / ps.length;
    expect(z1).toBeLessThan(z0 - 0.08); // rushed toward camera / recycled
    const near = { x: 0.5, y: 0, z: 0.15, s: 1.4, accent: true, gate: 0, px: 0, py: 0, init: false };
    const far = { ...near, z: 0.85 };
    expect(projectParticle(near, 390, 844, 0).r)
      .toBeGreaterThan(projectParticle(far, 390, 844, 0).r * 1.8); // grows passing
    expect(Math.abs(projectParticle(near, 390, 844, 0).x - 195))
      .toBeGreaterThan(Math.abs(projectParticle(far, 390, 844, 0).x - 195)); // radial out
    expect(r0.length).toBe(60);
  });
  it('surface: z rises, particles shrink toward centre, density thins', () => {
    const ps = createParticles(60, () => 0.5);
    ps.forEach((p) => { p.z = 0.4; });
    for (let i = 0; i < 20; i += 1) stepParticles(ps, 0, () => 0.5, 1, swimFlow(0.5, -1));
    expect(ps[0].z).toBeGreaterThan(0.55); // receding away
    const vis = (flow) => ps.filter((p) => projectParticle(p, 390, 844, 0, 0, 0, undefined, { flow }).visible).length;
    expect(vis(swimFlow(0.5, 1))).toBeGreaterThan(vis(null));
    expect(vis(swimFlow(0.5, -1))).toBeLessThan(vis(null));
  });
  it('no lightsabers: elongation <=2x radius even mid-dive', () => {
    for (const z of [0.05, 0.2, 0.5, 0.9]) {
      const p = projectParticle({ x: 0.9, y: 0.6, z, s: 2, accent: true, gate: 0, px: 0, py: 0, init: true },
        1440, 900, 0.05, 0, 0, undefined, { profile: particleProfile(1440), flow: swimFlow(0.5, 1) });
      expect(p.elongation).toBeLessThanOrEqual(MAX_ELONGATION);
      expect(p.trailLength).toBeLessThanOrEqual(p.r * 1.01);
    }
  });
});
