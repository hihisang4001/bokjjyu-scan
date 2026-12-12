import { brush, IVORY, INK, type Ctx } from './brush';

const FIN = ['#f57b50', '#ffce51', '#5597ef', '#ff9bba', '#a887dc', '#7cca76'];
export function drawFish(ctx: Ctx, x: number, y: number, kind: number, t = 0) {
  const { oval, rect, box } = brush(ctx);
  const c = FIN[kind];
  const tail = Math.round(2 * Math.sin(t * 7));
  if (kind === 3) {
    oval(x, y, 4, 7, INK);
    oval(x, y, 3, 6, c);
    oval(x - 1, y - 5, 5, 4, c);
    rect(x - 9, y - 4, 6, 2, c);
    rect(x - 3, y - 6, 2, 2, INK);
    rect(x, y + 6, 5, 2, c);
    rect(x + 4, y + 4, 1, 3, c);
    return;
  }
  if (kind === 5) {
    oval(x - 7, y, 4, 3, '#89cd7f');
    oval(x, y - 4 + tail, 3, 3, c);
    oval(x + 4, y + 4 - tail, 3, 3, c);
    oval(x, y, 7, 5, '#34685c');
    oval(x, y, 5, 4, '#6bab64');
    box(x - 2, y - 2, 5, 5, '#b2d177');
    rect(x - 9, y - 1, 1, 2, INK);
    return;
  }
  const h = kind === 4 ? 7 : 5;
  for (let i = 0; i < 5; i++) rect(x + 4 + i, y - i + tail, 2, i * 2 + 1, c);
  oval(x, y, 7, h, INK);
  oval(x, y, 6, h - 1, c);
  if (!kind) for (const dx of [-2, 3]) rect(x + dx, y - 3, 2, 7, IVORY);
  if (kind === 1 || kind === 2) {
    rect(x - 2, y - 4, 2, 8, '#344464');
    rect(x + 2, y - 3, 2, 7, '#344464');
  }
  if (kind === 4) {
    oval(x, y + 3, 5, 2, IVORY);
    for (let i = -2; i <= 2; i++) rect(x + i * 2, y - 6 + Math.abs(i), 1, 1, INK);
  }
  rect(x - 5, y - 2, 2, 2, INK);
  rect(x - 5, y - 2, 1, 1, IVORY);
}

export function drawReef(ctx: Ctx, x: number, top: number, bottom: number, zone: number) {
  const { rect: r, box } = brush(ctx);
  const dark = ['#317784', '#375a8b', '#493e71'][zone];
  const light = ['#79c2a5', '#9992c9', '#9573a7'][zone];
  for (const flip of [false, true]) {
    ctx.save();
    if (flip) {
      ctx.translate(0, 190);
      ctx.scale(1, -1);
    }
    const length = flip ? 190 - bottom : top;
    const c = flip ? '#f68483' : '#f5ac7d';
    r(x - 9, 0, 18, length - 9, dark);
    r(x - 5, 0, 8, length - 10, light);
    box(x - 12, length - 15, 24, 8, light, dark);
    r(x - 2, length - 16, 4, 16, c);
    r(x - 6, length - 9, 14, 4, c);
    r(x - 7, length - 9, 3, 7, c);
    r(x + 6, length - 9, 3, 5, c);
    ctx.restore();
  }
}
