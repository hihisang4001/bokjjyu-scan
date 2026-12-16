import {
  test,
  expect,
  home,
  lobby,
  enter,
  start,
  button,
  stored,
  save,
  scores,
  capture,
} from './support.mjs';

async function play(page, game, options = {}) {
  await home(page, { week: 14, freeze: true, ...options });
  await lobby(page);
  await enter(page, game);
  await start(page);
  await page.clock.runFor(32);
}

// Playwright exposes single taps on both engines. Use Chromium's touch input
// protocol for actual swipes and the pointer path on WebKit.
async function stroke(page, points) {
  if (page.context().browser().browserType().name() === 'chromium') {
    const session = await page.context().newCDPSession(page);
    for (const [i, [x, y]] of points.entries()) {
      await session.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x, y, id: 1 }],
      });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(...points[0]);
    await page.mouse.down();
    for (const p of points.slice(1)) await page.mouse.move(...p);
    await page.mouse.up();
  }
}

async function bank(page) {
  await button(page, '일시정지').tap();
  await button(page, '기록 저장하고 마치기').tap();
}

async function result(page, id, info, record = true) {
  await expect(page.locator('.arc-result')).toBeVisible();
  await expect(button(page, '결과 캡처')).toBeEnabled();
  await expect(button(page, '카톡 공유')).toBeEnabled();
  await expect.poll(() => page.locator('.result-image').evaluate((img) => img.naturalWidth)).toBe(1080);
  if (record) {
    await expect(page.locator('.arc-ribbon')).toContainText('새 기록');
    expect((await stored(page, scores))[id]).toBeGreaterThan(0);
    const earned = (await stored(page)).coins;
    expect(earned).toBeGreaterThanOrEqual(2);
    expect(earned).toBeLessThanOrEqual(25);
    await expect(page.locator('.arc-prizes')).toContainText('코인 +' + earned);
  }
  const current = await stored(page);
  await page.clock.runFor(600);
  expect(await stored(page)).toEqual(current);
  await capture(page, info, 'result-' + id);
}

test('fruit drop, shake, merge and return reaction after a long result', async ({ page }, info) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await play(page, 'fruit');
  const surface = page.locator('.fruit-stage canvas');
  for (let i = 0; i < 6; i++) {
    await surface.tap();
    await page.clock.runFor(750);
  }
  await button(page, '한 번 흔들기').tap();
  await expect(button(page, '흔들기 사용 완료')).toBeDisabled();
  await page.clock.runFor(1100);
  await capture(page, info, 'fruit-playing');
  await button(page, '바구니 완성').tap();
  await page.clock.runFor(2500);
  await result(page, 'fruit', info);
  const data = await stored(page);
  expect(data.owned).toContain('melon');
  await page.clock.fastForward(12000);
  await button(page, '복쮸 보러 가기').tap();
  await expect(page.locator('.pixel-action-tag')).toContainText('미니게임 완료');
  await expect(page.locator('.bokjjyu-bubble-text')).toContainText('과일');
  await page.reload();
  await expect(page.locator('.room-tools')).toContainText(data.coins + '코인');
  expect(await stored(page)).toEqual(data);
});

test('playing clock stops in background, manual pause and replay do not duplicate rewards', async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await play(page, 'catch');
  await page.clock.runFor(3700);
  const before = await page.locator('.minigame-hud').innerText();
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.clock.fastForward(48000);
  expect(await page.locator('.minigame-hud').innerText()).toEqual(before);
  await button(page, '계속하기').tap();
  await page.clock.runFor(1100);
  await button(page, '일시정지').tap();
  await page.clock.fastForward(12000);
  await button(page, '계속하기').tap();
  await page.clock.runFor(1000);
  await page.clock.fastForward(30000);
  await page.clock.runFor(700);
  await expect(page.locator('.minigame-hud')).toContainText('놓침');
  await bank(page);
  await result(page, 'catch', info);
  const data = await stored(page);
  await button(page, '한 번 더').tap();
  await start(page);
  await page.clock.runFor(330);
  await button(page, '일시정지').tap();
  await button(page, '방으로').tap();
  expect(await stored(page)).toEqual(data);
});

