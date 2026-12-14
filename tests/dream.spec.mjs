import { test, expect, home, button, capture, stored, save } from './support.mjs';
import { dreamWeek, receiveDreamCave, readCollection, dreamCave } from '../src/data/collection.ts';
import { DEFAULT_EDD_ISO, calculatePregnancyStatus } from '../src/utils/pregnancy.ts';
import { encodeBackup, parseBackup } from '../src/data/backup.ts';

test('dream follows the family due date and remains a single free, transferable gift', () => {
  expect(dreamWeek(DEFAULT_EDD_ISO)).toBe(7);
  expect(dreamWeek('2027-08-01')).toBe(8);
  expect(calculatePregnancyStatus(DEFAULT_EDD_ISO, new Date(2026, 11, 19)).weeks).toBe(6);
  expect(calculatePregnancyStatus(DEFAULT_EDD_ISO, new Date(2026, 11, 20)).weeks).toBe(7);
  const previous = readCollection('{"coins":17,"owned":["piano"],"equipped":{"decor":"piano"}}');
  expect(receiveDreamCave(previous, 6, 7)).toBe(previous);
  const gift = receiveDreamCave(previous, 10, 7);
  expect(gift).toEqual({ ...previous, owned: ['piano', dreamCave.id] });
  expect(receiveDreamCave(gift, 11, 7)).toBe(gift);
  const data = {
    edd: DEFAULT_EDD_ISO,
    lastWeek: 10,
    sound: false,
    hearts: 34,
    nutrition: { date: '2026-12-31', value: 46 },
    collection: gift,
    scores: {},
  };
  expect(parseBackup(encodeBackup(data, false)).data.collection).toEqual(gift);
});

async function ready(page, selector) {
  await expect
    .poll(async () => {
      await page.clock.runFor(120);
      return page.locator(selector).isVisible();
    })
    .toBe(true);
}

async function crossWeek(page, days = 7) {
  await page.clock.fastForward((24 * days - 12) * 3600000);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await ready(page, '.gift-box-stage');
}

test('week 7 adds a second gift and the room miniature opens the story again', async ({ page }, info) => {
  await home(page, { week: 6, days: 0, freeze: true });
  await page.locator('.room-tools button').last().tap();
  await ready(page, '.closet');
  await button(page, '가구').tap();
  await expect(page.locator('[data-item="dream-cave"]')).toHaveCount(0);
  await button(page, '내 방 보기').tap();
  await crossWeek(page);
  await expect(page.locator('.status-week-tag')).toContainText('7주 0일');
  await page.locator('.gift-box-stage').tap();
  await page.clock.runFor(1250);
  await expect(page.locator('.gift-unboxed')).toContainText('벽돌 공방');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('.dream-invite').tap();
  await ready(page, '.dream-picture');
  await expect(page.locator('.dream-story')).toContainText('다섯 마리');
  await capture(page, info, 'grove');
  const right = () => page.locator('.dream-picture canvas').evaluate(canvas => canvas.getContext('2d').getImageData(190,88,1,1).data[1]);
  const green = await right();
  await button(page, '빛나는 수풀 열기').tap();
  await page.clock.runFor(1300);
  expect(await right()).not.toBe(green);
  await capture(page, info, 'dream');
  await expect(page.locator('.dream-story')).toContainText('복이 두 배');
  await button(page, '복쮸 방으로').tap();
  await page.clock.runFor(250);
  expect(await stored(page)).toMatchObject({
    coins: 0,
    owned: ['dream-cave'],
    equipped: { decor: 'dream-cave' },
  });
  const b = await page.locator('.pixel-canvas').boundingBox();
  await page.touchscreen.tap(b.x + (16 * b.width) / 160, b.y + (118 * b.height) / 144);
  await ready(page, '.dream-picture');
  await expect(button(page, '빛나는 수풀 열기')).toBeVisible();
  await button(page, '닫기').tap();
  await page.reload();
  await page.clock.runFor(300);
  await expect(page.locator('.gift-box-stage')).toHaveCount(0);
  expect((await stored(page)).owned).toEqual(['dream-cave']);
  await page.locator('.gift-reopen-btn').tap();
  await ready(page, '.gift-box-stage');
  await page.locator('.gift-box-stage').tap();
  await page.clock.runFor(1250);
  await expect(page.locator('.dream-invite')).toBeVisible();
});

test('late visit keeps furniture and lets the family choose the cave on a small phone', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await home(page, {
    week: 6,
    days: 0,
    freeze: true,
    data: { [save]: { coins: 17, owned: ['bed'], equipped: { decor: 'bed' } } },
  });
  await crossWeek(page, 15);
  await button(page, '닫기').tap();
  expect(await stored(page)).toMatchObject({
    coins: 17,
    owned: ['bed', 'dream-cave'],
    equipped: { decor: 'bed' },
  });
  await page.locator('.room-tools button').last().tap();
  await ready(page, '.closet');
  await button(page, '가구').tap();
  await page.locator('[data-item="dream-cave"]').tap();
  await button(page, '태몽 보기').tap();
  await ready(page, '.dream-picture');
  await button(page, '옆 수풀도 살짝 들춰 볼까요?').tap();
  await page.clock.runFor(1200);
  await capture(page, info, 'small-dream');
  const canvas = await page.locator('.dream-picture canvas').boundingBox();
  const area = await page.locator('.dream-picture').boundingBox();
  expect(area.height).toBeGreaterThanOrEqual(canvas.height);
  expect(
    await page.locator('.dream-story').evaluate((e) => e.scrollWidth - e.clientWidth)
  ).toBeLessThanOrEqual(1);
  await button(page, '복동굴을 방에 놓기').tap();
  expect(await stored(page)).toMatchObject({
    coins: 17,
    owned: ['bed', 'dream-cave'],
    equipped: { decor: 'dream-cave' },
  });
});
