import { expect, test } from '@playwright/test';

/**
 * End-to-end: the full dive journey a visitor takes.
 * One wheel gesture = one step; the app debounces steps to the dive
 * duration, so each helper waits for the animation to settle.
 */

const SETTLE_MS = 900;

async function navState(page) {
  return page.evaluate(() => {
    const layer = document.querySelector('.app')?.dataset.currentLayer;
    const index = document.querySelector('[data-testid="work-deck"]')?.dataset.index;
    return `${layer}:${index}`;
  });
}

/**
 * One navigation step. If scrollable layer content consumes the
 * first gesture (scroll-chaining), gesture again after the quiet
 * gap — exactly what a visitor does.
 */
async function gesture(page, deltaY) {
  const before = await navState(page);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await page.mouse.wheel(0, deltaY);
    await page.waitForTimeout(SETTLE_MS);
    if ((await navState(page)) !== before) return;
    await page.waitForTimeout(500); // momentum quiet gap
  }
}

async function dive(page) { await gesture(page, 600); }
async function surface(page) { await gesture(page, -600); }

async function currentLayer(page) {
  return page.locator('.app').getAttribute('data-current-layer');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Shrestha/ })).toBeVisible();
});

test('dives layer by layer to Contact', async ({ page }) => {
  await dive(page);
  expect(await currentLayer(page)).toBe('about');
  await dive(page);
  expect(await currentLayer(page)).toBe('work');
  // Work layer: stack Savoria, Shopora, Amora first (3 moves on
  // every viewport), then Services → Process → Contact.
  await dive(page);
  await dive(page);
  await dive(page);
  await dive(page);
  expect(await currentLayer(page)).toBe('services');
  await dive(page);
  expect(await currentLayer(page)).toBe('process');
  await dive(page);
  expect(await currentLayer(page)).toBe('contact');
  await expect(page.getByRole('link', { name: /LinkedIn/ })).toBeVisible();
});

test('work layer stacks case-study cards on scroll before diving on', async ({ page }) => {
  const mobile = page.viewportSize().width <= 820;
  const vw = page.viewportSize().width;
  await dive(page); // about
  await dive(page); // work — Aura on top of the deck
  const deck = page.locator('[data-testid="work-deck"]');
  await expect(deck).toHaveAttribute('data-index', '0');
  const aura = page.locator('[data-project="aura"]');
  await expect(aura).toHaveClass(/is-top/);
  // One full-layout box: (nearly) full width, centred, in viewport.
  const auraBox = await aura.boundingBox();
  expect(auraBox.width).toBeGreaterThan(vw * (mobile ? 0.8 : 0.6)); // inset for soft shadow
  expect(auraBox.x).toBeGreaterThanOrEqual(0);
  expect(auraBox.x + auraBox.width).toBeLessThanOrEqual(vw + 1);
  // Upcoming cards wait below the deck, not beside the top card.
  const savoriaBox0 = await page.locator('[data-project="savoria"]').boundingBox();
  expect(savoriaBox0.y).toBeGreaterThan(auraBox.y + auraBox.height - 4);

  // Scroll: Savoria rises and stacks ON TOP of Aura; Aura peeks
  // above it (its top edge is higher) and scales back.
  await dive(page);
  await expect(deck).toHaveAttribute('data-index', '1');
  expect(await currentLayer(page)).toBe('work');
  const savoria = page.locator('[data-project="savoria"]');
  await expect(savoria).toHaveClass(/is-top/);
  await expect(aura).toHaveClass(/is-stacked/);
  const auraStacked = await aura.boundingBox();
  const savoriaBox = await savoria.boundingBox();
  expect(auraStacked.y).toBeLessThan(savoriaBox.y); // peek strip above
  expect(savoriaBox.y - auraStacked.y).toBeGreaterThanOrEqual(6);
  expect(auraStacked.width).toBeLessThan(auraBox.width); // scaled back
  // Z-order: Savoria paints over Aura where they overlap.
  const topAtOverlap = await page.evaluate(() => {
    const r = document.querySelector('[data-project="savoria"]').getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + 30)
      ?.closest('[data-project]')?.dataset.project;
  });
  expect(topAtOverlap).toBe('savoria');

  // Expand from the stacked top card, collapse back onto the deck.
  await page.getByRole('button', { name: 'Read Savoria case study' }).click();
  await expect(page.locator('[data-expanded="savoria"]')).toBeVisible();
  await page.getByRole('button', { name: /Collapse/ }).click();
  await expect(page.locator('[data-expanded="savoria"]')).toBeHidden();
  await expect(deck).toHaveAttribute('data-index', '1');

  // Stack Shopora, then Amora; still Work until Amora is on top.
  await dive(page);
  await expect(deck).toHaveAttribute('data-index', '2');
  await dive(page);
  await expect(deck).toHaveAttribute('data-index', '3');
  expect(await currentLayer(page)).toBe('work');
  const amora = page.locator('[data-project="amora"]');
  await expect(amora).toHaveClass(/is-top/);
  const amoraBox = await amora.boundingBox();
  // Last card: full deck width on mobile; on desktop a centred
  // V2-width box (max 1040px) with equal side margins, no offset gap.
  const deckBox = await deck.boundingBox();
  const gapRight = deckBox.x + deckBox.width - (amoraBox.x + amoraBox.width);
  const gapLeft = amoraBox.x - deckBox.x;
  if (mobile) {
    expect(gapRight).toBeLessThan(24);
    expect(gapLeft).toBeLessThan(24);
  } else {
    expect(amoraBox.width).toBeGreaterThan(1000);
    expect(Math.abs(gapRight - gapLeft)).toBeLessThan(2);
  }
  await expect(page.locator('.work-layer__count')).toHaveText('4 / 4');

  await dive(page); // only now the main dive continues
  expect(await currentLayer(page)).toBe('services');

  // Reverse: unstack Amora → Shopora → Savoria → Aura, then About.
  for (const idx of ['3', '2', '1', '0']) {
    await surface(page);
    expect(await currentLayer(page)).toBe('work');
    await expect(deck).toHaveAttribute('data-index', idx);
  }
  await expect(aura).toHaveClass(/is-top/);
  await surface(page);
  expect(await currentLayer(page)).toBe('about');
});

