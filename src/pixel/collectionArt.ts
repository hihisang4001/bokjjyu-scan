import type { Collectible, Collection } from '../data/collection';
import type { Playroom } from '../data/playroom';
import { dreamCave, dreamDoll, findItem } from '../data/collection';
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
    if (id === dreamDoll.id) {
      box(x + k - 3, y + 1, 6, 7, main);
      r(x + k - 1, y + 2, 2, 4, '#e36d70');
    } else if (id === 'lulu') {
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
  if (id === dreamDoll.id) {
    oval(x + 10, y + 11, 4, 2, '#d36060');
    oval(x + 10, y + 11, 3, 1, '#ff887a');
    for (const k of [8, 11]) r(x + k, y + 11, 2, 1, INK);
    // A little red ribbon with a gold bell.
    for (const k of [6, 11]) r(x + k, y + 14, 4, 3, '#df4052');
    r(x + 9, y + 15, 3, 3, SUN);
    r(x + 10, y + 15, 1, 1, IVORY);
  } else if (id === 'pipi') r(x + 8, y + 9, 5, 2, '#de6f3d');
  else {
    r(x + 9, y + 10, 2, 1, INK);
    r(x + 9, y + 11, 3, 1, '#b55c50');
  }
}

// The piglet stands on its own feet, independently of the plush shelf.
export function drawPiglet(ctx: Ctx, x: number, feet: number, t: number, faceLeft = false) {
  const { rect: r, oval, box } = brush(ctx);
  const milk = '#fff0db',
    salmon = '#ff9b8c',
    patch = '#473843';
  ctx.save();
  ctx.translate(Math.round(x), Math.round(feet));
  if (faceLeft) ctx.scale(-1, 1);
  const wiggle = Math.round(Math.sin(t * 5));
  // Curled tail, little hooves and a striped back.
  r(-11, -8, 4, 1, INK);
  box(-13, -12 + wiggle, 5, 5, salmon);
  r(-11, -10 + wiggle, 2, 1, INK);
  for (const k of [-7, 2]) {
    box(k, -6, 4, 6, milk);
    r(k, -2, 4, 2, patch);
  }
  oval(-2, -8, 9, 6, INK);
  oval(-2, -8, 8, 5, milk);
  for (const k of [-8, -4]) for (let j = 0; j < 6; j++) r(k + Math.floor(j / 3), -13 + j, 2, 1, patch);
  ctx.translate(5, -10 + Math.round(Math.sin(t * 3)));
  for (const k of [-5, 5]) {
    oval(k, -5, 3, 4, INK);
    oval(k, -5, 2, 3, k < 0 ? patch : salmon);
  }
  oval(0, 0, 8, 6, INK);
  oval(0, 0, 7, 5, milk);
  oval(-3, -3, 3, 2, patch);
  for (const k of [-4, 4]) {
    r(k, -1, 2, t % 3 < 0.16 ? 1 : 2, INK);
    r(k + (k < 0 ? -2 : 0), 1, 3, 1, '#ffb0a0');
  }
  oval(1, 2, 4, 2, salmon);
  for (const k of [-1, 2]) r(k, 2, 1, 2, '#934541');
  ctx.restore();
}

