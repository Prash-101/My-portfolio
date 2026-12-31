import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CaseStudyExpanded from './CaseStudyExpanded.vue';
import { getProject } from '@/data/projects.js';

describe('CaseStudyExpanded', () => {
  it('renders the full V2 process for a project', () => {
    const wrapper = mount(CaseStudyExpanded, { props: { project: getProject('shopora') } });
    for (const heading of ['Research', 'Pain points', 'Ideate', 'User flow', 'Wireframes', 'Hi-fi design', 'Final design']) {
      expect(wrapper.text()).toContain(heading);
    }
    expect(wrapper.text()).toContain('Concept project');
    expect(wrapper.text()).toContain('Competitor snapshot');
    expect(wrapper.text()).toContain('Chosen direction');
    expect(wrapper.text()).toContain('Typography scale');
    expect(wrapper.text()).toContain('Final screens, annotated');
    // Real screen imagery, not summary tiles.
    const imgs = wrapper.findAll('.tile--hifi img');
    expect(imgs.length).toBeGreaterThanOrEqual(5);
    for (const img of imgs) expect(img.attributes('src')).toContain('.webp');
  });

  it('scrolls in an inner region and lazy-loads below-fold screens', () => {
    const wrapper = mount(CaseStudyExpanded, { props: { project: getProject('aura') } });
    const scroll = wrapper.find('.case-study-expanded__scroll');
    expect(scroll.exists()).toBe(true);
    expect(scroll.attributes('data-scroll-chain')).toBeDefined();
    expect(wrapper.find('.case-study-expanded__photo').attributes('decoding')).toBe('async');
    for (const img of wrapper.findAll('.tile--hifi img')) {
      expect(img.attributes('loading')).toBe('lazy');
      expect(img.attributes('decoding')).toBe('async');
    }
  });

  it('emits collapse from the button and from Escape', async () => {
    const wrapper = mount(CaseStudyExpanded, { props: { project: getProject('aura') } });
    await wrapper.get('.case-study-expanded__collapse').trigger('click');
    expect(wrapper.emitted('collapse')).toHaveLength(1);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(wrapper.emitted('collapse')).toHaveLength(2);
  });

  it('enlarges a hi-fi tile in the lightbox', async () => {
    const wrapper = mount(CaseStudyExpanded, { props: { project: getProject('amora') } });
    await wrapper.findAll('.tile--hifi')[0].trigger('click');
    expect(wrapper.find('.lightbox').exists()).toBe(true);
    expect(wrapper.text()).toContain('Amora —');
  });
});
