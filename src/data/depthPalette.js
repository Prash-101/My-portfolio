/**
 * Deep-sea depth palette — one stop per layer, surface to abyss.
 *
 * App.vue writes these as CSS variables on .app; @property
 * registration (styles/main.scss) lets the browser interpolate
 * every colour smoothly over the dive duration, so descending
 * feels like sinking from sunlit navy surface water to the
 * near-black blue bottom, and ascending reverses it. Particle
 * colours are RGB triplets the canvas lerps toward per frame.
 * Case-study cards keep their own project palettes (--card-*).
 */
export const DEPTH_PALETTES = [
  { // Hero — sea surface: deep navy, teal/cyan surface light
    '--sea-bg-center': '#0e3d5f', '--sea-bg-mid': '#082a45', '--sea-bg-edge': '#04182b',
    '--sea-glow': 'rgba(64, 200, 225, 0.20)', '--sea-panel': '#0b2f4b', '--sea-panel-soft': '#103a5a',
    '--sea-text': '#eaf6ff', '--sea-muted': '#bcd6e8', '--sea-faint': '#8ab0c9',
    '--sea-accent': '#4fd8e8', '--sea-accent-2': '#a8f1f6',
    '--sea-line': 'rgba(79, 216, 232, 0.26)', '--sea-card': 'rgba(168, 225, 245, 0.055)',
    '--sea-accent-soft': 'rgba(79, 216, 232, 0.10)',
    particle: ['110, 225, 240', '225, 248, 255'],
  },
  { // About — a little deeper
    '--sea-bg-center': '#0a3352', '--sea-bg-mid': '#06233a', '--sea-bg-edge': '#031322',
    '--sea-glow': 'rgba(56, 184, 216, 0.16)', '--sea-panel': '#092842', '--sea-panel-soft': '#0d3252',
    '--sea-text': '#e8f4fd', '--sea-muted': '#b2cfe3', '--sea-faint': '#7fa5bd',
    '--sea-accent': '#45c8e2', '--sea-accent-2': '#9be8f2',
    '--sea-line': 'rgba(69, 200, 226, 0.24)', '--sea-card': 'rgba(155, 215, 240, 0.05)',
    '--sea-accent-soft': 'rgba(69, 200, 226, 0.09)',
    particle: ['100, 212, 232', '218, 244, 253'],
  },
  { // Work — deep navy (cards keep project palettes inside it)
    '--sea-bg-center': '#082a45', '--sea-bg-mid': '#051d31', '--sea-bg-edge': '#020f1c',
    '--sea-glow': 'rgba(48, 168, 205, 0.13)', '--sea-panel': '#072238', '--sea-panel-soft': '#0a2b47',
    '--sea-text': '#e6f2fb', '--sea-muted': '#a9c8dd', '--sea-faint': '#769bb3',
    '--sea-accent': '#3cbad9', '--sea-accent-2': '#8fe0ef',
    '--sea-line': 'rgba(60, 186, 217, 0.22)', '--sea-card': 'rgba(143, 205, 232, 0.045)',
    '--sea-accent-soft': 'rgba(60, 186, 217, 0.085)',
    particle: ['90, 198, 224', '210, 240, 250'],
  },
  { // Services — darker still
    '--sea-bg-center': '#062138', '--sea-bg-mid': '#041627', '--sea-bg-edge': '#010b15',
    '--sea-glow': 'rgba(42, 152, 192, 0.10)', '--sea-panel': '#051b2f', '--sea-panel-soft': '#08243d',
    '--sea-text': '#e4f0f9', '--sea-muted': '#a2c0d5', '--sea-faint': '#6d90a8',
    '--sea-accent': '#34aad0', '--sea-accent-2': '#82d4e8',
    '--sea-line': 'rgba(52, 170, 208, 0.20)', '--sea-card': 'rgba(130, 195, 225, 0.04)',
    '--sea-accent-soft': 'rgba(52, 170, 208, 0.08)',
    particle: ['80, 184, 214', '200, 234, 246'],
  },
  { // Process — near-abyss
    '--sea-bg-center': '#04192d', '--sea-bg-mid': '#031120', '--sea-bg-edge': '#01070f',
    '--sea-glow': 'rgba(38, 140, 185, 0.08)', '--sea-panel': '#041525', '--sea-panel-soft': '#061d33',
    '--sea-text': '#e2eef7', '--sea-muted': '#9ab6c9', '--sea-faint': '#64849c',
    '--sea-accent': '#30a2c8', '--sea-accent-2': '#76cbe2',
    '--sea-line': 'rgba(48, 162, 200, 0.18)', '--sea-card': 'rgba(118, 188, 218, 0.035)',
    '--sea-accent-soft': 'rgba(48, 162, 200, 0.075)',
    particle: ['72, 174, 205', '192, 228, 242'],
  },
  { // Contact — sea bottom: darkest navy, bioluminescent cyan
    '--sea-bg-center': '#031426', '--sea-bg-mid': '#020c19', '--sea-bg-edge': '#000409',
    '--sea-glow': 'rgba(53, 224, 208, 0.10)', '--sea-panel': '#03101f', '--sea-panel-soft': '#05182b',
    '--sea-text': '#e6f7f5', '--sea-muted': '#a9c8cc', '--sea-faint': '#719aa0',
    '--sea-accent': '#35e0d0', '--sea-accent-2': '#9ff5e8',
    '--sea-line': 'rgba(53, 224, 208, 0.22)', '--sea-card': 'rgba(120, 230, 220, 0.04)',
    '--sea-accent-soft': 'rgba(53, 224, 208, 0.09)',
    particle: ['90, 240, 222', '205, 250, 244'],
  },
];

/** CSS-variable style object for a layer index (clamped). */
export function depthStyle(layerIndex) {
  const i = Math.min(DEPTH_PALETTES.length - 1, Math.max(0, layerIndex | 0));
  return Object.fromEntries(
    Object.entries(DEPTH_PALETTES[i]).filter(([k]) => k.startsWith('--')),
  );
}

/** Particle RGB triplets [accent, ice] for a layer index (clamped). */
export function depthParticles(layerIndex) {
  const i = Math.min(DEPTH_PALETTES.length - 1, Math.max(0, layerIndex | 0));
  return DEPTH_PALETTES[i].particle;
}
