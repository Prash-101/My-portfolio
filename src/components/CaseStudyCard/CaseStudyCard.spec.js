import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CaseStudyCard from './CaseStudyCard.vue';
import { getProject } from '@/data/projects.js';

describe('CaseStudyCard', () => {
  it('shows name, category and the concept label', () => {
    const wrapper = mount(CaseStudyCard, { props: { project: getProject('aura') } });
    expect(wrapper.text()).toContain('Aura');
    expect(wrapper.text()).toContain('Concept ·');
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
