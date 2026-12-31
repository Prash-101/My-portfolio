import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import FlowSteps from './FlowSteps.vue';

describe('FlowSteps', () => {
  it('renders each step in order', () => {
    const wrapper = mount(FlowSteps, { props: { steps: ['Open', 'Play', 'Reflect'] } });
    expect(wrapper.findAll('li').map((li) => li.text())).toEqual(['1Open', '2Play', '3Reflect']);
  });
});
