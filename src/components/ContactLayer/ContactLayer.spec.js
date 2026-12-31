import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ContactLayer from './ContactLayer.vue';

describe('ContactLayer', () => {
  it('links to LinkedIn and Dribbble safely', () => {
    const wrapper = mount(ContactLayer);
    const links = wrapper.findAll('a');
    expect(links).toHaveLength(2);
    expect(links[0].attributes('href')).toContain('linkedin.com');
    expect(links[1].attributes('href')).toContain('dribbble.com');
    for (const link of links) expect(link.attributes('rel')).toContain('noopener');
  });
});