export function drawDecor(ctx: Ctx, id: string, x: number, y: number, t: number) {
  const { rect: r, oval, box, gleam } = brush(ctx);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  switch (id) {
    case dreamCave.id: {
      // Both families share the tiny shelf arch.
      oval(14, 14, 14, 10, INK);
      oval(14, 13, 13, 10, '#ae7343');
      oval(14, 14, 12, 8, '#573436');
      for (const x of [5, 10, 15, 21]) oval(x, 5, 4, 2, x % 2 ? '#629342' : '#afd253');
      for (const cx of [8, 20]) {
        oval(cx, 13, 5, 4, '#ffe6cb');
        r(cx - 4, 9, 2, 2, '#f39a82');
        r(cx + 2, 9, 2, 2, '#473b3e');
        r(cx - 2, 12, 1, 1, INK);
        r(cx + 2, 12, 1, 1, INK);
        r(cx - 1, 14, 3, 2, '#ee8074');
        for (let i = 0; i < 5; i++) {
          const x = cx - 5 + i * 2;
          r(x, 17 + (i % 2), 2, 3, '#ffe6cb');
          r(x, 17 + (i % 2), 1, 1, INK);
          r(x, 19 + (i % 2), 1, 1, '#ee8074');
        }
        r(cx - 6, 21, 12, 1, SUN);
      }
      gleam(14, 3 + Math.sin(t * 3), IVORY, 2);
      gleam(25, 6, SUN, 1);
      break;
    }
    case 'bloom':
      for (const [cx, cy, c] of [
        [7, 10, '#ffae5f'],
        [14, 5, '#f56a82'],
        [21, 8, '#e984bd'],
      ] as const) {
        r(cx, cy, 2, 16 - cy, '#508956');
        oval(cx - 2, cy + 5, 3, 1, '#58b573');
        oval(cx, cy, 4, 3, c);
        r(cx - 3, cy - 4, 2, 3, c);
        r(cx + 2, cy - 4, 2, 3, c);
        r(cx - 2, cy, 2, 2, IVORY);
      }
      box(6, 16, 16, 8, '#d67854');
      box(4, 14, 20, 4, '#ffc584');
      break;
    case 'lamp':
      oval(13, 11, 12, 10, '#ffde7955');
      box(10, 16, 7, 6, '#855782');
      box(5, 20, 17, 4, '#bd839c');
      for (let i = -8; i <= 8; i++) {
        const width = Math.round(Math.sqrt(70 - i * i));
        r(13 - width, 9 + i, Math.min(2 * width, 6 + Math.round(i / 3)), 1, SUN);
      }
      gleam(17, 8, IVORY, 3);
      gleam(23, 4 + Math.sin(t * 2), SUN, 1);
      break;
    case 'train':
      box(2, 11, 24, 9, '#e8685d');
      box(15, 3, 11, 12, '#6ec5b1');
      box(13, 2, 15, 4, SUN);
      box(18, 7, 5, 6, '#b6f2f9');
      box(5, 7, 5, 6, '#516284');
      box(4, 5, 7, 4, '#705583');
      for (const cx of [6, 14, 22]) {
        oval(cx, 20, 3, 3, INK);
        r(cx + Math.sin(t * 4), 19, 2, 2, SUN);
      }
      oval(8 + ((t * 3) % 7), 3 - ((t * 3) % 4), 3, 1, IVORY);
      break;
    case 'clock':
      box(6, 6, 16, 12, '#be7445');
      for (let i = 0; i < 7; i++) r(13 - 1.6 * i, i, 3 + 3.2 * i, 1, '#834742');
      oval(14, 11, 5, 5, IVORY);
      r(14, 8, 1, 4, INK);
      r(14, 11, 3, 1, INK);
      r(14, 17, 1, 4, INK);
      oval(14 + Math.sin(t * 4) * 2, 21, 2, 2, SUN);
      break;
    case 'balloon':
      for (const cx of [9, 18]) r(cx, 10, 1, 10, INK);
      oval(14, 8, 11, 9, INK);
      oval(14, 8, 10, 8, '#ed6f78');
      oval(14, 8, 6, 8, IVORY);
      oval(14, 8, 3, 8, '#6dc5c2');
      box(9, 18, 11, 6, '#c68843');
      r(10, 19, 9, 1, SUN);
      break;
    case 'carousel':
      box(1, 19, 26, 5, '#e7716a');
      for (let i = 0; i < 3; i++) {
        const cx = 6 + i * 8,
          cy = 13 + Math.sin(t * 3 + i * 2) * 2;
        r(cx, 5, 1, 14, '#af743d');
        oval(cx, cy, 3, 2, IVORY);
        r(cx - 3, cy - 4, 3, 4, IVORY);
      }
      for (let i = 0; i < 7; i++) r(13 - 2 * i, 1 + i, 3 + i * 4, 1, i < 3 ? SUN : '#e45d76');
      for (let i = 0; i < 7; i++) r(i * 4, 7, 4, 2, i % 2 ? SUN : IVORY);
      break;
    case 'globe':
      oval(14, 10, 11, 10, INK);
      oval(14, 10, 10, 9, '#76bada');
      for (let i = 0; i < 8; i++) r(14 - i * 0.7, 7 + i, 1 + i * 1.4, 1, '#246452');
      for (let i = 0; i < 10; i++) r(8 + ((i * 7) % 14), 4 + ((i * 7 + t * 5) % 12), 1, 1, IVORY);
      oval(14, 16, 7, 2, IVORY);
      box(4, 19, 21, 5, '#925466');
      gleam(9, 6, IVORY);
      break;
    case 'fountain':
      box(11, 12, 6, 10, '#6884af');
      box(2, 18, 24, 5, '#9ed9ee');
      box(7, 10, 14, 4, IVORY);
      for (const dir of [-1, 1])
        for (let i = 0; i < 13; i++) {
          const y = 2 + (i - 5) ** 2 * 0.23;
          r(13 + dir * i, y, 2, 2, ['#fb7d98', SUN, '#61d4d0'][Math.floor(t * 4 + i / 4) % 3]);
        }
      gleam(14, 2, SUN);
      break;
    case 'rocket':
      for (const i of [4, 19]) box(i, 13, 6, 9, '#e85a65');
      oval(14, 10, 7, 10, INK);
      oval(14, 10, 6, 9, IVORY);
      oval(14, 4, 4, 3, '#ed6977');
      oval(14, 10, 4, 4, '#4b4c82');
      oval(14, 10, 3, 3, '#67d7ef');
      r(12, 9, 2, 1, IVORY);
      r(11, 19, 7, 3, '#fb7e37');
      r(13, 20, 3, 3 + Math.sin(t * 9), SUN);
      break;
    case 'piano':
      gleam(23, -1 + Math.sin(t * 3), SUN, 1);
      box(0, 1, 28, 17, '#86575b');
      box(3, 3, 22, 7, '#b37669');
      gleam(14, 6, SUN);
      box(0, 11, 28, 8, IVORY);
      for (let i = 1; i < 9; i++) r(i * 3, 12, 1, 6, INK);
      for (const i of [1, 2, 4, 5, 6, 8]) r(i * 3, 12, 2, 3, INK);
      for (const i of [2, 22]) box(i, 18, 4, 6, '#86575b');
      break;
    case 'horse':
      ctx.translate(0, Math.round(Math.sin(t * 3)));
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
      gleam(19, 4 + Math.sin(t * 2), IVORY);
      gleam(24, 2, SUN, 1);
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

export function drawPaper(
  ctx: Ctx,
  item: Collectible,
  x: number,
  y: number,
  w: number,
  h: number,
  t = 0
) {
  const [base, accent] = item.colors!;
  const { rect, gleam, oval, box } = brush(ctx);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  rect(x, y, w, h, base);
  for (let i = 0; i < w; i += 12) {
    for (let j = 0; j < h; j += 12) {
      const cx = i + x,
        cy = j + y;
      if (item.id === 'clouds') {
        oval(cx + 6, cy + 6, 5, 2, accent);
        oval(cx + 6, cy + 4, 3, 2, accent);
      } else if (item.id === 'rain') {
        for (let a = 0; a < 4; a++)
          rect(cx + 6 - a, cy + ((a + (j / 12) * 3 + t * 6) % 12), 1, 2, accent);
      } else if (item.id === 'petals') {
        for (const dir of [-1, 1]) {
          oval(cx + 5 + dir * 2, cy + 5, 2, 1, accent);
          oval(cx + 5, cy + 5 + dir * 2, 1, 2, accent);
        }
        rect(cx + 5, cy + 5, 1, 1, SUN);
      } else if (item.id === 'honeycomb') {
        for (let a = -4; a <= 4; a++) {
          const n = Math.min(5, 8 - Math.abs(a));
          rect(cx + 6 - n, cy + 5 + a, 2 * n, 1, Math.abs(a) === 4 ? accent : '#ffcb64');
          rect(cx + 6 - n, cy + 5 + a, 1, 1, accent);
          rect(cx + 5 + n, cy + 5 + a, 1, 1, accent);
        }
      } else if (item.id === 'bamboo') {
        rect(cx + 4, cy, 3, 11, accent);
        oval(cx + 8, cy + 4, 3, 1, accent);
        oval(cx + 2, cy + 8, 2, 1, accent);
      } else if (item.id === 'lanterns') {
        rect(cx + 6, cy, 1, 12, '#865774');
        oval(cx + 6, cy + 6, 4, 4, accent);
        rect(cx + 5, cy + 4, 2, 5, IVORY);
      } else if (item.id === 'waves' || item.id === 'aurora') {
        for (let a = 0; a < 12; a++)
          rect(cx + a, cy + 4 + Math.sin((i + a) * 0.26 + t) * 3, 1, item.id === 'waves' ? 2 : 5, accent);
      } else if (item.id === 'atlantis') {
        oval(cx + 4, cy + 6, 2, 2, accent);
        oval(cx + 4, cy + 6, 1, 1, base);
      } else if (item.id === 'peach') {
        rect(cx, cy, 5, 12, '#ed9a9166');
        rect(cx, cy, 12, 5, '#ec827466');
        rect(cx + 2, cy + 2, 1, 1, IVORY);
      } else if (item.id === 'forest') {
        rect(cx + 5, cy + 2, 2, 9, accent);
        rect(cx + 3, cy + 4, 6, 2, accent);
        rect(cx + 2, cy + 6, 8, 2, accent);
        rect(cx + 9, cy + 1, 1, 1, IVORY);
      } else gleam(cx + 5, cy + (i % 24 ? 4 : 8), accent, Math.sin(t * 2 + i + j) > 0 ? 2 : 1);
    }
  }
  if (w >= 40 && item.id === 'orbit') {
    const cx = x + w * 0.27,
      cy = y + h * 0.45;
    oval(cx, cy, 10, 10, '#ad8add');
    oval(cx, cy, 9, 8, '#bdabfc');
    for (let k = -15; k <= 15; k++) rect(cx + k, cy - k * 0.27, 1, 3, SUN);
    if (w > 70) {
      oval(x + 112, y + 16, 15, 7, '#8ddff2');
      oval(x + 112, y + 13, 8, 6, IVORY);
      for (const a of [-5, 0, 5]) oval(x + 112 + a, y + 13, 1, 2, base);
      gleam(x + 128 + Math.sin(t) * 4, y + 10, SUN);
    }
  }
  if (w >= 40 && item.id === 'atlantis') {
    for (const k of [-1, 0, 1]) {
      const cx = x + w / 2 + k * 10,
        cy = y + h - 23 + Math.abs(k) * 6;
      box(cx - 5, cy, 11, y + h - cy, accent);
      for (let a = 0; a <= 6; a++) rect(cx - a, cy - 6 + a, 1 + a * 2, 1, SUN);
      box(cx - 2, cy + 4, 5, 8, '#4065ad');
      gleam(cx, cy - 8, IVORY);
    }
  }
  ctx.restore();
}

// Lift either shelf when a new weekly gift occupies that corner. The room,
// the wardrobe preview and the tap handler must all use the same positions.
export function displaySlots(room: Playroom) {
  return {
    pet: room.x > 80 ? 46 : 114,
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
  if (equipped.pet && playing !== equipped.pet) {
    brush(ctx).oval(slots.pet, 126, 12, 2, '#51293940');
    drawPiglet(ctx, slots.pet, 126, t, slots.pet > 80);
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
  if (item.shelf === 'pet') {
    ctx.save();
    ctx.scale(1.65, 1.65);
    drawPiglet(ctx, 14, 24, 1);
    ctx.restore();
  }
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
    box(3, 8, 42, 32, item.colors?.[0] ?? SUN);
    for (const x of [6, 14, 22, 30, 38])
      for (const y of [9, 35]) brush(ctx).rect(x, y, 4, 4, item.colors?.[1] ?? IVORY);
    box(8, 13, 32, 22, IVORY);
    drawSprite(ctx, PROP_STAR, 20, 20);
  }
}
