import type { Reward } from '../../data/collection';
import { drawCollectible } from '../../pixel/collectionArt';
import { drawHiResBaby } from '../../pixel/babyHiRes';
import { drawGameTile } from './GameTileArt';
import type { MiniGameResult } from './types';

export interface RecordCard {
  result: MiniGameResult;
  reward: Reward;
  title: string;
  best: number;
}

// Draw only the result. No room photo, chat, pregnancy data or page controls enter the PNG.
export function resultImage({ result, reward, title, best }: RecordCard) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const ink = '#533625';
  const brown = '#805738';
  const green = '#21644e';
  const width = 360;
  const scale = 3;
  const font = (size: number, weight = 700) =>
    weight + ' ' + size + 'px "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';

  // Measure before sizing the canvas so long runs, bonuses and every new gift fit.
  const wrap = (text: string, size: number, limit = 312) => {
    ctx.font = font(size);
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (line && ctx.measureText(next).width > limit) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };
  const headline = wrap(result.summaryText, 21);
  const details = wrap(result.detail ?? '', 14);
  const prizes = [
    ...(reward.recordCoins ? ['신기록 보너스 ' + reward.recordCoins + '코인 포함'] : []),
    ...(reward.duplicateCoins ? ['중복 인형 보너스 ' + reward.duplicateCoins + '코인 포함'] : []),
    ...wrap(reward.discoveries.length ? '새 물고기 · ' + reward.discoveries.join(', ') : '', 13),
  ];
  const quote = wrap('“' + result.bokjjyuReaction + '”', 14, 245);
  const footer = Math.max(64, quote.length * 21 + 20);
  const height =
    225 +
    headline.length * 30 +
    details.length * 21 +
    prizes.length * 20 +
    reward.unlocked.length * 42 +
    footer;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;
  ctx.textBaseline = 'middle';
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    limit = 316,
    left = false
  ) => {
    ctx.font = font(size);
    ctx.fillStyle = color;
    ctx.textAlign = left ? 'left' : 'center';
    ctx.fillText(value, x, y, limit);
  };
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  rect(0, 0, width, height, ink);
  rect(3, 3, 354, height - 6, '#ffedc6');
  rect(9, 9, 342, height - 18, '#fffaf0');
  for (const x of [6, 351]) for (let y = 13; y < height - 13; y += 9) rect(x, y, 2, 4, '#d99a5b');
  rect(9, 9, 342, 69, '#ffe5a5');
  rect(9, 78, 342, 2, ink);
  text('복쮸 하우스  ·  오락실', 24, 30, 13, brown, 164, true);
  text(title, 24, 55, 21, ink, 170, true);
  ctx.save();
  ctx.translate(207, 9);
  ctx.scale(1.5, 1.5);
  drawGameTile(ctx, result.gameId);
  ctx.restore();
  rect(30, 94, 107, 26, reward.record ? '#ffd25d' : '#c6eddb');
  text(reward.record ? '★ 새 기록!' : '한 판 완료', 83, 107, 14);
  text('최고 기록  ' + best + result.scoreUnit, 235, 107, 15, green, 177);

  let y = 130;
  for (const line of headline) {
    text(line, 180, y + 15, 21);
    y += 30;
  }
  for (const line of details) {
    text(line, 180, y + 11, 14, brown);
    y += 21;
  }
  y += 10;
  rect(20, y, 320, 38, '#ffefc0');
  const labels = [
    '코인 +' + reward.coins,
    '하트 +' + result.heartsEarned,
    '영양 +' + result.nutritionEarned + '%',
  ];
  labels.forEach((label, i) => {
    if (i > 0) rect(20 + i * 107, y + 9, 1, 20, '#e6c28b');
    text(label, 73 + i * 107, y + 19, 15, [brown, '#a2394c', green][i], 98);
  });
  y += 45;
  for (const line of prizes) {
    text(line, 180, y + 10, 13, brown);
    y += 20;
  }
  const icon = document.createElement('canvas');
  icon.width = icon.height = 48;
  for (const item of reward.unlocked) {
    drawCollectible(icon.getContext('2d')!, item);
    rect(20, y + 2, 320, 38, '#ddf4dd');
    ctx.drawImage(icon, 40, y + 3, 36, 36);
    text('새 선물  ·  ' + item.name, 86, y + 21, 15, green, 242, true);
    y += 42;
  }
  y += 7;
  for (let x = 20; x < 340; x += 8) rect(x, y, 4, 1, '#d6ac7c');
  const cy = y + footer / 2 + 1;
  drawHiResBaby(ctx, 29, Math.round(cy) + 20, 1, 'idle', 'happy', 'happy', false);
  quote.forEach((line, i) => text(line, 76, cy + (i - (quote.length - 1) / 2) * 21, 14, ink, 245, true));
  return canvas;
}
