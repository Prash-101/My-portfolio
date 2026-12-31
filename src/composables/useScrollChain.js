/**
 * useScrollChain — "finish the scrollable content first, then dive".
 *
 * Rule (user direction): if the current layer — or any scrollable
 * region inside it — still has content to scroll in the gesture's
 * direction, wheel / swipe / keyboard scrolls that content. Only
 * once it reaches its boundary (bottom going down, top going up)
 * does the next, separate gesture move to the adjacent layer.
 *
 * Regions opt in with `data-scroll-chain` (layer inners, the expanded
 * case-study box, the lightbox); any element whose computed
 * overflow-y is auto/scroll is also recognised, so future nested
 * scrollers chain correctly without code changes.
 *
 * A momentum guard stops one physical gesture from doing both jobs:
 * trackpad momentum that carries content to its boundary must die
 * out (a short quiet gap) before a fresh gesture may dive, so the
 * layer never changes accidentally mid-scroll. Nobody gets stuck:
 * at the boundary, one more deliberate gesture always moves on,
 * symmetrically in both directions.
 */

/** Sub-pixel tolerance when deciding "at the boundary". */
export const SCROLL_CHAIN_EPSILON = 2;

/** Quiet gap (ms) required after content scrolling before a dive. */
export const SCROLL_CHAIN_QUIET_MS = 320;

/** True when the element has vertical content beyond its box. */
export function isScrollable(el) {
  return Boolean(el) && el.scrollHeight > el.clientHeight + SCROLL_CHAIN_EPSILON;
}

/**
 * True when `el` can still scroll in `direction` (+1 down, -1 up),
 * i.e. it has not yet reached that boundary.
 */
export function canScrollInDirection(el, direction) {
  if (!isScrollable(el)) return false;
  const max = el.scrollHeight - el.clientHeight;
  return direction > 0
    ? el.scrollTop < max - SCROLL_CHAIN_EPSILON
    : el.scrollTop > SCROLL_CHAIN_EPSILON;
}

function isChainRegion(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.hasAttribute?.('data-scroll-chain')) return true;
  if (typeof getComputedStyle === 'undefined') return false;
  const overflowY = getComputedStyle(el).overflowY;
  return overflowY === 'auto' || overflowY === 'scroll';
}

/**
 * Innermost scrollable ancestor of `start` (inclusive) that can
 * still move in `direction`, or null when every region on the path
 * is at its boundary — meaning the gesture belongs to the layer.
 * A region at its boundary does not block an outer region that can
 * still move (true nested chaining).
 */
export function findScrollChainTarget(start, direction) {
  let el = start?.nodeType === 1 ? start : start?.parentElement;
  while (el) {
    if (isChainRegion(el) && canScrollInDirection(el, direction)) return el;
    el = el.parentElement;
  }
  return null;
}

/** Normalise a wheel delta to pixels (line/page modes included). */
export function wheelDeltaPx(event, pageHeight = 800) {
  const factor = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? pageHeight : 1;
  return event.deltaY * factor;
}

/**
 * Momentum guard: after content has scrolled in a direction, a
 * boundary gesture in the same direction is swallowed (and extends
 * the quiet window) until the input has been quiet for `quietMs`.
 * The next gesture after that gap is a deliberate new gesture and
 * may dive/surface. Directions are guarded independently.
 */
export function createScrollChainGuard(quietMs = SCROLL_CHAIN_QUIET_MS) {
  const lastContentScrollAt = { 1: -Infinity, '-1': -Infinity };

  return {
    /** Record that content (not the layer) consumed a gesture. */
    noteContentScroll(direction, now = Date.now()) {
      lastContentScrollAt[direction > 0 ? 1 : -1] = now;
    },
    /**
     * At a content boundary: true = swallow this gesture (it is the
     * tail of the gesture that finished the content), false = let
     * it move the layer.
     */
    shouldSwallowBoundary(direction, now = Date.now()) {
      const key = direction > 0 ? 1 : -1;
      if (now - lastContentScrollAt[key] < quietMs) {
        lastContentScrollAt[key] = now; // momentum extends the window
        return true;
      }
      return false;
    },
  };
}
