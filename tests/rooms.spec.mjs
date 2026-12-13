import { test, expect, home, button, stored, save, scores, capture } from './support.mjs';
import { ROOMS } from '../src/data/playroom.ts';
import { WEEKS_DATA } from '../src/data/weeks.ts';
import { writeFile } from 'node:fs/promises';

async function openWeek(page, week) {
  await page.locator('.status-strip').tap();
  const tile = page.locator('.week-tile').nth(week - 4);
  await tile.tap();
  await expect(page.locator('.room-play-row')).toContainText(ROOMS[week].title);
}

test('all 37 rooms have distinct scenes, costumes and usable gifts', async ({ page }, info) => {
  test.setTimeout(240000);
  await home(page, { week: 40, freeze: true });
  expect(Object.keys(ROOMS)).toHaveLength(37);
  expect(new Set(Object.values(ROOMS).map((r) => r.outfit.name)).size).toBe(37);
  await page.evaluate(() => {
    const mosaic = document.createElement('canvas');
    mosaic.width = 160 * 6;
    mosaic.height = 144 * 7;
    window.mosaic = mosaic;
  });
  const deltas = [];
  for (const { week } of WEEKS_DATA) {
    const room = ROOMS[week];
    await openWeek(page, week);
    await page.clock.runFor(48);
    const diff = await page.locator('.pixel-canvas').evaluate((canvas, w) => {
      const ctx = canvas.getContext('2d');
      const values = new Uint32Array(ctx.getImageData(0, 42, 160, 89).data.buffer);
      const prev = window.previous;
      window.previous = values;
      let changed = 0;
      for (let i = 0; i < values.length; i++) {
        if (!prev || prev[i] !== values[i]) changed++;
      }
      const x = ((w - 4) % 6) * 160,
        y = Math.floor((w - 4) / 6) * 144;
      window.mosaic.getContext('2d').drawImage(canvas, x, y);
      return changed / values.length;
    }, week);
    if (week > 4) deltas.push({ week, diff });
    expect.soft(diff, 'week ' + week).toBeGreaterThan(0.25);
    await expect(page.locator('.room-play-row')).toContainText(room.outfit.name);
    const box = await page.locator('.pixel-canvas').boundingBox();
    const x = box.x + (box.width * room.x) / 160;
    const y = box.y + (box.height * room.y) / 144;
    await page.touchscreen.tap(x, y);
    await page.clock.runFor(64);
    const speech = page.locator('.bokjjyu-bubble-text');
    if (!(await speech.textContent()).includes(room.line)) {
      const top = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.className, [x, y]);
      expect.soft(false, 'gift ' + week + ' obstructed by ' + top).toBeTruthy();
      await page.keyboard.press('Escape');
      if (await page.locator('.modal-backdrop').count())
        await page.locator('.modal-backdrop .icon-close-btn').first().tap();
      await page.locator('.room-try').tap();
    }
    await expect(speech).toContainText(room.line);
    await page.clock.runFor(320);
  }
  console.log('Smallest visible adjacent change', deltas.sort((a, b) => a.diff - b.diff)[0]);
  expect(await stored(page, 'bokjjyu_bond_hearts_v1')).toBe(37);
  if (process.env.SAVE_VIEWS) {
    const png = await page.evaluate(roomSheet, ROOMS);
    await writeFile(info.outputPath('all-rooms.png'), Buffer.from(png, 'base64'));
  }
});