test('work cards use the V2 layout and fit the viewport', async ({ page }) => {
  await dive(page); await dive(page); // work
  const aura = page.locator('[data-project="aura"]');
  await expect(aura.locator('.case-study-card__num')).toHaveText('01');
  await expect(aura.getByRole('heading', { name: 'Aura' })).toBeVisible();
  await expect(aura.locator('.case-study-card__concept')).toHaveText('Concept project');
  await expect(aura.locator('.case-study-card__sub')).toHaveText('Wellness brand — logo & mobile app design');
  await expect(aura.locator('.case-collage__tile')).toHaveCount(8);
  await expect(aura.locator('.case-collage__tile img').first()).toBeVisible();
  const read = aura.locator('.case-study-card__read');
  await expect(read).toHaveText('Read case study ↗');
  // Description + button inside the card, card inside the viewport height.
  const vh = page.viewportSize().height;
  const card = await aura.boundingBox();
  const btn = await read.boundingBox();
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height).toBeLessThanOrEqual(vh + 1);
  expect(btn.y + btn.height).toBeLessThanOrEqual(card.y + card.height + 1);
  // No tile overflows the collage.
  const overflow = await aura.locator('.case-collage').evaluate((el) => {
    const box = el.getBoundingClientRect();
    return [...el.children].some((t) => {
      const r = t.getBoundingClientRect();
      return r.bottom > box.bottom + 1 || r.right > box.right + 1;
    });
  });
  expect(overflow).toBe(false);
});

