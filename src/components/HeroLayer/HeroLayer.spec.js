import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import HeroLayer from './HeroLayer.vue';

describe('HeroLayer', () => {
  it('introduces Prashant with role and profile image', () => {
    const wrapper = mount(HeroLayer);
    expect(wrapper.text()).toContain("Hi, I'm Prashant.");
    expect(wrapper.text()).toContain('UI Developer');
    expect(wrapper.find('img').attributes('alt')).toBe('Prashant Shrestha');
  });
});
