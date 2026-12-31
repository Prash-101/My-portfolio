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
    expect(services).toHaveLength(5);
  });
});