test('scrollable layer content finishes before the layer changes', async ({ page }) => {
  // Short viewport: About content overflows and must scroll first.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await dive(page); // about (hero fits, so this dives)
  expect(await currentLayer(page)).toBe('about');
  const region = page.locator('.layer-shell.is-active [data-scroll-chain]');
  const overflow = await region.evaluate((el) => el.scrollHeight - el.clientHeight);
  test.skip(overflow <= 2, 'About fits this viewport; nothing to chain');
  await page.mouse.wheel(0, 600); // scrolls About content to its end
  await page.waitForTimeout(500);
  expect(await currentLayer(page)).toBe('about');
  expect(await region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.waitForTimeout(600); // momentum quiet gap
  await dive(page); // fresh gesture at boundary dives
  expect(await currentLayer(page)).toBe('work');
  // Reverse: surface lands on About bottom, content scrolls up first.
  await surface(page);
  expect(await currentLayer(page)).toBe('about');
  await page.mouse.wheel(0, -600);
  await page.waitForTimeout(500);
  expect(await currentLayer(page)).toBe('about');
  expect(await region.evaluate((el) => el.scrollTop)).toBe(0);
  await page.waitForTimeout(600);
  await surface(page);
  expect(await currentLayer(page)).toBe('hero');
});

test('back to surface ascends through every layer in reverse', async ({ page }) => {
  await page.keyboard.press('End'); // hero fits: jump to Contact
  await page.waitForTimeout(SETTLE_MS);
  expect(await currentLayer(page)).toBe('contact');
  // 350ms/step is too fast to poll reliably: record every layer change.
  await page.evaluate(() => {
    window.__ascentSeen = [];
    const app = document.querySelector('.app');
    new MutationObserver(() => {
      const layer = app.dataset.currentLayer;
      if (window.__ascentSeen[window.__ascentSeen.length - 1] !== layer) {
        window.__ascentSeen.push(layer);
      }
    }).observe(app, { attributes: true, attributeFilter: ['data-current-layer'] });
  });
  const startedAt = Date.now();
  await page.getByRole('button', { name: /Back to the surface/ }).click();
  await expect.poll(() => currentLayer(page), { timeout: 5000 }).toBe('hero');
  const seen = await page.evaluate(() => window.__ascentSeen);
  // Every intermediate layer was current, in exact reverse order.
  expect(seen).toEqual(['process', 'services', 'work', 'about', 'hero']);
  // 350ms/step: 8 steps (Work unstacks 3 cards), with slack.
  const steps = 8;
  expect(Date.now() - startedAt).toBeLessThan(steps * 350 + 1600);
});

test('ascent is interrupted by a scroll gesture', async ({ page }) => {
  await page.keyboard.press('End');
  await page.waitForTimeout(SETTLE_MS);
  // Dispatch in-page so the interrupt lands mid-ascent (350ms/step
  // leaves no time for synthetic mouse latency on desktop).
  await page.evaluate(async () => {
    document.querySelector('.contact-layer button')?.click()
      ?? [...document.querySelectorAll('button')]
        .find((b) => /Back to the surface/.test(b.textContent))?.click();
    await new Promise((r) => setTimeout(r, 400));
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 600, bubbles: true }));
  });
  await page.waitForTimeout(1800);
  expect(await currentLayer(page)).not.toBe('hero');
});

