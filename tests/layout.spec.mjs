import {
  test,
  expect,
  home,
  lobby,
  games,
  start,
  enter,
  leaveRound,
  capture,
  button,
  save,
} from './support.mjs';

for (const [width, height] of [
  [320, 568],
  [360, 640],
  [390, 844],
  [430, 932],
  [568, 320],
  [844, 390],
]) {
  const orientation = width > height ? 'landscape' : 'portrait';
  test(
    orientation + ' ' + width + 'x' + height + ' fits every game and the closet',
    async ({ page }, info) => {
      test.setTimeout(180000);
      await page.setViewportSize({ width, height });
      await home(page, { week: 25, data: { [save]: { coins: 38 } } });
      await capture(page, info, 'home');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.locator('.room-tools button').last().tap();
      await expect(page.locator('.closet')).toBeVisible();
      await capture(page, info, 'closet');
      for (const tab of ['옷장', '가구', '인형', '물고기', '사진', '벽지', '액자']) {
        await button(page, tab).tap();
        expect(
          await page.locator('.closet').evaluate((el) => el.scrollWidth - el.clientWidth)
        ).toBeLessThanOrEqual(1);
        await expect(button(page, '내 방 보기')).toBeInViewport({ ratio: 0.99 });
        await expect(page.locator('.shop-scroll')).toBeInViewport();
      }
      await button(page, '내 방 보기').tap();
      await lobby(page);
      await capture(page, info, 'lobby');
      for (const id of games) {
        await enter(page, id);
        await capture(page, info, id + '-intro');
        await start(page);
        const canvas = page.locator('.arc-board canvas').first();
        if (await canvas.count())
          await expect
            .poll(() => canvas.evaluate((el) => el.getContext('2d').getImageData(2, 2, 1, 1).data[3]))
            .toBeGreaterThan(0);
        await capture(page, info, id);
        const surface = await page
          .locator('.is-playing canvas, .link-board, .match-board')
          .first()
          .boundingBox();
        expect.soft(surface.width, id + ' playfield width').toBeGreaterThan(150);
        expect.soft(surface.height, id + ' playfield height').toBeGreaterThan(125);
        const overflow = await page.locator('.arcade-scroll').evaluate((el) => ({
          h: el.scrollHeight - el.clientHeight,
          w: el.scrollWidth - el.clientWidth,
        }));
        expect.soft(overflow.h, id + ' height').toBeLessThanOrEqual(2);
        expect.soft(overflow.w, id + ' width').toBeLessThanOrEqual(2);
        await leaveRound(page);
      }
    }
  );
}