// Optional visual QA sheet. Only draw the pixel playfield, keeping the family
// photo, date, health messages and other personal UI out of the export.
function roomSheet(rooms) {
  const sheet = document.createElement('canvas');
  sheet.width = 1440;
  sheet.height = 4048;
  const ctx = sheet.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const ink = '#50352c';
  function block(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function label(str, x, y, size, max, color = ink, weight = 700) {
    ctx.font = weight + ' ' + size + 'px "Malgun Gothic", sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(str, x, y, max);
  }
  function heart(x, y, size) {
    ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '1') block(x + i * size, y + j * size, size, size, '#f47775');
      }
    });
    block(x + size, y + size, size, size, '#ffedce');
  }
  block(0, 0, 1440, 4048, '#fbf1de');
  block(0, 0, 1440, 120, ink);
  heart(40, 36, 8);
  label('복쮸의 뱃속 하우스', 132, 79, 54, 720, '#fff6e4');
  label('4주부터 40주까지  ·  방과 옷 모아보기', 906, 73, 28, 496, '#ffdb93');
  for (let week = 4; week <= 40; week++) {
    const i = week - 4;
    const x = 34 + (i % 4) * 348;
    const y = 150 + Math.floor(i / 4) * 388;
    const room = rooms[week];
    block(x, y + 6, 328, 366, '#c59d7d');
    block(x, y, 328, 366, ink);
    block(x + 4, y + 4, 320, 358, '#fffcf3');
    ctx.drawImage(window.mosaic, (i % 6) * 160, Math.floor(i / 6) * 144, 160, 144, x + 4, y + 4, 320, 288);
    block(x + 4, y + 292, 320, 3, ink);
    block(x + 4, y + 295, 74, 67, week % 2 ? '#ffdd90' : '#a9e1cf');
    label(week + '주', x + (week < 10 ? 20 : 12), y + 337, 24, 60);
    label(room.title, x + 90, y + 324, 23, 226);
    label(room.outfit.name, x + 90, y + 351, 20, 226, '#795238', 500);
  }
  block(382, 3642, 1024, 366, '#f5dfbd');
  heart(434, 3705, 7);
  label('40주  ·  ' + rooms[40].action, 515, 3744, 34, 804);
  label('“' + rooms[40].line + '”', 428, 3830, 38, 930);
  label('집 이름을 다섯 번 누르면 모든 주차를 미리 볼 수 있어요.', 432, 3933, 27, 918, '#76553b', 500);
  return sheet.toDataURL().split(',')[1];
}

test('future rooms sealed, five taps preview, gift and family frame still work', async ({ page }) => {
  await home(page, { week: 6 });
  await page.locator('.status-strip').tap();
  await page.locator('.week-tile.locked').first().tap();
  await expect(page.locator('.locked-toast')).toContainText('7주차');
  await page.locator('.modal-header .icon-close-btn').tap();
  for (let i = 0; i < 5; i++) await page.locator('.brand-block').tap();
  await expect(page.locator('.mini-dad-badge')).toBeVisible();
  await openWeek(page, 26);
  await page.locator('.room-couple-frame').tap();
  await expect(page.locator('.modal-sheet')).toBeVisible();
  await page.locator('.modal-header .icon-close-btn').tap();
  await page.locator('.room-try').tap();
  await expect(page.locator('.bokjjyu-bubble-text')).toContainText(ROOMS[26].line);
  await page.locator('.status-strip').tap();
  await page.locator('.dad-preview-pill').tap();
  await page.locator('.modal-header .icon-close-btn').tap();
  await expect(page.locator('.room-play-row')).toContainText(ROOMS[6].title);
});

test('midnight, background return and one weekly gift; nutrition resets but hearts persist', async ({
  page,
}) => {
  await home(page, {
    week: 6,
    days: 6,
    freeze: true,
    data: {
      bokjjyu_nutrition_daily_v1: { date: '2026-12-13', value: 60 },
      bokjjyu_bond_hearts_v1: 7,
    },
  });
  await expect(page.locator('.nutrition-status-text')).toContainText('60%');
  await page.clock.fastForward(12 * 60 * 60 * 1000);
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
  await expect(page.locator('.status-week-tag')).toContainText('7주 0일');
  await expect(page.locator('.nutrition-status-text')).toContainText('0%');
  await expect(page.locator('.bond-heart-pill')).toContainText('7');
  await expect
    .poll(async () => {
      await page.clock.runFor(360);
      return page.locator('.gift-box-stage').isVisible();
    })
    .toBeTruthy();
  await page.locator('.gift-box-stage').tap();
  await page.clock.runFor(1250);
  await expect(page.locator('.gift-unboxed')).toContainText(ROOMS[7].title);
  await page.locator('.gift-confirm-btn').tap();
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('.gift-box-stage')).toHaveCount(0);
});

