import { test, expect, home, button, capture, stored, save } from './support.mjs';
import { dreamWeek, receiveDreamCave, readCollection } from '../src/data/collection.ts';
import { DEFAULT_EDD_ISO, calculatePregnancyStatus } from '../src/utils/pregnancy.ts';
import { encodeBackup, parseBackup } from '../src/data/backup.ts';

const gifts = ['dream-cave', 'dream-hood', 'dream-plush', 'dream-piglet'];

test('the four free gifts follow the family due date and survive transfer', () => {
  expect(dreamWeek(DEFAULT_EDD_ISO)).toBe(7);
  expect(dreamWeek('2027-08-01')).toBe(8);
  expect(calculatePregnancyStatus(DEFAULT_EDD_ISO, new Date(2026, 11, 18))).toMatchObject({
    weeks: 6,
    days: 6,
  });
  expect(calculatePregnancyStatus(DEFAULT_EDD_ISO, new Date(2026, 11, 19))).toMatchObject({
    weeks: 7,
    days: 0,
  });
  const previous = readCollection('{"coins":17,"owned":["piano"],"equipped":{"decor":"piano"}}');
  expect(receiveDreamCave(previous, 6, 7)).toBe(previous);
  const gift = receiveDreamCave(previous, 10, 7);
  expect(gift).toEqual({ ...previous, owned: ['piano', ...gifts] });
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

// Count pairs of visible nostrils, so replaying a single family cannot pass the wide view.
async function checkPigs(page, view) {
  const counts = await page.locator('.dream-picture canvas').evaluate((canvas) => {
    const { width, height } = canvas;
    const { data } = canvas.getContext('2d').getImageData(0, 0, width, height);
    function pairs(red, green, blue, start = 0, end = width) {
      let bands = 0,
        previous = false;
      for (let x = start; x < end; x++) {
        let hit = false;
        for (let i = x * 4; i < data.length; i += width * 4) {
          if (data[i] === red && data[i + 1] === green && data[i + 2] === blue) {
            hit = true;
            break;
          }
        }
        if (hit && !previous) bands++;
        previous = hit;
      }
      return bands / 2;
    }
    return {
      mothers: [pairs(131, 61, 64, 0, width / 2), pairs(131, 61, 64, width / 2)],
      piglets: pairs(174, 84, 73),
    };
  });
  expect(counts).toEqual(
    {
      right: { mothers: [1, 0], piglets: 5 },
      left: { mothers: [0, 1], piglets: 5 },
      both: { mothers: [1, 1], piglets: 10 },
    }[view]
  );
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
  await expect(page.locator('.gift-photo-thumb')).toHaveAttribute('src', './photos/w07_good_meeting.png');
  await expect(page.locator('.gift-photo-reveal')).toContainText('기분 좋은 만남');
  await expect(page.locator('.dream-gifts canvas')).toHaveCount(3);
  await capture(page, info, 'gifts');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('.gift-unboxed .dream-invite').tap();
  await ready(page, '.dream-picture');
  await expect(page.locator('.dream-story')).toContainText('수풀 사이로 작은 굴');
  await capture(page, info, 'grove');
  await button(page, '오른쪽 바라보기').tap();
  await page.clock.runFor(2050);
  await capture(page, info, 'right');
  await checkPigs(page, 'right');
  await expect(page.locator('.dream-story')).toContainText('줄무늬 아기돼지 다섯 마리');
  await button(page, '왼쪽 바라보기').tap();
  await page.clock.runFor(800);
  await capture(page, info, 'panning');
  await page.clock.runFor(950);
  await capture(page, info, 'left');
  await checkPigs(page, 'left');
  await expect(page.locator('.dream-story')).toContainText('또 다른 어미돼지');
  await button(page, '두 가족 함께 보기').tap();
  await page.clock.runFor(1200);
  await expect(page.locator('.dream-gifts canvas')).toHaveCount(3);
  await capture(page, info, 'both');
  await checkPigs(page, 'both');
  await expect(page.locator('.dream-story')).toContainText('어미돼지 두 마리와 아기돼지 열 마리');
  await button(page, '처음부터 다시 보기').tap();
  await expect(button(page, '오른쪽 바라보기')).toBeVisible();
  await button(page, '복쮸 방으로').tap();
  await page.clock.runFor(250);
  expect(await stored(page)).toMatchObject({
    coins: 0,
    owned: gifts,
    equipped: { decor: 'dream-cave' },
  });
  const b = await page.locator('.pixel-canvas').boundingBox();
  await page.touchscreen.tap(b.x + (16 * b.width) / 160, b.y + (118 * b.height) / 144);
  await ready(page, '.dream-picture');
  await expect(button(page, '오른쪽 바라보기')).toBeVisible();
  await button(page, '닫기').tap();
  await page.reload();
  await page.clock.runFor(300);
  await expect(page.locator('.gift-box-stage')).toHaveCount(0);
  expect((await stored(page)).owned).toEqual(gifts);
  await page.locator('.gift-reopen-btn').tap();
  await ready(page, '.gift-box-stage');
  await page.locator('.gift-box-stage').tap();
  await page.clock.runFor(1250);
  await expect(page.locator('.gift-unboxed .dream-invite')).toBeVisible();
  await button(page, '닫기').tap();
  const frameImg = page.locator('.room-frame-img');
  await expect(frameImg).toHaveAttribute('src', './photos/w07_good_meeting.png');
  expect(await frameImg.evaluate((img) => ({ w: img.naturalWidth, h: img.naturalHeight }))).toEqual({
    w: 96,
    h: 72,
  });
  await page.locator('.room-couple-frame').tap();
  await expect(page.locator('.photo-modal')).toContainText('7주차 액자 · 기분 좋은 만남');
  await expect(page.locator('.photo-modal-pixel-img')).toHaveAttribute(
    'src',
    './photos/w07_good_meeting.png'
  );
  await capture(page, info, 'week7-photo-modal');
  await button(page, '방으로 돌아가기').tap();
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
    owned: ['bed', ...gifts],
    equipped: { decor: 'bed' },
  });
  await page.locator('.room-tools button').last().tap();
  await ready(page, '.closet');
  await button(page, '가구').tap();
  await page.locator('[data-item="dream-cave"]').tap();
  await button(page, '태몽 보기').tap();
  await ready(page, '.dream-picture');
  await button(page, '오른쪽 바라보기').tap();
  await button(page, '왼쪽 바라보기').tap();
  await capture(page, info, 'small-dream');
  await expect(button(page, '오른쪽 다시 보기')).toBeInViewport();
  await button(page, '오른쪽 다시 보기').tap();
  await checkPigs(page, 'right');
  const canvas = await page.locator('.dream-picture canvas').boundingBox();
  const area = await page.locator('.dream-picture').boundingBox();
  expect(area.height).toBeGreaterThanOrEqual(canvas.height);
  expect(
    await page.locator('.dream-story').evaluate((e) => e.scrollWidth - e.clientWidth)
  ).toBeLessThanOrEqual(1);
  await button(page, '복동굴을 방에 놓기').tap();
  expect(await stored(page)).toMatchObject({
    coins: 17,
    owned: ['bed', ...gifts],
    equipped: { decor: 'dream-cave' },
  });
});

