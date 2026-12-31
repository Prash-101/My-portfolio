import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseButton from './BaseButton.vue';

describe('BaseButton', () => {
  it('renders slot content with the pill variant by default', () => {
    const wrapper = mount(BaseButton, { slots: { default: 'Expand' } });
    expect(wrapper.text()).toBe('Expand');
    expect(wrapper.classes()).toContain('base-button--pill');
  });

  it('supports the icon variant and falls through aria-label', () => {
    const wrapper = mount(BaseButton, {
      props: { variant: 'icon' },
      attrs: { 'aria-label': 'Next' },
      slots: { default: '→' },
    });
    expect(wrapper.classes()).toContain('base-button--icon');
    expect(wrapper.attributes('aria-label')).toBe('Next');
  });
});
