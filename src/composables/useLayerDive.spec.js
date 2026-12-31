import { describe, expect, it } from 'vitest';
import { useLayerDive, WORK_STACK_COUNT } from './useLayerDive.js';

describe('useLayerDive', () => {
  it('starts on the hero layer', () => {
    const dive = useLayerDive();
    expect(dive.currentLayer.value.id).toBe('hero');
    expect(dive.canGoPrev.value).toBe(false);
  });

  it('dives layer by layer: hero → about → work', () => {
    const dive = useLayerDive();
    expect(dive.next()).toBe(true);
    expect(dive.currentLayer.value.id).toBe('about');
    expect(dive.next()).toBe(true);
    expect(dive.currentLayer.value.id).toBe('work');
    expect(dive.workIndex.value).toBe(0);
  });

  it('stacks case-study cards one per scroll before diving on', () => {
    const dive = useLayerDive();
    dive.goTo(2); // work — Aura on top
    // 4 projects → 4 stack stops, 3 stacking moves.
    expect(WORK_STACK_COUNT).toBe(4);
    for (const top of [1, 2, 3]) {
      expect(dive.next()).toBe(true);
      expect(dive.workIndex.value).toBe(top);
      expect(dive.currentLayer.value.id).toBe('work');
    }
    // Amora on top: the next scroll dives to Services.
    expect(dive.next()).toBe(true);
    expect(dive.currentLayer.value.id).toBe('services');
  });

  it('reverses exactly: services → Amora → unstack → Aura → about', () => {
    const dive = useLayerDive();
    dive.goTo(3); // services
    expect(dive.prev()).toBe(true);
    expect(dive.currentLayer.value.id).toBe('work');
    expect(dive.workIndex.value).toBe(WORK_STACK_COUNT - 1); // Amora
    dive.prev(); dive.prev(); dive.prev(); // unstack to Aura
    expect(dive.workIndex.value).toBe(0);
    expect(dive.currentLayer.value.id).toBe('work');
    expect(dive.prev()).toBe(true);
    expect(dive.currentLayer.value.id).toBe('about');
  });

  it('stops at both ends', () => {
    const dive = useLayerDive();
    expect(dive.prev()).toBe(false);
    dive.goTo(5); // contact
    expect(dive.next()).toBe(false);
    expect(dive.currentLayer.value.id).toBe('contact');
  });

  it('ignores dive input while a case study is expanded', () => {
    const dive = useLayerDive();
    dive.goTo(2);
    dive.setExpanded(true);
    expect(dive.next()).toBe(false);
    expect(dive.prev()).toBe(false);
    expect(dive.goTo(0)).toBe(false);
    expect(dive.currentLayer.value.id).toBe('work');
    dive.setExpanded(false);
    expect(dive.next()).toBe(true);
  });

  it('tracks direction for animation and particles', () => {
    const dive = useLayerDive();
    dive.next();
    expect(dive.direction.value).toBe(1);
    dive.prev();
    expect(dive.direction.value).toBe(-1);
  });
});