test('dad preview opens the cave from both week 7 entry points without granting or placing it', async ({
  page,
}, info) => {
  const original = { coins: 33, owned: ['piano'], equipped: { decor: 'piano' } };
  await home(page, { week: 6, days: 0, freeze: true, data: { [save]: original } });
  const trigger = page.locator('.dream-preview');
  await expect(trigger).toHaveCount(0);
  for (let i = 0; i < 5; i++) await page.locator('.brand-block').tap();
  await expect(page.locator('.mini-dad-badge')).toBeVisible();
  const view = async (week) => {
    await page.locator('.status-strip').tap();
    await page
      .locator('.week-tile')
      .nth(week - 4)
      .tap();
  };
  await view(7);
  await expect(trigger).toBeInViewport();
  await expect(trigger.locator('strong')).toHaveText('🐷 외할머니의 복쮸 태몽 이야기 보기 ›');
  await expect(trigger).not.toContainText('미리보기');
  await page.setViewportSize({ width: 320, height: 568 });
  await capture(page, info, 'dad-small');
  expect(await trigger.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, info, 'dad-week');
  await trigger.tap();
  await ready(page, '.dream-picture');
  await expect(page.locator('.dream-story')).toContainText('볏짚');
  await expect(button(page, '복동굴을 방에 놓기')).toHaveCount(0);
  await button(page, '오른쪽 바라보기').tap();
  await expect(page.locator('.dream-story')).toContainText('어미돼지 한 마리');
  await expect(page.locator('.dream-story')).toContainText('아기돼지 다섯 마리');
  await checkPigs(page, 'right');
  await page.locator('.dream-picture').tap();
  await checkPigs(page, 'left');
  await button(page, '두 가족 함께 보기').tap();
  await checkPigs(page, 'both');
  await expect(page.locator('.dream-gifts')).toContainText('아기돼지 꿀이');
  await button(page, '미리보기 닫기').tap();
  await page.locator('.gift-reopen-btn').tap();
  await ready(page, '.gift-box-stage');
  await page.locator('.gift-box-stage').tap();
  await page.clock.runFor(1250);
  await expect(page.locator('.gift-unboxed .dream-invite')).toContainText('미리보기');
  await page.locator('.gift-unboxed .dream-invite').tap();
  await ready(page, '.dream-picture');
  await button(page, '미리보기 닫기').tap();
  await view(8);
  await expect(trigger).toHaveCount(0);
  await page.locator('.status-strip').tap();
  await page.locator('.dad-preview-pill').tap();
  await page.locator('.modal-header .icon-close-btn').tap();
  await expect(page.locator('.mini-dad-badge')).toHaveCount(0);
  expect(await stored(page)).toEqual(original);
  expect(await stored(page, 'bokjjyu_last_seen_week_v1')).toBe(6);
  await crossWeek(page);
  expect(await stored(page)).toMatchObject({ ...original, owned: ['piano', ...gifts] });
});

