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
    const pair = document.querySelector('[data-testid="work-track"]')?.dataset.pair;
    return `${layer}:${pair}`;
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
  const mobile = page.viewportSize().width <= 820;
  await dive(page);
  expect(await currentLayer(page)).toBe('about');
  await dive(page);
  expect(await currentLayer(page)).toBe('work');
  // Work layer: horizontal reveals first (desktop 2 pair moves,
  // mobile 3 single moves), then Services → Process → Contact.
  await dive(page);
  await dive(page);
  if (mobile) await dive(page);
  await dive(page);
  expect(await currentLayer(page)).toBe('services');
  await dive(page);
  expect(await currentLayer(page)).toBe('process');
  await dive(page);
  expect(await currentLayer(page)).toBe('contact');
  await expect(page.getByRole('link', { name: /LinkedIn/ })).toBeVisible();
});

test('work layer reveals case studies horizontally before diving on', async ({ page }) => {
  const mobile = page.viewportSize().width <= 820;
  await dive(page); // about
  await dive(page); // work — Aura first
  await expect(page.locator('[data-project="aura"]')).toBeVisible();

  // Geometry: desktop 2 full blocks; mobile 1 full + ~1/4 peek.
  const vw = page.viewportSize().width;
  const aura = await page.locator('[data-project="aura"]').boundingBox();
  const savoria = await page.locator('[data-project="savoria"]').boundingBox();
  expect(aura.x).toBeGreaterThanOrEqual(0);
  expect(aura.x + aura.width).toBeLessThanOrEqual(vw + 1); // first fully visible
  if (mobile) {
    const peek = vw - savoria.x;
    expect(peek / savoria.width).toBeGreaterThan(0.15);
    expect(peek / savoria.width).toBeLessThan(0.35); // ~1/4 peeking
  } else {
    expect(savoria.x + savoria.width).toBeLessThanOrEqual(vw + 1); // second full
  }

  // Slide through every stop; Amora must be fully shown before Services.
  const stops = mobile ? 3 : 2;
  for (let i = 0; i < stops; i += 1) {
    await dive(page);
    expect(await currentLayer(page)).toBe('work');
  }
  const amora = await page.locator('[data-project="amora"]').boundingBox();
  expect(amora.x + amora.width).toBeLessThanOrEqual(vw + 1);
  // Last stop fills the track: no empty peek gap on the right.
  // Mobile Amora grows to full track width; desktop last pair is flush.
  const trackRight = await page.locator('.work-layer__viewport')
    .evaluate((el) => el.getBoundingClientRect().right);
  expect(trackRight - (amora.x + amora.width)).toBeLessThan(24);
  expect(trackRight - (amora.x + amora.width)).toBeGreaterThanOrEqual(-1);

  await dive(page); // now the main dive continues
  expect(await currentLayer(page)).toBe('services');

  // Reverse: back through every stop, then About.
  for (let i = 0; i < stops + 1; i += 1) {
    await surface(page);
    expect(await currentLayer(page)).toBe('work');
  }
  if (mobile) {
    // Back at the first stop the 1 + 1/4 peek geometry is restored.
    const auraBack = await page.locator('[data-project="aura"]').boundingBox();
    const savoriaBack = await page.locator('[data-project="savoria"]').boundingBox();
    expect(auraBack.width).toBeLessThan(vw * 0.85);
    expect((vw - savoriaBack.x) / savoriaBack.width).toBeGreaterThan(0.15);
    expect((vw - savoriaBack.x) / savoriaBack.width).toBeLessThan(0.35);
  }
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
  // 250ms/step is too fast to poll reliably: record every layer change.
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
  // 250ms/step: 8 steps mobile (work reverses) / 5 desktop, with slack.
  const steps = page.viewportSize().width <= 820 ? 8 : 5;
  expect(Date.now() - startedAt).toBeLessThan(steps * 250 + 1600);
});

test('ascent is interrupted by a scroll gesture', async ({ page }) => {
  await page.keyboard.press('End');
  await page.waitForTimeout(SETTLE_MS);
  // Dispatch in-page so the interrupt lands mid-ascent (250ms/step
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

test('case-study box expands in place, scrolls internally, collapses back', async ({ page }) => {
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
  await expanded.evaluate((el) => { el.scrollTop = el.scrollHeight; });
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

test('particles float at rest and streak on scroll', async ({ page }) => {
  const canvas = page.locator('[data-testid="particle-canvas"]');
  await expect(canvas).toBeVisible();
  const shot1 = await canvas.screenshot();
  await page.waitForTimeout(700); // no scroll — idle drift must move pixels
  const shot2 = await canvas.screenshot();
  expect(shot1.equals(shot2)).toBe(false);
  await page.mouse.wheel(0, 600); // dive burst -> motion-blur streaks
  await page.waitForTimeout(180);
  const shot3 = await canvas.screenshot();
  expect(shot2.equals(shot3)).toBe(false);
  expect(await currentLayer(page)).toBe('about');
});

test('expand grows from card slot, collapse shrinks back', async ({ page }) => {
  await dive(page); await dive(page);
  const card = page.locator('[data-project="aura"]');
  const cardBox = await card.boundingBox();
  await page.getByRole('button', { name: 'Read Aura case study' }).click();
  const expanded = page.locator('[data-expanded="aura"]');
  await page.waitForTimeout(120);
  const midBox = await expanded.boundingBox();
  expect(midBox.width).toBeGreaterThan(cardBox.width * 0.8);
  await page.waitForTimeout(700);
  const fullBox = await expanded.boundingBox();
  // Mobile card is already ~80% wide (1 + 1/4 peek), desktop ~50%.
  const ratio = page.viewportSize().width <= 820 ? 1.15 : 1.4;
  expect(fullBox.width).toBeGreaterThan(cardBox.width * ratio);
  await page.getByRole('button', { name: /Collapse/ }).click();
  await page.waitForTimeout(250);
  await expect(expanded).toBeVisible(); // still shrinking, not instant-unmount
  await expect(expanded).toBeHidden({ timeout: 1500 });
  const backBox = await card.boundingBox();
  expect(Math.abs(backBox.x - cardBox.x)).toBeLessThan(2);
  expect(Math.abs(backBox.width - cardBox.width)).toBeLessThan(2);
});

test('last stop (Amora) has no huge empty space below on mobile', async ({ page }) => {
  test.skip(page.viewportSize().width > 820, 'mobile geometry');
  await dive(page); await dive(page);
  await dive(page); await dive(page); await dive(page); // Amora stop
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
  }));
  const expectCapped = async () => {
    const { cap, max } = await trailStats();
    expect(cap).toBeGreaterThan(0);
    expect(cap).toBeLessThanOrEqual(54);
    expect(max).toBeLessThanOrEqual(cap);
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
