import { ROOMS, type Outfit } from '../data/playroom';
import { dreamPet, findItem } from '../data/collection';
import type { StageId } from '../types';
import { drawHiResBaby, type BabyPose } from './babyHiRes';
import { drawDecor, drawDoll, drawPiglet } from './collectionArt';
import { brush, INK, IVORY, SUN, type Ctx } from './brush';
import {
  drawSprite,
  PROP_HEART,
  PROP_NOTE,
  PROP_DUCK,
  PROP_STAR,
  PROP_MILK_BOTTLE,
  PROP_BOX,
  PROP_SUITCASE,
  PROP_TANGERINE,
  PROP_CAKE,
  PROP_MOON,
} from './sprites';

export function drawPlay(ctx: Ctx, target: number | string, stage: StageId, outfit: Outfit, t: number) {
  const { rect: r, oval, box, gleam } = brush(ctx);
  const room = typeof target === 'number' ? ROOMS[target] : undefined;
  const doll = typeof target === 'string' ? findItem(target) : undefined;
  const wave = Math.sin(t * 5.2);
  const bob = Math.round(wave * 3);
  const feet = Math.floor(t * 6) % 2;
  const swim = stage === 4 && typeof target === 'number';
  const mid = room ? Math.min(117, Math.max(42, room.x)) : 80;
  let cx = Math.round(80 + (mid - 80) * Math.min(1, t * 2.6));
  let y = swim ? 127 + bob : 123;
  let pose: BabyPose = swim ? 'swim' : wave > 0 ? 'happy' : 'idle';
  let flip = false;
  let clothes = outfit;
  const walk = () => {
    pose = feet ? 'walkA' : 'walkB';
  };
  switch (target) {
    case dreamPet.id:
      y -= Math.round(Math.max(0, wave) * 8);
      pose = 'happy';
      break;
    case 5:
    case 6:
    case 7:
    case 11:
    case 13:
    case 19:
    case 29:
    case 35:
    case 'piano':
      pose = wave > 0 ? 'workUp' : 'workHit';
      break;
    case 9:
    case 36:
    case 38:
      cx = 80 - Math.round(35 * Math.cos(t * 2));
      flip = Math.sin(t * 2) < 0;
      walk();
      break;
    case 14:
      cx = 90;
      break;
    case 16:
    case 23:
      cx = 80 + bob * 3;
      y -= Math.abs(bob);
      if (!swim) pose = wave > 0 ? 'kick' : 'happy';
      break;
    case 17:
    case 28:
    case 'bed':
      cx = 76;
      y += Math.round(wave);
      box(52, 104, 52, 18, '#9479bd');
      box(54, 101, 48, 12, IVORY);
      pose = 'sleep';
      break;
    case 18:
      cx = 94;
      pose = 'seated';
      break;
    case 20:
    case 25:
      cx = 92 + Math.round(23 * Math.sin(t * 2));
      break;
    case 21:
      cx = 86;
      break;
    case 22:
      cx = 43;
      r(21, 78, 2, 41, INK);
      for (let k = 0; k < 9; k++) r(24 - k * 2, 70 + k, 8 + k * 4, 1, k % 3 === 0 ? IVORY : '#ff8564');
      break;
    case 26:
      for (let i = 0; i < 6; i++) {
        const x = ((t * 37 + i * 26) % 185) - 18;
        r(x, 108 + i * 4, 26, 3, ['#ff959d', '#ffbd82', '#fff296', '#98efbb', '#83c3ff', '#da9efa'][i]);
        gleam(x + 24, 108 + i * 4);
      }
      break;
    case 31:
    case 'horse':
      pose = 'seated';
      cx = 74 + bob;
      y = 113 - Math.abs(bob);
      break;
    case 32:
      cx = 93;
      y = 123 + Math.max(0, Math.round(15 * Math.cos(t * 4)));
      break;
    case 34:
      clothes = wave > 0 ? ROOMS[34].outfit : ROOMS[35].outfit;
      break;
    case 37:
      cx = 79;
      clothes = ROOMS[37].outfit;
      break;
    case 40:
      cx = 79;
      pose = 'happy';
      y -= Math.abs(bob * 2);
      break;
  }
  if (target === 14) {
    ctx.save();
    ctx.translate(114, 68);
    ctx.scale(0.58, 0.58);
    drawHiResBaby(
      ctx,
      0,
      45,
      stage,
      'idle',
      Math.sin(t * 5.2 - 1.5) > 0 ? 'happy' : 'idle',
      'happy',
      false,
      true,
      clothes
    );
    ctx.restore();
  }
  if (target === 38) {
    for (let i = 0; i < 9; i++) oval(40 + i * 10, 125 + (i % 2) * 3, 2, 1, '#ffce7f');
  }
  if (!swim) oval(cx, 124, 15, 2, '#47243138');
  drawHiResBaby(
    ctx,
    cx - 16,
    y,
    stage,
    'idle',
    pose,
    pose === 'sleep' ? 'sleepy' : 'happy',
    t % 2.7 > 2.56,
    flip,
    clothes
  );
  const hand = cx + 13;
  const lift = y - 17 + bob;
  const float = (sprite: readonly string[], count: number) => {
    for (let i = 0; i < count; i++) {
      const q = (t * 0.6 + i / count) % 1;
      drawSprite(ctx, sprite, cx - 4 + Math.sin(q * 5 + i * 3) * 24, y - 15 - q * 52);
    }
  };
  switch (target) {
    case 4:
      r(hand, lift - 22, 2, 29, INK);
      r(hand + 2, lift - 22, 13, 9, '#ed5764');
      gleam(hand + 8, lift - 18);
      break;
    case 5:
      box(38, 107, 36, 17, '#5b9ac8');
      for (let i = 0; i < Math.min(t * 8, 24); i++)
        r(43 + i, 116 - (12 - Math.abs(12 - i)) / 2, 2, 1, IVORY);
      r(hand + bob, 98, 3, 16, SUN);
      break;
    case 6:
      for (let i = 0; i < 6; i++) gleam(105 + ((i * 11) % 41), 60 + ((i * 13) % 30), IVORY, 2 + feet);
      float(PROP_HEART, 3);
      break;
    case 7:
      for (let i = 0; i < Math.min(4, Math.floor(t * 2)); i++) box(133, 114 - i * 6, 16, 7, '#eb8460');
      box(126, lift - 7, 15, 6, '#f5936d');
      break;
    case 8:
      box(18, 55, 32, 28, '#90e3ed');
      for (const x of [15, 45]) box(x, 55, 8, 28, '#d78653');
      oval(32, 65, 6, 6, SUN);
      for (let i = 0; i < 4; i++) r(38 + ((t * 24 + i * 11) % 45), 73 + 5 * i, 13, 1, '#fff8cf');
      break;
    case 9:
    case 10:
      float(target === 9 ? PROP_STAR : PROP_HEART, 5);
      break;
    case 11:
    case 19:
      box(hand, lift, 12, 9, '#66c5d9');
      r(hand + 10, lift - 2, 7, 4, '#5da6c2');
      for (let i = 0; i < 6; i++) r(hand + 14 + i, lift + ((t * 30 + i * 3) % 15), 2, 3, '#98eeff');
      break;
    case 12:
    case 27:
      box(cx - 5, lift - 2, 11, 9, SUN);
      if (target === 12) {
        r(cx - 1, lift + 6, 3, 4, '#cd7b33');
        box(cx - 7, lift + 9, 15, 4, SUN);
      }
      gleam(cx, lift + 1);
      float(PROP_STAR, 3);
      break;
    case 13:
      r(hand, 72, 28, 23 + bob, '#93d4b1');
      r(hand + 2, lift - 17, 3, 19, '#966346');
      box(hand - 4, lift - 20, 18, 6, '#69b999');
      break;
    case 14:
      gleam(130, 68, '#fff', 2 + feet);
      break;
    case 15:
    case 24:
    case 'cart':
      drawSprite(
        ctx,
        target === 15 ? PROP_MILK_BOTTLE : target === 24 ? PROP_TANGERINE : PROP_CAKE,
        cx + 4,
        y - 21 + bob
      );
      if (target === 24) {
        box(cx + 10, y - 18 + bob, 7, 10, '#f38642');
        r(cx + 15, y - 22 + bob, 1, 6, IVORY);
      }
      break;
    case 16:
    case 23:
    case 'piano':
      if (target === 'piano') drawDecor(ctx, 'piano', cx - 14, y - 16, t);
      float(PROP_NOTE, 5);
      break;
    case 17:
    case 28:
    case 'bed':
      drawSprite(ctx, PROP_MOON, cx + 17, 88 + bob);
      gleam(cx + 25, 84 - bob);
      break;
    case 18:
      drawDoll(ctx, findItem('beary')!, cx - 9, y - 17 + bob / 2);
      break;
    case 20:
    case 25:
      for (let i = 1; i <= (target === 25 ? 2 : 1); i++)
        drawSprite(ctx, PROP_DUCK, cx - 11 - 15 * i, 116 + Math.sin(t * 5 - i) * 3);
      break;
    case 21: {
      const p = Math.abs(Math.sin(t * 3));
      const x = cx + 24 * Math.sin(t * 3),
        h = 90 - p * 28;
      oval(x, h, 7, 7, INK);
      oval(x, h, 6, 6, '#f97169');
      r(x - 2, h - 5, 4, 11, IVORY);
      break;
    }
    case 22:
    case 26:
      for (let i = 0; i < 6; i++) gleam(22 + i * 22, 103 + Math.sin(t * 3 + i) * 7);
      break;
    case 29:
      box(hand - 2, lift - 5, 17, 4, '#968488');
      for (const i of [-4, 10]) box(hand + i, lift - 8, 6, 10, SUN);
      break;
    case 30:
      for (let i = 0; i < 10; i++) drawSprite(ctx, PROP_STAR, 15 + i * 14, 49 + ((t * 36 + i * 13) % 72));
      break;
    case 31:
    case 'horse':
      ctx.save();
      ctx.translate(cx, y + 1);
      ctx.rotate(wave * 0.14);
      ctx.scale(1.5, 1.25);
      drawDecor(ctx, 'horse', -14, -10, t);
      ctx.restore();
      break;
    case 32:
    case 35:
      box(cx - 19, 108, 38, 20, '#cb8953');
      box(cx - 22, 106, 44, 6, '#e9b37b');
      if (target === 35) {
        r(cx - 2, 107, 5, 20, '#ec566a');
        oval(cx - 5, 105, 5, 3, '#ec566a');
        oval(cx + 5, 105, 5, 3, '#ec566a');
      } else drawSprite(ctx, PROP_BOX, cx - 4, 115);
      break;
    case 33:
      box(hand - 6, lift - 4, 16, 16, SUN);
      drawSprite(ctx, PROP_HEART, hand - 2, lift);
      break;
    case 34:
      float(PROP_HEART, 3);
      break;
    case 36:
      drawSprite(ctx, PROP_SUITCASE, cx + (flip ? 15 : -24), y - 9);
      break;
    case 37:
      if (t % 1.8 < 0.16) r(0, 0, 160, 144, '#fff9dd94');
      gleam(cx + 22, 80 + bob, IVORY, 4);
      break;
    case 39:
      box(hand, lift - 8, 14, 9, IVORY);
      r(hand + 2, lift - 6, 9, 2, '#42999d');
      break;
    case 40:
      drawSprite(ctx, PROP_CAKE, cx - 5, lift);
      for (let i = 0; i < 36; i++)
        r((i * 23) % 160, 38 + ((t * 32 + i * 17) % 92), 2, 3, [SUN, '#ed667c', '#59dfcc'][i % 3]);
      break;
    default:
      if (doll?.shelf === 'pet') {
        const friendX = cx - 31 + Math.round(Math.sin(t * 3) * 5);
        oval(friendX, 125, 11, 2, '#51293940');
        drawPiglet(ctx, friendX, 125 - Math.max(0, Math.sin(t * 5.2 - 0.6)) * 14, t);
      } else if (doll?.shelf === 'doll') drawDoll(ctx, doll, cx - 10, lift);
      else if (doll) drawDecor(ctx, doll.id, cx - 14, y - 18, t);
      float(PROP_HEART, 3);
  }
  return cx - 16;
}
