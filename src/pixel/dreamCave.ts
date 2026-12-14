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

function family(ctx: Ctx, x: number, t: number) {
  const { oval, rect: r } = brush(ctx);
  const cream = '#ffe4c3',
    pink = '#fc9d8a',
    fur = '#48383c';
  ctx.save();
  ctx.translate(x, 0);
  // The sleeping mother's striped back rises and falls behind her litter.
  const breath = Math.round(Math.sin(t * 2));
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
  // Five distinct, black-and-white striped piglets in the straw.
  for (let i = 0; i < 5; i++) {
    const cx = (i - 2) * 24;
    const hop = Math.max(0, Math.sin(t * 2 - i * 0.95));
    const cy = 111 + Math.round(Math.cos(i * 1.6) * 3 + Math.sin(t * 2 + i) - hop * 1.5);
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

const left = 240,
  right = 376;
const middle = (left + right) / 2;

function nest(ctx: Ctx, center: number, t: number) {
  const { rect: r, oval } = brush(ctx);
  oval(center, 119, 75, 17, '#eb9341');
  oval(center, 113, 73, 15, '#fbd676');
  for (let i = 0; i < 165; i++) {
    const x = center - 72 + ((i * 47) % 141),
      y = 103 + ((i * 17) % 31);
    r(x, y, 3 + (i % 7), 1, ['#e99f42', '#fff3ae', '#efb249', '#ffdb75'][i % 4]);
  }
  ctx.save();
  ctx.translate(center, 0);
  if (center === right) ctx.scale(-1, 1);
  family(ctx, 0, t);
  ctx.restore();
}

// Camera stops: 0 entrance, 1 right, 2 left, 3 both nests. Once inside,
// the camera pans across one continuous floor, without crossing the entrance again.
export function drawDream(ctx: Ctx, t: number, shot: number) {
  const { rect: r, oval, gleam } = brush(ctx);
  ctx.imageSmoothingEnabled = false;
  const progress = Math.min(1, shot);
  const turn = Math.max(0, Math.min(1, shot - 1));
  const wide = Math.max(0, shot - 2);
  const zoom = 1 + progress * progress - 0.46 * Math.sin(Math.PI * turn) - wide;
  const focusX = 140 + (right - 140) * progress - (right - left) * turn + (middle - left) * wide;
  ctx.save();
  ctx.translate(140, 82);
  ctx.scale(zoom, zoom);
  ctx.translate(-Math.round(focusX), -Math.round(82 + 5 * progress - 5 * wide));
  r(0, 0, 560, 164, '#452632');
  for (let i = 0; i < 68; i++) {
    const x = (i * 103) % 540,
      y = (i * 31) % 122;
    oval(x, y, 14 + (i % 18), 9 + (i % 10), ['#532b30', '#60302a', '#512734', '#67382c'][i % 4]);
  }
  for (let k = 0; k < 12; k++) {
    oval(370, 98, 154 - 8 * k, 82 - 4 * k, 'rgba(255,155,42,0.075)');
  }
  for (let i = 0; i < 32; i++) {
    const x = (i * 47) % 480;
    oval(x, 115, 13 + (i % 13), 12 + (i % 19), i % 2 ? '#874333' : '#75392f');
    r(x - 4, 106 - (i % 19), 9, 2, '#d38047');
  }
  r(0, 112, 520, 54, '#a35939');
  for (let i = 0; i < 94; i++) {
    const x = (i * 37) % 498,
      y = 116 + ((i * 13) % 48);
    oval(x, y, 2 + (i % 9), 1 + (i % 3), i % 2 ? '#bc7144' : '#d38b4b');
  }
  // A winding trail catches light from the entrance.
  for (let i = 0; i < 98; i++) {
    const x = 90 + i * 3,
      y = 117 + Math.pow((98 - i) / 98, 3) * 36 + Math.sin(i * 0.1) * 3;
    oval(x, y, 14, 7, '#df984a');
  }
  for (let i = 0; i < 98; i++) {
    const x = 90 + i * 3,
      y = 117 + Math.pow((98 - i) / 98, 3) * 36 + Math.sin(i * 0.1) * 3;
    r(x - 4, y - 3 + ((i * 13) % 7), 7 + (i % 7), 1, i % 3 ? SUN : IVORY);
    r(x + 6, y + 4 + (i % 6), 3 + (i % 8), 1, '#ffc066');
  }
  // The left nest is behind the viewer along the entry path.
  if (shot > 1) {
    for (let k = 0; k < 12; k++) oval(left, 98, 118 - 6 * k, 75 - 4 * k, 'rgba(255,174,66,0.075)');
    nest(ctx, left, t + 1.1);
    heart(ctx, left + 12, 51 + Math.sin(t * 3 + 1));
  }
  nest(ctx, right, t);
  if (progress > 0.9) heart(ctx, right - 12, 51 + Math.sin(t * 3));
  for (let i = 0; i < 45; i++) {
    const x = 87 + ((i * 53) % 364),
      y = 33 + ((i * 19) % 69);
    if ((x > 310 || (shot > 1 && x > 174)) && y > 54) continue;
    if (Math.sin(t * 2 + i) > 0) gleam(x, y + Math.sin(t + i) * 3, IVORY, i % 3 === 0 ? 2 : 1);
  }
  if (shot > 1) {
    // One shared ceiling and a central sprout give the pan a fixed landmark.
    for (let x = 164; x < 454; x += 12) {
      const y = Math.round(3 + ((x - middle) / 27) ** 2);
      oval(x, y, 16, 14, '#38212c');
      r(x - 7, y + 12, 12, 2, '#8a4835');
      if (x % 36 === 20) gleam(x, y + 18, SUN, 1);
    }
    r(middle - 1, 83, 2, 17, '#6f9138');
    leaf(ctx, middle, 81, -10, true);
    leaf(ctx, middle, 78, 10, true);
    gleam(middle, 73 + Math.sin(t * 2), SUN, 2);
    for (let i = 0; i < 24; i++) {
      const x = 172 + i * 12;
      leaf(ctx, x, 150 + Math.sin(i * 2) * 4, i % 2 ? -14 : 12, i % 3 === 0);
    }
  }
  ctx.restore();

  // The rim of the one entrance expands beyond the edges as we look inside.
  if (progress < 0.94) {
    ctx.save();
    ctx.translate(140, 83);
    const near = 1 + progress * 2.65;
    ctx.scale(near, near);
    ctx.translate(-140 - 34 * progress, -83);
    for (let i = 0; i <= 42; i++) {
      const angle = (i * Math.PI) / 42;
      const x = 140 + 98 * Math.cos(angle),
        y = 111 - 89 * Math.sin(angle);
      oval(x, y, 32, 25, '#73402b');
      oval(x, y - 2, 29, 22, i % 2 ? '#a86037' : '#bf7a43');
      oval(x, y - 6, 20, 12, i % 2 ? '#d3944c' : '#dba963');
      r(x - 6, y - 14, 10, 2, '#ffce83');
    }
    for (const side of [0, 1]) {
      const x = side ? 266 : 14;
      for (let i = 0; i < 10; i++) {
        oval(x, 20 + i * 12, 46 - i, 21, i % 2 ? '#456c32' : '#30532c');
        for (let j = 0; j < 5; j++) {
          const dx = x + (side ? -1 : 1) * (j * 9 - 7);
          leaf(
            ctx,
            dx,
            i * 14 + Math.sin(i * j) * 5,
            (side ? -1 : 1) * (11 + ((i + j) % 9)),
            (i + j) % 3 === 0
          );
        }
      }
    }
    for (let i = 0; i < 25; i++) {
      const x = i * 12,
        y = Math.round(8 * Math.cos(i * 0.95) + 10);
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
    for (const dir of [-1, 1])
      for (let i = 0; i < 12; i++) {
        const x = (dir === 1 ? 0 : 280) + dir * i * 9,
          y = 133 + i * 2;
        oval(x, y + 9, 14, 10, '#386839');
        leaf(ctx, x, y, dir * 14, i % 2 === 1);
        leaf(ctx, x, y + 5, -dir * 12, true);
      }
    ctx.restore();
  }
  if (progress < 0.12) {
    const y = 80 + Math.sin(t * 3) * 3;
    gleam(174, y, SUN, 7);
    gleam(174, y, IVORY, 4);
    gleam(188, y - 13, SUN, 2);
  }
}
