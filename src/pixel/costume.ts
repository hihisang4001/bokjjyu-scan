import type { Outfit } from '../data/playroom';
import { brush, INK, IVORY, SUN, type Ctx } from './brush';

export function drawShirt(ctx: Ctx, o: Outfit, y: number, h: number, pad: number) {
  const { rect, gleam } = brush(ctx);
  const { fabric, trim, pattern } = o;
  const x = 9 - pad,
    w = 14 + pad * 2;
  rect(x, y + 1, w, h - 2, fabric);
  rect(x, y + h - 3, w, 2, '#44213835');
  rect(x, y + 1, w, 1, '#ffffff60');
  switch (pattern) {
    case 'check':
    case 'stripes':
      for (let k = 2; k < h - 1; k += 4) rect(x, y + k, w, 2, trim);
      if (pattern === 'check')
        for (let j = x + 1; j < x + w; j += 4) rect(j, y + 1, 2, h - 2, '#632d3b46');
      break;
    case 'pocket':
    case 'apron':
      rect(x, y + 1, w, 3, trim);
      for (const i of [x + 2, x + w - 4]) {
        rect(i, y + 1, 2, 4, fabric);
        rect(i, y + 3, 1, 1, IVORY);
      }
      rect(13, y + 5, 6, 3, trim);
      rect(14, y + 6, 4, 1, '#381f273d');
      if (pattern === 'apron') rect(x, y + h - 2, w, 1, trim);
      break;
    case 'stars':
      gleam(13, y + 4, trim);
      gleam(19, y + 6, trim, 1);
      rect(18, y + 2, 1, 1, IVORY);
      break;
    case 'bow':
      rect(14, y + 1, 4, h - 2, IVORY);
      rect(11, y + 1, 4, 4, trim);
      rect(17, y + 1, 4, 4, trim);
      rect(14, y + 2, 4, 2, '#b34949');
      rect(15, y + 6, 2, 1, INK);
      break;
    case 'heart':
      rect(12, y + 2, 3, 2, trim);
      rect(17, y + 2, 3, 2, trim);
      for (let k = 0; k < 4; k++) rect(12 + k, y + 4 + k, 8 - k * 2, 1, trim);
      break;
  }
}

