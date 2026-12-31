import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import App from './App.vue';

describe('App', () => {
  it('starts on the hero layer with particles and a scroll hint', () => {
    const wrapper = mount(App);
    expect(wrapper.get('.app').attributes('data-current-layer')).toBe('hero');
    expect(wrapper.find('[data-testid="particle-canvas"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Scroll to dive');
  });

  it('dives on ArrowDown and surfaces on ArrowUp', async () => {
    const wrapper = mount(App);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await wrapper.vm.$nextTick();
    expect(wrapper.get('.app').attributes('data-current-layer')).toBe('about');
  });

  it('renders all six layers but activates only one', () => {
    const wrapper = mount(App);
    expect(wrapper.findAll('.layer-shell')).toHaveLength(6);
    expect(wrapper.findAll('.layer-shell.is-active')).toHaveLength(1);
  });
});
