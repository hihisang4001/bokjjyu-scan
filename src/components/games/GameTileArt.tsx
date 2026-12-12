import { useEffect, useRef } from 'react';
import type { MiniGameId } from './types';
import { DOLLS } from '../../data/collection';
import { drawDoll, drawDecor } from '../../pixel/collectionArt';
import { drawFish } from '../../pixel/oceanArt';
import { drawFruit } from '../../pixel/fruitArt';
import { drawHiResBaby } from '../../pixel/babyHiRes';
import { brush, INK, IVORY, SUN } from '../../pixel/brush';
import {
  drawSprite,
  PROP_CAKE,
  PROP_HEART,
  PROP_MILK_BOTTLE,
  PROP_NOTE,
  PROP_STAR,
} from '../../pixel/sprites';

const colors: Record<MiniGameId, [string, string, string]> = {
  fruit: ['#fff1be', '#f8c875', '#bc7154'],
  ocean: ['#68ced3', '#4189c0', '#255281'],
  claw: ['#ffd6cc', '#f7a2a7', '#bf6076'],
  cafe: ['#ffdf9c', '#f0a876', '#a8654f'],
  runner: ['#a5daef', '#e9f9ff', '#7badcc'],
  catch: ['#cdedc7', '#97cea1', '#498682'],
  bubbles: ['#bae8fd', '#88b9ed', '#6281c5'],
  memory: ['#e3d5ff', '#bc9ce3', '#785596'],
  tower: ['#ffeab3', '#f8b489', '#d67868'],
  rhythm: ['#50477d', '#3d3b68', '#292853'],
};

export function GameTileArt({ id }: { id: MiniGameId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const { rect, box, oval, gleam } = brush(ctx);
    const [a, b, c] = colors[id];
    rect(0, 0, 96, 46, a);
    rect(0, 28, 96, 18, b);
    rect(0, 39, 96, 7, c);
    for (const x of [8, 24, 78, 87]) {
      gleam(x, 5 + ((x * 7) % 25), IVORY, (x % 2) + 1);
      rect(x + 1, 31 + (x % 5), 5, 1, IVORY);
    }
    const sprite = (prop: readonly string[], x: number, y: number, scale = 2) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      drawSprite(ctx, prop, 0, 0);
      ctx.restore();
    };
    switch (id) {
      case 'fruit':
        drawFruit(ctx, 47, 21, 7, 16);
        drawFruit(ctx, 27, 29, 2, 9);
        drawFruit(ctx, 67, 30, 0, 8);
        break;
      case 'ocean':
        ctx.save();
        ctx.scale(2, 2);
        drawFish(ctx, 27, 11, 0);
        ctx.restore();
        drawFish(ctx, 25, 29, 2);
        for (let i = 0; i < 3; i++) oval(28 + i * 2, 19 - i * 5, 1, 1, IVORY);
        break;
      case 'claw':
        rect(46, 0, 3, 13, INK);
        box(38, 6, 20, 7, SUN);
        for (const x of [35, 57]) box(x, 10, 5, 14, IVORY);
        drawDoll(ctx, DOLLS[0], 17, 21);
        drawDoll(ctx, DOLLS[1], 38, 16);
        drawDoll(ctx, DOLLS[4], 60, 21);
        break;
      case 'cafe':
        for (let j = 0; j < 12; j++) rect(j * 8, 0, 8, 6, j % 2 ? IVORY : '#ed7a68');
        oval(49, 35, 23, 5, IVORY);
        sprite(PROP_CAKE, 35, 12, 2.5);
        break;
      case 'runner':
        drawHiResBaby(ctx, 21, 39, 1, 'idle', 'happy', 'happy', false);
        sprite(PROP_STAR, 61, 11);
        break;
      case 'catch':
        drawFruit(ctx, 35, 25, 3, 11);
        sprite(PROP_MILK_BOTTLE, 51, 10, 2.5);
        break;
      case 'bubbles':
        for (let i = 0; i < 3; i++) {
          const x = 26 + i * 22,
            y = i === 1 ? 15 : 28;
          oval(x, y, 11, 11, INK);
          oval(x, y, 10, 10, ['#79e5da', '#ff8ca8', '#ffdb79'][i]);
          gleam(x - 3, y - 4, '#fff', 2);
        }
        break;
      case 'memory':
        for (const x of [24, 51]) {
          box(x, 7, 22, 31, IVORY);
          sprite(PROP_HEART, x + 4, 15, 1.6);
        }
        break;
      case 'tower':
        drawDecor(ctx, 'cottage', 14, 16, 0);
        drawDecor(ctx, 'castle', 37, 7, 0);
        drawDecor(ctx, 'lighthouse', 59, 16, 0);
        break;
      case 'rhythm':
        for (let i = 0; i < 8; i++) box(14 + i * 9, 27, 10, 14, IVORY);
        for (const i of [1, 2, 4, 5, 6]) rect(12 + i * 9, 27, 5, 9, INK);
        sprite(PROP_NOTE, 38, 4, 2);
        break;
    }
  }, [id]);
  return <canvas ref={canvas} width={96} height={46} className="tile-art" aria-hidden="true" />;
}
