import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ParticleCanvas from './ParticleCanvas.vue';

describe('ParticleCanvas', () => {
  it('renders a decorative canvas', () => {
    const wrapper = mount(ParticleCanvas);
    const canvas = wrapper.get('[data-testid="particle-canvas"]');
    expect(canvas.attributes('aria-hidden')).toBe('true');
  });
});
