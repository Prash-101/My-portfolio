import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MasonryGrid from './MasonryGrid.vue';

describe('MasonryGrid', () => {
  it('renders children with the column count variable', () => {
    const wrapper = mount(MasonryGrid, {
      props: { columns: 3 },
      slots: { default: '<div>a</div><div>b</div>' },
    });
    expect(wrapper.text()).toContain('a');
    expect(wrapper.attributes('style')).toContain('--masonry-columns: 3');
  });
});