test('plush crane uses drop position; won toy appears in room', async ({ page }, info) => {
  await play(page, 'claw');
  const canvas = await page.locator('.claw-stage canvas').boundingBox();
  let shift = 0;
  const speed = (n) => 18 + 30 * (1 - Math.exp(-n / 8));
  for (let i = 0; i < 4; i++) {
    // Aim at a toy in the middle of the conveyor, allowing for the descent time.

    const target = ((shift + 0.67 * speed(i) + 22) % 34) + 68;
    await page.touchscreen.tap(canvas.x + (target / 180) * canvas.width, canvas.y + 50);
    await button(page, '집게 내리기').tap();
    await page.clock.runFor(2100);
    shift += 0.67 * speed(i) + 1.43 * speed(i + 1);
  }
  await expect(page.locator('.minigame-hud')).toContainText('인형 4개');
  await bank(page);
  await result(page, 'claw', info);
  const toys = (await stored(page)).owned.filter((id) => id !== 'dollmaker');
  expect(toys.length).toBeGreaterThan(0);
  await button(page, '방 꾸미기').tap();
  await expect
    .poll(async () => {
      await page.clock.runFor(400);
      return page.locator('.closet').count();
    })
    .toBe(1);
  await button(page, '인형').tap();
  await page.locator('[data-item="' + toys[0] + '"]').tap();
  await button(page, '방에 놓기').tap();
  await button(page, '같이 놀기').tap();
  await expect(page.locator('.bokjjyu-bubble-text')).toContainText('꼭 안고');
  expect((await stored(page)).equipped.doll).toBe(toys[0]);
});

test('ocean survival ends with a saved score after collisions', async ({ page }, info) => {
  await play(page, 'ocean');
  await page.clock.runFor(5000);
  await capture(page, info, 'ocean-playing');
  await page.clock.runFor(12000);
  await result(page, 'ocean', info);
  expect((await stored(page)).owned).toContain('captain');
});

test('runner survival and heart losses end one round', async ({ page }, info) => {
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await play(page, 'runner');
  await page.clock.runFor(4000);
  await page.locator('.runner-jump-pad').tap();
  await page.clock.runFor(225);
  await page.locator('.minigame-canvas').tap();
  await page.clock.runFor(330);
  await capture(page, info, 'runner-playing');
  await page.clock.runFor(24000);
  await result(page, 'runner', info);
  expect((await stored(page)).owned).toContain('penguin');
});

test('tower perfect streak and miniature', async ({ page }, info) => {
  await play(page, 'tower');
  const canvas = page.locator('.minigame-canvas');
  for (let i = 0; i < 5; i++) {
    const travel = i === 0 ? 30 : (160 - 68 - 20) / 2;
    await page.clock.runFor(Math.round((travel * 1000) / (62 + 4.2 * i)) - (i === 0 ? 32 : 0));
    await canvas.tap();
  }
  await expect(page.locator('.minigame-hud')).toContainText('5층');
  await capture(page, info, 'tower-playing');
  await button(page, '여기서 완성하고 기념품 받기').tap();
  await result(page, 'tower', info);
  expect((await stored(page)).owned).toContain('cottage');
});

test('a continuous stroke makes a chain and refills the board beyond 12 turns until time runs out', async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    Math.random = () => 0.01;
  });
  await play(page, 'bubbles');
  for (let i = 0; i < 13; i++) {
    const board = await page.locator('.link-board').boundingBox();
    const y = board.y + board.height / 12;
    const steps = i ? 4 : 1;
    await stroke(
      page,
      Array.from({ length: steps + 1 }, (_, j) => [board.x + board.width * (0.1 + (0.8 * j) / steps), y])
    );
    if (!i) await expect(page.locator('.arc-mission')).toContainText('모두 팡');
  }
  await expect(page.locator('.minigame-hud')).toContainText('초');
  await page.clock.fastForward(13000);
  await result(page, 'bubbles', info);
  expect((await stored(page)).owned).toContain('sky');
});

test('pairs finish the album, smaller score is retained and photos persist', async ({ page }, info) => {
  await play(page, 'memory', { data: { [scores]: { memory: 8, runner: 235 } } });
  const cards = await page.locator('.match-board button').evaluateAll((cards) =>
    cards.map((c) => {
      const b = c.getBoundingClientRect();
      return { label: c.getAttribute('aria-label'), x: b.x + b.width / 2, y: b.y + b.height / 2 };
    })
  );
  await page.clock.runFor(1700);
  await expect(page.locator('.match-board button:enabled')).toHaveCount(12);
  for (const label of new Set(cards.map((c) => c.label))) {
    const pair = cards.filter((card) => card.label === label);
    expect(pair).toHaveLength(2);
    for (const card of pair) await page.touchscreen.tap(card.x, card.y);
  }
  await page.clock.runFor(720);
  await expect(page.locator('.minigame-hud')).toContainText('2판 · 0/8쌍');
  await expect(page.locator('.match-board button')).toHaveCount(16);
  await bank(page);
  await result(page, 'memory-points', info);
  const data = await stored(page);
  expect(data.owned).toContain('gold');
  expect(data.photos).toHaveLength(6);
  expect(await stored(page, scores)).toMatchObject({ memory: 6, runner: 235 });
});