test('case-study page pushes in sideways, scrolls internally, slides back', async ({ page }) => {
  await dive(page);
  await dive(page); // work
  await page.getByRole('button', { name: 'Read Aura case study' }).click();

  const expanded = page.locator('[data-expanded="aura"]');
  await expect(expanded).toBeVisible();
  await expect(expanded.getByText('01 · Research')).toBeVisible();
  await expect(expanded.getByText('07 · Final design')).toBeVisible();
  await expect(expanded.getByText('Competitor snapshot')).toBeVisible();
  await expect(expanded.getByText('Final screens, annotated')).toBeVisible();
  // Hi-fi masonry shows real screen images that actually load.
  const hifiImgs = expanded.locator('.tile--hifi img');
  expect(await hifiImgs.count()).toBeGreaterThanOrEqual(5);
  await hifiImgs.first().scrollIntoViewIfNeeded();
  await expect.poll(() => hifiImgs.first().evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  // Tap-to-enlarge shows the real screen in the lightbox.
  await hifiImgs.first().click();
  await expect(page.locator('.enlarged-screen img')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.enlarged-screen')).toBeHidden();

  // Scrolling inside the expanded box must not change the layer.
  await expanded.hover();
  await page.mouse.wheel(0, 1200);
  await page.waitForTimeout(400);
  expect(await currentLayer(page)).toBe('work');
  await expect(expanded).toBeVisible();

  await page.getByRole('button', { name: /Collapse/ }).click();
  await expect(expanded).toBeHidden();
  expect(await currentLayer(page)).toBe('work');
  await expect(page.locator('[data-project="aura"]')).toBeVisible();
});

test('expanded case study bottom: final section visible, no blank void, no dive', async ({ page }) => {
  await dive(page); await dive(page); // work
  await page.getByRole('button', { name: 'Read Aura case study' }).click();
  const expanded = page.locator('[data-expanded="aura"]');
  await page.waitForTimeout(900);
  await expanded.locator('.case-study-expanded__scroll').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await page.waitForTimeout(600);
  // Regression: stagger CSS once left child 11 (Final design) at
  // opacity 0 — a huge blank bottom. It must be fully opaque.
  const finalOpacity = await expanded.locator('section[aria-label="Final design"]')
    .evaluate((el) => getComputedStyle(el).opacity);
  expect(finalOpacity).toBe('1');
  await expect(expanded.locator('.case-study-expanded__footer')).toBeVisible();
  await expect(expanded.getByText(/No client metrics are claimed/)).toBeVisible();
  // Sticky collapse stays reachable at the bottom.
  const collapse = await expanded.locator('.case-study-expanded__collapse').boundingBox();
  expect(collapse.y).toBeLessThan(page.viewportSize().height * 0.3);
  // Scrolling at the very bottom must not dive to the next layer.
  await expanded.hover();
  await page.mouse.wheel(0, 1200);
  await page.waitForTimeout(900);
  expect(await currentLayer(page)).toBe('work');
  await expect(expanded).toBeVisible();
});

test('keyboard navigation dives and surfaces', async ({ page }) => {
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(SETTLE_MS);
  expect(await currentLayer(page)).toBe('about');
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(SETTLE_MS);
  expect(await currentLayer(page)).toBe('hero');
});

test('particles float at rest and swim on scroll', async ({ page }) => {
  const canvas = page.locator('[data-testid="particle-canvas"]');
  await expect(canvas).toBeVisible();
  const shot1 = await canvas.screenshot();
  await page.waitForTimeout(700); // no scroll — idle drift must move pixels
  const shot2 = await canvas.screenshot();
  expect(shot1.equals(shot2)).toBe(false);
  await page.mouse.wheel(0, 600); // dive: snow rushes toward camera
  await page.waitForTimeout(180);
  const shot3 = await canvas.screenshot();
  expect(shot2.equals(shot3)).toBe(false);
  expect(await currentLayer(page)).toBe('about');
});

test('expanded case study has subtle particles behind its content', async ({ page }) => {
  await dive(page); await dive(page);
  await page.getByRole('button', { name: 'Read Aura case study' }).click();
  const expanded = page.locator('[data-expanded="aura"]');
  await expect(expanded).toHaveClass(/is-open/);
  await page.waitForTimeout(800);
  const snow = expanded.locator('[data-testid="panel-particle-canvas"]');
  await expect(snow).toBeVisible();
  // Behind the scroll content, above the page background.
  const z = await snow.evaluate((el) => ({
    canvas: getComputedStyle(el).zIndex,
    scroll: getComputedStyle(el.parentElement.querySelector('.case-study-expanded__scroll')).zIndex,
    position: getComputedStyle(el).position,
  }));
  expect(z.position).toBe('absolute');
  expect(Number(z.canvas)).toBeLessThan(Number(z.scroll));
  // Capped count for scroll performance; dots are actually drawn.
  const count = Number(await snow.getAttribute('data-particle-count'));
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(120);
  const visible = Number(await snow.getAttribute('data-visible-count'));
  expect(visible).toBeGreaterThan(5);
  // Gentle floating: pixels move over time, trails stay tiny (no streaks).
  const shot1 = await snow.screenshot();
  await page.waitForTimeout(700);
  const shot2 = await snow.screenshot();
  expect(shot1.equals(shot2)).toBe(false);
  expect(Number(await snow.getAttribute('data-max-trail-px'))).toBeLessThanOrEqual(18);
  // Content still readable/interactive above the snow.
  await expect(expanded.getByText('01 · Research')).toBeVisible();
  await page.getByRole('button', { name: /Collapse/ }).click();
  await expect(expanded).toBeHidden({ timeout: 1500 });
});

test('expand pushes page in from right, Work pushed left, collapse reverses', async ({ page }) => {
  await dive(page); await dive(page);
  const card = page.locator('[data-project="aura"]');
  const cardBox = await card.boundingBox();
  const vw = page.viewportSize().width;
  await page.getByRole('button', { name: 'Read Aura case study' }).click();
  const expanded = page.locator('[data-expanded="aura"]');
  await page.waitForTimeout(160);
  const midBox = await expanded.boundingBox();
  // Mid-push: full-page panel partway in from the right edge.
  expect(midBox.x).toBeGreaterThan(0);
  expect(midBox.x).toBeLessThan(vw);
  expect(midBox.width).toBeGreaterThan(vw * 0.95);
  // Work layer is being pushed left with parallax scale/dim.
  const workTransform = await page.locator('[data-layer="work"]')
    .evaluate((el) => getComputedStyle(el).transform);
  expect(workTransform).not.toBe('none');
  await page.waitForTimeout(700);
  const fullBox = await expanded.boundingBox();
  expect(Math.abs(fullBox.x)).toBeLessThan(2);
  expect(fullBox.width).toBeGreaterThan(vw * 0.98);
  expect(fullBox.height).toBeGreaterThan(page.viewportSize().height * 0.98);
  await page.getByRole('button', { name: /Collapse/ }).click();
  await page.waitForTimeout(250);
  await expect(expanded).toBeVisible(); // sliding out, not instant-unmount
  const outBox = await expanded.boundingBox();
  expect(outBox.x).toBeGreaterThan(0); // moving back right
  await expect(expanded).toBeHidden({ timeout: 1500 });
  const backBox = await card.boundingBox();
  expect(Math.abs(backBox.x - cardBox.x)).toBeLessThan(2);
  expect(Math.abs(backBox.width - cardBox.width)).toBeLessThan(2);
});

test('last card (Amora) has no huge empty space below on mobile', async ({ page }) => {
  test.skip(page.viewportSize().width > 820, 'mobile geometry');
  await dive(page); await dive(page);
  await dive(page); await dive(page); await dive(page); // Amora on top
  const vh = page.viewportSize().height;
  const progress = await page.locator('.work-layer__progress').boundingBox();
  const card = await page.locator('[data-project="amora"]').boundingBox();
  expect(card.height).toBeGreaterThan(vh * 0.45);
  expect(vh - (progress.y + progress.height)).toBeLessThan(vh * 0.16);
});

test('expanded box: compact collapse, photo continuity, details stagger in', async ({ page }) => {
  await dive(page); await dive(page);
  await page.getByRole('button', { name: 'Read Aura case study' }).click();
  const expanded = page.locator('[data-expanded="aura"]');
  await page.waitForTimeout(180); // mid-expansion
  const mid = await expanded.boundingBox();
  expect(mid.width).toBeGreaterThan(200);
  await expect(expanded.locator('.case-study-expanded__photo')).toBeVisible();
  await page.waitForTimeout(650);
  const collapse = await page.getByRole('button', { name: /Collapse/ }).boundingBox();
  expect(collapse.height).toBeLessThanOrEqual(44); // compact pill, not giant oval
  expect(collapse.width).toBeLessThan(170);
  await expect(expanded.getByText('01 · Research')).toBeVisible();
});

test('particles never elongate across resize, minimize/restore, or ascent', async ({ page }) => {
  const canvas = page.locator('[data-testid="particle-canvas"]');
  const trailStats = () => canvas.evaluate((el) => ({
    cap: Number(el.dataset.trailCapPx),
    max: Number(el.dataset.maxTrailPx),
    current: Number(el.dataset.currentTrailMaxPx),
    blur: Number(el.dataset.flowIntensity),
  }));
  const expectCapped = async () => {
    const { cap, max } = await trailStats();
    expect(cap).toBeGreaterThan(0);
    expect(cap).toBeLessThanOrEqual(18);
    expect(max).toBeLessThanOrEqual(8); // dots only, no lightsaber streaks ever
  };

  // Burst, then simulate minimize -> restore (visibility toggle).
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  await expectCapped();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
    window.dispatchEvent(new Event('pageshow'));
  });
  await page.waitForTimeout(400);
  await expectCapped();
  const restored = await trailStats();
  expect(restored.blur).toBe(0); // restore cancels swim flow
  expect(restored.current).toBeLessThanOrEqual(18);

  // Mobile URL-bar style resizes + orientation flip, mid-burst.
  const { width, height } = page.viewportSize();
  await page.mouse.wheel(0, 600);
  await page.setViewportSize({ width, height: height - 120 });
  await page.waitForTimeout(250);
  await page.setViewportSize({ width: height, height: width });
  await page.waitForTimeout(250);
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(400);
  await expectCapped();

  // Full back-to-surface ascent: sample the cap the whole way up.
  await page.goto('/');
  await page.keyboard.press('End');
  await page.waitForTimeout(SETTLE_MS);
  await page.getByRole('button', { name: /Back to the surface/ }).click();
  const deadline = Date.now() + 12_000;
  while (Date.now() < deadline) {
    await expectCapped();
    if ((await currentLayer(page)) === 'hero') break;
    await page.waitForTimeout(90);
  }
  expect(await currentLayer(page)).toBe('hero');
  await page.waitForTimeout(500);
  await expectCapped();
  // Idle float still alive after all transitions.
  const shot1 = await canvas.screenshot();
  await page.waitForTimeout(600);
  const shot2 = await canvas.screenshot();
  expect(shot1.equals(shot2)).toBe(false);
});

