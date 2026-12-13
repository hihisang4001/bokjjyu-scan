import { brush, INK, IVORY, SUN, type Ctx } from './brush';
import { findItem } from '../data/collection';
import { drawPaper } from './collectionArt';
import { drawSprite, PROP_STAR, PROP_HEART } from './sprites';

const hues = ['#f87782', '#ffa655', '#ffe172', '#74d9a4', '#80caff', '#af98eb'];

// The objects in rooms.ts stay in front of the scene, including gifts from earlier weeks.
export function drawScenery(ctx: Ctx, week: number, t: number, active: boolean, paperId?: string) {
  const { rect: r, box, oval, gleam } = brush(ctx);
  const beat = Math.sin(t * 3);
  const phase = Math.floor(t * 6);
  const spread = (n: number, f: (x: number, i: number) => void) => {
    for (let i = 0; i < n; i++) f(Math.floor(((i + 0.5) * 160) / n), i);
  };
  function panel(c: string, seam: string, width = 12, height = 106) {
    r(0, 0, 160, height, c);
    for (let x = 0; x < 160; x += width) {
      r(x, 0, 1, height, seam);
      r(x + 1, 0, 1, height, '#ffffff4a');
    }
    r(0, height - 5, 160, 5, seam);
    r(0, height - 4, 160, 1, '#ffffff80');
  }
  function landscape(sky: string, far: string, near: string, h = 106) {
    r(0, 0, 160, h, sky);
    r(0, 55, 160, h - 55, '#ffffff26');
    r(0, 67, 160, h - 67, '#ffffff29');
    oval(104, 53, 11, 11, '#fff6c9');
    oval(104, 53, 9, 9, '#ffda7e');
    spread(4, (x, i) => {
      const cx = ((x + phase / 3) % 196) - 18,
        y = i % 2 ? 59 : 47;
      oval(cx, y + 3, 14, 3, '#fff8e4');
      oval(cx - 4, y, 6, 5, '#fff8e4');
      oval(cx + 3, y, 4, 4, '#fff8e4');
    });
    for (let x = 0; x < 160; x += 2) {
      const ridge = Math.round(74 + 8 * Math.sin(x * 0.061) + 3 * Math.sin(x * 0.115));
      r(x, ridge, 2, h - ridge, far);
      const hill = Math.round(86 + 6 * Math.cos(x * 0.083));
      r(x, hill, 2, h - hill, near);
      if (x % 6 === 0) r(x, hill + 2, 2, 1, '#ffffff88');
    }
  }
  function garden(y: number, count: number) {
    spread(count, (x, i) => {
      const top = y - ((i * 7) % 11) - 7 - (active ? 4 : 0);
      r(x, top, 1, y - top, '#428464');
      r(x - 3, top + 4, 4, 2, '#5da66a');
      r(x + 1, top + 2, 3, 2, '#499573');
      const c = ['#ed6279', '#ffe080', '#ff999c', '#ba84d4'][i % 4];
      r(x - 2, top - 3, 5, 5, c);
      r(x, top - 3, 1, 1, '#ffffffbe');
      r(x - 1, top, 2, 2, '#ae434844');
    });
  }
  function hangingLights(y: number, c: string, h = 7) {
    for (let x = 0; x < 160; x++) {
      const f = Math.round(y + Math.abs(Math.sin((x * Math.PI) / 80)) * h);
      r(x, f, 1, 1, c);
      if ((x - 4) % 10 === 0) {
        r(x, f, 1, 4, c);
        oval(x, f + 5, 2, 2, (x + phase) % 5 === 0 ? '#fff9de' : SUN);
        r(x - 1, f + 4, 1, 1, IVORY);
      }
    }
  }
  function stars(base: string, accent: string, n = 38) {
    for (let i = 0; i < n; i++) {
      const x = (17 + i * 53) % 160,
        y = 31 + ((29 * i) % 68);
      if (i % 5 === 0) gleam(x, y, accent, (i + phase) % 7 < 3 ? 2 : 1);
      else r(x, y, 1, 1, base);
    }
  }
  function awning(c: string, y: number) {
    r(0, y + 11, 160, 5, '#65344422');
    spread(16, (x, i) => {
      const stripe = i % 2 ? c : IVORY;
      r(x - 5, y, 10, 11, stripe);
      r(x - 5, y + 8, 10, 2, '#5b254427');
      r(x - 4, y + 11, 8, 2, stripe);
    });
    r(0, y, 160, 1, INK);
  }
  function curtains(c: string, shadow: string) {
    for (let k = 0; k < 2; k++) {
      ctx.save();
      if (k) {
        ctx.translate(160, 0);
        ctx.scale(-1, 1);
      }
      for (let y = 0; y <= 106; y += 2) {
        const w = Math.max(10, Math.round(12 + (y - 81) ** 2 * 0.012));
        r(0, y, w, 2, shadow);
        r(2, y, w * 0.38, 2, c);
        r(w * 0.64, y, w * 0.25, 2, c);
      }
      box(0, 78, 15, 5, SUN);
      ctx.restore();
    }
  }
  function rainbow(cy: number, radius: number) {
    for (let i = 0; i < hues.length; i++) {
      const rad = radius - i * 4;
      for (let x = -rad; x <= rad; x++) {
        const y = cy - Math.sqrt(rad * rad - x * x) * 0.65;
        r(80 + x, y, 1, 5, hues[i]);
      }
    }
  }
  function railing(c: string, top: number) {
    spread(12, (x) => {
      box(x - 3, top, 7, 106 - top, c, '#875441');
      r(x - 2, top - 2, 5, 3, c);
    });
    for (const y of [top + 4, top + 12]) {
      r(0, y, 160, 4, '#9b6146');
      r(0, y, 160, 2, c);
    }
  }
  function arch(x: number, y: number, a: number, color: string, edge: string) {
    oval(x, y, a, a, edge);
    r(x - a, y, a * 2 + 1, 106 - y, edge);
    oval(x, y, a - 3, a - 3, color);
    r(x - a + 3, y, a * 2 - 5, 105 - y, color);
  }

  switch (week) {
    case 4:
      landscape('#9bdfed', '#78b4ae', '#a3d47e');
      railing('#ffd7a2', 89);
      garden(106, 14);
      break;
    case 5:
      panel('#376ca0', '#5c90b6', 10);
      for (let y = 0; y < 106; y += 10) r(0, y, 160, 1, '#5c90b6');
      box(97, 63, 43, 33, '#3876a4', '#b0efff');
      box(105, 76, 12, 19, '#3876a4', '#b0efff');
      box(122, 71, 11, 11, '#3876a4', '#b0efff');
      for (let i = 0; i < 24; i++) {
        r(94 + i, 63 - i * 0.7, 2, 1, IVORY);
        r(118 + i, 47 + i * 0.7, 2, 1, IVORY);
      }
      r(92, 97, 54, 1, '#b0efff');
      break;
    case 6:
      panel(active ? '#b86852' : '#554663', '#473657');
      hangingLights(40, '#362642');
      for (let j = 0; j < 3; j++) {
        const y = 64 + j * 9;
        r(54, y, 78, 3, '#352942');
        r(54 + ((phase * (j + 2)) % 63), y + 1, 5, 1, '#ffdc6a');
      }
      for (const x of [62, 100]) {
        oval(x, 80, active ? 12 : 8, active ? 12 : 8, '#ffbe632f');
        box(x - 4, 77, 9, 9, active || beat > 0 ? SUN : '#f58470');
        gleam(x, 81);
      }
      break;
    case 7:
      landscape('#efb784', '#be7879', '#8e6c72');
      for (let i = 0; i < 5; i++) {
        for (let x = (i % 2) * -10; x < 160; x += 20) {
          if (x > 58 && x < 100 && i >= 3) continue;
          box(x, 98 - 8 * i, 20, 8, i % 2 ? '#cf7451' : '#df8561', '#ffdbab');
          r(x + 2, 99 - i * 8, 14, 1, '#f9ad79');
        }
      }
      break;
    case 8:
      arch(34, 65, 24, '#ffe3a5', '#b47652');
      for (let j = 0; j < 10; j++) r(34 + j * 3, 75 + j * 3, 25, 4, '#fff9b95c');
      break;
    case 9:
      panel('#ffe4cc', '#e6a890', 18);
      spread(14, (x, i) => drawSprite(ctx, PROP_HEART, x, i % 2 ? 81 : 50));
      break;
    case 10:
      panel('#f6b5bf', '#db7a8c');
      arch(79, 67, 22, '#fff0d5', '#bc6f66');
      for (const x of [62, 86]) oval(x + 5, 62, 11, 10, '#fb919a');
      for (let j = 0; j < 17; j++) r(57 + j, 65 + j, 44 - 2 * j, 1, '#fb919a');
      break;
    case 11:
    case 19:
      landscape(week === 11 ? '#beede9' : '#e6d0ee', '#88bf94', '#519979');
      spread(6, (x) => r(x, 0, 3, 106, '#f4ecda'));
      r(0, 51, 160, 3, '#fff2ce');
      r(0, 83, 160, 3, '#fff2ce');
      garden(106, week === 11 ? 16 : 23);
      break;
    case 12:
      panel('#ffe8b9', '#f9d793', 16);
      curtains('#db6561', '#954656');
      stars('#ffc34c', '#ee9567');
      break;
    case 13:
      panel('#afe4cf', '#78c2aa', 24);
      for (let y = 41; y < 92; y += 15)
        spread(8, (x) => drawSprite(ctx, PROP_STAR, x + (y % 2 ? -4 : 4), y));
      r(0, 88, 160, 18, '#54978d');
      r(0, 90, 160, 2, '#96ccac');
      break;
    case 14:
      panel('#e9d7ef', '#cfafd4');
      arch(119, 70, 23, '#a3dae5', '#bc8858');
      for (let j = 0; j < 18; j++) r(104 + j, 95 - j * 2, 4, 2, '#fff9eb');
      stars('#fff', '#fff8ab');
      break;
    case 15:
      panel('#ceecea', '#9ccdc8', 10);
      for (let k = 0; k < 106; k += 10) r(0, k, 160, 1, '#9ccdc8');
      awning('#5a97c9', 37);
      box(98, 88, 62, 18, '#e6b378', '#8f674e');
      r(96, 88, 64, 3, '#fff8e8');
      break;
    case 16:
      panel('#9c5d4a', '#72463e', 6);
      spread(21, (x, i) => {
        const h = 8 + Math.sin(i * 0.87 + t * 3) * (active ? 7 : 4);
        r(x - 2, 104 - h, 5, h, hues[i % 6]);
      });
      hangingLights(38, '#623442');
      break;
    case 17:
      panel('#9992ca', '#8b7bba', 24);
      stars('#ffe8ce', '#ffe699');
      spread(11, (x, i) => oval(x, 98, 18, 11 + (i % 3) * 5, i % 2 ? IVORY : '#fae5ef'));
      break;
    case 18:
      panel('#e1ab83', '#c08158', 18);
      curtains('#eb8a6a', '#ae6258');
      hangingLights(38, '#895633', 10);
      r(0, 87, 160, 19, '#936558');
      spread(8, (x) => box(x - 8, 90, 16, 15, '#c68963', '#ac7156'));
      break;
    case 20:
      for (let x = 12; x < 160; x += 46) {
        r(x, 41, 3, 55, '#6cb8b2');
        r(x + 3, 41, 2, 55, '#fcffec');
      }
      r(0, 82, 160, 14, '#7acfc6');
      spread(16, (x, i) => box(x - 5, 80, 10, 8, i % 2 ? '#e9fcf9' : '#56b9bb', '#32929d'));
      break;
    case 21:
      panel('#a9dff0', '#7bcade', 13, 96);
      r(0, 76, 160, 20, '#569ab7');
      for (let j = 0; j < 4; j++)
        spread(18, (x, i) => r(x, 78 + 5 * j, 6, 3, (i + j) % 2 ? '#fff6b6' : '#ff8479'));
      hangingLights(39, '#336ca9');
      break;
    case 22:
      landscape('#83d9ee', '#5bbcca', '#f6d997', 96);
      for (const x of [10, 146]) {
        for (let i = 0; i < 17; i++)
          r(x + Math.sin(i * 0.1) * 6, 50 + i * 3, 4, 3, i % 2 ? '#b67948' : '#d08e56');
        for (let i = -3; i <= 3; i++) {
          for (let j = 0; j < 8; j++)
            r(
              x + i * j,
              48 - Math.sin(j * 0.44) * 8 + Math.abs(i * j) / 3,
              5,
              4,
              i % 2 ? '#56ae7c' : '#2b9475'
            );
        }
      }
      break;
    case 23:
      panel('#464879', '#524c88', 16, 96);
      stars('#fbe1ff', '#ffdc8a');
      spread(10, (x, i) => {
        const h = 13 + (active ? 34 : 14) * Math.abs(Math.sin(t * 3 + i * 0.83));
        r(x - 2, 96 - h, 5, h, '#71cfeb');
        r(x, 96 - h, 1, h, IVORY);
        oval(x, 95 - h, 3, 2, hues[i % 6]);
        gleam(x, 89 - h);
      });
      break;
    case 24:
      panel('#ffe29d', '#efb673', 12, 96);
      awning('#f58750', 39);
      box(95, 84, 65, 12, '#c57b53', '#824435');
      spread(7, (x, i) => {
        oval(x, 81, 5, 5, i % 2 ? '#fb8444' : '#ffb42c');
        r(x + 1, 75, 4, 2, '#78a45a');
        r(x - 3, 79, 2, 2, IVORY);
      });
      break;
    case 25:
      landscape('#c7e7c1', '#6cb1a1', '#65ad7a', 96);
      oval(75, 95, 48, 10, '#487f56');
      oval(75, 93, 47, 8, '#9ece65');
      spread(12, (x, i) => {
        let h = 9 + ((i * 7) % 14);
        r(x, 95 - h, 2, h, '#3c8254');
        r(x, 93 - h, 2, 6, '#bd6436');
        r(x - 2, 99 - h, 2, 7, '#83bc52');
      });
      break;
    case 26:
      landscape('#81ccfa', '#8adabe', '#66bdc4', 96);
      rainbow(93, 77);
      for (const x of [0, 33, 79, 124, 157]) r(x, 10, 2, 86, '#ffffff8a');
      r(0, 51, 160, 3, '#fffef886');
      stars(IVORY, '#fff');
      break;
    case 27:
      panel('#9e91db', '#8273bb', 22, 96);
      curtains('#72529e', '#58427e');
      for (let i = 0; i < 3; i++) {
        const h = i === 1 ? 20 : 10;
        box(47 + 22 * i, 96 - h, 22, h, i === 1 ? SUN : IVORY, '#9c623f');
      }
      stars('#ffdc8a', '#ffe7e7');
      break;
    case 28:
    case 30:
    case 39:
      panel(week === 28 ? '#404268' : week === 30 ? '#564583' : '#335579', '#363453', 35);
      stars('#fff0b0', '#fffac0', 86);
      if (week === 28) {
        for (let i = 0; i < 40; i++) {
          r(i * 2, 73 - i, 3, 6, '#956052');
          r(157 - i * 2, 73 - i, 3, 6, '#956052');
        }
        r(0, 86, 160, 20, '#825450');
        hangingLights(40, '#ac755c');
      } else if (week === 30) {
        oval(56, 60, 21, 21, '#ac6744');
        oval(56, 60, 19, 19, '#ffce5f');
        oval(56, 60, 17, 17, '#ffecbb');
        for (let j = 0; j < 12; j++)
          r(
            55 + 15 * Math.sin((j * Math.PI) / 6),
            59 + 15 * Math.cos((j * Math.PI) / 6),
            2,
            2,
            '#b07144'
          );
      } else {
        spread(8, (x, i) => {
          const top = 70 + ((i * 11) % 22);
          r(x - 10, top, 20, 106 - top, '#273d5f');
          for (let j = 0; j < 3; j++) r(x - 5 + j * 4, top + 4, 2, 4, '#ffcb67');
        });
      }
      break;
    case 29:
      panel('#ffc886', '#e4a469', 16);
      spread(10, (x, i) => {
        box(x - 8, 85, 16, 21, i % 2 ? '#6bb8be' : '#68c9a4', '#478487');
        r(x - 3, 80, 6, 8, i % 2 ? '#6bb8be' : '#68c9a4');
      });
      break;
    case 31:
      landscape('#83cbe9', '#74ad75', '#acd661');
      railing('#fff3cb', 85);
      break;
    case 32:
      panel('#c0b3a0', '#ae9589', 20);
      for (const x of [12, 83, 120]) {
        box(x, 80, 29, 26, '#d9a668', '#875646');
        r(x + 12, 81, 5, 12, '#ffe4ad');
        r(x + 3, 96, 10, 6, IVORY);
        r(x + 4, 97, 7, 1, '#a98373');
      }
      break;
    case 33:
      landscape('#a8dce4', '#8cc494', '#65b4ac');
      r(0, 78, 160, 28, '#d1975e');
      spread(10, (x, i) => {
        const y = i % 3 === 0 ? 56 : 72;
        box(x - 8, y, 17, 107 - y, '#d59961', '#946449');
        r(x - 6, y + 2, 13, 4, '#f6c583');
        r(x - 2, y + 10, 4, 8, '#8d5a49');
      });
      arch(79, 93, 17, '#866048', '#f4bf75');
      break;
    case 34:
      panel('#ebcfbf', '#ab7965', 40);
      spread(4, (x, i) => {
        r(x - 17, 50, 34, 2, '#995a4c');
        for (let j = -1; j < 2; j++) {
          const left = x + j * 11,
            c = hues[(i + j + 1) % 6];
          r(left, 51, 1, 6, INK);
          box(left - 5, 56, 11, 8, c);
          box(left - 4, 61, 9, 14, c);
          r(left - 3, 60, 7, 5, c);
          r(left - 1, 57, 3, 3, IVORY);
        }
        box(x - 17, 80, 34, 24, '#bc8065', '#814a42');
        r(x - 3, 85, 6, 2, IVORY);
      });
      break;
    case 35:
      panel('#efb6ad', '#dc897d');
      awning('#d65d68', 34);
      for (const x of [13, 87, 131]) {
        box(x, 84, 24, 22, '#67b19f');
        r(x + 10, 84, 4, 22, SUN);
        r(x, 91, 24, 4, SUN);
        oval(x + 7, 81, 6, 4, SUN);
        oval(x + 16, 81, 6, 4, SUN);
      }
      break;
    case 36:
      panel('#badad3', '#85b2aa', 20);
      arch(138, 63, 20, '#eaa960', '#8e563e');
      box(16, 84, 61, 19, '#a76250');
      r(12, 95, 69, 6, '#e99e58');
      r(21, 102, 4, 5, INK);
      r(68, 102, 4, 5, INK);
      break;
    case 37:
    case 38:
      panel(week === 37 ? '#efc397' : '#ead9b9', week === 37 ? '#e3a582' : '#c4b291', 26);
      if (week === 37) curtains('#b84364', '#842f57');
      else {
        hangingLights(39, '#874e4a');
        spread(6, (x) => {
          r(x, 86, 2, 20, '#b88655');
          oval(x + 1, 86, 3, 3, SUN);
        });
      }
      break;
    case 40:
      landscape('#96dbeb', '#87c99a', '#acd670');
      garden(106, 25);
      hangingLights(38, '#875448');
      r(49, 65, 2, 41, '#734333');
      r(51, 65, 14, 9, '#ee5a57');
      gleam(58, 69);
      break;
  }
  // Preserve the view through the middle of the room. The side panels are
  // opaque, while the wall pattern sits behind all weekly gifts and windows.
  const paper = paperId ? findItem(paperId) : undefined;
  if (paper?.shelf === 'paper') {
    ctx.save();
    ctx.globalAlpha = 0.23;
    drawPaper(ctx, paper, 0, 42, 160, 64,t);
    ctx.restore();
    drawPaper(ctx, paper, 0, 4, 160, 38,t);
    for (const x of [0, 143]) drawPaper(ctx, paper, x, 42, 17, 64,t);
    for (const x of [16, 142]) {
      r(x, 42, 2, 64, '#63403e88');
      r(x, 42, 1, 64, '#ffffff8a');
    }
  }
}

