import { expect, test as base } from '@playwright/test';
import path from 'node:path';
import { existsSync } from 'node:fs';

const clocked = new WeakSet();
export const origin = 'https://local.bokjjyu.test';
export const save = 'bokjjyu_collection_v1';
export const scores = 'bokjjyu_minigame_best_v1';
export const games = [
  'fruit',
  'claw',
  'ocean',
  'cafe',
  'runner',
  'catch',
  'bubbles',
  'memory',
  'tower',
  'rhythm',
];
export { expect };
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    // Serve the production bundle from memory. Never use real photos from another
    // profile, user saves, remote fonts or the live chat endpoint during tests.
    const dist = path.resolve('dist');
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      // WebKit routes locally generated PNGs too. Let it resolve these in memory.
      if (url.protocol === 'blob:') return route.continue();
      const file = path.resolve(dist, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
      if (!file.startsWith(dist + path.sep) || !existsSync(file))
        return route.fulfill({ status: 404, body: 'missing' });
      return route.fulfill({ path: file });
    });
    await use(page);
    expect(errors).toEqual([]);
  },
});

export async function home(page, options = {}) {
  const { week = 6, days = 1, data = {}, freeze = false } = options;
  const now = new Date('2026-12-13T12:00:00+09:00');
  const edd = new Date(+now + (280 - week * 7 - days) * 86400000).toISOString().slice(0, 10);
  if (freeze) {
    clocked.add(page);
    // Give a busy browser time to initialize before freezing at exactly noon.
    await page.clock.install({ time: new Date(+now - 60000) });
    await page.clock.pauseAt(now);
  } else await page.clock.setFixedTime(now);
  await page.addInitScript(
    ({ edd, data }) => {
      if (sessionStorage.getItem('init')) return;
      sessionStorage.setItem('init', 'yes');
      localStorage.setItem('bokjjyu_edd_iso_v1', edd);
      localStorage.setItem('bokjjyu_sound_enabled_v1', 'false');
      for (const [k, v] of Object.entries(data)) localStorage.setItem(k, JSON.stringify(v));
    },
    { edd, data }
  );
  await page.goto(origin + '/');
  await expect(page.locator('.room-tools')).toBeVisible();
  if (freeze) await page.clock.runFor(48);
}

export const button = (page, name) => page.getByRole('button', { name, exact: true });
export async function lobby(page) {
  await page.locator('.room-tools button').first().tap();
  if (clocked.has(page)) {
    await expect
      .poll(async () => {
        await page.clock.runFor(360);
        return page.locator('.game-tile').count();
      })
      .toBe(10);
  }
  await expect(page.locator('.game-tile')).toHaveCount(10);
}
export async function enter(page, game) {
  await page.locator('[data-game="' + game + '"]').tap();
  await expect(page.locator('.game-' + game)).toBeVisible();
}
export async function start(page) {
  await page.locator('.arc-board .primary-btn').tap();
  await expect(page.locator('.is-playing')).toBeVisible();
}
export async function leaveRound(page) {
  await button(page, '일시정지').tap();
  await button(page, '게임 목록').tap();
  await expect(page.locator('.game-tile')).toHaveCount(10);
}
export async function stored(page, key = save) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), key);
}
export async function capture(page, info, name) {
  if (process.env.SAVE_VIEWS) await page.screenshot({ path: info.outputPath(name + '.png') });
}
