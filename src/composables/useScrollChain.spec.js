import { describe, expect, it } from 'vitest';
import {
  canScrollInDirection,
  createScrollChainGuard,
  findScrollChainTarget,
  isScrollable,
  wheelDeltaPx,
} from './useScrollChain.js';

/** Fake scroll region with fixed geometry (jsdom has no layout). */
function region({ scrollHeight = 1000, clientHeight = 400, scrollTop = 0 } = {}) {
  const el = document.createElement('div');
  el.setAttribute('data-scroll-chain', '');
  Object.defineProperties(el, {
    scrollHeight: { value: scrollHeight },
    clientHeight: { value: clientHeight },
    scrollTop: { value: scrollTop, writable: true },
  });
  return el;
}

describe('useScrollChain geometry', () => {
  it('detects scrollable content only when it overflows', () => {
    expect(isScrollable(region())).toBe(true);
    expect(isScrollable(region({ scrollHeight: 400 }))).toBe(false);
    expect(isScrollable(null)).toBe(false);
  });

  it('content not at end scrolls down; at end it cannot', () => {
    expect(canScrollInDirection(region({ scrollTop: 0 }), 1)).toBe(true);
    expect(canScrollInDirection(region({ scrollTop: 300 }), 1)).toBe(true);
    expect(canScrollInDirection(region({ scrollTop: 600 }), 1)).toBe(false); // bottom
  });

  it('content not at top scrolls up; at top it cannot', () => {
    expect(canScrollInDirection(region({ scrollTop: 600 }), -1)).toBe(true);
    expect(canScrollInDirection(region({ scrollTop: 0 }), -1)).toBe(false); // top
  });
});

describe('findScrollChainTarget', () => {
  it('returns the region while it can move, null at its boundary', () => {
    const el = region({ scrollTop: 100 });
    const child = document.createElement('p');
    el.append(child);
    document.body.append(el);
    expect(findScrollChainTarget(child, 1)).toBe(el);
    el.scrollTop = 600; // bottom: gesture now belongs to the layer
    expect(findScrollChainTarget(child, 1)).toBeNull();
    expect(findScrollChainTarget(child, -1)).toBe(el); // up still has content
    el.remove();
  });

  it('chains past an inner region at its boundary to an outer one', () => {
    const outer = region({ scrollTop: 0 });
    const inner = region({ scrollTop: 600 }); // inner at bottom
    outer.append(inner);
    document.body.append(outer);
    expect(findScrollChainTarget(inner, 1)).toBe(outer);
    outer.remove();
  });

  it('returns null when nothing scrollable is on the path', () => {
    const plain = document.createElement('div');
    document.body.append(plain);
    expect(findScrollChainTarget(plain, 1)).toBeNull();
    plain.remove();
  });
});

describe('createScrollChainGuard (momentum)', () => {
  it('swallows the tail of the gesture that finished the content', () => {
    const guard = createScrollChainGuard(320);
    guard.noteContentScroll(1, 1000);
    expect(guard.shouldSwallowBoundary(1, 1100)).toBe(true); // momentum
    expect(guard.shouldSwallowBoundary(1, 1300)).toBe(true); // still momentum
    // After a quiet gap, one more gesture may dive — never stuck.
    expect(guard.shouldSwallowBoundary(1, 1700)).toBe(false);
  });

  it('guards directions independently and allows first boundary gesture', () => {
    const guard = createScrollChainGuard(320);
    expect(guard.shouldSwallowBoundary(1, 1000)).toBe(false);
    guard.noteContentScroll(1, 1000);
    expect(guard.shouldSwallowBoundary(-1, 1050)).toBe(false);
  });
});

describe('wheelDeltaPx', () => {
  it('normalises pixel, line and page delta modes', () => {
    expect(wheelDeltaPx({ deltaY: 120, deltaMode: 0 })).toBe(120);
    expect(wheelDeltaPx({ deltaY: 3, deltaMode: 1 })).toBe(48);
    expect(wheelDeltaPx({ deltaY: 1, deltaMode: 2 }, 900)).toBe(900);
  });
});
