import type { Collectible, Collection } from '../data/collection';
import type { Playroom } from '../data/playroom';
import { findItem } from '../data/collection';
import { brush, INK, IVORY, SUN, type Ctx } from './brush';
import { drawHiResBaby } from './babyHiRes';
import { drawSprite, PROP_CAKE, PROP_STAR } from './sprites';

// Main 20 × 20 plush pattern. The same toy appears in the crane, case and room.
export function drawDoll(ctx: Ctx, item: Collectible, x: number, y: number) {
  const { rect: r, oval, box } = brush(ctx);
  const [main, accent] = item.colors!;
  const id = item.id;
  const puff = (a: number, b: number, size: number, color: string) => {
    oval(x + a, y + b, size, size, INK);
    oval(x + a, y + b, size - 1, size - 1, color);
  };
  for (const k of [5, 15]) {
    if (id === 'lulu') {
      box(x + k - 2, y - 3, 5, 10, main);
      r(x + k, y - 1, 1, 5, IVORY);
    } else if (id === 'momo') {
      for (let i = 0; i < 6; i++) {
        r(x + k - Math.floor(i * 0.5), y + i, i + 1, 1, INK);
        if (i >= 2) r(x + k - Math.floor(i * 0.5) + 1, y + i, i - 1, 1, '#ffb3bc');
      }
    } else if (id !== 'pipi') {
      puff(k, 5, 3, id === 'panda' ? accent : main);
      if (id === 'mint') r(x + k - 1, y + 3, 2, 2, INK);
    }
    puff(k, 16, 3, id === 'panda' ? accent : main);
  }
  puff(10, 14, 5, main);
  oval(x + 10, y + 15, 3, 2, accent);
  oval(x + 10, y + 9, 8, 6, INK);
  oval(x + 10, y + 9, 7, 5, main);
  if (id === 'pipi') r(x + 10, y + 1, 2, 4, '#ef9545');
  for (const k of [6, 13]) {
    if (id === 'panda') oval(x + k, y + 8, 2, 2, accent);
    if (id !== 'mint') r(x + k, y + 8, 2, 2, INK);
    r(x + (k < 10 ? 4 : 14), y + 10, 2, 1, '#f58e83');
  }
  if (id === 'pipi') r(x + 8, y + 9, 5, 2, '#de6f3d');
  else {
    r(x + 9, y + 10, 2, 1, INK);
    r(x + 9, y + 11, 3, 1, '#b55c50');
  }
}

export function drawDecor(ctx: Ctx, id: string, x: number, y: number, t: number) {
  const { rect: r, oval, box, gleam } = brush(ctx);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  switch (id) {
    case 'piano':
      box(0, 1, 28, 17, '#86575b');
      box(3, 3, 22, 7, '#b37669');
      gleam(14, 6, SUN);
      box(0, 11, 28, 8, IVORY);
      for (let i = 1; i < 9; i++) r(i * 3, 12, 1, 6, INK);
      for (const i of [1, 2, 4, 5, 6, 8]) r(i * 3, 12, 2, 3, INK);
      for (const i of [2, 22]) box(i, 18, 4, 6, '#86575b');
      break;
    case 'horse':
      oval(14, 19, 13, 4, INK);
      oval(14, 18, 13, 3, '#d99852');
      box(6, 11, 4, 8, '#af6950');
      box(18, 11, 4, 8, '#af6950');
      box(4, 7, 20, 8, '#ffc776');
      box(2, 2, 8, 10, '#df9d59');
      box(0, 5, 6, 5, '#ffd293');
      r(5, 5, 2, 2, INK);
      r(11, 8, 7, 4, '#dc4f50');
      break;
    case 'bed':
      box(0, 5, 5, 19, '#b76b51');
      box(3, 10, 25, 10, '#e6898b');
      box(4, 8, 11, 6, IVORY);
      r(14, 11, 13, 2, '#ffdfce');
      box(1, 17, 26, 5, '#dc9d72');
      break;
    case 'tank':
      box(0, 3, 28, 18, '#62c4ce');
      box(0, 1, 28, 4, '#627783');
      r(1, 17, 26, 3, '#e6c784');
      for (const i of [4, 6, 22]) r(i, 13, 2, 6, '#429978');
      oval(13 + Math.sin(t * 2) * 5, 11, 4, 2, '#ff964d');
      r(14 + Math.sin(t * 2) * 5, 10, 1, 1, INK);
      r(8 + Math.sin(t * 2) * 5, 10, 2, 3, IVORY);
      break;
    case 'cart':
      box(2, 12, 24, 8, '#da8c63');
      drawSprite(ctx, PROP_CAKE, 10, 5);
      for (const i of [4, 22]) {
        r(i, 3, 1, 10, INK);
        oval(i, 21, 3, 3, INK);
        oval(i, 21, 2, 2, SUN);
      }
      for (let i = 0; i < 7; i++) r(i * 4, 1, 4, 4, i % 2 ? IVORY : '#ee737b');
      break;
    default: {
      const c = id === 'castle' ? '#719ad7' : id === 'lighthouse' ? '#61689b' : '#de6b71';
      if (id === 'castle') for (const i of [0, 20]) box(i, 2, 8, 21, c);
      box(5, 8, 18, 15, IVORY);
      for (let i = 0; i < 8; i++) r(12 - i * 1.4, i, 4 + i * 2.8, 1, c);
      box(11, 15, 6, 8, '#a06c56');
      for (const i of [7, 16]) box(i, 10, 5, 4, Math.sin(t * 2) > 0 ? SUN : '#f2a753');
    }
  }
  ctx.restore();
}

