import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import LayerNav from './LayerNav.vue';

const layers = [
  { id: 'hero', label: 'Surface' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Selected Work', navLabel: 'Work' },
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: 'Contact' },
];

describe('LayerNav', () => {
  it('renders one labelled dot per layer, current highlighted', () => {
    const wrapper = mount(LayerNav, { props: { layers, current: 2 } });
    const dots = wrapper.findAll('.layer-nav__dot');
    expect(dots).toHaveLength(6);
    expect(dots.map((d) => d.attributes('aria-label'))).toEqual([
      'Go to Surface layer',
      'Go to About layer',
      'Go to Work layer',
      'Go to Services layer',
      'Go to Process layer',
      'Go to Contact layer',
    ]);
    const current = dots.filter((d) => d.classes().includes('is-current'));
    expect(current).toHaveLength(1);
    expect(current[0].attributes('aria-current')).toBe('true');
    expect(current[0].text()).toContain('Work');
  });

  it('emits go with the target index on click', async () => {
    const wrapper = mount(LayerNav, { props: { layers, current: 0 } });
    await wrapper.findAll('.layer-nav__dot')[5].trigger('click');
    expect(wrapper.emitted('go')).toEqual([[5]]);
  });
});
