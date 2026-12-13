import { test, expect, home, stored, button, save, scores } from './support.mjs';
import { readFile } from 'node:fs/promises';
import { CATALOG, readCollection, equip, settleGame } from '../src/data/collection.ts';
import { arrivals, rankOf, ranks } from '../src/data/shop.ts';
import { encodeBackup, restoreBackup, parseBackup, UNDO_KEY } from '../src/data/backup.ts';

const legacy = {
  coins: 27,
  owned: ['berry', 'piano', 'lulu', 'peach', 'coral'],
  equipped: { decor: 'piano', doll: 'lulu', paper: 'peach', frame: 'coral' },
  wear: { 12: 'berry' },
  fish: ['흰동가리'],
  photos: ['w04_test'],
};
const progress = {
  edd: '2027-05-23',
  lastWeek: 12,
  sound: false,
  hearts: 33,
  nutrition: { date: '2026-12-13', value: 21 },
  scores: { 'memory-4': 6, runner: 200 },
  collection: legacy,
  talk: { history: [{ role: 'user', text: '반가워' }], memories: ['소중한 기억'] },
};
const talk = 'bokjjyu_talk_memories_v1';

test('weekly releases respect real week, ownership survives price and due-date changes', () => {
  expect(CATALOG.filter((i) => i.price)).toHaveLength(46);
  expect(arrivals.map((i) => i.release)).toEqual(Array.from({ length: 36 }, (_, i) => 5 + i));
  const state = readCollection(JSON.stringify({ ...legacy, coins: 3000 }));
  for (const item of arrivals) {
    expect(ranks).toContain(rankOf(item));
    expect(equip(state, 40, item, item.release - 1)).toBe(state);
    const purchased = equip(state, 4, item, item.release);
    expect(purchased.coins).toBe(state.coins - item.price);
    expect(equip(purchased, 4, item, 4).coins).toBe(purchased.coins);
    expect(readCollection(JSON.stringify(purchased))).toEqual(purchased);
  }
  expect(readCollection(JSON.stringify(legacy))).toEqual(legacy);
});
test('achievements use distance and combos independently of points and can only unlock once', () => {
  const initial = readCollection(null);
  const before = settleGame(initial, {}, { gameId: 'ocean', score: 2400, oceanDistance: 999 });
  expect(before.collection.owned).not.toContain('mermaid');
  const next = settleGame(before.collection, before.scores, {
    gameId: 'ocean',
    score: 1700,
    oceanDistance: 1000,
  });
  expect(next.reward.unlocked.map((i) => i.id)).toEqual(['mermaid']);
  expect(next.reward.record).toBe(false);
  const beat = settleGame(initial, { rhythm: 12000 }, { gameId: 'rhythm', score: 8000, maxCombo: 100 });
  expect(beat.scores['rhythm-combo']).toBe(100);
  expect(beat.collection.owned).toContain('wings');
  expect(
    settleGame(beat.collection, beat.scores, { gameId: 'rhythm', score: 7000, maxCombo: 102 }).reward
      .unlocked
  ).toEqual([]);
  const past = readCollection(JSON.stringify(legacy), { runner: 500, tower: 50 });
  expect(past.owned).toEqual(expect.arrayContaining(['master', 'polar', ...legacy.owned]));
  expect(past.coins).toBe(27);
});
test('rewards respect active time and long games retain a record bonus', () => {
  const state = readCollection(null);
  const run = (playSeconds, score, best = 0) =>
    settleGame(
      state,
      { tower: best },
      { gameId: 'tower', score, playSeconds, bonus: Math.floor(score / 2) }
    ).reward.coins;
  expect(run(2, 0)).toBe(0);
  expect(run(2, 4, 5)).toBe(1);
  expect(run(2, 5)).toBe(2);
  expect(run(18, 7)).toBe(8);
  expect(run(100, 90)).toBe(25);
  expect(run(100, 90, 100)).toBe(22);
});
test('backup rejects damaged data and rolls back on a storage write failure', () => {
  const text = encodeBackup(progress, true);
  expect(parseBackup(text).data).toEqual(progress);
  for (const damaged of [
    text.replace('"version":1', '"version":2'),
    text.replace('"coins":27', '"coins":-1'),
    text.replace('berry', 'missing'),
    text.replace('2027-05-23', '2027-02-30'),
    text.replace('"runner":200', '"runner":"hi"'),
  ]) {
    expect(() => parseBackup(damaged)).toThrow();
  }
  const values = new Map([
    [save, 'old'],
    ['other', 'unrelated'],
    [UNDO_KEY, 'prev'],
  ]);
  const original = new Map(values);
  const storage = {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => {
      if (k === scores) throw new Error('quota');
      values.set(k, v);
    },
    removeItem: (k) => values.delete(k),
  };
  expect(() => restoreBackup(storage, text, progress)).toThrow();
  expect(values).toEqual(original);
});
async function settings(page) {
  await button(page, '기준일 설정').tap();
  await button(page, '백업 · 복원 / 휴대폰 이전').tap();
}
async function load(page, text) {
  await page
    .locator('.transfer-box input[type=file]')
    .setInputFiles({ name: 'transfer.json', mimeType: 'application/json', buffer: Buffer.from(text) });
}
async function download(page) {
  const dl = page.waitForEvent('download');
  await button(page, '백업 저장').tap();
  return readFile(await (await dl).path(), 'utf8');
}
async function confirmImport(page) {
  await Promise.all([page.waitForEvent('domcontentloaded'), button(page, '교체하고 복원').tap()]);
  await expect(page.locator('.room-tools')).toBeVisible();
}
test('old purchases can be used for free after reload; featured items unlock by real week', async ({
  page,
}) => {
  await home(page, { week: 12, data: { [save]: legacy } });
  await page.locator('.room-tools button').last().tap();
  await expect(page.locator('.try-box')).toContainText('딸기 요정');
  await button(page, '기본으로').tap();
  await button(page, '입기').tap();
  await button(page, '가구').tap();
  await button(page, '기본으로').tap();
  await button(page, '방에 놓기').tap();
  expect(await stored(page)).toEqual(legacy);
  await page.locator('.shop-feature').tap();
  await expect(page.locator('.try-box')).toContainText('체리 파티시에');
  await page.locator('[data-item="dawn"]').tap();
  await expect(button(page, '40주에 구매 가능')).toBeDisabled();
  await expect(page.locator('.try-box')).toContainText('전설');
  await button(page, '내 방 보기').tap();
  await page.reload();
  await expect(page.locator('.room-play-row')).toContainText('딸기 요정');
  expect(await stored(page)).toEqual(legacy);
});
test('phone transfer exports, previews, rejects, cancels, restores and undoes without replacing private chat', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await home(page, {
    week: 12,
    data: { [save]: legacy, [scores]: { runner: 200 }, [talk]: ['원래 기억'] },
  });
  await settings(page);
  await expect(page.locator('.settings-body')).toBeVisible();
  expect(
    await page.locator('.settings-body').evaluate((el) => el.scrollWidth - el.clientWidth)
  ).toBeLessThanOrEqual(1);
  const json = await download(page);
  expect(json).not.toContain('원래 기억');
  const exported = parseBackup(json);
  expect(exported.data.collection.owned).toContain('piano');
  await page.getByRole('checkbox').check();
  expect(parseBackup(await download(page)).data.talk.memories).toEqual(['원래 기억']);
  await load(page, '{}');
  await expect(page.getByRole('alert')).toBeVisible();
  const transfer = encodeBackup({ ...progress, collection: { ...legacy, coins: 432 } }, false);
  await load(page, transfer);
  await expect(page.locator('.restore-preview')).toContainText('432코인');
  await button(page, '취소').tap();
  expect(await stored(page)).toEqual(legacy);
  await load(page, transfer);
  await confirmImport(page);
  expect((await stored(page)).coins).toBe(432);
  expect(await stored(page, talk)).toEqual(['원래 기억']);
  expect(await stored(page, scores)).toEqual(progress.scores);
  await page.locator('.gift-box-stage').tap();
  await page.locator('.gift-confirm-btn').tap();
  await settings(page);
  await button(page, '복원 전으로').tap();
  await confirmImport(page);
  expect((await stored(page)).coins).toBe(27);
  expect(await stored(page, scores)).toEqual({ runner: 200 });
  await settings(page);
  await load(page, encodeBackup(progress, true));
  await confirmImport(page);
  expect(await stored(page, talk)).toEqual(['소중한 기억']);
  expect(await stored(page, 'bokjjyu_bond_hearts_v1')).toBe(33);
  expect((await stored(page)).equipped).toEqual(legacy.equipped);
});