export function drawPaper(ctx: Ctx, item: Collectible, x: number, y: number, w: number, h: number) {
  const [base, accent] = item.colors!;
  const { rect, gleam } = brush(ctx);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  rect(x, y, w, h, base);
  for (let i = 0; i < w; i += 12) {
    for (let j = 0; j < h; j += 12) {
      const cx = i + x,
        cy = j + y;
      if (item.id === 'peach') {
        rect(cx, cy, 5, 12, '#ed9a9166');
        rect(cx, cy, 12, 5, '#ec827466');
      } else if (item.id === 'forest') {
        rect(cx + 5, cy + 2, 2, 9, accent);
        rect(cx + 3, cy + 4, 6, 2, accent);
        rect(cx + 2, cy + 6, 8, 2, accent);
      } else gleam(cx + 5, cy + (i % 24 ? 4 : 8), accent);
    }
  }
  ctx.restore();
}

// Lift either shelf when a new weekly gift occupies that corner. The room,
// the wardrobe preview and the tap handler must all use the same positions.
export function displaySlots(room: Playroom) {
  return {
    decor: room.x < 47 && room.y > 103 ? 76 : 106,
    doll: room.x > 113 && room.y > 103 ? 76 : 106,
  };
}

export function drawDisplay(
  ctx: Ctx,
  state: Collection,
  room: Playroom,
  t: number,
  playing?: number | string
) {
  const { equipped } = state;
  const slots = displaySlots(room);
  const { box } = brush(ctx);
  if (equipped.decor && (playing !== equipped.decor || playing === 'bed' || playing === 'cart')) {
    if (slots.decor < 106) box(1, slots.decor + 23, 30, 4, '#d49b63');
    drawDecor(ctx, equipped.decor, 2, slots.decor, t);
  }
  const doll = findItem(equipped.doll);
  if (doll) {
    box(132, slots.doll + 19, 26, 4, '#d49b63');
    if (doll.id !== playing) drawDoll(ctx, doll, 135, slots.doll + Math.round(Math.sin(t * 2)));
  }
}

export function drawCollectible(ctx: Ctx, item: Collectible) {
  ctx.clearRect(0, 0, 48, 48);
  ctx.imageSmoothingEnabled = false;
  const { box } = brush(ctx);
  if (item.outfit) drawHiResBaby(ctx, 8, 46, 2, 'idle', 'happy', 'happy', false, false, item.outfit);
  if (item.shelf === 'doll') {
    ctx.save();
    ctx.scale(2, 2);
    drawDoll(ctx, item, 2, 3);
    ctx.restore();
  }
  if (item.shelf === 'decor') {
    ctx.save();
    ctx.scale(1.5, 1.5);
    drawDecor(ctx, item.id, 2, 4, 0);
    ctx.restore();
  }
  if (item.shelf === 'paper') drawPaper(ctx, item, 2, 4, 44, 40);
  if (item.shelf === 'frame') {
    box(3, 8, 42, 32, item.id === 'gold' ? SUN : '#ed8e89');
    box(8, 13, 32, 22, IVORY);
    drawSprite(ctx, PROP_STAR, 20, 20);
  }
}
