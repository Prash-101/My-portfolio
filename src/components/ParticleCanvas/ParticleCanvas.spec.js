import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ParticleCanvas from './ParticleCanvas.vue';

describe('ParticleCanvas', () => {
  it('renders a decorative canvas', () => {
    const wrapper = mount(ParticleCanvas);
    const canvas = wrapper.get('[data-testid="particle-canvas"]');
    expect(canvas.attributes('aria-hidden')).toBe('true');
  });

  it('panel variant renders its own canvas for the expanded page', () => {
    const wrapper = mount(ParticleCanvas, { props: { variant: 'panel' } });
    const canvas = wrapper.get('[data-testid="panel-particle-canvas"]');
    expect(canvas.classes()).toContain('particle-canvas--panel');
    expect(canvas.attributes('data-variant')).toBe('panel');
  });
});
