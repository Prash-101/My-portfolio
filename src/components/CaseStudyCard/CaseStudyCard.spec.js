import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CaseStudyCard from './CaseStudyCard.vue';
import { getProject } from '@/data/projects.js';

describe('CaseStudyCard', () => {
  it('shows the V2 card layout: number, name, concept pill, subtitle, collage, description, button', () => {
    const wrapper = mount(CaseStudyCard, { props: { project: getProject('aura') } });
    expect(wrapper.get('.case-study-card__num').text()).toBe('01');
    expect(wrapper.get('h3').text()).toBe('Aura');
    expect(wrapper.get('.case-study-card__concept').text()).toBe('Concept project');
    expect(wrapper.get('.case-study-card__sub').text()).toBe('Wellness brand — logo & mobile app design');
    expect(wrapper.findAll('.case-collage__tile')).toHaveLength(8);
    expect(wrapper.get('.case-study-card__foot p').text()).toContain('two-tap path');
    expect(wrapper.get('.case-study-card__read').text()).toBe('Read case study ↗');
  });

  it('emits expand with the project when opened', async () => {
    const project = getProject('shopora');
    const wrapper = mount(CaseStudyCard, { props: { project } });
    await wrapper.get('button').trigger('click');
    const [emittedProject, rect] = wrapper.emitted('expand')[0];
    expect(emittedProject).toEqual(project);
    expect(rect).toHaveProperty('width'); // FLIP origin rect
  });
});
