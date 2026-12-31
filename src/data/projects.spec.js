import { describe, expect, it } from 'vitest';
import { getProject, projects } from './projects.js';
import { layers, services, skills } from './content.js';

describe('projects data', () => {
  it('contains the four concept projects in order', () => {
    expect(projects.map((p) => p.id)).toEqual(['aura', 'savoria', 'shopora', 'amora']);
  });

  it('labels every project as a concept (real work is under NDA)', () => {
    for (const project of projects) expect(project.concept).toBe(true);
  });

  it('gives every project the full V2 process sections', () => {
    for (const project of projects) {
      expect(project.research.personas.length).toBeGreaterThan(0);
      expect(project.research.insights.length).toBeGreaterThan(0);
      expect(project.painPoints.length).toBeGreaterThan(0);
      expect(project.ideate.length).toBeGreaterThan(0);
      expect(project.flow.length).toBeGreaterThan(0);
      expect(project.wireframes.length).toBeGreaterThan(0);
      expect(project.hifi.length).toBeGreaterThan(0);
      expect(project.finalDesign.tokens.length).toBeGreaterThan(0);
      expect(project.finalDesign.components.length).toBeGreaterThan(0);
      // V2-rich case study: competitors, chosen direction, real screens.
      expect(project.research.competitors.length).toBeGreaterThanOrEqual(3);
      expect(project.ideate.filter((i) => i.chosen)).toHaveLength(1);
      expect(project.hifi.length).toBeGreaterThanOrEqual(5);
      for (const screen of project.hifi) expect(screen.image).toBeTruthy();
      expect(project.finalDesign.screens.length).toBeGreaterThanOrEqual(4);
      expect(project.finalDesign.typeScale.length).toBeGreaterThanOrEqual(4);
      expect(project.finalDesign.componentDetails.length).toBeGreaterThanOrEqual(4);
      expect(project.variants[0].detail).toBeTruthy();
    }
  });

  it('has unique ids and a working lookup', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
    expect(getProject('shopora')?.name).toBe('Shopora');
    expect(getProject('nope')).toBeNull();
  });
});

describe('content data', () => {
  it('defines six dive layers with work in the middle', () => {
    expect(layers).toHaveLength(6);
    expect(layers[2].id).toBe('work');
  });

  it('lists skills and services', () => {
    expect(skills).toContain('Vue.js');
    expect(services).toHaveLength(6);
  });
});