export function drawGround(ctx: Ctx, w: number, t: number) {
  const { rect: r, oval, gleam } = brush(ctx);
  if (w === 9 || w === 17 || w === 38) {
    const rug = w === 9 ? '#df8d73' : w === 17 ? '#ae95cb' : '#ad394c';
    oval(80, 123, 75, 15, rug);
    oval(80, 123, 71, 13, w === 38 ? SUN : IVORY);
    oval(80, 123, 68, 11, rug);
    for (let x = 20; x < 150; x += 15) gleam(x, 123, IVORY);
  } else if (w === 29) {
    for (let i = 0; i < 8; i++) {
      r(i * 20, 106, 20, 38, hues[i % 6]);
      r(i * 20 + 18, 117, 6, 6, hues[i % 6]);
    }
  } else if (w === 21 || w === 25 || w === 26) {
    for (let i = 0; i < 10; i++) {
      const x = i * 16 + 6,
        y = 122 + Math.round(Math.sin(3 * t + i) * 2);
      if (w === 21) {
        r(x, y, 16, 1, '#fff');
        oval(x, y, 4, 3, i % 2 ? '#ff8b6d' : '#fff7cd');
      } else if (w === 25 && (i < 3 || i > 6)) {
        oval(x, y, 7, 3, '#349973');
        oval(x, y - 1, 6, 2, '#8fd96f');
        if (i % 2) oval(x, y - 3, 3, 2, '#ff9eb6');
      } else if (w === 26) {
        r(x, y - 9, 12, 2, hues[i % 6]);
        r(x - 4, y, 10, 2, hues[i % 6]);
      }
    }
  } else if (w === 39 || w === 40) {
    r(126, 62, 24, 44, w === 40 ? '#fff7bc' : '#99d7e0');
    for (let i = 0; i < 38; i++) r(124 - i * 2, 106 + i, 27 + i, 1, w === 39 ? '#ffe9999e' : '#fff7cd');
    for (let i = 0; i < 9; i++) gleam(132 + ((i * 7) % 16), 102 - ((i * 11 + t * 7) % 38), '#fff');
  }
}
