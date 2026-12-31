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
    expect(track.attributes('style')).toContain('--pair: 0');
    await wrapper.setProps({ pair: 2 });
    expect(track.attributes('style')).toContain('--pair: 2');
  });

  it('marks only the final stop so the last block can fill the track', async () => {
    const wrapper = mount(WorkLayer, { props: { pair: 2, stops: 4 } });
    expect(wrapper.classes()).not.toContain('is-last-stop');
    await wrapper.setProps({ pair: 3 });
    expect(wrapper.classes()).toContain('is-last-stop');
    await wrapper.setProps({ pair: 0 });
    expect(wrapper.classes()).not.toContain('is-last-stop');
  });

  it('emits step from the arrows and expand from a card', async () => {
    const wrapper = mount(WorkLayer, { props: { pair: 0 } });
    await wrapper.get('[aria-label="Next case studies"]').trigger('click');
    expect(wrapper.emitted('step')).toEqual([[1]]);
    await wrapper.findAll('.case-study-card__read')[0].trigger('click');
    expect(wrapper.emitted('expand')[0][0].id).toBe('aura');
  });
});
