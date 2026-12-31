import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ScrollHint from './ScrollHint.vue';

describe('ScrollHint', () => {
  it('shows the dive prompt and hides on demand', async () => {
    const wrapper = mount(ScrollHint, { props: { visible: true } });
    expect(wrapper.text()).toContain('Scroll to dive');
    await wrapper.setProps({ visible: false });
    expect(wrapper.find('[data-testid="scroll-hint"]').exists()).toBe(false);
  });
});
