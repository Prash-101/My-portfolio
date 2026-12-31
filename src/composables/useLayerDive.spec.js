import { describe, expect, it } from 'vitest';
import { useLayerDive, WORK_PAIR_COUNT } from './useLayerDive.js';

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
    expect(dive.workPair.value).toBe(0);
  });

  it('slides horizontally through case-study pairs before diving on', () => {
    const dive = useLayerDive();
    dive.goTo(2); // work
    // 4 projects, 2 visible → 3 pair stops, 2 horizontal moves.
    expect(WORK_PAIR_COUNT).toBe(3);
    expect(dive.next()).toBe(true);
    expect(dive.workPair.value).toBe(1);
    expect(dive.currentLayer.value.id).toBe('work');
    expect(dive.next()).toBe(true);
    expect(dive.workPair.value).toBe(2);
    // Last pair shown: the next scroll dives to Services.
    expect(dive.next()).toBe(true);
    expect(dive.currentLayer.value.id).toBe('services');
  });

  it('reverses exactly: services → last pair → first pair → about', () => {
    const dive = useLayerDive();
    dive.goTo(3); // services
    expect(dive.prev()).toBe(true);
    expect(dive.currentLayer.value.id).toBe('work');
    expect(dive.workPair.value).toBe(WORK_PAIR_COUNT - 1);
    dive.prev();
    dive.prev();
    expect(dive.workPair.value).toBe(0);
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

describe('useLayerDive mobile work stops (1 full + 1/4 peek)', () => {
  it('uses 4 stops so every case study is fully shown before Services', () => {
    const dive = useLayerDive();
    dive.setWorkStopCount(4);
    dive.goTo(2); // work
    expect(dive.next()).toBe(true); // stop 1
    expect(dive.next()).toBe(true); // stop 2
    expect(dive.next()).toBe(true); // stop 3 = Amora full
    expect(dive.currentLayer.value.id).toBe('work');
    expect(dive.next()).toBe(true); // only now Services
    expect(dive.currentLayer.value.id).toBe('services');
    // Reverse lands on last stop and replays all the way back.
    expect(dive.prev()).toBe(true);
    expect(dive.workPair.value).toBe(3);
    dive.prev(); dive.prev(); dive.prev();
    expect(dive.workPair.value).toBe(0);
    expect(dive.prev()).toBe(true);
    expect(dive.currentLayer.value.id).toBe('about');
  });

  it('clamps the stop when switching back to desktop pairs', () => {
    const dive = useLayerDive();
    dive.setWorkStopCount(4);
    dive.goTo(2);
    dive.next(); dive.next(); dive.next();
    dive.setWorkStopCount(3);
    expect(dive.workPair.value).toBe(2);
  });
});
