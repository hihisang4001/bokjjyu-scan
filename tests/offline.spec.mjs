import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

test('private single file opens offline with family pictures, all games and no network calls', async ({
  page,
}) => {
  const errors = [];
  const requests = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) requests.push(req.url());
  });
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(resolve('local-preview/bokjjyu-mobile.html')).href);
  await expect(page.locator('.room-tools')).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('.room-frame-img')
        .evaluate(
          (img) => img.complete && img.naturalWidth > 0 && img.src.startsWith('data:image/png;base64,')
        )
    )
    .toBe(true);
  await page.locator('.room-tools button').last().tap();
  await expect(page.locator('.closet .try-room')).toBeVisible();
  await page.getByRole('button', { name: '오락실', exact: true }).tap();
  await expect(page.locator('.game-tile')).toHaveCount(10);
  await page.locator('[data-game="memory"]').tap();
  await page.locator('.arc-board .primary-btn').tap();
  await expect
    .poll(() =>
      page
        .locator('.match-board img')
        .evaluateAll(
          (imgs) => imgs.length >= 2 && imgs.every((img) => img.complete && img.naturalWidth > 0)
        )
    )
    .toBe(true);
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
});
