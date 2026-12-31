import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import AboutLayer from './AboutLayer.vue';
import { skills } from '@/data/content.js';

describe('AboutLayer', () => {
  it('renders every skill chip', () => {
    const wrapper = mount(AboutLayer);
    expect(wrapper.findAll('.about-layer__skills li')).toHaveLength(skills.length);
    expect(wrapper.text()).toContain('Vue.js');
  });
});
