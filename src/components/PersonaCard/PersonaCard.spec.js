import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import PersonaCard from './PersonaCard.vue';

describe('PersonaCard', () => {
  it('shows the persona name and need', () => {
    const wrapper = mount(PersonaCard, { props: { name: 'Maya, 31', need: 'Two-minute resets.' } });
    expect(wrapper.text()).toContain('Maya, 31');
    expect(wrapper.text()).toContain('Two-minute resets.');
  });
});
