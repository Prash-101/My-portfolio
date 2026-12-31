import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CaseStudyCollage from './CaseStudyCollage.vue';
import { projects } from '@/data/projects.js';

describe('CaseStudyCollage', () => {
  it.each(projects.map((p) => [p.id, p]))('%s renders every V2 tile with real screens', (_id, project) => {
    const wrapper = mount(CaseStudyCollage, { props: { project } });
    expect(wrapper.findAll('.case-collage__tile')).toHaveLength(project.card.tiles.length);
    const photos = wrapper.findAll('img.case-collage__photo');
    expect(photos.length).toBe(project.card.tiles.filter((t) => t.image).length);
    photos.forEach((img) => expect(img.attributes('src')).toContain('.webp'));
  });

  it('shows Aura feature, palette and type tiles from V2', () => {
    const wrapper = mount(CaseStudyCollage, { props: { project: projects[0] } });
    for (const text of ['Good morning', 'Begin breathing', 'Palette', 'Wind down', '4 · 4 · 6', 'Onboarding']) {
      expect(wrapper.text()).toContain(text);
    }
    expect(wrapper.findAll('.case-collage__swatches i')).toHaveLength(3);
  });
});