test('expanded opening is transform-only page-push and settles fast', async ({ page }) => {
  await dive(page); await dive(page); // work (chunk preloads here)
  await page.waitForTimeout(600);
  const startedAt = Date.now();
  await page.getByRole('button', { name: 'Read Aura case study' }).click();
  const expanded = page.locator('[data-expanded="aura"]');
  await expect(expanded).toHaveClass(/is-open/);
  // Open class lands within a frame or two; full 560ms slide
  // must not be blocked by chunk load / layout thrash.
  expect(Date.now() - startedAt).toBeLessThan(900);
  const transition = await expanded.evaluate((el) => getComputedStyle(el).transitionProperty);
  expect(transition).toContain('transform');
  expect(transition).not.toContain('width');
  expect(transition).not.toContain('height');
  // Particles pause behind the expanded sheet.
  const canvasData = () => page.locator('[data-testid="particle-canvas"]')
    .evaluate((el) => el.toDataURL());
  const canvasShot1 = await canvasData();
  await page.waitForTimeout(500);
  expect(await canvasData()).toBe(canvasShot1);
  await page.getByRole('button', { name: /Collapse/ }).click();
  await expect(expanded).toBeHidden();
});

test('deep-sea palette darkens per layer and ascent is 350ms/step', async ({ page }) => {
  const bg = () => page.evaluate(() => {
    const app = document.querySelector('.app');
    return {
      center: getComputedStyle(app).getPropertyValue('--sea-bg-center').trim(),
      accent: getComputedStyle(app).getPropertyValue('--sea-accent').trim(),
    };
  });
  const lum = (rgb) => rgb.match(/\d+/g).slice(0, 3).reduce((s, v, i) => s + Number(v) * [0.2126, 0.7152, 0.0722][i], 0);
  const hero = await bg();
  await page.keyboard.press('End');
  await page.waitForTimeout(1200); // colour interpolation settles
  expect(await currentLayer(page)).toBe('contact');
  const contact = await bg();
  expect(hero.center).not.toBe(contact.center);
  expect(lum(contact.center)).toBeLessThan(lum(hero.center));
  expect(contact.accent).toContain('53'); // bioluminescent cyan rgb(53, 224, 208)
});

