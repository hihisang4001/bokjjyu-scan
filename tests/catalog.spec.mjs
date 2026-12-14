import { test, expect, home, stored, button, save, capture } from './support.mjs';
import { CATALOG } from '../src/data/collection.ts';

test('all priced items have distinct art and a late purchase stays equipped', async ({ page }, info) => {
  await home(page, { week: 40, days: 0, data: { [save]: { coins: 2000 } } });
  await page.locator('.room-tools button').last().tap();
  const pictures = [];
  for (const tab of ['옷장', '가구', '벽지', '액자']) {
    await button(page, tab).tap();
    const tiles = page.locator('.shop-tile[data-item] .collect-icon');
    const paid = CATALOG.filter((item) => item.price).map((item) => item.id);
    await expect
      .poll(() =>
        tiles.evaluateAll((icons) =>
          icons.every((icon) => icon.getContext('2d').getImageData(0, 0, 48, 48).data.some(Boolean))
        )
      )
      .toBeTruthy();
    const images = await tiles.evaluateAll(
      (icons, ids) =>
        icons
          .filter((icon) => ids.includes(icon.parentElement.dataset.item))
          .map((icon) => icon.toDataURL()),
      paid
    );
    pictures.push(...images);
    await capture(page, info, 'catalog-' + tab);
  }
  expect(pictures).toHaveLength(46);
  expect(new Set(pictures).size).toBe(pictures.length);
  await page.locator('.shop-feature').tap();
  await expect(page.locator('.try-box')).toContainText('새벽빛 천사');
  await button(page, '1800코인으로 구매').tap();
  await button(page, '내 방 보기').tap();
  await page.reload();
  await expect(page.locator('.room-play-row')).toContainText('새벽빛 천사');
  expect(await stored(page)).toMatchObject({
    coins: 200,
    owned: ['dream-cave', 'dream-hood', 'dream-plush', 'dream-piglet', 'dawn'],
    wear: { 40: 'dawn' },
  });
});