test('old scores unlock clothes and a previous suit can be worn without changing the next week', async ({
  page,
}) => {
  await home(page, { week: 7, data: { [scores]: { runner: 220, memory: 6 } } });
  const closet = page.locator('.room-tools button').last();
  await closet.tap();
  await expect(page.locator('[data-item="penguin"]')).toContainText('보유 중');
  await expect(page.locator('[data-item="album"]')).toContainText('보유 중');
  await button(page, '지난 옷').tap();
  await expect(page.locator('.shop-tile')).toHaveCount(3);
  await page.locator('[data-item="week-5"]').tap();
  await button(page, '입기').tap();
  await button(page, '내 방 보기').tap();
  await page.reload();
  await expect(page.locator('.room-play-row')).toContainText(ROOMS[5].outfit.name);
  expect(await stored(page)).toMatchObject({
    coins: 0,
    wear: { 7: 'week-5' },
    owned: ['penguin', 'album'],
  });
  await closet.tap();
  await button(page, '기본으로').tap();
  await button(page, '내 방 보기').tap();
  await expect(page.locator('.room-play-row')).toContainText(ROOMS[7].outfit.name);
  expect(await stored(page, scores)).toEqual({ runner: 220, memory: 6 });
});

test('buy once, preview, unequip, restore room and play with collectible', async ({ page }, info) => {
  await home(page, {
    week: 6,
    data: { [save]: { coins: 153 }, bokjjyu_bond_hearts_v1: 2, bokjjyu_talk_memories_v1: ['기억 보존'] },
  });
  await page.locator('.room-tools button').last().tap();
  await page.locator('[data-item="berry"]').tap();
  await button(page, '50코인으로 구매').tap();
  await button(page, '기본으로').tap();
  await button(page, '입기').tap();
  await button(page, '가구').tap();
  await button(page, '100코인으로 구매').tap();
  await capture(page, info, 'piano');
  await button(page, '같이 놀기').tap();
  await expect(page.locator('.bokjjyu-bubble-text')).toContainText('작은 연주');
  await page.reload();
  await expect(page.locator('.room-play-row')).toContainText('딸기 요정');
  expect(await stored(page)).toMatchObject({
    coins: 3,
    owned: ['berry', 'piano'],
    wear: { 6: 'berry' },
    equipped: { decor: 'piano' },
  });
  expect(await stored(page, 'bokjjyu_bond_hearts_v1')).toBe(3);
  expect(await stored(page, 'bokjjyu_talk_memories_v1')).toEqual(['기억 보존']);
  await openWeek(page, 5);
  await expect(page.locator('.room-play-row')).toContainText(ROOMS[5].outfit.name);
  await page.locator('.room-tools button').last().tap();
  await button(page, '가구').tap();
  await page.locator('[data-item="bed"]').tap();
  await expect(page.locator('.try-box')).toContainText('117코인이 더 필요');
  await expect(page.locator('.try-box')).not.toContainText('구매');
  await button(page, '내 방 보기').tap();
  expect((await stored(page)).coins).toBe(3);
});

test('decor and toys stay tappable when the weekly gift is in the same corner', async ({
  page,
}, info) => {
  await home(page, {
    week: 29,
    freeze: true,
    data: {
      [save]: {
        owned: ['piano', 'lulu', 'forest'],
        equipped: { decor: 'piano', doll: 'lulu', paper: 'forest' },
      },
    },
  });
  for (const [week, x, y, word] of [
    [17, 16, 88, '작은 연주'],
    [21, 145, 86, '꼭 안고'],
    [29, 16, 88, '작은 연주'],
    [18, 145, 116, '꼭 안고'],
  ]) {
    await openWeek(page, week);
    await page.clock.runFor(48);
    await capture(page, info, 'decor-' + week);
    const b = await page.locator('.pixel-canvas').boundingBox();
    await page.touchscreen.tap(b.x + (x * b.width) / 160, b.y + (y * b.height) / 144);
    await expect(page.locator('.bokjjyu-bubble-text')).toContainText(word);
    await openWeek(page, week);
    await page.touchscreen.tap(
      b.x + (ROOMS[week].x * b.width) / 160,
      b.y + (ROOMS[week].y * b.height) / 144
    );
    await expect(page.locator('.bokjjyu-bubble-text')).toContainText(ROOMS[week].line);
  }
});