test('rhythm one-hand melody and a long note', async ({ page }, info) => {
  await play(page, 'rhythm');
  await page.clock.runFor(1618);
  await page.locator('.lane-0').tap();
  await page.clock.runFor(550);
  await page.locator('.lane-2').tap();
  await page.clock.runFor(550);
  const first = await page.locator('.lane-0').boundingBox();
  await page.mouse.move(first.x + 10, first.y + 10);
  await page.mouse.down();
  await page.clock.runFor(410);
  await expect(page.locator('.rhythm-judge-pill')).toContainText('길게');
  await page.mouse.up();
  await capture(page, info, 'rhythm-playing');
  await page.clock.fastForward(15000);
  await result(page, 'rhythm', info);
  expect((await stored(page)).owned).toContain('star');
});

test('cook four different recipes, use a board gesture and collect the cart', async ({ page }, info) => {
  await play(page, 'cafe');
  for (let order = 0; order < 4; order++) {
    while (await page.locator('.dish-order').isVisible()) {
      const name = (await page.locator('.dish-order .order-next').innerText()).split(' ').pop();
      await page.locator('.pantry button').filter({ hasText: name }).tap();
    }
    const board = await page.locator('.cafe-stage canvas').boundingBox();
    await stroke(
      page,
      [0.5, 0.65, 0.8, 0.92].map((y) => [board.x + board.width / 2, board.y + board.height * y])
    );
    await expect(page.locator('.cafe-stage .arc-btn')).toContainText('1/');
    await page.clock.runFor(160);
    for (let i = 1; i < 3 + Math.min(2, order); i++) await page.locator('.cafe-stage .arc-btn').tap();
    await expect(page.locator('.cafe-stage .arc-btn')).toContainText('한 번 젓기');
    await stroke(
      page,
      Array.from({ length: 14 }, (_, i) => [
        board.x + (0.5 + 0.116 * Math.cos((i * Math.PI) / 6)) * board.width,
        board.y + (0.72 + 0.196 * Math.sin((i * Math.PI) / 6)) * board.height,
      ])
    );
    const stir = page.locator('.cafe-stage .arc-btn');
    await page.clock.runFor(160);
    await expect(stir).toContainText('4/');
    for (let i = 4; i < 6 + Math.min(2, order); i++) await stir.tap();
    await page.clock.runFor(440);
    if (!order) await capture(page, info, 'cafe-playing');
    await button(page, '지금 완성하기').tap();
  }
  await expect(page.locator('.minigame-hud')).toContainText('5번');
  await page.clock.fastForward(40000);
  await result(page, 'cafe', info);
  const prizes = (await stored(page)).owned;
  expect(prizes).toContain('cart');
  expect(prizes).toContain('chef');
});

test('swim beyond 240 m to earn six fish and the aquarium', async ({ page }, info) => {
  test.setTimeout(240000);
  // Center the reefs. A short touch every 20 frames keeps the swimmer near the middle.
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await play(page, 'ocean');
  const b = await page.locator('.ocean-stage canvas').boundingBox();
  for (let i = 0; i < 112; i++) {
    if (await page.locator('.arc-result').count()) break;
    await page.touchscreen.tap(b.x + b.width * 0.6, b.y + b.height * 0.5);
    await page.clock.runFor(320);
    if (i === 47 || i === 84) await capture(page, info, 'reef-' + i);
  }
  const distance = parseInt(await page.locator('.minigame-hud span').first().innerText());
  expect(distance).toBeGreaterThan(240);
  await expect(page.locator('.arc-mission')).toContainText('4구역');
  await bank(page);
  await result(page, 'ocean', info);
  expect((await stored(page, scores))['ocean-distance']).toBe(distance);
  const prizes = await stored(page);
  expect(prizes.owned).toContain('tank');
  expect(prizes.fish).toHaveLength(6);
});

test('memory lobby and challenge screen show the saved record for each size', async ({ page }) => {
  await home(page, { data: { [scores]: { 'memory-4': 5, 'memory-8': 10, memory: 7 } } });
  await lobby(page);
  await expect(page.locator('[data-game="memory"]')).toContainText('8쌍 최소 10번');
  await enter(page, 'memory');
  for (const [pairs, score] of [
    [4, 5],
    [6, 7],
    [8, 10],
  ]) {
    await button(page, pairs + '쌍').tap();
    await expect(page.locator('.arc-intro')).toContainText(pairs + '쌍 최소 ' + score + '번');
  }
});

