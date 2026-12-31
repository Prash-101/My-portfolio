import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import WorkLayer from './WorkLayer.vue';

describe('WorkLayer', () => {
  it('renders all four case-study blocks on the track', () => {
    const wrapper = mount(WorkLayer, { props: { pair: 0 } });
    expect(wrapper.findAll('.case-study-card')).toHaveLength(4);
    expect(wrapper.text()).toContain('Aura');
    expect(wrapper.text()).toContain('Amora');
  });

  it('slides the track by one block per pair stop', async () => {
    const wrapper = mount(WorkLayer, { props: { pair: 0 } });
    const track = wrapper.get('[data-testid="work-track"]');
    expect(track.attributes('style')).toContain('translateX(calc(0');
    await wrapper.setProps({ pair: 2 });
    expect(track.attributes('style')).toContain('translateX(calc(-2');
  });

  it('emits step from the arrows and expand from a card', async () => {
    const wrapper = mount(WorkLayer, { props: { pair: 0 } });
    await wrapper.get('[aria-label="Next case studies"]').trigger('click');
    expect(wrapper.emitted('step')).toEqual([[1]]);
    await wrapper.findAll('.case-study-card__open')[0].trigger('click');
    expect(wrapper.emitted('expand')[0][0].id).toBe('aura');
  });
});
