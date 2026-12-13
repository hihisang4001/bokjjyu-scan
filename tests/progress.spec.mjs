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
import {
  ballAt,
  harvestFruit,
  stepFruit,
  HEIGHT,
  WIDTH,
  STEPS_PER_SEC,
} from '../src/components/games/fruitBoard.ts';
import { oceanPace, orderSeconds, linkSeconds, songSpeed } from '../src/components/games/difficulty.ts';
import { games } from './support.mjs';

test('only earned items may be equipped, coins are not charged twice', () => {
  const start = readCollection('{"coins": 100}');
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
  expect(r.reward.coins).toBe(10);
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

test('difficulty increases across zone changes and remains playable on long runs', () => {
  const start = oceanPace(0);
  const third = oceanPace(239);
  const fourth = oceanPace(240);
  expect(fourth.zone).toBe(start.zone);
  expect(fourth.level).toBe(3);
  expect(fourth.speed).toBeGreaterThan(third.speed);
  expect(third.speed).toBeGreaterThan(start.speed);
  expect(fourth.gap).toBeLessThan(start.gap);
  expect(fourth.sway).toBe(0);
  const late = oceanPace(100000);
  expect(late.sway).toBeGreaterThan(0);
  expect(late.gap).toBeGreaterThanOrEqual(59);
  expect(late.speed).toBeLessThanOrEqual(104);
  expect(orderSeconds(4)).toBeLessThan(orderSeconds(0));
  expect(orderSeconds(10000)).toBeGreaterThanOrEqual(16);
  expect(linkSeconds(13)).toBeLessThan(linkSeconds(1));
  expect(linkSeconds(10000)).toBeGreaterThanOrEqual(3);
  expect(songSpeed(2)).toBeGreaterThan(songSpeed(1));
  expect(songSpeed(10000)).toBeLessThanOrEqual(1.42);
});

test('a longer swim and a better board remain independent of the highest points', () => {
  const initial = readCollection(null);
  const best = { ocean: 700, 'ocean-distance': 321, memory: 7, 'memory-4': 5, 'memory-points': 800 };
  const swim = settleGame(initial, best, { gameId: 'ocean', score: 580, oceanDistance: 400 });
  expect(swim.scores).toEqual({ ...best, 'ocean-distance': 400 });
  const album = settleGame(initial, best, {
    gameId: 'memory',
    recordKey: 'memory-points',
    score: 700,
    fewestMoves: { 4: 6, 6: 6, 8: 10 },
  });
  expect(album.scores).toEqual({ ...best, memory: 6, 'memory-8': 10 });
});

test('watermelons are harvested repeatedly without clearing smaller fruit', () => {
  const cherry = ballAt(10, HEIGHT - 9, 0);
  const balls = [cherry];
  let count = 0;
  for (let run = 1; run <= 2; run++) {
    balls.push(ballAt(75, 160, 6), ballAt(150, 160, 6));
    for (let i = 0; i < STEPS_PER_SEC; i++) {
      stepFruit(balls, () => {});
      harvestFruit(balls, () => count++);
      if (i === 10) expect(balls.some((f) => f.level === 7)).toBe(true);
    }
    expect(count).toBe(run);
    expect(balls).toEqual([cherry]);
  }
});