test('three timed jumps unlock the panda heart trail and the next stage', async ({ page }, info) => {
  await page.addInitScript(() => {
    Math.random = () => 0.49;
  });
  await play(page, 'runner');
  let time = 32;
  for (const at of [4496, 7040, 9369]) {
    await page.clock.runFor(at - time);
    await page.locator('.runner-jump-pad').tap();
    time = at;
  }
  await page.clock.runFor(1000);
  await expect(page.locator('.arc-mission')).toContainText('판다 변신');
  await capture(page, info, 'panda');
  await page.clock.runFor(5500);
  await expect(page.locator('.arc-mission')).toContainText('노을 고개');
});

test('fruit packs the final merge even if finish is tapped during the last drop', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await play(page, 'fruit');
  const basket = page.locator('.fruit-stage canvas');
  for (let i = 0; i < 5; i++) {
    await basket.tap();
    await page.clock.runFor(1250);
  }
  const before = Number.parseInt(await page.locator('.minigame-hud span').first().innerText());
  await basket.tap();
  await button(page, '바구니 완성').tap();
  await expect(button(page, '합치는 중…')).toBeDisabled();
  await page.clock.runFor(2500);
  await expect(page.locator('.arc-result')).toBeVisible();
  expect((await stored(page, scores)).fruit).toBeGreaterThan(before);
});

test('rhythm sustain requires one continuous press; a new touch cannot rescue a released note', async ({
  page,
}) => {
  await play(page, 'rhythm');
  await page.clock.runFor(2718);
  const first = page.locator('.lane-0');
  await first.tap();
  await page.clock.runFor(260);
  const pos = await first.boundingBox();
  await page.mouse.move(pos.x + 20, pos.y + 20);
  await page.mouse.down();
  await page.clock.runFor(160);
  await page.mouse.up();
  await page.clock.fastForward(15000);
  await expect(page.locator('.arc-result')).toContainText('길게 누르기 0번 성공');
});

test('rhythm carries the score into a faster second lap', async ({ page }, info) => {
  await play(page, 'rhythm');
  const notes = [0, 2, 3, 2, 5, 4, 3, 2, 1, 0, 2, 4, 3, 2, 1, 0, 3, 4, 5, 7, 5, 4, 2, 0];
  for (const [i, n] of notes.entries()) {
    await page.clock.fastForward(i ? 550 : 1618);
    await page.locator('.lane-' + (n % 3)).tap();
  }
  await page.clock.fastForward(1100);
  await expect(page.locator('.minigame-hud')).toContainText('2회차');
  await bank(page);
  await result(page, 'rhythm', info);
});

test('a short landscape screen shows the current record and banks it after a pause', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await play(page, 'ocean', { data: { [scores]: { ocean: 10 } } });
  const title = page.locator('.arc-title small');
  await expect(title).toContainText('최고 10점');
  await page.clock.runFor(2300);
  await expect(title).toContainText('★ 신기록');
  await button(page, '일시정지').tap();
  const finish = button(page, '기록 저장하고 마치기');
  await expect(finish).toBeInViewport({ ratio: 0.99 });
  await finish.tap();
  await result(page, 'ocean', info);
  expect((await stored(page, scores)).ocean).toBeGreaterThan(10);
});

test('missing snacks uses all hearts and ends play without a timer', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.25;
  });
  await play(page, 'catch');
  await page.clock.runFor(15000);
  await expect(page.locator('.arc-result')).toBeVisible();
});

test('an unfinished album saves the points earned before the last miss', async ({ page }, info) => {
  await play(page, 'memory');
  const cards = page.locator('.match-board button');
  const labels = await cards.evaluateAll((els) => els.map((el) => el.getAttribute('aria-label')));
  const pair = labels.lastIndexOf(labels[0]);
  const first = labels.findIndex((l) => l !== labels[0]);
  const other = labels.findIndex((l) => l !== labels[0] && l !== labels[first]);
  await page.clock.fastForward(1700);
  await cards.first().tap();
  await cards.nth(pair).tap();
  for (let i = 0; i < 9; i++) {
    await cards.nth(first).tap();
    await cards.nth(other).tap();
    await page.clock.fastForward(760);
  }
  await result(page, 'memory-points', info);
  expect((await stored(page, scores)).memory).toBeUndefined();
  expect((await stored(page)).owned).not.toContain('gold');
});
