import type { StageId } from '../types';
import {
  BASE_PALETTE,
  PROP_BOX,
  PROP_DUCK,
  PROP_HEART,
  PROP_MOON,
  PROP_PLANT,
  PROP_SUITCASE,
  drawSprite,
} from './sprites';

export const PIXEL_W = 160;
export const PIXEL_H = 104;

function drawWoodFloor(ctx: CanvasRenderingContext2D, topY: number, main: string, line: string, dark: string) {
  ctx.fillStyle = main;
  ctx.fillRect(0, topY, PIXEL_W, PIXEL_H - topY);

  // 몰딩(걸레받이)
  ctx.fillStyle = dark;
  ctx.fillRect(0, topY, PIXEL_W, 2);
  ctx.fillStyle = line;
  ctx.fillRect(0, topY + 2, PIXEL_W, 1);

  // 마루 판자 줄무늬 (100% 정수 행 인덱스 — 소수점 블러 방지!)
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

function drawBrickWall(ctx: CanvasRenderingContext2D, bottomY: number, bg: string, brick: string, mortar: string) {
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

function drawWindow(ctx: CanvasRenderingContext2D, x: number, y: number, isNight: boolean, t: number) {
  // 창틀 외곽
  ctx.fillStyle = '#5C4033';
  ctx.fillRect(x, y, 28, 26);
  ctx.fillStyle = '#C88E58';
  ctx.fillRect(x + 1, y + 1, 26, 24);
  // 창 유리 (낮: 따뜻한 살구빛 / 밤: 남색 별밤)
  ctx.fillStyle = isNight ? '#2B3457' : '#FFF1C9';
  ctx.fillRect(x + 3, y + 3, 22, 20);

  if (isNight) {
    drawSprite(ctx, PROP_MOON, x + 13, y + 5, BASE_PALETTE);
    if (Math.floor(t * 2) % 2 === 0) {
      ctx.fillStyle = '#FFF7C2';
      ctx.fillRect(x + 6, y + 7, 1, 1);
      ctx.fillRect(x + 8, y + 14, 1, 1);
    }
  } else {
    // 햇살 사선 하이라이트
    ctx.fillStyle = '#FFFCE8';
    ctx.fillRect(x + 5, y + 5, 5, 16);
    ctx.fillRect(x + 12, y + 5, 2, 16);
  }

  // 십자 창살
  ctx.fillStyle = '#A67243';
  ctx.fillRect(x + 13, y + 3, 2, 20);
  ctx.fillRect(x + 3, y + 12, 22, 2);

  // 창턱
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

export function drawPixelRoom(
  ctx: CanvasRenderingContext2D,
  stage: StageId,
  t: number,
  isNightMode: boolean
): void {
  const floorY = 72;

  switch (stage) {
    case 1: {
      // ===== 1단계 (4~7주): 따뜻한 기초 토목공사장 =====
      drawBrickWall(ctx, floorY, '#F5DEC4', '#EBC9A6', '#D9B18A');

      // 위쪽 목재 천장 보 & 공사 안전 띠
      ctx.fillStyle = '#7A4E31';
      ctx.fillRect(0, 0, PIXEL_W, 7);
      ctx.fillStyle = '#A66E45';
      ctx.fillRect(0, 2, PIXEL_W, 3);

      // 노란·검정 귀요미 공사 테이프 (상단)
      for (let x = 0; x < PIXEL_W; x += 8) {
        ctx.fillStyle = (x / 8) % 2 === 0 ? '#F5C23B' : '#5C4033';
        ctx.fillRect(x, 7, 8, 3);
      }

      // 좌우 목재 비계 기둥 (좌측 벽 끝 x=0..3 배치 → 성장 눈금표 x=5..10과 완벽 분리!)
      ctx.fillStyle = '#8C5938';
      ctx.fillRect(0, 10, 4, floorY - 10);
      ctx.fillRect(PIXEL_W - 5, 10, 5, floorY - 10);
      ctx.fillStyle = '#B57B50';
      ctx.fillRect(1, 10, 2, floorY - 10);
      ctx.fillRect(PIXEL_W - 4, 10, 2, floorY - 10);

      // 흔들리는 작업등 (따뜻한 빛)
      const sway = Math.round(Math.sin(t * 1.8) * 1.5);
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(80 + sway, 10, 1, 10);
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(76 + sway, 20, 9, 4);
      ctx.fillStyle = '#FFF6B8';
      ctx.fillRect(78 + sway, 24, 5, 3);
      // 따뜻한 빛 번짐
      ctx.fillStyle = 'rgba(255, 240, 165, 0.16)';
      ctx.fillRect(66 + sway, 27, 29, 14);

      drawWoodFloor(ctx, floorY, '#D7A876', '#BD8A59', '#7A4E31');

      // 왼쪽 작은 설계도 작업대
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(15, 58, 28, 16);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(16, 59, 26, 4);
      ctx.fillStyle = '#9E683B';
      ctx.fillRect(17, 63, 3, 11);
      ctx.fillRect(38, 63, 3, 11);
      // 파란 도트 설계도
      ctx.fillStyle = '#6CC5B0';
      ctx.fillRect(19, 55, 20, 4);
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(21, 56, 10, 1);
      ctx.fillRect(24, 57, 12, 1);

      // 오른쪽 쌓인 벽돌 더미
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(122, 60, 26, 13);
      ctx.fillStyle = '#E0866B';
      ctx.fillRect(123, 67, 11, 5);
      ctx.fillRect(135, 67, 12, 5);
      ctx.fillRect(128, 61, 12, 5);
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(130, 56, 11, 4);
      break;
    }

    case 2: {
      // ===== 2단계 (8~12주): 아늑한 벽돌방 =====
      drawBrickWall(ctx, floorY, '#FAEAD2', '#F4DFC2', '#E5CBB0');
      drawGarland(ctx, 8, ['#FF8E9B', '#F5C23B', '#7EE0C3']);
      drawWindow(ctx, 20, 22, isNightMode, t);
      drawWoodFloor(ctx, floorY, '#E0B584', '#C79868', '#7A4E31');

      // 아늑한 타원 도트 러그
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(52, 81, 56, 14);
      ctx.fillStyle = '#FFF4CC';
      ctx.fillRect(56, 83, 48, 10);
      ctx.fillStyle = '#FF9E8A';
      ctx.fillRect(62, 85, 36, 6);

      // 오른쪽 나무 공구함 + 하트 액자
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(118, 24, 22, 18);
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(120, 26, 18, 14);
      drawSprite(ctx, PROP_HEART, 125, 29, BASE_PALETTE);

      ctx.fillStyle = '#5C4033';
      ctx.fillRect(122, 60, 22, 13);
      ctx.fillStyle = '#D96B5A';
      ctx.fillRect(123, 61, 20, 11);
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(130, 64, 6, 3);
      break;
    }

    case 3: {
      // ===== 3단계 (13~19주): 평수 확장 & 인테리어방 =====
      ctx.fillStyle = '#FFF5E1';
      ctx.fillRect(0, 0, PIXEL_W, floorY);
      // 귀여운 별무늬 벽지
      ctx.fillStyle = '#F2DCB3';
      for (let y = 10; y < 50; y += 14) {
        for (let x = 10; x < PIXEL_W; x += 20) {
          ctx.fillRect(x, y, 2, 2);
          ctx.fillRect(x + 10, y + 7, 1, 1);
        }
      }
      // 하단 웨인스코팅 우드 트림
      ctx.fillStyle = '#E8D3B5';
      ctx.fillRect(0, 52, PIXEL_W, 20);
      ctx.fillStyle = '#C9AE8B';
      ctx.fillRect(0, 51, PIXEL_W, 2);

      drawWindow(ctx, 20, 18, isNightMode, t);
      drawWoodFloor(ctx, floorY, '#DFB88C', '#C99F72', '#7A4E31');

      // 화분 + 페인트통
      drawSprite(ctx, PROP_PLANT, 128, 63, BASE_PALETTE);
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(16, 61, 13, 12);
      ctx.fillStyle = '#7EE0C3';
      ctx.fillRect(17, 62, 11, 10);
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(17, 62, 11, 3);
      break;
    }

    case 4: {
      // ===== 4단계 (20~27주): 뱃속 실내 수영장! =====
      // 파스텔 타일 벽
      ctx.fillStyle = '#E6F9F3';
      ctx.fillRect(0, 0, PIXEL_W, 62);
      ctx.fillStyle = '#C8EFE4';
      for (let y = 0; y < 62; y += 10) {
        ctx.fillRect(0, y, PIXEL_W, 1);
      }
      for (let x = 0; x < PIXEL_W; x += 12) {
        ctx.fillRect(x, 0, 1, 62);
      }

      drawGarland(ctx, 7, ['#F5C23B', '#FF8E9B', '#7AC7E8', '#6ED4B5']);
      drawWindow(ctx, 118, 18, isNightMode, t);

      // 수영장 테두리 데크
      ctx.fillStyle = '#FFF6E3';
      ctx.fillRect(0, 62, PIXEL_W, 7);
      ctx.fillStyle = '#C9B89E';
      ctx.fillRect(0, 62, PIXEL_W, 1);
      ctx.fillRect(0, 68, PIXEL_W, 1);

      // 반짝이는 에메랄드 양수 수영장 물결!
      ctx.fillStyle = '#6BD4C8';
      ctx.fillRect(0, 69, PIXEL_W, PIXEL_H - 69);
      ctx.fillStyle = '#52B8B0';
      ctx.fillRect(0, 86, PIXEL_W, PIXEL_H - 86);

      // 움직이는 도트 물결 하이라이트
      const waveShift = Math.floor(t * 10) % 16;
      ctx.fillStyle = '#B8F7EE';
      for (let x = -16; x < PIXEL_W + 16; x += 16) {
        ctx.fillRect(x + waveShift, 73, 7, 1);
        ctx.fillRect(x - waveShift + 8, 82, 6, 1);
        ctx.fillRect(x + waveShift + 4, 93, 8, 1);
      }

      // 둥둥 떠 있는 노란 도트 오리!
      const duckY = 69 + Math.round(Math.sin(t * 2.6) * 1.5);
      drawSprite(ctx, PROP_DUCK, 18, duckY, BASE_PALETTE);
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

      drawGarland(ctx, 7, ['#F5C23B', '#7EE0C3', '#FF9E8A']);
      drawWindow(ctx, 18, 22, isNightMode, t);
      drawWoodFloor(ctx, floorY, '#DDA874', '#C48F5C', '#7A4E31');

      // 푹신한 놀이 매트
      ctx.fillStyle = '#7EE0C3';
      ctx.fillRect(46, 80, 68, 16);
      ctx.fillStyle = '#B8F2DF';
      ctx.fillRect(50, 82, 60, 12);

      // 이삿짐 박스 2개
      drawSprite(ctx, PROP_BOX, 126, 64, BASE_PALETTE);
      drawSprite(ctx, PROP_BOX, 134, 56, BASE_PALETTE);
      drawSprite(ctx, PROP_PLANT, 10, 64, BASE_PALETTE);
      break;
    }

    case 6: {
      // ===== 6단계 (36~40주): 출발 준비 완료 풀옵션방! =====
      ctx.fillStyle = '#FFF6E6';
      ctx.fillRect(0, 0, PIXEL_W, floorY);
      ctx.fillStyle = '#FCE8CD';
      ctx.fillRect(0, 48, PIXEL_W, 24);

      drawGarland(ctx, 6, ['#FF8E9B', '#F5C23B', '#7EE0C3', '#7AC7E8']);
      drawWindow(ctx, 16, 20, isNightMode, t);

      // 오른쪽 따뜻한 나무 출발 현관문! (x=124..151)
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(124, 26, 28, 46);
      ctx.fillStyle = '#C98A54';
      ctx.fillRect(126, 28, 24, 44);
      ctx.fillStyle = '#B07442';
      ctx.fillRect(129, 32, 18, 16);
      ctx.fillRect(129, 52, 18, 16);
      // 금색 문고리
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(129, 49, 3, 3);

      drawWoodFloor(ctx, floorY, '#E2B686', '#C99B6B', '#7A4E31');

      // 문 앞 노란 캐리어 & 화분
      drawSprite(ctx, PROP_SUITCASE, 108, 65, BASE_PALETTE);
      drawSprite(ctx, PROP_PLANT, 10, 64, BASE_PALETTE);

      // 축하 콘페티 픽셀
      const cShift = Math.floor(t * 6) % 12;
      const conf = [
        [48, 22, '#FF8E9B'],
        [72, 18, '#F5C23B'],
        [96, 26, '#7EE0C3'],
        [60, 34, '#7AC7E8'],
        [108, 20, '#FF8E9B'],
      ] as const;
      conf.forEach(([cx, cy, cc], i) => {
        ctx.fillStyle = cc;
        ctx.fillRect(cx, cy + ((cShift + i * 3) % 10), 2, 2);
      });
      break;
    }
  }

  // 새벽 불면(nightGym) 모드일 때 따뜻한 별밤 틴트
  if (isNightMode) {
    ctx.fillStyle = 'rgba(26, 30, 58, 0.36)';
    ctx.fillRect(0, 0, PIXEL_W, PIXEL_H);
  }
}