test('an existing cave owner receives only missing gifts and keeps the room as arranged', () => {
  const previous = readCollection(
    JSON.stringify({
      coins: 91,
      owned: ['dream-cave', 'lulu', 'berry'],
      equipped: { doll: 'lulu' },
      wear: { 7: 'berry' },
    })
  );
  const updated = receiveDreamCave(previous, 8, 7);
  expect(updated).toEqual({ ...previous, owned: [...previous.owned, ...gifts.slice(1)] });
  expect(receiveDreamCave(updated, 8, 7)).toBe(updated);
});

test('wear the pig hood, hug the plush and play with the piglet in the same room', async ({
  page,
}, info) => {
  await home(page, { week: 6, days: 0, freeze: true });
  await page.locator('.room-tools button').last().tap();
  await ready(page, '.closet');
  await expect(page.locator('[data-item="dream-hood"]')).toHaveCount(0);
  await button(page, '인형').tap();
  await expect(page.locator('[data-item^="dream-"]')).toHaveCount(0);
  await button(page, '내 방 보기').tap();
  await crossWeek(page);
  await button(page, '닫기').tap();
  await page.locator('.room-tools button').last().tap();
  await ready(page, '.closet');
  await page.locator('[data-item="dream-hood"]').tap();
  await button(page, '입기').tap();
  await button(page, '인형').tap();
  await page.locator('[data-item="dream-plush"]').tap();
  await button(page, '방에 놓기').tap();
  await page.locator('[data-item="dream-piglet"]').tap();
  await button(page, '방에 초대하기').tap();
  await capture(page, info, 'friends');
  await button(page, '내 방 보기').tap();
  await page.reload();
  await page.clock.runFor(480);
  await expect(page.locator('.room-play-row')).toContainText('줄무늬 돼지옷');
  expect(await stored(page)).toMatchObject({
    coins: 0,
    owned: gifts,
    wear: { 7: 'dream-hood' },
    equipped: { decor: 'dream-cave', doll: 'dream-plush', pet: 'dream-piglet' },
  });
  await capture(page, info, 'family-room');
  const b = await page.locator('.pixel-canvas').boundingBox();
  for (const [x, line] of [
    [46, '꿀이야'],
    [145, '복돼지'],
  ]) {
    await page.touchscreen.tap(b.x + (x * b.width) / 160, b.y + (116 * b.height) / 144);
    await expect(page.locator('.bokjjyu-bubble-text')).toContainText(line);
    await page.clock.runFor(400);
    await capture(page, info, 'play-' + x);
    await page.clock.runFor(4300);
  }
});

test('dad can try the four dream items separately or together in the closet without claiming them', async ({
  page,
}, info) => {
  const original = {
    coins: 245,
    owned: ['piano', 'panda'],
    equipped: { decor: 'piano', doll: 'panda' },
    wear: { 7: 'week-5' },
  };
  await page.setViewportSize({ width: 320, height: 568 });
  await home(page, { week: 6, days: 0, freeze: true, data: { [save]: original } });
  for (let i = 0; i < 5; i++) await page.locator('.brand-block').tap();
  await page.locator('.status-strip').tap();
  await page.locator('.week-tile').nth(3).tap();
  await page.locator('.room-tools button').last().tap();
  await ready(page, '.closet');
  const pic = () => page.locator('.try-room').evaluate((c) => c.toDataURL());
  let combined;
  for (const [tab, id] of [
    ['옷장', 'dream-hood'],
    ['인형', 'dream-plush'],
    ['인형', 'dream-piglet'],
    ['가구', 'dream-cave'],
  ]) {
    await button(page, tab).tap();
    const tile = page.locator('[data-item="' + id + '"]');
    await expect(tile).toContainText('7주 태몽 선물');
    await tile.tap();
    await expect(page.locator('.try-box')).toContainText('실제 7주차에 무료로 받아요.');
    const alone = await pic();
    await button(page, '함께 보기').tap();
    await expect(button(page, '하나만 보기')).toBeInViewport();
    expect((await pic()) === alone).toBe(false);
    if (combined) expect((await pic()) === combined).toBe(true);
    combined = await pic();
    await capture(page, info, id);
    await button(page, '하나만 보기').tap();
    expect((await pic()) === alone).toBe(true);
  }
  await button(page, '태몽 보기').tap();
  await ready(page, '.dream-picture');
  await button(page, '미리보기 닫기').tap();
  expect(await stored(page)).toEqual(original);
  await crossWeek(page);
  expect(await stored(page)).toMatchObject({ ...original, owned: [...original.owned, ...gifts] });
});
