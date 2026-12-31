import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import WorkLayer from './WorkLayer.vue';

describe('WorkLayer stacking deck', () => {
  it('renders all four case-study cards in the deck', () => {
    const wrapper = mount(WorkLayer, { props: { index: 0 } });
    expect(wrapper.findAll('.case-study-card')).toHaveLength(4);
    expect(wrapper.text()).toContain('Aura');
    expect(wrapper.text()).toContain('Amora');
    expect(wrapper.get('[data-testid="work-deck"]').attributes('data-index')).toBe('0');
  });

  it('only the top card is active; covered stack, upcoming wait below', async () => {
    const wrapper = mount(WorkLayer, { props: { index: 1 } });
    const cards = wrapper.findAll('.case-study-card');
    expect(cards[0].classes()).toContain('is-stacked');
    expect(cards[1].classes()).toContain('is-top');
    expect(cards[2].classes()).toContain('is-upcoming');
    expect(cards[3].classes()).toContain('is-upcoming');
    expect(cards[0].attributes('aria-hidden')).toBe('true');
    expect(cards[1].attributes('aria-hidden')).toBe('false');
    expect(cards[1].get('.case-study-card__read').attributes('tabindex')).toBe('0');
    expect(cards[2].get('.case-study-card__read').attributes('tabindex')).toBe('-1');
    expect(cards[1].attributes('style')).toContain('--stack-top: calc(var(--stack-peek) * 1)');
    expect(cards[0].attributes('style')).toContain('--stack-scale: 0.975');
    expect(wrapper.get('.work-layer__count').text()).toBe('2 / 4');
    await wrapper.setProps({ index: 3 });
    expect(wrapper.classes()).toContain('is-last-card');
    expect(wrapper.get('.work-layer__count').text()).toBe('4 / 4');
    expect(wrapper.findAll('.case-study-card.is-stacked')).toHaveLength(3);
  });

  it('emits step from the arrows and expand from the top card', async () => {
    const wrapper = mount(WorkLayer, { props: { index: 1 } });
    await wrapper.get('[aria-label="Next case study"]').trigger('click');
    expect(wrapper.emitted('step')).toEqual([[1]]);
    await wrapper.get('[aria-label="Previous case study"]').trigger('click');
    expect(wrapper.emitted('step')).toEqual([[1], [-1]]);
    await wrapper.findAll('.case-study-card__read')[1].trigger('click');
    expect(wrapper.emitted('expand')[0][0].id).toBe('savoria');
    expect(wrapper.emitted('expand')[0][1]).toHaveProperty('width');
    await wrapper.setProps({ index: 3 });
    expect(wrapper.get('[aria-label="Next case study"]').attributes('disabled')).toBeDefined();
    await wrapper.setProps({ index: 0 });
    expect(wrapper.get('[aria-label="Previous case study"]').attributes('disabled')).toBeDefined();
  });
});
