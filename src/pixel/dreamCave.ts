import { brush, INK, IVORY, SUN, type Ctx } from './brush';

export const DREAM_WIDTH = 280;
export const DREAM_HEIGHT = 164;

function leaf(ctx: Ctx, x: number, y: number, n: number, light: boolean) {
  const { rect: r } = brush(ctx);
  const size = Math.abs(n),
    dir = Math.sign(n);
  for (let i = 0; i < size; i++) {
    const spread = Math.min(i, size - i, Math.round(size * 0.28));
    const cy = y + i * 0.65;
    r(x + dir * i, cy - spread, 1, spread * 2 + 1, light ? '#8eae3d' : '#3a713a');
    r(x + dir * i, cy - spread, 1, spread, light ? '#cddd59' : '#70a63d');
    r(x + dir * i, cy, 1, 1, light ? '#fff18a' : '#a4c44c');
  }
}

function heart(ctx: Ctx, x: number, y: number) {
  const { rect: r } = brush(ctx);
  r(x - 5, y - 3, 4, 2, '#ff8882');
  r(x + 1, y - 3, 4, 2, '#ff8882');
  for (let k = 0; k < 6; k++) r(x - 6 + k, y - 1 + k, 12 - k * 2, 1, k < 3 ? '#ff8981' : '#ed5b67');
  r(x - 4, y - 2, 2, 2, IVORY);
}

function family(ctx: Ctx, x: number, t: number, flip: boolean, joy: number) {
  const { oval, rect: r } = brush(ctx);
  const cream = '#ffe4c3',
    pink = '#fc9d8a',
    fur = '#48383c';
  ctx.save();
  ctx.translate(x, 0);
  if (flip) ctx.scale(-1, 1);
  // The sleeping mother's striped back rises and falls behind her litter.
  const breath = Math.round(Math.sin(t * 2 + (flip ? 1 : 0)));
  const y = 81 + breath;
  oval(-9, y, 47, 26, INK);
  oval(-9, y, 46, 25, '#f7b398');
  oval(-10, y - 3, 45, 22, cream);
  oval(-12, y - 21, 17, 2, IVORY);
  for (const k of [-36, -13, 6]) {
    for (let j = 0; j < 22; j++) {
      const u = k - j * 0.36;
      const top = Math.round(25 * Math.sqrt(1 - ((u + 9) / 46) ** 2));
      r(u, y - top + j, 13 - Math.round(j * 0.5), 2, fur);
    }
  }
  const h = 85 + breath;
  for (const dir of [-1, 1]) {
    for (let j = 0; j < 18; j++) {
      const cx = 25 + dir * (23 - j * 0.4);
      r(cx - j * 0.55, h - 27 + j, 3 + j, 1, INK);
      if (j > 2) r(cx - j * 0.55 + 1, h - 27 + j, j + 1, 1, pink);
    }
  }
  oval(25, h, 26, 21, INK);
  oval(25, h, 25, 20, '#f3ae95');
  oval(25, h - 2, 25, 18, cream);
  oval(11, h - 12, 8, 5, fur);
  for (const dir of [-1, 1]) {
    const cx = 26 + dir * 11;
    r(cx - 3, h - 2, 7, 2, INK);
    r(cx - 4, h - 3, 2, 2, INK);
    r(cx + 3, h - 3, 2, 2, INK);
    oval(26 + dir * 17, h + 4, 5, 2, '#ffafa0');
  }
  oval(26, h + 6, 9, 6, '#a4564d');
  oval(26, h + 5, 8, 5, pink);
  for (const cx of [23, 29]) oval(cx, h + 5, 1, 2, '#833d40');
  // Five distinct, black-and-white striped piglets in each bed of straw.
  for (let i = 0; i < 5; i++) {
    const cx = (i - 2) * 24;
    const hop = Math.max(0, Math.sin(t * 5 - i * 0.95)) * joy;
    const cy = 111 + Math.round(Math.cos(i * 1.6) * 3 + Math.sin(t * 2 + i) - hop * 6);
    oval(cx, cy + 8, 12, 3, '#a5532b');
    oval(cx - 2, cy - 2, 11, 9, fur);
    oval(cx - 2, cy - 2, 10, 8, IVORY);
    r(cx - 10, cy - 6, 4, 8, fur);
    r(cx - 6, cy - 9, 3, 6, fur);
    oval(cx + 2, cy, 10, 9, INK);
    oval(cx + 2, cy, 9, 8, cream);
    for (const dir of [-1, 1]) {
      const ear = cx + 2 + dir * 7;
      r(ear - 2, cy - 9, 5, 5, INK);
      r(ear - 1, cy - 8, 3, 3, i % 2 ? pink : fur);
      const eye = cx + 2 + dir * 5;
      r(eye - 1, cy, 3, 1, INK);
      r(eye - 1, cy + (hop > 0.3 ? -1 : 1), 1, 1, INK);
      r(eye - 1, cy + 3, 3, 1, '#ffac95');
      r(cx + dir * 6, cy + 7, 3, 2, '#ffa187');
    }
    oval(cx + (i % 2 ? 6 : -1), cy - 5, 3, 2, fur);
    oval(cx + 2, cy + 4, 4, 2, pink);
    r(cx, cy + 3, 1, 2, '#ae5449');
    r(cx + 3, cy + 3, 1, 2, '#ae5449');
  }
  ctx.restore();
}

