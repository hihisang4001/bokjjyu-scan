import { FRUITS } from '../components/games/fruitBoard';
import { brush, INK, IVORY, type Ctx } from './brush';

export function drawFruit(ctx: Ctx, x: number, y: number, level: number, radius = FRUITS[level].r) {
  const { oval, rect } = brush(ctx);
  const { skin, pulp } = FRUITS[level];
  const r = Math.round(radius);
  const d = Math.max(1, Math.round(r * 0.11));
  oval(x, y, r, r, INK);
  oval(x, y, r - 1, r - 1, skin);
  oval(x, y - d, r - 2, r - 1 - d, pulp);
  if (level === 7) {
    for (let k = -2; k <= 2; k++) {
      for (let i = -8; i <= 8; i++) {
        const offset = Math.sin(i * 0.6) * d * 0.5;
        rect(x + k * r * 0.33 + offset, y + i * r * 0.08, d, d, skin);
      }
    }
  } else if (level === 1 || level === 6) {
    for (let i = 0; i < 7; i++)
      oval(x + Math.cos(i * 0.9) * r * 0.69, y + Math.sin(i * 0.9) * r * 0.69, d, d, skin);
  }
  rect(x - 1, y - r - 2, 2, 5, '#704837');
  oval(x + 3, y - r, d + 2, d + 1, '#407a4f');
  rect(x + 2, y - r, d + 2, 1, '#a4d83f');
  oval(x - 0.48 * r, y - 0.51 * r, d + 1, d, IVORY);
  for (const side of [-1, 1]) {
    rect(x + side * r * 0.33 - d / 2, y - 1, d + 1, 2 * d + 1, INK);
    rect(x + side * r * 0.54 - d, y + d * 2, d * 2, d + 1, '#f1696e');
  }
  rect(x - d, y + d + 1, 2 * d, d, INK);
}
