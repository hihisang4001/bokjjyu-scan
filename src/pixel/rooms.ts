import type { StageId } from '../types';
import {
  BASE_PALETTE,
  PROP_BOX,
  PROP_CAKE,
  PROP_DUCK,
  PROP_HEART,
  PROP_MILK_BOTTLE,
  PROP_MOON,
  PROP_NOTE,
  PROP_PLANT,
  PROP_STAR,
  PROP_SUITCASE,
  drawSprite,
} from './sprites';

export const PIXEL_W = 160;
export const PIXEL_H = 144;
export const ROOM_FLOOR_Y = 106;

function drawWoodFloor(
  ctx: CanvasRenderingContext2D,
  topY: number,
  main: string,
  line: string,
  dark: string
) {
  ctx.fillStyle = main;
  ctx.fillRect(0, topY, PIXEL_W, PIXEL_H - topY);

  ctx.fillStyle = dark;
  ctx.fillRect(0, topY, PIXEL_W, 2);
  ctx.fillStyle = line;
  ctx.fillRect(0, topY + 2, PIXEL_W, 1);

  let rowIdx = 0;
  for (let y = topY + 8; y < PIXEL_H; y += 7) {
    ctx.fillStyle = line;
    ctx.fillRect(0, y, PIXEL_W, 1);
    const offset = (rowIdx % 2) * 18;
    for (let x = offset; x < PIXEL_W; x += 36) {
      ctx.fillStyle = dark;
      ctx.fillRect(x, y - 6, 1, 6);
    }
    rowIdx++;
  }
}

function drawBrickWall(
  ctx: CanvasRenderingContext2D,
  bottomY: number,
  bg: string,
  brick: string,
  mortar: string
) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, PIXEL_W, bottomY);

  for (let row = 0; row * 8 < bottomY; row++) {
    const y = row * 8;
    ctx.fillStyle = mortar;
    ctx.fillRect(0, y + 7, PIXEL_W, 1);
    const offset = (row % 2) * 9;
    for (let x = -offset; x < PIXEL_W; x += 18) {
      ctx.fillStyle = brick;
      ctx.fillRect(x + 1, y + 1, 16, 6);
      ctx.fillStyle = mortar;
      ctx.fillRect(x, y, 1, 8);
    }
  }
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isNight: boolean,
  t: number,
  rainbowOut = false
) {
  ctx.fillStyle = '#5C4033';
  ctx.fillRect(x, y, 28, 26);
  ctx.fillStyle = '#C88E58';
  ctx.fillRect(x + 1, y + 1, 26, 24);
  ctx.fillStyle = isNight ? '#2B3457' : '#FFF1C9';
  ctx.fillRect(x + 3, y + 3, 22, 20);

  if (isNight) {
    drawSprite(ctx, PROP_MOON, x + 13, y + 5, BASE_PALETTE);
    if (Math.floor(t * 2) % 2 === 0) {
      ctx.fillStyle = '#FFF7C2';
      ctx.fillRect(x + 6, y + 7, 1, 1);
      ctx.fillRect(x + 8, y + 14, 1, 1);
    }
  } else if (rainbowOut) {
    // 26주~ 창밖 무지개 햇살!
    ctx.fillStyle = '#FF8E9B';
    ctx.fillRect(x + 4, y + 7, 20, 2);
    ctx.fillStyle = '#F7C63E';
    ctx.fillRect(x + 4, y + 9, 20, 2);
    ctx.fillStyle = '#66D1B0';
    ctx.fillRect(x + 4, y + 11, 20, 2);
    ctx.fillStyle = '#FFFCE8';
    ctx.fillRect(x + 17, y + 4, 5, 5);
  } else {
    ctx.fillStyle = '#FFFCE8';
    ctx.fillRect(x + 5, y + 5, 5, 16);
    ctx.fillRect(x + 12, y + 5, 2, 16);
  }

  ctx.fillStyle = '#A67243';
  ctx.fillRect(x + 13, y + 3, 2, 20);
  ctx.fillRect(x + 3, y + 12, 22, 2);

  ctx.fillStyle = '#5C4033';
  ctx.fillRect(x - 2, y + 25, 32, 3);
  ctx.fillStyle = '#E0AA72';
  ctx.fillRect(x - 1, y + 26, 30, 1);
}

