import { test, expect } from '@playwright/test';
import {
  equip,
  findItem,
  previousOutfits,
  readCollection,
  settleGame,
  CATALOG,
  DOLLS,
} from '../src/data/collection.ts';
import { ballAt, stepFruit, HEIGHT, WIDTH, STEPS_PER_SEC } from '../src/components/games/fruitBoard.ts';
import { games } from './support.mjs';

test('only earned items may be equipped, coins are not charged twice', () => {
  const start = readCollection('{"coins": 15}');
  expect(equip(start, 8, findItem('bed'))).toBe(start);
  expect(equip(start, 8, DOLLS[1])).toBe(start);
  const piano = equip(start, 8, findItem('piano'));
  expect(piano.coins).toBe(0);
  expect(piano.equipped.decor).toBe('piano');
  const removed = equip(piano, 8, findItem('piano'));
  expect(removed.equipped.decor).toBeUndefined();
  expect(equip(removed, 8, findItem('piano'))).toEqual(piano);
  expect(start.owned).toEqual([]);
  expect(CATALOG.length).toBe(new Set(CATALOG.map((i) => i.id)).size);
});

test('existing records grant clothes once without changing coins or buying future outfits', () => {
  const legacy = { runner: 87, 'memory-8': 11, tower: 0 };
  const first = readCollection('{"coins":7}', legacy);
  expect(first.owned).toEqual(['penguin', 'album']);
  expect(readCollection(JSON.stringify(first), legacy)).toEqual(first);
  expect(previousOutfits(4, 4)).toHaveLength(0);
  expect(previousOutfits(40, 7).map((i) => i.fromWeek)).toEqual([7, 6, 5, 4]);
  expect(equip(first, 40, findItem('week-12'), 7)).toBe(first);
  expect(equip(first, 7, findItem('week-7'))).toBe(first);
  const next = equip(first, 7, findItem('week-6'));
  expect(next.coins).toBe(7);
  expect(next.owned).toEqual(first.owned);
  expect(next.wear).toEqual({ 7: 'week-6' });
  expect(readCollection(JSON.stringify(next), legacy)).toEqual(next);
});

test('settlement preserves bests, smaller memory scores win, and outfits never duplicate', () => {
  const initial = readCollection(null);
  const best = { runner: 150, memory: 10 };
  let r = settleGame(initial, best, { gameId: 'runner', score: 80 });
  expect(r.scores).toEqual(best);
  expect(r.reward.record).toBe(false);
  expect(r.collection.owned).toHaveLength(0);
  r = settleGame(initial, best, {
    gameId: 'memory',
    score: 8,
    lowerIsBetter: true,
    prizes: ['gold'],
    photos: ['a', 'a'],
  });
  expect(r.scores).toEqual({ runner: 150, memory: 8 });
  expect(r.collection.owned).toEqual(['gold', 'album']);
  expect(r.collection.photos).toEqual(['a']);
  for (const gameId of games) {
    const one = settleGame(initial, {}, { gameId, score: 10 });
    expect(one.reward.unlocked).toHaveLength(1);
    expect(one.reward.unlocked[0].shelf).toBe('outfit');
    expect(settleGame(one.collection, one.scores, { gameId, score: 10 }).reward.unlocked).toHaveLength(0);
  }
});

test('duplicate plush rewards, damaged storage and unowned overrides', () => {
  const state = readCollection(
    '{"coins":-3,"owned":["lulu","unknown","lulu"],"wear":{"6":"chef"},"equipped":{"decor":"bed","doll":"lulu"}}'
  );
  expect(state.coins).toBe(0);
  expect(state.wear).toEqual({});
  expect(state.equipped).toEqual({ doll: 'lulu' });
  expect(state.owned).toEqual(['lulu']);
  expect(readCollection('{').owned).toEqual([]);
  const r = settleGame(
    state,
    {},
    { gameId: 'claw', score: 300, prizes: ['lulu', 'mint', 'mint'], bonus: 6 }
  );
  expect(r.reward.duplicates).toBe(2);
  expect(r.reward.coins).toBe(22);
  expect(r.collection.owned).toEqual(['lulu', 'mint', 'dollmaker']);
  expect(readCollection(JSON.stringify(r.collection))).toEqual(r.collection);
});

test('fruit physics merges equals exactly once and resolves a cascade', () => {
  const balls = [ballAt(70, 210, 0), ballAt(86, 210, 0), ballAt(96, 210, 1)];
  const merges = [];
  for (let i = 0; i < STEPS_PER_SEC * 2; i++) stepFruit(balls, (b) => merges.push(b.level));
  expect(merges).toEqual([1, 2]);
  expect(balls).toHaveLength(1);
  expect(balls[0].y).toBeCloseTo(HEIGHT - balls[0].r, 1);
});

test('unequal fruit settle inside both walls at high speed', () => {
  const balls = [ballAt(20, 20, 2), ballAt(60, 10, 4), ballAt(60, 100, 5)];
  balls[0].vx = -190;
  balls[1].vx = 200;
  for (let i = 0; i < STEPS_PER_SEC * 6; i++)
    stepFruit(balls, () => {
      throw Error('unexpected merge');
    });
  for (const f of balls) {
    expect(f.x).toBeGreaterThanOrEqual(f.r);
    expect(f.x).toBeLessThanOrEqual(WIDTH - f.r);
    expect(f.y).toBeLessThanOrEqual(HEIGHT - f.r);
    expect(Math.abs(f.vy)).toBeLessThan(4);
  }
});
