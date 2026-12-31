import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseCard from './BaseCard.vue';

describe('BaseCard', () => {
  it('renders slot content in a padded panel by default', () => {
    const wrapper = mount(BaseCard, { slots: { default: '<p>Hi</p>' } });
    expect(wrapper.text()).toBe('Hi');
    expect(wrapper.classes()).toContain('base-card--padded');
  });
});
