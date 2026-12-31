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
});
