import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import PainPointList from './PainPointList.vue';

describe('PainPointList', () => {
  it('renders title, severity and detail per item', () => {
    const wrapper = mount(PainPointList, {
      props: { items: [{ title: 'Friction', severity: 'High', detail: 'Too many steps.' }] },
    });
    expect(wrapper.text()).toContain('Friction');
    expect(wrapper.text()).toContain('High');
    expect(wrapper.text()).toContain('Too many steps.');
  });
});
