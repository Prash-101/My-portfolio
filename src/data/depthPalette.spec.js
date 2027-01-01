import { describe, expect, it } from 'vitest';
import { DEPTH_PALETTES, depthParticles, depthStyle } from './depthPalette.js';

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

describe('depthPalette', () => {
  it('has one stop per layer, surface to abyss, getting darker', () => {
    expect(DEPTH_PALETTES).toHaveLength(6);
    const centers = DEPTH_PALETTES.map((p) => lum(p['--sea-bg-center']));
    for (let i = 1; i < centers.length; i += 1) expect(centers[i]).toBeLessThan(centers[i - 1]);
    // Cold navy: blue channel dominates red at every stop.
    for (const p of DEPTH_PALETTES) {
      const hex = p['--sea-bg-center'];
      expect(parseInt(hex.slice(5, 7), 16)).toBeGreaterThan(parseInt(hex.slice(1, 3), 16));
    }
  });
  it('keeps text readable on every layer (WCAG AA body, muted too)', () => {
    for (const p of DEPTH_PALETTES) {
      expect(contrast(p['--sea-text'], p['--sea-bg-center'])).toBeGreaterThan(7);
      expect(contrast(p['--sea-muted'], p['--sea-bg-center'])).toBeGreaterThan(4.5);
      expect(contrast(p['--sea-accent'], p['--sea-bg-edge'])).toBeGreaterThan(4.5);
    }
  });
  it('clamps index and exposes particle colours', () => {
    expect(depthStyle(-3)).toEqual(depthStyle(0));
    expect(depthStyle(99)).toEqual(depthStyle(5));
    expect(depthStyle(0)).not.toHaveProperty('particle');
    expect(depthParticles(5)[0]).toBe('90, 240, 222'); // bioluminescent
  });
});
