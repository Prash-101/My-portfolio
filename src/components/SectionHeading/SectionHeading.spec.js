import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import SectionHeading from './SectionHeading.vue';

describe('SectionHeading', () => {
  it('renders eyebrow and title, slot overrides title', () => {
    const wrapper = mount(SectionHeading, { props: { eyebrow: 'About', title: 'Hello' } });
    expect(wrapper.text()).toContain('About');
    expect(wrapper.get('h2').text()).toBe('Hello');
    const slotted = mount(SectionHeading, {
      props: { eyebrow: 'About' },
      slots: { default: 'Two<br>lines' },
    });
    expect(slotted.get('h2').html()).toContain('Two');
  });
});