function drawGarland(ctx: CanvasRenderingContext2D, y: number, colors: string[]) {
  ctx.fillStyle = '#7A543E';
  for (let x = 8; x < PIXEL_W - 8; x += 2) {
    const sag = Math.round(Math.sin(((x - 8) / (PIXEL_W - 16)) * Math.PI) * 5);
    ctx.fillRect(x, y + sag, 2, 1);
  }
  let idx = 0;
  for (let x = 16; x < PIXEL_W - 16; x += 14) {
    const sag = Math.round(Math.sin(((x - 8) / (PIXEL_W - 16)) * Math.PI) * 5);
    ctx.fillStyle = colors[idx % colors.length];
    ctx.fillRect(x, y + sag + 1, 7, 3);
    ctx.fillRect(x + 1, y + sag + 4, 5, 2);
    ctx.fillRect(x + 3, y + sag + 6, 1, 1);
    idx++;
  }
}

function drawCeilingTrim(ctx: CanvasRenderingContext2D, main: string, dark: string) {
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, PIXEL_W, 4);
  ctx.fillStyle = main;
  ctx.fillRect(0, 1, PIXEL_W, 2);
}

/**
 * 4~40주 매주 1개씩 도트 가구·아이템이 실제로 추가·누적되는 16비트 픽셀 방!
 * (160x144 확장 캔버스: 상단 0~44px은 말풍선이 자연스럽게 뜨는 여유 윗벽)
 */