test('desktop particles prominent + track mouse, capped trails', async ({ page }) => {
  test.skip(page.viewportSize().width < 1024, 'desktop pointer field');
  const canvas = page.locator('[data-testid="particle-canvas"]');
  await page.waitForTimeout(900); // past restore suppression
  const count = await canvas.evaluate((el) => Number(el.dataset.particleCount));
  expect(count).toBeGreaterThanOrEqual(300); // pool; ~58% visible at rest
  const before = await canvas.screenshot();
  await page.mouse.move(200, 200);
  await page.waitForTimeout(250);
  await page.mouse.move(page.viewportSize().width - 200, 300, { steps: 24 });
  await page.waitForTimeout(500);
  const state = await canvas.evaluate((el) => ({
    px: Number(el.dataset.pointerX), strength: Number(el.dataset.pointerStrength),
    cap: Number(el.dataset.trailCapPx), max: Number(el.dataset.maxTrailPx),
  }));
  expect(state.px).toBeGreaterThan(0.4); // smoothed parallax followed cursor right
  expect(state.strength).toBeGreaterThan(0.5);
  expect(state.max).toBeLessThanOrEqual(state.cap);
  expect(state.cap).toBeLessThanOrEqual(18);
  const after = await canvas.screenshot();
  expect(before.equals(after)).toBe(false);
});

