import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TokenSwatch from './TokenSwatch.vue';

describe('TokenSwatch', () => {
  it('shows token name and hex with a coloured chip', () => {
    const wrapper = mount(TokenSwatch, { props: { name: 'Champagne', hex: '#C9A96A' } });
    expect(wrapper.text()).toContain('Champagne');
    expect(wrapper.text()).toContain('#C9A96A');
    expect(wrapper.get('.token-swatch__chip').attributes('style')).toContain('background');
  });
});