export function drawPixelRoom(
  ctx: CanvasRenderingContext2D,
  week: number,
  stage: StageId,
  t: number,
  isNightMode: boolean
): void {
  const floorY = ROOM_FLOOR_Y; // 106
  const W = 34; // 벽·바닥 경계 가구 세로 오프셋 (72 -> 106)
  const F = 36; // 바닥 중앙 러그·매트·신발 세로 오프셋 (88 -> 124)

  switch (stage) {
    case 1: {
      // ===== 1단계 (4~7주): 기초 토목공사장 =====
      drawBrickWall(ctx, floorY, '#F5DEC4', '#EBC9A6', '#D9B18A');

      // 천장 보 & 좌우 비계 기둥
      ctx.fillStyle = '#7A4E31';
      ctx.fillRect(0, 0, PIXEL_W, 6);
      ctx.fillStyle = '#A66E45';
      ctx.fillRect(0, 2, PIXEL_W, 2);
      ctx.fillStyle = '#8C5938';
      ctx.fillRect(0, 6, 4, floorY - 6);
      ctx.fillRect(PIXEL_W - 5, 6, 5, floorY - 6);
      ctx.fillStyle = '#B57B50';
      ctx.fillRect(1, 6, 2, floorY - 6);
      ctx.fillRect(PIXEL_W - 4, 6, 2, floorY - 6);

      drawWoodFloor(ctx, floorY, '#D7A876', '#BD8A59', '#7A4E31');

      // [4주~] 🚩 부지 계약 빨간 깃발
      ctx.fillStyle = '#361F17';
      ctx.fillRect(114, 52 + W, 2, 21);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(116, 53 + W, 10, 6);
      ctx.fillStyle = '#FFF5B3';
      ctx.fillRect(118, 55 + W, 4, 2);

      // [5주~] 💡 공사 안전 띠 + 길게 내려온 작업등 + 설계도 작업대
      if (week >= 5) {
        for (let x = 0; x < PIXEL_W; x += 8) {
          ctx.fillStyle = (x / 8) % 2 === 0 ? '#F5C23B' : '#5C4033';
          ctx.fillRect(x, 6, 8, 3);
        }

        const sway = Math.round(Math.sin(t * 1.8) * 1.5);
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(80 + sway, 9, 1, 41);
        ctx.fillStyle = '#F5C23B';
        ctx.fillRect(76 + sway, 50, 9, 4);
        ctx.fillStyle = '#FFF6B8';
        ctx.fillRect(78 + sway, 54, 5, 3);
        ctx.fillStyle = 'rgba(255, 240, 165, 0.16)';
        ctx.fillRect(66 + sway, 57, 29, 16);

        // 왼쪽 설계도 작업대
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(15, 58 + W, 28, 16);
        ctx.fillStyle = '#C88E58';
        ctx.fillRect(16, 59 + W, 26, 4);
        ctx.fillStyle = '#9E683B';
        ctx.fillRect(17, 63 + W, 3, 11);
        ctx.fillRect(38, 63 + W, 3, 11);
        ctx.fillStyle = '#6CC5B0';
        ctx.fillRect(19, 55 + W, 20, 4);
        ctx.fillStyle = '#FFF8EB';
        ctx.fillRect(21, 56 + W, 10, 1);
        ctx.fillRect(24, 57 + W, 12, 1);
      }

      // [6주~] ❤️‍🔥 두근두근 심장 발전소 (오른쪽 벽에 맥박 뛰며 반짝임!)
      if (week >= 6) {
        const beat = Math.floor(t * 3.4) % 2 === 0;
        ctx.fillStyle = '#361F17';
        ctx.fillRect(120, 26 + W, 22, 18);
        ctx.fillStyle = '#6B625A';
        ctx.fillRect(121, 27 + W, 20, 16);
        ctx.fillStyle = '#2A1D18';
        ctx.fillRect(123, 29 + W, 16, 12);
        // 두근거리는 빨간 하트 발전 코어!
        drawSprite(ctx, PROP_HEART, 127, (beat ? 31 : 32) + W, BASE_PALETTE);
        // 발전기 상단 노란 번개 램프
        ctx.fillStyle = beat ? '#F7C63E' : '#FF7E72';
        ctx.fillRect(129, 24 + W, 4, 2);
      }

      // [7주~] 🧱 벽돌 더미 + 노란 안전 고깔(라바콘)
      if (week >= 7) {
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(124, 60 + W, 26, 13);
        ctx.fillStyle = '#E0866B';
        ctx.fillRect(125, 67 + W, 11, 5);
        ctx.fillRect(137, 67 + W, 12, 5);
        ctx.fillRect(130, 61 + W, 12, 5);
        ctx.fillStyle = '#F5C23B';
        ctx.fillRect(132, 56 + W, 11, 4);

        // 노란 안전 콘
        ctx.fillStyle = '#361F17';
        ctx.fillRect(45, 71 + W, 9, 3);
        ctx.fillRect(47, 65 + W, 5, 6);
        ctx.fillStyle = '#FF8A5B';
        ctx.fillRect(46, 72 + W, 7, 1);
        ctx.fillRect(48, 66 + W, 3, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(48, 68 + W, 3, 1);
      }
      break;
    }

    case 2: {
      // ===== 2단계 (8~12주): 아늑한 벽돌방 =====
      drawBrickWall(ctx, floorY, '#FAEAD2', '#F4DFC2', '#E5CBB0');
      drawCeilingTrim(ctx, '#D7A876', '#8C5938');

      // [8주~] 🪟 햇살 창문
      drawWindow(ctx, 20, 22 + W, isNightMode, t);
      drawWoodFloor(ctx, floorY, '#E0B584', '#C79868', '#7A4E31');

      // [9주~] 🧶 폭신한 타원 도트 러그
      if (week >= 9) {
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(52, 81 + F, 56, 14);
        ctx.fillStyle = '#FFF4CC';
        ctx.fillRect(56, 83 + F, 48, 10);
        ctx.fillStyle = '#FF9E8A';
        ctx.fillRect(62, 85 + F, 36, 6);
      }

      // [10주~] 🖼️ 벽면 하트 액자
      if (week >= 10) {
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(118, 24 + W, 22, 18);
        ctx.fillStyle = '#FFF8EB';
        ctx.fillRect(120, 26 + W, 18, 14);
        drawSprite(ctx, PROP_HEART, 125, 29 + W, BASE_PALETTE);
      }

      // [11주~] 🧰 빨간 공구함 + 창턱 미니 화분
      if (week >= 11) {
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(122, 60 + W, 22, 13);
        ctx.fillStyle = '#D96B5A';
        ctx.fillRect(123, 61 + W, 20, 11);
        ctx.fillStyle = '#F5C23B';
        ctx.fillRect(130, 64 + W, 6, 3);

        // 창턱 위 작은 다육이 화분
        ctx.fillStyle = '#361F17';
        ctx.fillRect(23, 42 + W, 7, 5);
        ctx.fillStyle = '#C88E58';
        ctx.fillRect(24, 43 + W, 5, 3);
        ctx.fillStyle = '#66D1B0';
        ctx.fillRect(24, 40 + W, 5, 2);
      }

      // [12주~] 🏆 축하 가랜드 & 초기 완공 황금 트로피!
      if (week >= 12) {
        drawGarland(ctx, 41, ['#FF8E9B', '#F5C23B', '#7EE0C3']);
        // 왼쪽 바닥 황금 트로피
        ctx.fillStyle = '#361F17';
        ctx.fillRect(18, 69 + W, 10, 4);
        ctx.fillRect(22, 66 + W, 2, 3);
        ctx.fillRect(19, 59 + W, 8, 7);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(20, 60 + W, 6, 5);
        ctx.fillStyle = '#FFF5B3';
        ctx.fillRect(21, 61 + W, 2, 3);
        ctx.fillStyle = '#C88E58';
        ctx.fillRect(19, 70 + W, 8, 2);
      }
      break;
    }

    case 3: {
      // ===== 3단계 (13~19주): 평수 확장 & 인테리어방 =====
      // [13주~] 🎨 별무늬 벽지 & 민트 페인트통
      ctx.fillStyle = '#FFF5E1';
      ctx.fillRect(0, 0, PIXEL_W, floorY);
      ctx.fillStyle = '#F2DCB3';
      for (let y = 10; y < 84; y += 14) {
        for (let x = 10; x < PIXEL_W; x += 20) {
          ctx.fillRect(x, y, 2, 2);
          ctx.fillRect(x + 10, y + 7, 1, 1);
        }
      }
      drawCeilingTrim(ctx, '#E5C69C', '#A67C52');
      ctx.fillStyle = '#E8D3B5';
      ctx.fillRect(0, 52 + W, PIXEL_W, 20);
      ctx.fillStyle = '#C9AE8B';
      ctx.fillRect(0, 51 + W, PIXEL_W, 2);

      drawWindow(ctx, 20, 18 + W, isNightMode, t);
      drawWoodFloor(ctx, floorY, '#DFB88C', '#C99F72', '#7A4E31');

      ctx.fillStyle = '#5C4033';
      ctx.fillRect(16, 61 + W, 13, 12);
      ctx.fillStyle = '#7EE0C3';
      ctx.fillRect(17, 62 + W, 11, 10);
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(17, 62 + W, 11, 3);

      // [14주~] 🪞 반짝이는 둥근 벽거울
      if (week >= 14) {
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(104, 20 + W, 18, 18);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(105, 21 + W, 16, 16);
        ctx.fillStyle = '#D9F4FA';
        ctx.fillRect(107, 23 + W, 12, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(109, 25 + W, 3, 8);
        ctx.fillRect(113, 25 + W, 1, 5);
      }

      // [15주~] 🥛 칼슘 우유 미니 선반
      if (week >= 15) {
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(126, 46 + W, 22, 4);
        ctx.fillStyle = '#C88E58';
        ctx.fillRect(127, 47 + W, 20, 2);
        drawSprite(ctx, PROP_MILK_BOTTLE, 133, 36 + W, BASE_PALETTE);
      }

      // [16주~] 🔊 음표 청음 스피커 (음표가 둥둥!)
      if (week >= 16) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(34, 57 + W, 13, 16);
        ctx.fillStyle = '#847B72';
        ctx.fillRect(35, 58 + W, 11, 14);
        ctx.fillStyle = '#361F17';
        ctx.fillRect(38, 60 + W, 5, 5);
        ctx.fillRect(37, 66 + W, 7, 5);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(39, 61 + W, 3, 3);
        const ny = Math.round(Math.sin(t * 3.5) * 2);
        drawSprite(ctx, PROP_NOTE, 36, 47 + W + ny, BASE_PALETTE);
      }

      // [17주~] 🛋️ 포근한 솜 빈백 쿠션
      if (week >= 17) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(16, 78 + F, 18, 10);
        ctx.fillStyle = '#FFF4CC';
        ctx.fillRect(17, 79 + F, 16, 8);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(19, 81 + F, 12, 3);
      }

      // [18주~] 🧸 귀여운 갈색 애착 곰인형!
      if (week >= 18) {
        const bx = 122;
        const by = 61 + W;
        ctx.fillStyle = '#361F17';
        ctx.fillRect(bx + 1, by, 3, 3);
        ctx.fillRect(bx + 8, by, 3, 3);
        ctx.fillRect(bx + 2, by + 1, 8, 7);
        ctx.fillRect(bx + 1, by + 7, 10, 6);
        ctx.fillStyle = '#B57B50';
        ctx.fillRect(bx + 3, by + 2, 6, 5);
        ctx.fillRect(bx + 2, by + 8, 8, 4);
        ctx.fillStyle = '#F2D0A9';
        ctx.fillRect(bx + 4, by + 5, 4, 2);
        ctx.fillRect(bx + 4, by + 9, 4, 2);
        ctx.fillStyle = '#1E110E';
        ctx.fillRect(bx + 4, by + 3, 1, 1);
        ctx.fillRect(bx + 7, by + 3, 1, 1);
      }

      // [19주~] 🌷 창턱 튤립 꽃병 & 초록 화분
      if (week >= 19) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(24, 39 + W, 6, 4);
        ctx.fillStyle = '#7AC7E8';
        ctx.fillRect(25, 40 + W, 4, 2);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(25, 36 + W, 2, 3);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(28, 37 + W, 2, 2);
        drawSprite(ctx, PROP_PLANT, 136, 63 + W, BASE_PALETTE);
      }
      break;
    }

    case 4: {
      // ===== 4단계 (20~27주): 뱃속 실내 수영장 =====
      const poolWallBottom = 62 + W; // 96
      ctx.fillStyle = '#E6F9F3';
      ctx.fillRect(0, 0, PIXEL_W, poolWallBottom);
      ctx.fillStyle = '#C8EFE4';
      for (let y = 0; y < poolWallBottom; y += 10) ctx.fillRect(0, y, PIXEL_W, 1);
      for (let x = 0; x < PIXEL_W; x += 12) ctx.fillRect(x, 0, 1, poolWallBottom);
      drawCeilingTrim(ctx, '#A5E3D4', '#52A89C');

      // [26주~] 창밖 무지개 햇살!
      drawWindow(ctx, 118, 18 + W, isNightMode, t, week >= 26);

      // 수영장 데크
      ctx.fillStyle = '#FFF6E3';
      ctx.fillRect(0, poolWallBottom, PIXEL_W, 7);
      ctx.fillStyle = '#C9B89E';
      ctx.fillRect(0, poolWallBottom, PIXEL_W, 1);
      ctx.fillRect(0, poolWallBottom + 6, PIXEL_W, 1);

      // 에메랄드 물결
      const waterTop = poolWallBottom + 7; // 103
      ctx.fillStyle = '#6BD4C8';
      ctx.fillRect(0, waterTop, PIXEL_W, PIXEL_H - waterTop);
      ctx.fillStyle = '#52B8B0';
      ctx.fillRect(0, waterTop + 19, PIXEL_W, PIXEL_H - (waterTop + 19));

      const waveShift = Math.floor(t * 10) % 16;
      ctx.fillStyle = '#B8F7EE';
      for (let x = -16; x < PIXEL_W + 16; x += 16) {
        ctx.fillRect(x + waveShift, waterTop + 5, 7, 1);
        ctx.fillRect(x - waveShift + 8, waterTop + 15, 6, 1);
        ctx.fillRect(x + waveShift + 4, waterTop + 27, 8, 1);
        ctx.fillRect(x - waveShift + 2, waterTop + 36, 7, 1);
      }

      // [20주~] 🦆 노란 오리 1호
      const duckY = waterTop + 2 + Math.round(Math.sin(t * 2.6) * 1.5);
      drawSprite(ctx, PROP_DUCK, 16, duckY, BASE_PALETTE);

      // [21주~] 🏖️ 물 위 알록달록 비치볼!
      if (week >= 21) {
        const ballY = waterTop + 7 + Math.round(Math.sin(t * 3 + 1) * 1.5);
        ctx.fillStyle = '#361F17';
        ctx.fillRect(130, ballY, 10, 10);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(131, ballY + 1, 4, 4);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(135, ballY + 1, 4, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(131, ballY + 5, 4, 4);
        ctx.fillStyle = '#7AC7E8';
        ctx.fillRect(135, ballY + 5, 4, 4);
      }

      // [22주~] ⛱️ 풀사이드 줄무늬 미니 파라솔!
      if (week >= 22) {
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(25, 48 + W, 2, 18);
        ctx.fillStyle = '#361F17';
        ctx.fillRect(14, 41 + W, 24, 8);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(15, 42 + W, 6, 6);
        ctx.fillRect(27, 42 + W, 6, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(21, 42 + W, 6, 6);
        ctx.fillRect(33, 42 + W, 4, 6);
      }

      // [23주~] 📻 민트 수영장 라디오 + 음표!
      if (week >= 23) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(66, 30 + W, 20, 12);
        ctx.fillStyle = '#66D1B0';
        ctx.fillRect(67, 31 + W, 18, 10);
        ctx.fillStyle = '#361F17';
        ctx.fillRect(69, 34 + W, 6, 5);
        ctx.fillStyle = '#FFF5B3';
        ctx.fillRect(77, 34 + W, 6, 3);
        const rn = Math.round(Math.sin(t * 3.2) * 2);
        drawSprite(ctx, PROP_NOTE, 87, 24 + W + rn, BASE_PALETTE);
      }

      // [24주~] 🧃 풀사이드 달콤 과일 주스 컵
      if (week >= 24) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(138, 56 + W, 8, 9);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(139, 58 + W, 6, 6);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(143, 52 + W, 2, 4); // 빨대
      }

      // [25주~] 🐤 쪼꼬미 아기 오리 2호 합류!
      if (week >= 25) {
        const babyDuckY = waterTop + 6 + Math.round(Math.sin(t * 2.6 + 1.2) * 1.5);
        ctx.fillStyle = '#361F17';
        ctx.fillRect(31, babyDuckY, 8, 6);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(32, babyDuckY + 1, 6, 4);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(38, babyDuckY + 2, 2, 2);
      }

      // [27주~] 🏅 중기 졸업 가랜드 & 금별 메달!
      if (week >= 27) {
        drawGarland(ctx, 40, ['#F5C23B', '#FF8E9B', '#7AC7E8', '#6ED4B5']);
        drawSprite(ctx, PROP_STAR, 52, 24 + W, BASE_PALETTE);
      }
      break;
    }

    case 5: {
      // ===== 5단계 (28~35주): 트레이닝 & 짐 싸기방 =====
      ctx.fillStyle = '#FFF4DC';
      ctx.fillRect(0, 0, PIXEL_W, floorY);
      ctx.fillStyle = '#F2DFBA';
      for (let x = 0; x < PIXEL_W; x += 16) {
        ctx.fillRect(x, 0, 8, floorY);
      }
      drawCeilingTrim(ctx, '#E0B584', '#8C5938');

      drawWindow(ctx, 18, 22 + W, isNightMode, t);
      drawWoodFloor(ctx, floorY, '#DDA874', '#C48F5C', '#7A4E31');
      drawSprite(ctx, PROP_PLANT, 10, 64 + W, BASE_PALETTE);

      // [28주~] 🌙 천장에서 길게 내려오는 초승달·별 꿈 모빌!
      const mobSway = Math.round(Math.sin(t * 2) * 2);
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(80, 4, 1, 44);
      ctx.fillRect(68 + mobSway, 48, 25, 2);
      drawSprite(ctx, PROP_MOON, 76 + mobSway, 50, BASE_PALETTE);
      drawSprite(ctx, PROP_STAR, 65 + mobSway, 52, BASE_PALETTE);
      drawSprite(ctx, PROP_STAR, 89 + mobSway, 52, BASE_PALETTE);

      // [29주~] 🤸 민트 놀이 매트 & 노란 미니 아령
      if (week >= 29) {
        ctx.fillStyle = '#7EE0C3';
        ctx.fillRect(46, 80 + F, 68, 16);
        ctx.fillStyle = '#B8F2DF';
        ctx.fillRect(50, 82 + F, 60, 12);

        // 미니 아령
        ctx.fillStyle = '#361F17';
        ctx.fillRect(24, 80 + F, 3, 6);
        ctx.fillRect(32, 80 + F, 3, 6);
        ctx.fillRect(27, 82 + F, 5, 2);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(25, 81 + F, 1, 4);
        ctx.fillRect(33, 81 + F, 1, 4);
      }

      // [30주~] ⏰ 30주 돌파 별 벽시계
      if (week >= 30) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(122, 18 + W, 16, 16);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(123, 19 + W, 14, 14);
        ctx.fillStyle = '#FFFDF7';
        ctx.fillRect(125, 21 + W, 10, 10);
        ctx.fillStyle = '#361F17';
        ctx.fillRect(129, 23 + W, 2, 4);
        ctx.fillRect(129, 26 + W, 4, 2);
      }

      // [31주~] 🎠 나무 흔들 목마 장난감
      if (week >= 31) {
        const rock = Math.round(Math.sin(t * 2.5) * 1);
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(22, 72 + W, 16, 2);
        ctx.fillStyle = '#C88E58';
        ctx.fillRect(25, 65 + W + rock, 10, 5);
        ctx.fillRect(23, 61 + W + rock, 5, 5);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(28, 65 + W + rock, 4, 2);
      }

      // [32주~] 📦 이삿짐 박스 1단
      if (week >= 32) {
        drawSprite(ctx, PROP_BOX, 126, 64 + W, BASE_PALETTE);
      }

      // [33주~] 🛡️ 황금 면역 방패 액자
      if (week >= 33) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(98, 22 + W, 14, 15);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(99, 23 + W, 12, 12);
        ctx.fillStyle = '#FFF5B3';
        ctx.fillRect(100, 24 + W, 4, 9);
        drawSprite(ctx, PROP_HEART, 101, 25 + W, BASE_PALETTE);
      }

      // [34주~] 👕 아기 꼬까옷 행거 & 이삿짐 박스 2단
      if (week >= 34) {
        drawSprite(ctx, PROP_BOX, 134, 56 + W, BASE_PALETTE);
        // 미니 아기 옷 행거
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(49, 48 + W, 14, 2);
        ctx.fillRect(49, 48 + W, 2, 24);
        ctx.fillRect(61, 48 + W, 2, 24);
        // 걸린 노란 꼬까옷
        ctx.fillStyle = '#361F17';
        ctx.fillRect(52, 52 + W, 8, 9);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(53, 53 + W, 6, 7);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(55, 55 + W, 2, 2);
      }

      // [35주~] 🎀 축하 가랜드 & 딸랑이 바구니
      if (week >= 35) {
        drawGarland(ctx, 40, ['#F5C23B', '#7EE0C3', '#FF9E8A']);
        ctx.fillStyle = '#361F17';
        ctx.fillRect(113, 73 + W, 12, 8);
        ctx.fillStyle = '#C88E58';
        ctx.fillRect(114, 74 + W, 10, 6);
        ctx.fillStyle = '#FF8E9B';
        ctx.fillRect(115, 71 + W, 4, 3);
        ctx.fillStyle = '#66D1B0';
        ctx.fillRect(120, 71 + W, 3, 3);
      }
      break;
    }

    case 6: {
      // ===== 6단계 (36~40주): 출발 준비 완료 풀옵션방! =====
      ctx.fillStyle = '#FFF6E6';
      ctx.fillRect(0, 0, PIXEL_W, floorY);
      drawCeilingTrim(ctx, '#E5B883', '#8C5938');
      ctx.fillStyle = '#FCE8CD';
      ctx.fillRect(0, 48 + W, PIXEL_W, 24);

      drawWindow(ctx, 16, 20 + W, isNightMode, t);

      // [36주~] 🧳 출발 현관문 & 노란 캐리어
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(124, 26 + W, 28, 46);
      ctx.fillStyle = '#C98A54';
      ctx.fillRect(126, 28 + W, 24, 44);
      ctx.fillStyle = '#B07442';
      ctx.fillRect(129, 32 + W, 18, 16);
      ctx.fillRect(129, 52 + W, 18, 16);
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(129, 49 + W, 3, 3);

      drawWoodFloor(ctx, floorY, '#E2B686', '#C99B6B', '#7A4E31');
      drawSprite(ctx, PROP_SUITCASE, 108, 65 + W, BASE_PALETTE);
      drawSprite(ctx, PROP_PLANT, 10, 64 + W, BASE_PALETTE);

      // [37주~] 👑 황금 만삭 왕관 액자!
      if (week >= 37) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(72, 20 + W, 22, 16);
        ctx.fillStyle = '#FFF8EA';
        ctx.fillRect(74, 22 + W, 18, 12);
        // 도트 왕관
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(77, 27 + W, 12, 4);
        ctx.fillRect(77, 24 + W, 2, 3);
        ctx.fillRect(82, 23 + W, 2, 4);
        ctx.fillRect(87, 24 + W, 2, 3);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(82, 28 + W, 2, 2);
      }

      // [38주~] 👟 현관 앞 빨간 아기 꼬까신 한 켤레!
      if (week >= 38) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(114, 78 + F, 7, 5);
        ctx.fillRect(123, 78 + F, 7, 5);
        ctx.fillStyle = '#FF7E72';
        ctx.fillRect(115, 79 + F, 5, 3);
        ctx.fillRect(124, 79 + F, 5, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(116, 79 + F, 2, 1);
        ctx.fillRect(125, 79 + F, 2, 1);
      }

      // [39주~] 🟢 탑승 게이트 초록불 & 파티 가랜드!
      if (week >= 39) {
        drawGarland(ctx, 39, ['#FF8E9B', '#F5C23B', '#7EE0C3', '#7AC7E8']);
        const readyBlink = Math.floor(t * 4) % 2 === 0;
        ctx.fillStyle = '#361F17';
        ctx.fillRect(130, 17 + W, 16, 7);
        ctx.fillStyle = readyBlink ? '#66D1B0' : '#3D9C7F';
        ctx.fillRect(132, 19 + W, 12, 3);
      }

      // [40주] 🎂 40주 대완공 축하 케이크 테이블 & 콘페티!
      if (week >= 40) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(24, 68 + W, 20, 12);
        ctx.fillStyle = '#C88E58';
        ctx.fillRect(25, 69 + W, 18, 4);
        ctx.fillStyle = '#996438';
        ctx.fillRect(27, 73 + W, 3, 7);
        ctx.fillRect(38, 73 + W, 3, 7);
        drawSprite(ctx, PROP_CAKE, 29, 60 + W, BASE_PALETTE);

        const cShift = Math.floor(t * 6) % 12;
        const conf = [
          [48, 22 + W, '#FF8E9B'],
          [72, 18 + W, '#F5C23B'],
          [96, 26 + W, '#7EE0C3'],
          [60, 34 + W, '#7AC7E8'],
          [108, 20 + W, '#FF8E9B'],
        ] as const;
        conf.forEach(([cx, cy, cc], i) => {
          ctx.fillStyle = cc;
          ctx.fillRect(cx, cy + ((cShift + i * 3) % 10), 2, 2);
        });
      }
      break;
    }
  }

  if (isNightMode) {
    ctx.fillStyle = 'rgba(26, 30, 58, 0.36)';
    ctx.fillRect(0, 0, PIXEL_W, PIXEL_H);
  }
}
