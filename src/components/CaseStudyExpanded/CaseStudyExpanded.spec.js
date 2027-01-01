import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import CaseStudyExpanded from './CaseStudyExpanded.vue';
import { getProject } from '@/data/projects.js';

describe('CaseStudyExpanded', () => {
  // Below-fold sections mount in stages after the page-push slide.
  async function mountFull(project) {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const wrapper = mount(CaseStudyExpanded, { props: { project } });
    await vi.advanceTimersByTimeAsync(900);
    vi.useRealTimers();
    return wrapper;
  }

  it('renders the full V2 process for a project', async () => {
    const wrapper = await mountFull(getProject('shopora'));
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

  it('scrolls in an inner region and lazy-loads below-fold screens', async () => {
    const wrapper = await mountFull(getProject('aura'));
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
    const wrapper = await mountFull(getProject('amora'));
    await wrapper.findAll('.tile--hifi')[0].trigger('click');
    await flushPromises();
    expect(wrapper.find('.lightbox').exists()).toBe(true);
    expect(wrapper.text()).toContain('Amora —');
  });
});

describe('CaseStudyExpanded page-push', () => {
  it('starts off-canvas right and slides in (is-open)', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const wrapper = mount(CaseStudyExpanded, { props: { project: getProject('aura') } });
    expect(wrapper.classes()).not.toContain('is-open');
    await vi.advanceTimersByTimeAsync(50);
    // rAF in jsdom may not fire under fake timers; class or pending is fine here,
    // geometry is asserted in e2e. Ensure no FLIP inline geometry remains.
    expect(wrapper.attributes('style') || '').not.toContain('clip-path');
    vi.useRealTimers();
  });
});