export function drawDream(ctx: Ctx, t: number, open: number) {
  const { rect: r, oval, gleam } = brush(ctx);
  ctx.imageSmoothingEnabled = false;
  r(0, 0, DREAM_WIDTH, DREAM_HEIGHT, '#8a543b');
  for (let i = 0; i < 60; i++) {
    const cx = (i * 67) % 288,
      cy = (i * 29) % 130;
    oval(cx, cy, 13 + (i % 9), 10 + (i % 6), ['#aa6740', '#c78348', '#d89b54', '#99513a'][i % 4]);
    r(cx - 7, cy - 7, 11, 2, '#ffcc7055');
  }
  r(0, 119, 280, 45, '#c17944');
  for (const x of [70, 210]) {
    for (const [a, b, c] of [
      [68, 67, '#693835'],
      [66, 66, '#e4a657'],
      [63, 63, '#a56339'],
      [61, 59, '#482b31'],
      [58, 51, '#60312b'],
    ] as const) {
      oval(x, 87, a, b, c);
    }
    for (let k = 0; k < 8; k++) {
      oval(x, 108 - k * 2, 60 - k * 3, 29, 'rgba(255,159,41,0.10)');
    }
    oval(x, 119, 69, 19, '#fdbe53');
    oval(x, 113, 66, 17, '#ffdd7c');
    for (let i = 0; i < 148; i++) {
      const px = x - 63 + ((i * 47) % 122),
        py = 106 + ((i * 17) % 27);
      r(px, py, 3 + (i % 7), 1, ['#ec993c', '#fff3ae', '#f2b44a', '#ffd572'][i % 4]);
    }
    family(ctx, x, t, x === 210, open);
  }
  // A leafy curtain parts to expose the second grotto.
  if (open < 1) {
    ctx.save();
    ctx.translate(Math.round(open * 148), 0);
    for (let i = 0; i < 10; i++) {
      const x = 150 + i * 15;
      oval(x, 78, 15, 66, i % 2 ? '#3f6a32' : '#517e35');
      for (let j = 0; j < 9; j++) {
        const y = 16 + j * 13 + Math.sin(i * 17 + j * 2.7) * 5;
        const branch = x + Math.sin(i * 39 + j * 1.9) * 6;
        leaf(ctx, branch, y, 10 + ((i * j) % 8), (i + j) % 3 === 0);
        leaf(ctx, branch, y + 4, -9 - ((i + 2 * j) % 7), (i + j) % 4 === 0);
      }
    }
    ctx.restore();
  }
  for (let i = 0; i < 25; i++) {
    const x = i * 12,
      y = Math.round(9 * Math.cos(i * 0.95) + 10);
    oval(x, 0, 20, y + 6, '#33582d');
    leaf(ctx, x, 0, -16, true);
    leaf(ctx, x, y, 16, i % 3 !== 1);
    leaf(ctx, x, y + 7, -10, false);
    if (i % 4 === 0) {
      r(x, y + 4, 1, 22, '#6d922d');
      leaf(ctx, x, y + 16, 8, true);
      leaf(ctx, x, y + 24, -8, true);
    }
  }
  for (let i = 0; i < 83; i++) {
    const x = (i * 37) % 280,
      y = 138 + ((i * 13) % 26);
    oval(x, y, 2 + (i % 7), 1 + (i % 3), i % 2 ? '#ecad5a' : '#f3c072');
  }
  for (const dir of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const x = (dir === 1 ? 0 : 280) + dir * i * 9,
        y = 133 + i * 2;
      oval(x, y + 9, 14, 10, '#386839');
      leaf(ctx, x, y, dir * 14, i % 2 === 1);
      leaf(ctx, x, y + 5, -dir * 12, true);
    }
  for (let i = 0; i < 22; i++) {
    const x = (i * 53 + 14) % 280,
      y = 31 + ((i * 19) % 31);
    if (Math.sin(t * 2 + i) > 0) gleam(x, y + Math.sin(t + i) * 3, IVORY, i % 3 === 0 ? 2 : 1);
  }
  if (open < 0.5) {
    const y = 79 + Math.sin(t * 3) * 3;
    gleam(210, y, SUN, 9);
    gleam(210, y, IVORY, 6);
    gleam(225, y - 12, SUN, 3);
    gleam(195, y + 8, IVORY, 2);
  }
  if (open > 0.85) {
    for (const x of [70, 210]) heart(ctx, x, 43 + Math.sin(t * 3) * 2);
    gleam(140, 69, IVORY, 4);
  }
}
