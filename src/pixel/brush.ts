export type Ctx = CanvasRenderingContext2D;
export const INK = '#482c31';
export const IVORY = '#fff6d9';
export const SUN = '#ffcf54';

export function brush(ctx: Ctx) {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const box = (x: number, y: number, w: number, h: number, color: string, edge = INK) => {
    rect(x, y, w, h, edge);
    rect(x + 1, y + 1, w - 2, h - 2, color);
  };
  const oval = (x: number, y: number, a: number, b: number, color: string) => {
    for (let dy = -b; dy <= b; dy++) {
      const dx = Math.round(a * Math.sqrt(1 - (dy / (b + 0.35)) ** 2));
      rect(x - dx, y + dy, dx * 2 + 1, 1, color);
    }
  };
  const gleam = (x: number, y: number, c = IVORY, l = 2) => {
    rect(x - l, y, 2 * l + 1, 1, c);
    rect(x, y - l, 1, 2 * l + 1, c);
  };
  return { rect, box, oval, gleam };
}
