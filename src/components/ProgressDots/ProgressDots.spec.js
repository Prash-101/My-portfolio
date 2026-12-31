import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ProgressDots from './ProgressDots.vue';

describe('ProgressDots', () => {
  it('lights exactly the current stop', () => {
    const wrapper = mount(ProgressDots, { props: { total: 3, current: 1 } });
    const dots = wrapper.findAll('i');
    expect(dots).toHaveLength(3);
    expect(dots.filter((d) => d.classes().includes('is-on'))).toHaveLength(1);
    expect(dots[1].classes()).toContain('is-on');
  });
});
