import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import LayerShell from './LayerShell.vue';

describe('LayerShell', () => {
  it('shows only the active layer to users and assistive tech', () => {
    const active = mount(LayerShell, {
      props: { id: 'work', label: 'Selected Work', active: true },
      slots: { default: '<p>Work</p>' },
    });
    expect(active.classes()).toContain('is-active');
    expect(active.attributes('aria-hidden')).toBe('false');

    const hidden = mount(LayerShell, {
      props: { id: 'about', label: 'About', active: false },
      slots: { default: '<p>About</p>' },
    });
    expect(hidden.classes()).not.toContain('is-active');
    expect(hidden.attributes('aria-hidden')).toBe('true');
  });

  it('keys idle position to relative depth for mirror-symmetric transitions', () => {
    // Shallower than current: already past the camera (scale 3.1 in
    // SCSS), so surfacing settles it back from large to normal.
    const above = mount(LayerShell, {
      props: { id: 'hero', label: 'Surface', position: -1 },
    });
    expect(above.classes()).toContain('is-above');
    expect(above.classes()).not.toContain('is-below');

    // Deeper than current: waits in the deep (scale .62), so diving
    // zooms it out from centre to normal.
    const below = mount(LayerShell, {
      props: { id: 'about', label: 'About', position: 1 },
    });
    expect(below.classes()).toContain('is-below');
    expect(below.classes()).not.toContain('is-above');

    // Current layer carries neither idle class.
    const current = mount(LayerShell, {
      props: { id: 'work', label: 'Selected Work', active: true, position: 0 },
    });
    expect(current.classes()).not.toContain('is-above');
    expect(current.classes()).not.toContain('is-below');
  });
});
