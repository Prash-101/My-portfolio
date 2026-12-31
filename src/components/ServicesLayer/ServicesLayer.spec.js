import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ServicesLayer from './ServicesLayer.vue';

describe('ServicesLayer', () => {
  it('lists all six services', () => {
    const wrapper = mount(ServicesLayer);
    expect(wrapper.findAll('li')).toHaveLength(6);
    expect(wrapper.text()).toContain('Motion Graphics');
  });
});
