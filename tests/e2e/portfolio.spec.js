import { expect, test } from '@playwright/test';

/**
 * End-to-end: the full dive journey a visitor takes.
 * One wheel gesture = one step; the app debounces steps to the dive
 * duration, so each helper waits for the animation to settle.
 */

const SETTLE_MS = 900;

async function dive(page) {
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(SETTLE_MS);
}

async function surface(page) {
  await page.mouse.wheel(0, -600);
  await page.waitForTimeout(SETTLE_MS);
}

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
  // Work layer: horizontal reveals first (see dedicated test),
  // then Services → Process → Contact.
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

test('work layer reveals case studies horizontally before diving on', async ({ page }) => {
  await dive(page); // about
  await dive(page); // work — Aura + Savoria
  await expect(page.locator('[data-project="aura"]')).toBeVisible();
  await expect(page.locator('[data-project="savoria"]')).toBeVisible();

  await dive(page); // Savoria + Shopora
  expect(await currentLayer(page)).toBe('work');
  await expect(page.locator('[data-project="shopora"]')).toBeVisible();

  await dive(page); // Shopora + Amora (last pair)
  expect(await currentLayer(page)).toBe('work');
  await expect(page.locator('[data-project="amora"]')).toBeVisible();

  await dive(page); // now the main dive continues
  expect(await currentLayer(page)).toBe('services');

  // Reverse: back to the last pair, then the first, then About.
  await surface(page);
  expect(await currentLayer(page)).toBe('work');
  await expect(page.locator('[data-project="amora"]')).toBeVisible();
  await surface(page);
  await surface(page);
  await expect(page.locator('[data-project="aura"]')).toBeVisible();
  await surface(page);
  expect(await currentLayer(page)).toBe('about');
});

test('case-study box expands in place, scrolls internally, collapses back', async ({ page }) => {
  await dive(page);
  await dive(page); // work
  await page.getByRole('button', { name: 'Expand Aura case study' }).click();

  const expanded = page.locator('[data-expanded="aura"]');
  await expect(expanded).toBeVisible();
  await expect(expanded.getByText('01 · Research')).toBeVisible();
  await expect(expanded.getByText('07 · Final design')).toBeVisible();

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
  await page.getByRole('button', { name: 'Expand Aura case study' }).click();
  const expanded = page.locator('[data-expanded="aura"]');
  await page.waitForTimeout(120);
  const midBox = await expanded.boundingBox();
  expect(midBox.width).toBeGreaterThan(cardBox.width * 0.8);
  await page.waitForTimeout(700);
  const fullBox = await expanded.boundingBox();
  expect(fullBox.width).toBeGreaterThan(cardBox.width * 1.4);
  await page.getByRole('button', { name: /Collapse/ }).click();
  await page.waitForTimeout(250);
  await expect(expanded).toBeVisible(); // still shrinking, not instant-unmount
  await expect(expanded).toBeHidden({ timeout: 1500 });
  const backBox = await card.boundingBox();
  expect(Math.abs(backBox.x - cardBox.x)).toBeLessThan(2);
  expect(Math.abs(backBox.width - cardBox.width)).toBeLessThan(2);
});
