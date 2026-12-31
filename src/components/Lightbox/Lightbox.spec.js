import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Lightbox from './Lightbox.vue';

describe('Lightbox', () => {
  it('renders only when open and closes on click', async () => {
    const wrapper = mount(Lightbox, { props: { open: false }, slots: { default: 'Big' } });
    expect(wrapper.find('.lightbox').exists()).toBe(false);
    await wrapper.setProps({ open: true });
    expect(wrapper.text()).toContain('Big');
    await wrapper.get('.lightbox').trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(1);
  });
});