// Headwear follows the face origin, including the pool and seated poses.
export function drawCostumeHat(ctx: Ctx, o: Outfit, y: number, pad: number) {
  const { rect, box, oval, gleam } = brush(ctx);
  const { hat, fabric: a, trim: b } = o;
  const x = 6 - pad,
    w = 20 + 2 * pad;
  const band = (color: string) => box(x - 1, y + 1, w + 2, 5, color);
  const cap = (color: string) => {
    rect(x + 3, y - 5, w - 6, 2, INK);
    box(x, y - 3, w, 8, color);
    rect(x + 3, y - 4, w - 6, 4, color);
    rect(x + 4, y - 3, 5, 1, '#ffffff91');
  };
  switch (hat) {
    case 'pig': {
      // Soft ears, a black patch and a raised snout on the hood.
      for (const i of [x + 2, x + w - 3]) {
        oval(i, y - 4, 4, 5, INK);
        oval(i, y - 4, 3, 4, i < 16 ? b : '#ffaf9c');
        rect(i - 1, y - 6, 3, 4, '#ef827c');
        box(i - 2, y, 5, 10, a);
      }
      cap(a);
      oval(11, y - 2, 3, 2, b);
      rect(10, y - 1, 2, 2, IVORY);
      rect(20, y - 1, 2, 2, INK);
      oval(16, y + 2, 5, 3, INK);
      oval(16, y + 2, 4, 2, '#ff9e91');
      for (const i of [14, 17]) rect(i, y + 1, 1, 2, '#9a474a');
      break;
    }
    case 'duck':
    case 'bear':
    case 'panda':
    case 'bunny':
    case 'cat': {
      const c =
        hat === 'duck' ? '#ffdf55' : hat === 'bear' ? '#c98b59' : hat === 'cat' ? '#8e81c5' : '#fff5e9';
      for (const i of [x + 2, x + w - 3]) {
        if (hat === 'bunny') {
          box(i - 2, y - 12, 6, 13, c);
          rect(i, y - 10, 2, 7, '#ff97a0');
        } else if (hat === 'cat') {
          for (let k = 0; k < 8; k++) {
            rect(i - k / 2, y - 9 + k, k + 1, 1, INK);
            if (k > 2) rect(i - k / 2 + 1, y - 9 + k, k - 1, 1, '#ffadc0');
          }
        } else if (hat !== 'duck') {
          oval(i, y - 4, 4, 4, INK);
          oval(i, y - 4, 3, 3, hat === 'panda' ? '#563b49' : '#ffb38c');
        }
        box(i - 2, y, 5, 10, c);
      }
      cap(c);
      rect(11, y - 1, 2, 2, INK);
      rect(19, y - 1, 2, 2, INK);
      if (hat === 'duck') {
        box(11, y + 1, 10, 5, '#f9893d');
        rect(13, y + 3, 6, 1, '#dc5d3b');
        rect(16, y - 7, 2, 3, SUN);
      } else rect(15, y + 1, 2, 2, INK);
      break;
    }
    case 'chef':
      for (const i of [9, 16, 23]) {
        oval(i, y - (i === 16 ? 6 : 4), 6, 5, INK);
        oval(i, y - (i === 16 ? 6 : 4), 5, 4, '#fff9ed');
      }
      box(x, y - 2, w, 7, IVORY);
      rect(x + 1, y + 2, w - 2, 2, a);
      break;
    case 'phones':
      cap('#4f4668');
      rect(x + 2, y, w - 4, 5, '#734530');
      for (const i of [x - 5, x + w - 2]) {
        box(i, y + 4, 7, 11, a);
        rect(i + 2, y + 6, 3, 6, b);
      }
      break;
    case 'crown':
      for (let j = 0; j < 3; j++) {
        const top = y - (j === 1 ? 10 : 7);
        const cx = 8 + j * 8;
        box(cx - 2, top, 5, y + 4 - top, SUN);
        rect(cx - 1, top - 1, 3, 2, IVORY);
      }
      box(5, y - 2, 22, 7, SUN);
      rect(7, y + 2, 18, 1, '#dc7a36');
      rect(14, y - 1, 4, 4, '#e85170');
      gleam(12, y - 2, '#fff');
      break;
    case 'night':
      cap(a);
      for (let k = 0; k < 6; k++) rect(12 + k * 2, y - 4 - k, 12 - k, 2, a);
      oval(29, y - 6, 3, 3, INK);
      oval(29, y - 6, 2, 2, b);
      band(IVORY);
      gleam(14, y - 2, b);
      break;
    case 'cap':
    case 'sun':
    case 'sailor':
      cap(hat === 'sun' ? SUN : hat === 'sailor' ? IVORY : a);
      if (hat === 'cap') box(12, y + 1, w, 4, b);
      else if (hat === 'sailor') {
        band('#386294');
        gleam(16, y - 1, SUN);
      } else {
        rect(x, y, w, 2, a);
        box(x - 5, y + 2, w + 10, 4, SUN);
        rect(x - 3, y + 3, w + 6, 1, '#fff598');
      }
      break;
    case 'leaf':
      rect(15, y - 5, 2, 8, '#356f53');
      oval(12, y - 5, 4, 3, '#46795a');
      oval(20, y - 7, 4, 3, '#46795a');
      oval(12, y - 5, 3, 2, '#a3e574');
      oval(20, y - 7, 3, 2, '#81d695');
      break;
    case 'flower':
    case 'bow':
      band(b);
      if (hat === 'bow') {
        box(14, y - 6, 7, 8, a);
        box(23, y - 7, 7, 9, a);
        box(19, y - 4, 6, 5, b);
      } else {
        for (const i of [8, 16, 24]) {
          oval(i, y, 4, 4, INK);
          oval(i, y, 3, 3, i === 16 ? '#ff859d' : IVORY);
          rect(i - 1, y - 1, 3, 3, SUN);
        }
      }
      break;
    default:
      return false;
  }
  return true;
}
