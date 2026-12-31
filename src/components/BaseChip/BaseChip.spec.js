import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseChip from './BaseChip.vue';

describe('BaseChip', () => {
  it('renders its label in both tones', () => {
    expect(mount(BaseChip, { slots: { default: 'Vue.js' } }).text()).toBe('Vue.js');
    const soft = mount(BaseChip, { props: { tone: 'soft' }, slots: { default: 'SCSS' } });
    expect(soft.classes()).toContain('base-chip--soft');
  });
});