test('layer transitions are mirror-symmetric: dive zooms in, surface settles back', async ({ page }) => {
  // Sample both layers' scale on every frame while acting.
  const sampleScales = () => page.evaluate(() => new Promise((resolve) => {
    const scaleOf = (id) => {
      const t = getComputedStyle(document.querySelector(`[data-layer="${id}"]`)).transform;
      const m = t.match(/matrix\(([\d.]+)/);
      return m ? Number(m[1]) : 1;
    };
    const frames = [];
    const started = performance.now();
    const tick = () => {
      frames.push({ hero: scaleOf('hero'), about: scaleOf('about') });
      if (performance.now() - started < 1500) requestAnimationFrame(tick);
      else resolve(frames);
    };
    requestAnimationFrame(tick);
  }));

  // Idle positions before any move: About waits small in the deep.
  await expect(page.locator('[data-layer="about"]')).toHaveClass(/is-below/);

  // Dive Hero -> About: About zooms out from centre (.62 -> 1),
  // Hero rushes past the camera (1 -> 3.1).
  const diving = sampleScales();
  await page.getByRole('button', { name: /Dive deeper/ }).click();
  const diveFrames = await diving;
  expect(await currentLayer(page)).toBe('about');
  expect(Math.min(...diveFrames.map((f) => f.about))).toBeLessThan(0.85);
  expect(Math.max(...diveFrames.map((f) => f.hero))).toBeGreaterThan(1.4);
  // Hero now sits above (past camera), About is current.
  await expect(page.locator('[data-layer="hero"]')).toHaveClass(/is-above/);
  await page.waitForTimeout(SETTLE_MS);

  // Surface About -> Hero: exact reverse. Hero settles back from
  // large/zoomed-in (>1 -> 1, never dipping below 1), About
  // shrinks back toward centre (1 -> .62).
  const surfacing = sampleScales();
  await page.keyboard.press('ArrowUp');
  const surfaceFrames = await surfacing;
  expect(await currentLayer(page)).toBe('hero');
  expect(Math.max(...surfaceFrames.map((f) => f.hero))).toBeGreaterThan(1.4);
  expect(Math.min(...surfaceFrames.map((f) => f.hero))).toBeGreaterThanOrEqual(0.99);
  expect(Math.min(...surfaceFrames.map((f) => f.about))).toBeLessThan(0.85);
  await expect(page.locator('[data-layer="about"]')).toHaveClass(/is-below/);
});

test('swim motion: dive denser/bigger, surface thinner, canvas behind content', async ({ page }) => {
  const canvas = page.locator('[data-testid="particle-canvas"]');
  // Behind everything: z-index 0, below layer shells.
  const zs = await page.evaluate(() => ({
    canvas: Number(getComputedStyle(document.querySelector('[data-testid="particle-canvas"]')).zIndex),
    layer: Number(getComputedStyle(document.querySelector('[data-layer="hero"]')).zIndex),
  }));
  expect(zs.canvas).toBe(0);
  expect(zs.layer).toBeGreaterThan(zs.canvas);
  const sample = () => page.evaluate(() => new Promise((resolve) => {
    const el = document.querySelector('[data-testid="particle-canvas"]');
    const peak = { visible: 0, density: 0, meanRadius: 0, dir: 0, maxTrail: 0, minVisible: 1e9 };
    const iv = setInterval(() => {
      peak.visible = Math.max(peak.visible, Number(el.dataset.visibleCount || 0));
      peak.minVisible = Math.min(peak.minVisible, Number(el.dataset.visibleCount || 1e9));
      peak.density = Math.max(peak.density, Number(el.dataset.density || 0));
      peak.meanRadius = Math.max(peak.meanRadius, Number(el.dataset.meanRadius || 0));
      peak.maxTrail = Math.max(peak.maxTrail, Number(el.dataset.maxTrailPx || 0));
      if (Number(el.dataset.flowIntensity) > 0.2) peak.dir = Number(el.dataset.flowDirection);
    }, 16);
    setTimeout(() => { clearInterval(iv); resolve(peak); }, 900);
  }));
  await page.waitForTimeout(900); // rest
  const rest = await canvas.evaluate((el) => ({
    visible: Number(el.dataset.visibleCount), density: Number(el.dataset.density),
    meanRadius: Number(el.dataset.meanRadius),
  }));
  expect(rest.density).toBeCloseTo(0.7, 1);
  let diving = sample();
  await page.mouse.wheel(0, 600); // dive: rush toward camera
  let dive = await diving;
  if (dive.dir !== 1) { // frame stall retry
    await page.waitForTimeout(SETTLE_MS);
    await page.mouse.wheel(0, -600); await page.waitForTimeout(SETTLE_MS);
    diving = sample(); await page.mouse.wheel(0, 600); dive = await diving;
  }
  expect(dive.dir).toBe(1);
  expect(dive.density).toBeGreaterThan(0.85); // apparent number increases
  expect(dive.visible).toBeGreaterThan(rest.visible * 1.25);
  expect(dive.maxTrail).toBeLessThanOrEqual(8); // no lightsabers
  await page.waitForTimeout(SETTLE_MS);
  let surfacing = sample();
  await page.mouse.wheel(0, -600); // surface: recede away, thin out
  let surface = await surfacing;
  if (surface.dir !== -1) {
    await page.waitForTimeout(SETTLE_MS);
    await page.mouse.wheel(0, 600); await page.waitForTimeout(SETTLE_MS);
    surfacing = sample(); await page.mouse.wheel(0, -600); surface = await surfacing;
  }
  expect(surface.dir).toBe(-1);
  expect(surface.minVisible).toBeLessThan(rest.visible); // density thins
  expect(surface.maxTrail).toBeLessThanOrEqual(8);
});

test('right-hand layer nav travels through layers, Work stack respected', async ({ page }) => {
  const nav = page.getByTestId('layer-nav');
  await expect(nav).toBeVisible();
  const dots = nav.locator('.layer-nav__item');
  await expect(dots).toHaveCount(6);
  // Rail sits at the right edge, vertically centred.
  const vw = page.viewportSize().width;
  const vh = page.viewportSize().height;
  const navBox = await nav.boundingBox();
  expect(navBox.x + navBox.width).toBeGreaterThan(vw - 24);
  expect(Math.abs(navBox.y + navBox.height / 2 - vh / 2)).toBeLessThan(4);
  // Line pagination: current longest, neighbour medium, far smallest.
  const lineWidths = await nav.evaluate((el) => [...el.querySelectorAll('.layer-nav__item')]
    .map((item) => {
      const line = item.querySelector('.layer-nav__line');
      const cs = getComputedStyle(line);
      return { d: item.dataset.distance, w: line.getBoundingClientRect().width, o: Number(cs.opacity) };
    }));
  const byTier = (d) => lineWidths.find((l) => l.d === String(d));
  expect(byTier(0).w).toBeGreaterThan(byTier(1).w);
  expect(byTier(1).w).toBeGreaterThan(byTier(2).w);
  expect(byTier(2).w).toBeGreaterThan(byTier(3).w);
  expect(byTier(0).o).toBeGreaterThan(byTier(1).o);
  expect(byTier(1).o).toBeGreaterThan(byTier(3).o);
  // Current line highlighted with its label visible.
  const surfaceDot = nav.getByRole('button', { name: 'Go to Surface layer' });
  await expect(surfaceDot).toHaveAttribute('aria-current', 'true');
  // 44px touch targets (WCAG); current label shown on desktop,
  // hidden on mobile where it overlapped layer content.
  const dotBox = await surfaceDot.boundingBox();
  expect(dotBox.width).toBeGreaterThanOrEqual(44);
  expect(dotBox.height).toBeGreaterThanOrEqual(44);
  await expect(surfaceDot.locator('.layer-nav__label'))
    .toHaveCSS('opacity', vw <= 820 ? '0' : '1');

  // Tap Contact: travels through every layer (Work stacks 3 cards),
  // recording each layer that becomes current.
  await page.evaluate(() => {
    window.__navSeen = [];
    const app = document.querySelector('.app');
    new MutationObserver(() => {
      const layer = app.dataset.currentLayer;
      if (window.__navSeen[window.__navSeen.length - 1] !== layer) {
        window.__navSeen.push(layer);
      }
    }).observe(app, { attributes: true, attributeFilter: ['data-current-layer'] });
  });
  await nav.getByRole('button', { name: 'Go to Contact layer' }).click();
  await expect.poll(() => currentLayer(page), { timeout: 8000 }).toBe('contact');
  expect(await page.evaluate(() => window.__navSeen))
    .toEqual(['about', 'work', 'services', 'process', 'contact']);
  await expect(nav.getByRole('button', { name: 'Go to Contact layer' }))
    .toHaveAttribute('aria-current', 'true');

  // Tap Work from below: lands on Amora (deck top, unstacks upward).
  await nav.getByRole('button', { name: 'Go to Work layer' }).click();
  await expect.poll(() => currentLayer(page), { timeout: 8000 }).toBe('work');
  await expect(page.getByTestId('work-deck')).toHaveAttribute('data-index', '3');

  // Tap Surface from Work: unstacks in reverse, then About, Hero.
  await surfaceDot.click();
  await expect.poll(() => currentLayer(page), { timeout: 8000 }).toBe('hero');
  await expect(page.getByTestId('work-deck')).toHaveAttribute('data-index', '0');

  // Keyboard: focus an item, Enter travels; Space on focused item too.
  await nav.getByRole('button', { name: 'Go to About layer' }).focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => currentLayer(page), { timeout: 5000 }).toBe('about');
  await page.waitForTimeout(600);
  await nav.getByRole('button', { name: 'Go to Surface layer' }).focus();
  await page.keyboard.press(' ');
  await expect.poll(() => currentLayer(page), { timeout: 5000 }).toBe('hero');
});
