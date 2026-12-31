import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ProcessLayer from './ProcessLayer.vue';

describe('ProcessLayer', () => {
  it('shows research through build & test', () => {
    const wrapper = mount(ProcessLayer);
    expect(wrapper.text()).toContain('Discover');
    expect(wrapper.text()).toContain('Build & polish');
  });
});
