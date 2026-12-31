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
  await expect(page.getByRole('heading', { name: /Hi, I'm Prashant/ })).toBeVisible();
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
