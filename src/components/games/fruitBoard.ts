// Fixed-step, frictional circle contacts. Radii and gravity are in board units.
export const FRUITS = [
  { name: '체리', r: 9, skin: '#de4b62', pulp: '#ff8b90' },
  { name: '포도', r: 12, skin: '#8357bb', pulp: '#be91ef' },
  { name: '귤', r: 16, skin: '#ff932f', pulp: '#ffce5c' },
  { name: '사과', r: 21, skin: '#e36148', pulp: '#ff9672' },
  { name: '복숭아', r: 27, skin: '#eb8797', pulp: '#ffc7ab' },
  { name: '배', r: 34, skin: '#d39c56', pulp: '#ffd778' },
  { name: '멜론', r: 42, skin: '#88b35e', pulp: '#badb73' },
  { name: '수박', r: 51, skin: '#288763', pulp: '#77c966' },
];
export const WIDTH = 200,
  HEIGHT = 230,
  LINE = 48;
export const STEPS_PER_SEC = 120;
const H = 1 / STEPS_PER_SEC;
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  level: number;
  r: number;
  age: number;
};

export function ballAt(x: number, y: number, level: number): Ball {
  return { x, y, level, r: FRUITS[level].r, vx: 0, vy: 0, age: 0 };
}

function walls(a: Ball) {
  if (a.x < a.r || a.x > WIDTH - a.r) {
    a.x = clamp(a.x, a.r, WIDTH - a.r);
    a.vx *= -0.22;
  }
  if (a.y >= HEIGHT - a.r) {
    a.y = HEIGHT - a.r;
    a.vy = Math.min(0, -a.vy * 0.13);
    a.vx *= 0.91;
  }
}

export function stepFruit(balls: Ball[], onMerge: (fruit: Ball) => void) {
  for (const a of balls) {
    a.age += H;
    a.vy += 370 * H;
    a.vx *= 0.997;
    a.x += a.vx * H;
    a.y += a.vy * H;
    walls(a);
  }
  for (let pass = 0; pass < 6; pass++) {
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const gap = a.r + b.r;
        if (dx * dx + dy * dy > gap * gap) continue;
        if (a.level === b.level && a.level < FRUITS.length - 1) {
          const fresh = ballAt((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, a.level + 1);
          fresh.vx = (a.vx + b.vx) * 0.4;
          fresh.vy = -32;
          walls(fresh);
          balls.splice(j, 1);
          balls[i] = fresh;
          onMerge(fresh);
          break;
        }
        const d = Math.sqrt(dx * dx + dy * dy);
        const nx = d ? dx / d : 1,
          ny = d ? dy / d : 0;
        const share = b.r ** 2 / (a.r ** 2 + b.r ** 2);
        const overlap = Math.max(0, gap - d - 0.015);
        a.x -= nx * share * overlap;
        a.y -= ny * share * overlap;
        b.x += nx * (1 - share) * overlap;
        b.y += ny * (1 - share) * overlap;
        const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (speed < 0) {
          const impulse = -speed * (speed < -24 ? 1.18 : 1);
          a.vx -= nx * share * impulse;
          a.vy -= ny * share * impulse;
          b.vx += nx * (1 - share) * impulse;
          b.vy += ny * (1 - share) * impulse;
          a.vx *= 0.994;
          b.vx *= 0.994;
        }
        walls(a);
        walls(b);
      }
    }
  }
}

// Keep the watermelon visible briefly, then free its space for the next chain.
export function harvestFruit(balls: Ball[], onHarvest: (fruit: Ball) => void) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const fruit = balls[i];
    if (fruit.level === FRUITS.length - 1 && fruit.age >= 0.65) {
      balls.splice(i, 1);
      onHarvest(fruit);
    }
  }
}
