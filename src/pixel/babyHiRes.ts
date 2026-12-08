import type { DoodleScene, StageId } from '../types';

export type BabyMood = 'normal' | 'happy' | 'working' | 'sleepy' | 'pout';

export type BabyPose =
  | 'idle'
  | 'walkA'
  | 'walkB'
  | 'happy'
  | 'workUp'
  | 'workHit'
  | 'kick'
  | 'sleep'
  | 'swim';

export function getMoodForScene(scene: DoodleScene, isTapHappy: boolean): BabyMood {
  if (isTapHappy) return 'happy';
  switch (scene) {
    case 'breathe':
      return 'sleepy';
    case 'inspector':
    case 'radar':
    case 'elevator':
    case 'paint':
    case 'massage':
      return 'pout';
    case 'hammer':
    case 'bricks':
    case 'battery':
    case 'pipes':
    case 'expandWall':
    case 'wallpaper':
    case 'boxes':
    case 'oilGate':
      return 'working';
    case 'bubbles':
    case 'feast':
    case 'milkCafe':
    case 'kick':
    case 'nightGym':
    case 'rehearsal':
      return 'happy';
    default:
      return 'normal';
  }
}

export function getHatKind(
  stage: StageId,
  scene: DoodleScene
): 'helmet' | 'beret' | 'goggles' | 'headband' | 'party' {
  if (
    stage <= 2 ||
    scene === 'hammer' ||
    scene === 'bricks' ||
    scene === 'battery' ||
    scene === 'pipes' ||
    scene === 'radar'
  ) {
    return 'helmet';
  }
  if (stage === 3) return 'beret';
  if (stage === 4) return 'goggles';
  if (stage === 5) return 'headband';
  return 'party';
}

// 100% 정수 픽셀 헬퍼 (절대 소수점 scale 없이 칼같이 선명한 도트 렌더링)
function r(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// ==================== 선명한 16비트 스타듀밸리 팔레트 ====================
const C = {
  out: '#361F17', // 칼같이 선명한 짙은 초코 외곽선
  skinHi: '#FFEEE0',
  skin: '#FFD7BC',
  skinSh: '#EEA985',
  earIn: '#F29B8E',
  blush: '#FF7D8C',
  blushSoft: '#FFB3BC',
  hairOut: '#4E2C1B',
  hair: '#7F4D32',
  hairHi: '#AE7451',
  eyeDark: '#1E110E',
  eyeIris: '#5E3828',
  white: '#FFFFFF',
  mouth: '#C65259',
  mouthIn: '#EA848A',
  shirt: '#FFF9EC',
  shirtSh: '#E6D5B8',
  overall: '#7BB8DE',
  overallSh: '#538FB5',
  overallHi: '#A8D8F5',
  yelHi: '#FFF5B3',
  yel: '#F7C63E',
  yelSh: '#D19110',
  corHi: '#FFB5AA',
  cor: '#FF7E72',
  corSh: '#D15149',
  mintHi: '#B3F5DF',
  mint: '#66D1B0',
  mintSh: '#3D9C7F',
};

function getOverallPalette(stage: StageId) {
  if (stage <= 2) {
    return { main: C.overall, sh: C.overallSh, hi: C.overallHi };
  }
  if (stage === 3) {
    return { main: C.cor, sh: C.corSh, hi: C.corHi };
  }
  if (stage === 4) {
    return { main: C.mint, sh: C.mintSh, hi: C.mintHi };
  }
  return { main: '#F5C642', sh: '#C98E14', hi: '#FFE899' };
}

/**
 * 단계별 정수 픽셀 성장치 (소수점 스케일 없이 100% 선명하게 키·체격 성장!)
 * - 1단계(4~7주): 쪼꼬미 아기 (키 +0px)
 * - 2단계(8~12주): +1px
 * - 3단계(13~19주): +3px
 * - 4단계(20~27주): +4px
 * - 5단계(28~35주): +6px
 * - 6단계(36~40주): +8px (든든한 만삭 복쮸!)
 */
export function getIntegerGrowthMetrics(stage: StageId): {
  torsoExtraH: number;
  legExtraH: number;
  cheekExtraW: number;
  shadowW: number;
} {
  switch (stage) {
    case 1:
      return { torsoExtraH: 0, legExtraH: 0, cheekExtraW: 0, shadowW: 16 };
    case 2:
      return { torsoExtraH: 1, legExtraH: 0, cheekExtraW: 0, shadowW: 18 };
    case 3:
      return { torsoExtraH: 2, legExtraH: 1, cheekExtraW: 1, shadowW: 20 };
    case 4:
      return { torsoExtraH: 3, legExtraH: 1, cheekExtraW: 1, shadowW: 22 };
    case 5:
      return { torsoExtraH: 4, legExtraH: 2, cheekExtraW: 2, shadowW: 24 };
    case 6:
      return { torsoExtraH: 5, legExtraH: 3, cheekExtraW: 2, shadowW: 26 };
  }
}

function drawDetailedHat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hat: 'helmet' | 'beret' | 'goggles' | 'headband' | 'party'
) {
  switch (hat) {
    case 'helmet': {
      r(ctx, x + 9, y - 5, 14, 1, C.out);
      r(ctx, x + 7, y - 4, 18, 1, C.out);
      r(ctx, x + 6, y - 3, 20, 6, C.out);
      r(ctx, x + 4, y + 3, 24, 3, C.out);

      r(ctx, x + 9, y - 4, 14, 1, C.yel);
      r(ctx, x + 7, y - 3, 18, 6, C.yel);
      r(ctx, x + 9, y - 3, 5, 2, C.yelHi);
      r(ctx, x + 8, y - 1, 3, 2, C.yelHi);
      r(ctx, x + 15, y - 5, 2, 7, C.yelSh);
      r(ctx, x + 15, y - 4, 1, 5, C.yelHi);
      r(ctx, x + 7, y + 2, 18, 1, C.yelSh);

      r(ctx, x + 5, y + 3, 22, 2, C.yel);
      r(ctx, x + 5, y + 4, 22, 1, C.yelSh);
      r(ctx, x + 7, y + 3, 8, 1, C.yelHi);

      r(ctx, x + 14, y - 1, 4, 3, C.white);
      r(ctx, x + 15, y, 2, 2, C.cor);
      break;
    }

    case 'beret': {
      r(ctx, x + 15, y - 6, 3, 2, C.out);
      r(ctx, x + 16, y - 5, 1, 1, C.corSh);
      r(ctx, x + 7, y - 4, 19, 1, C.out);
      r(ctx, x + 5, y - 3, 23, 5, C.out);
      r(ctx, x + 7, y + 2, 18, 2, C.out);

      r(ctx, x + 8, y - 3, 17, 4, C.cor);
      r(ctx, x + 6, y - 2, 21, 3, C.cor);
      r(ctx, x + 9, y - 3, 6, 2, C.corHi);
      r(ctx, x + 8, y + 1, 16, 2, C.corSh);
      break;
    }

    case 'goggles': {
      r(ctx, x + 6, y + 1, 20, 4, C.out);
      r(ctx, x + 7, y + 2, 18, 2, C.mintSh);

      [x + 8, x + 17].forEach((lx) => {
        r(ctx, lx, y, 7, 6, C.out);
        r(ctx, lx + 1, y + 1, 5, 4, C.mint);
        r(ctx, lx + 2, y + 2, 3, 2, '#B6F5FF');
        r(ctx, lx + 2, y + 1, 2, 1, C.white);
      });
      break;
    }

    case 'headband': {
      r(ctx, x + 6, y + 2, 20, 4, C.out);
      r(ctx, x + 7, y + 3, 18, 2, C.yel);
      r(ctx, x + 9, y + 3, 6, 1, C.yelHi);
      r(ctx, x + 26, y + 3, 4, 3, C.out);
      r(ctx, x + 26, y + 4, 3, 1, C.yel);
      r(ctx, x + 27, y + 5, 3, 2, C.out);
      r(ctx, x + 27, y + 5, 2, 1, C.yelSh);
      break;
    }

    case 'party': {
      r(ctx, x + 14, y - 9, 4, 3, C.out);
      r(ctx, x + 15, y - 8, 2, 2, C.cor);
      r(ctx, x + 15, y - 8, 1, 1, C.corHi);

      r(ctx, x + 13, y - 6, 6, 2, C.out);
      r(ctx, x + 12, y - 4, 8, 2, C.out);
      r(ctx, x + 11, y - 2, 10, 2, C.out);
      r(ctx, x + 10, y, 12, 3, C.out);

      r(ctx, x + 14, y - 5, 4, 2, C.yel);
      r(ctx, x + 13, y - 3, 6, 2, C.yel);
      r(ctx, x + 12, y - 1, 8, 2, C.yel);
      r(ctx, x + 11, y + 1, 10, 1, C.cor);
      r(ctx, x + 14, y - 3, 2, 3, C.yelHi);
      break;
    }
  }
}

function drawDetailedFace(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mood: BabyMood,
  blink: boolean,
  showPacifier: boolean,
  chubbyExtra = 0
) {
  // ===== 1. 동글동글 아기 귀 (좌/우) =====
  r(ctx, x + 4 - chubbyExtra, y + 8, 4, 6, C.out);
  r(ctx, x + 5 - chubbyExtra, y + 9, 3, 4, C.skin);
  r(ctx, x + 6 - chubbyExtra, y + 10, 1, 2, C.earIn);

  r(ctx, x + 24 + chubbyExtra, y + 8, 4, 6, C.out);
  r(ctx, x + 24 + chubbyExtra, y + 9, 3, 4, C.skin);
  r(ctx, x + 25 + chubbyExtra, y + 10, 1, 2, C.earIn);

  // ===== 2. 통통한 아기 두상 (성장할수록 볼살이 1~2px 더 통통해짐!) =====
  const wAdd = chubbyExtra * 2;
  r(ctx, x + 9 - chubbyExtra, y + 1, 14 + wAdd, 1, C.out);
  r(ctx, x + 7 - chubbyExtra, y + 2, 18 + wAdd, 2, C.out);
  r(ctx, x + 6 - chubbyExtra, y + 4, 20 + wAdd, 12, C.out);
  r(ctx, x + 7 - chubbyExtra, y + 16, 18 + wAdd, 2, C.out);
  r(ctx, x + 9 - chubbyExtra, y + 18, 14 + wAdd, 1, C.out);

  // 피부 베이스
  r(ctx, x + 9 - chubbyExtra, y + 2, 14 + wAdd, 16, C.skin);
  r(ctx, x + 7 - chubbyExtra, y + 4, 18 + wAdd, 12, C.skin);
  r(ctx, x + 8 - chubbyExtra, y + 3, 16 + wAdd, 14, C.skin);

  // 피부 하이라이트 (이마 & 볼)
  r(ctx, x + 10, y + 6, 12, 2, C.skinHi);
  r(ctx, x + 8, y + 12, 3, 2, C.skinHi);
  r(ctx, x + 21, y + 12, 3, 2, C.skinHi);

  // 턱 음영
  r(ctx, x + 9 - chubbyExtra, y + 17, 14 + wAdd, 1, C.skinSh);

  // ===== 3. 복슬복슬 아기 앞머리 (눈 위 1~2px 여백 확실히 분리!) =====
  r(ctx, x + 9, y + 2, 14, 3, C.hairOut);
  r(ctx, x + 8, y + 3, 16, 2, C.hair);
  r(ctx, x + 11, y + 2, 4, 2, C.hairHi);
  r(ctx, x + 17, y + 3, 3, 1, C.hairHi);
  // 짧은 귀여운 앞머리 가닥 (y+5..6까지만 내려와 눈과 안 겹침!)
  r(ctx, x + 11, y + 5, 2, 1, C.hair);
  r(ctx, x + 15, y + 5, 3, 2, C.hair);
  r(ctx, x + 16, y + 5, 1, 1, C.hairHi);
  r(ctx, x + 20, y + 5, 2, 1, C.hair);

  // ===== 4. 발그레 볼터치 =====
  r(ctx, x + 8, y + 13, 3, 2, C.blush);
  r(ctx, x + 21, y + 13, 3, 2, C.blush);

  // ===== 5. 또렷한 눈 표정 (y = 9..12, 앞머리와 깨끗이 분리!) =====
  if (mood === 'sleepy' || blink) {
    r(ctx, x + 9, y + 11, 4, 1, C.eyeDark);
    r(ctx, x + 10, y + 12, 2, 1, C.eyeDark);
    r(ctx, x + 19, y + 11, 4, 1, C.eyeDark);
    r(ctx, x + 20, y + 12, 2, 1, C.eyeDark);
  } else if (mood === 'happy') {
    r(ctx, x + 10, y + 9, 2, 1, C.eyeDark);
    r(ctx, x + 9, y + 10, 1, 2, C.eyeDark);
    r(ctx, x + 12, y + 10, 1, 2, C.eyeDark);

    r(ctx, x + 20, y + 9, 2, 1, C.eyeDark);
    r(ctx, x + 19, y + 10, 1, 2, C.eyeDark);
    r(ctx, x + 22, y + 10, 1, 2, C.eyeDark);
  } else if (mood === 'pout') {
    // 선명한 > < 찡긋 표정
    r(ctx, x + 9, y + 9, 2, 1, C.eyeDark);
    r(ctx, x + 11, y + 10, 2, 1, C.eyeDark);
    r(ctx, x + 9, y + 11, 2, 1, C.eyeDark);

    r(ctx, x + 21, y + 9, 2, 1, C.eyeDark);
    r(ctx, x + 19, y + 10, 2, 1, C.eyeDark);
    r(ctx, x + 21, y + 11, 2, 1, C.eyeDark);
  } else {
    // 초롱초롱 큰 아기 눈 (하이라이트 2개)
    [x + 9, x + 19].forEach((ex) => {
      r(ctx, ex, y + 9, 4, 4, C.eyeDark);
      r(ctx, ex + 1, y + 12, 2, 1, C.eyeIris);
      r(ctx, ex, y + 9, 2, 2, C.white);
      r(ctx, ex + 3, y + 12, 1, 1, C.white);
    });
    if (mood === 'working') {
      r(ctx, x + 9, y + 7, 3, 1, C.hairOut);
      r(ctx, x + 12, y + 8, 1, 1, C.hairOut);
      r(ctx, x + 20, y + 7, 3, 1, C.hairOut);
      r(ctx, x + 19, y + 8, 1, 1, C.hairOut);
    }
  }

  // ===== 6. 작은 단추 코 & 입 / 쪽쪽이 =====
  r(ctx, x + 15, y + 12, 2, 1, C.skinSh);

  if (showPacifier && (mood === 'normal' || mood === 'sleepy')) {
    r(ctx, x + 13, y + 14, 6, 4, C.out);
    r(ctx, x + 14, y + 15, 4, 2, C.mint);
    r(ctx, x + 15, y + 15, 2, 2, C.yel);
    r(ctx, x + 15, y + 16, 2, 1, C.yelHi);
  } else if (mood === 'happy') {
    r(ctx, x + 14, y + 14, 4, 3, C.mouth);
    r(ctx, x + 15, y + 15, 2, 2, C.mouthIn);
  } else if (mood === 'pout') {
    r(ctx, x + 14, y + 15, 1, 1, C.mouth);
    r(ctx, x + 15, y + 14, 2, 1, C.mouth);
    r(ctx, x + 17, y + 15, 1, 1, C.mouth);
  } else if (mood === 'working') {
    r(ctx, x + 14, y + 14, 4, 1, C.mouth);
    r(ctx, x + 16, y + 15, 2, 2, C.cor);
  } else {
    r(ctx, x + 14, y + 14, 1, 1, C.mouth);
    r(ctx, x + 15, y + 15, 2, 1, C.mouth);
    r(ctx, x + 17, y + 14, 1, 1, C.mouth);
  }
}

/**
 * 100% 정수 픽셀 16비트 도트 아기 '복쮸' 렌더러 (흐림 제로 · 단계별 실제 키/체격/의상 성장!)
 * 기준점: footY = 발바닥이 닿는 Y 좌표 (주차가 커질수록 발바닥을 고정한 채 위로 쑥쑥 자람!)
 */
export function drawHiResBaby(
  ctx: CanvasRenderingContext2D,
  x: number,
  footY: number,
  _week: number,
  stage: StageId,
  scene: DoodleScene,
  pose: BabyPose,
  mood: BabyMood,
  blink: boolean,
  flipX = false
): void {
  const rx = Math.round(x);
  const hat = getHatKind(stage, scene);
  const ov = getOverallPalette(stage);
  const g = getIntegerGrowthMetrics(stage);

  // 발바닥(footY) 기준으로 전체 키(35 + torsoExtraH + legExtraH)만큼 위로 자동 정렬!
  const totalH = 35 + g.torsoExtraH + g.legExtraH;
  const ry = Math.round(footY - totalH);

  ctx.save();
  // 정수 -1 반전만 사용 (절대 소수점 scale 없음!)
  if (flipX) {
    ctx.translate(rx + 32, ry);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(rx, ry);
  }

  // ===== 1) 꿀잠 자는 복쮸 =====
  if (pose === 'sleep') {
    const sy = g.torsoExtraH + g.legExtraH;
    r(ctx, 1, 19 + sy, 14, 11, C.out);
    r(ctx, 2, 20 + sy, 12, 9, C.white);
    r(ctx, 2, 26 + sy, 12, 3, '#E8DFD1');

    drawDetailedFace(ctx, -2, 10 + sy, 'sleepy', true, true, 0);

    r(ctx, 13, 18 + sy, 19, 14, C.out);
    r(ctx, 14, 19 + sy, 17, 12, C.mint);
    r(ctx, 14, 19 + sy, 17, 3, C.mintHi);
    r(ctx, 14, 28 + sy, 17, 3, C.mintSh);
    r(ctx, 18, 23 + sy, 2, 2, C.yelHi);
    r(ctx, 25, 25 + sy, 2, 2, C.yelHi);
    r(ctx, 23, 21 + sy, 1, 1, C.white);

    r(ctx, 11, 24 + sy, 4, 4, C.out);
    r(ctx, 12, 25 + sy, 2, 2, C.skin);
    ctx.restore();
    return;
  }

  // ===== 2) 수영장 튜브 탄 복쮸 =====
  if (pose === 'swim') {
    const sy = g.torsoExtraH + g.legExtraH;
    drawDetailedFace(ctx, 0, 1 + sy, mood, blink, false, g.cheekExtraW > 0 ? 1 : 0);
    drawDetailedHat(ctx, 0, 1 + sy, 'goggles');

    r(ctx, 9, 19 + sy, 14, 6, C.out);
    r(ctx, 10, 20 + sy, 12, 5, C.shirt);

    r(ctx, 4, 20 + sy, 6, 4, C.out);
    r(ctx, 5, 21 + sy, 4, 2, C.skin);
    r(ctx, 22, 20 + sy, 6, 4, C.out);
    r(ctx, 23, 21 + sy, 4, 2, C.skin);

    r(ctx, 3, 23 + sy, 26, 8, C.out);
    r(ctx, 4, 24 + sy, 24, 6, C.yel);
    r(ctx, 6, 24 + sy, 5, 6, C.white);
    r(ctx, 21, 24 + sy, 5, 6, C.white);
    r(ctx, 4, 28 + sy, 24, 2, C.yelSh);
    r(ctx, 8, 25 + sy, 16, 1, C.yelHi);
    ctx.restore();
    return;
  }

  // ===== 3) 서 있는 / 걷는 / 작업하는 / 발차기 (정수 픽셀 성장 반영!) =====
  const bob = pose === 'walkA' || pose === 'walkB' ? -1 : 0;
  const torsoY = 20 + bob;
  const torsoH = 10 + g.torsoExtraH;
  const legY = torsoY + torsoH - 1;
  const legH = 6 + g.legExtraH;
  const bodyPad = stage >= 5 ? 1 : 0; // 후기엔 몸통도 2px 더 통통!

  // -- 다리 & 맨발 --
  const legColor = stage === 1 ? '#E8CCA2' : stage === 2 ? C.white : ov.main;
  const legShade = stage === 1 ? '#D4B082' : stage === 2 ? '#D8E3EC' : ov.sh;

  if (pose === 'walkA') {
    r(ctx, 9, legY, 6, legH, C.out);
    r(ctx, 10, legY, 4, legH - 3, legColor);
    r(ctx, 10, legY + legH - 3, 4, 2, C.skin);

    r(ctx, 17, legY - 1, 6, legH - 1, C.out);
    r(ctx, 18, legY - 1, 4, Math.max(1, legH - 4), legShade);
    r(ctx, 18, legY + legH - 4, 4, 2, C.skinSh);
  } else if (pose === 'walkB') {
    r(ctx, 9, legY - 1, 6, legH - 1, C.out);
    r(ctx, 10, legY - 1, 4, Math.max(1, legH - 4), legShade);
    r(ctx, 10, legY + legH - 4, 4, 2, C.skinSh);

    r(ctx, 17, legY, 6, legH, C.out);
    r(ctx, 18, legY, 4, legH - 3, legColor);
    r(ctx, 18, legY + legH - 3, 4, 2, C.skin);
  } else if (pose === 'kick') {
    r(ctx, 9, legY, 6, legH, C.out);
    r(ctx, 10, legY, 4, legH - 3, legColor);
    r(ctx, 10, legY + legH - 3, 4, 2, C.skin);

    r(ctx, 21, legY - 4, 9, 5, C.out);
    r(ctx, 21, legY - 3, 5, 3, legColor);
    r(ctx, 26, legY - 3, 3, 3, C.skin);
  } else {
    [9, 17].forEach((lx) => {
      r(ctx, lx, legY, 6, legH, C.out);
      r(ctx, lx + 1, legY, 4, legH - 3, legColor);
      r(ctx, lx + 1, legY + legH - 3, 4, 2, C.skin);
      r(ctx, lx + 2, legY + legH - 3, 2, 1, C.skinHi);
    });
  }

  // -- 몸통 (단계별 의상 + 정수 높이 성장!) --
  const bx0 = 8 - bodyPad;
  const bw = 16 + bodyPad * 2;
  r(ctx, bx0, torsoY, bw, torsoH, C.out);

  if (stage === 1) {
    // 1단계(4~7주): 쪼꼬미 포근 속싸개(포대기) + 노란 리본 띠
    r(ctx, bx0 + 1, torsoY + 1, bw - 2, torsoH - 2, '#FFF2D6');
    r(ctx, bx0 + 1, torsoY + 1, bw - 2, 2, '#FFE0B5');
    r(ctx, bx0 + 1, torsoY + torsoH - 3, bw - 2, 2, '#E8CCA2');
    r(ctx, bx0 + 3, torsoY + 2, bw - 6, 2, C.yel);
    r(ctx, 15, torsoY + 5, 2, 2, C.cor);
  } else if (stage === 2) {
    // 2단계(8~12주): 크림 배냇저고리 + 몽글몽글 기저귀
    r(ctx, bx0 + 1, torsoY + 1, bw - 2, torsoH - 5, C.shirt);
    r(ctx, bx0 + 1, torsoY + torsoH - 4, bw - 2, 3, C.white);
    r(ctx, bx0 + 1, torsoY + torsoH - 2, bw - 2, 1, '#D8E3EC');
    r(ctx, bx0 + 2, torsoY + torsoH - 4, 2, 2, C.yel);
    r(ctx, bx0 + bw - 4, torsoY + torsoH - 4, 2, 2, C.yel);
    r(ctx, 15, torsoY + 3, 2, 2, C.cor);
  } else {
    // 3~6단계(13~40주): 쑥쑥 자란 멜빵 우주복!
    r(ctx, bx0 + 1, torsoY + 1, bw - 2, torsoH - 2, C.shirt);
    r(ctx, bx0 + 1, torsoY + 5, bw - 2, torsoH - 6, ov.main);
    r(ctx, bx0 + 3, torsoY + 1, bw - 6, 5, ov.main);
    r(ctx, bx0 + 2, torsoY + 1, 2, 4, ov.sh);
    r(ctx, bx0 + bw - 4, torsoY + 1, 2, 4, ov.sh);
    r(ctx, bx0 + 1, torsoY + torsoH - 2, bw - 2, 1, ov.sh);
    r(ctx, bx0 + 4, torsoY + 5, bw - 8, 1, ov.hi);
    r(ctx, bx0 + 3, torsoY + 3, 2, 2, C.yel);
    r(ctx, bx0 + bw - 5, torsoY + 3, 2, 2, C.yel);
    r(ctx, 15, torsoY + 6, 2, 2, C.cor);
  }

  // -- 팔 (정수 픽셀) --
  const armL = bx0 - 4;
  const armR = bx0 + bw - 1;
  if (pose === 'happy') {
    r(ctx, armL - 1, torsoY - 4, 5, 7, C.out);
    r(ctx, armL, torsoY - 1, 4, 3, C.shirt);
    r(ctx, armL, torsoY - 3, 3, 2, C.skin);

    r(ctx, armR, torsoY - 4, 5, 7, C.out);
    r(ctx, armR, torsoY - 1, 4, 3, C.shirt);
    r(ctx, armR + 1, torsoY - 3, 3, 2, C.skin);
  } else if (pose === 'workUp') {
    r(ctx, armL, torsoY + 1, 5, 6, C.out);
    r(ctx, armL + 1, torsoY + 2, 3, 2, C.shirt);
    r(ctx, armL + 1, torsoY + 4, 3, 2, C.skin);

    r(ctx, armR, torsoY - 4, 6, 7, C.out);
    r(ctx, armR + 1, torsoY, 4, 2, C.shirt);
    r(ctx, armR + 2, torsoY - 3, 3, 3, C.skin);
  } else if (pose === 'workHit') {
    r(ctx, armL, torsoY + 1, 5, 6, C.out);
    r(ctx, armL + 1, torsoY + 2, 3, 2, C.shirt);
    r(ctx, armL + 1, torsoY + 4, 3, 2, C.skin);

    r(ctx, armR, torsoY + 2, 7, 5, C.out);
    r(ctx, armR + 1, torsoY + 3, 3, 3, C.shirt);
    r(ctx, armR + 4, torsoY + 3, 2, 3, C.skin);
  } else {
    const lShift = pose === 'walkA' ? -1 : pose === 'walkB' ? 1 : 0;
    r(ctx, armL, torsoY + 1 + lShift, 5, 6, C.out);
    r(ctx, armL + 1, torsoY + 2 + lShift, 3, 2, C.shirt);
    r(ctx, armL + 1, torsoY + 4 + lShift, 3, 2, C.skin);

    r(ctx, armR, torsoY + 1 - lShift, 5, 6, C.out);
    r(ctx, armR + 1, torsoY + 2 - lShift, 3, 2, C.shirt);
    r(ctx, armR + 1, torsoY + 4 - lShift, 3, 2, C.skin);
  }

  // -- 얼굴 & 단계별 모자 --
  const showPacifier = scene === 'idle' && mood === 'normal' && stage <= 4;
  drawDetailedFace(ctx, 0, 2 + bob, mood, blink, showPacifier, g.cheekExtraW);
  if (stage >= 4) {
    r(ctx, 6 - g.cheekExtraW, 7 + bob, 2, 4, C.hair);
    r(ctx, 24 + g.cheekExtraW, 7 + bob, 2, 4, C.hair);
  }
  drawDetailedHat(ctx, 0, 2 + bob, hat);

  ctx.restore();
}

/**
 * 스타듀밸리식 대화창 전용 48 x 48 클로즈업 아기 얼굴 초상화 (100% 정수 픽셀!)
 */
export function drawBabyPortrait48(
  ctx: CanvasRenderingContext2D,
  stage: StageId,
  scene: DoodleScene,
  mood: BabyMood,
  blink: boolean,
  talkOpen: boolean
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 48, 48);

  const bgColor =
    mood === 'sleepy'
      ? '#DCE9F2'
      : mood === 'pout'
        ? '#FCE4E1'
        : mood === 'happy'
          ? '#FFF3C9'
          : '#F7EBD5';
  r(ctx, 0, 0, 48, 48, bgColor);

  r(ctx, 4, 5, 2, 2, '#FFFFFF');
  r(ctx, 41, 7, 2, 2, '#FFFFFF');
  r(ctx, 6, 39, 1, 1, '#FFFFFF');

  const hat = getHatKind(stage, scene);
  const ov = getOverallPalette(stage);

  // 어깨 & 단계별 의상 상단
  if (stage === 1) {
    r(ctx, 11, 38, 26, 10, C.out);
    r(ctx, 12, 39, 24, 9, '#FFF2D6');
    r(ctx, 14, 41, 20, 3, C.yel);
    r(ctx, 22, 44, 4, 3, C.cor);
  } else if (stage === 2) {
    r(ctx, 11, 38, 26, 10, C.out);
    r(ctx, 12, 39, 24, 9, C.shirt);
    r(ctx, 22, 43, 4, 3, C.cor);
  } else {
    r(ctx, 11, 38, 26, 10, C.out);
    r(ctx, 12, 39, 24, 9, C.shirt);
    r(ctx, 15, 39, 18, 9, ov.main);
    r(ctx, 14, 39, 3, 9, ov.sh);
    r(ctx, 31, 39, 3, 9, ov.sh);
    r(ctx, 16, 42, 3, 3, C.yel);
    r(ctx, 29, 42, 3, 3, C.yel);
    r(ctx, 22, 44, 4, 3, C.cor);
  }

  // 귀
  r(ctx, 6, 21, 6, 9, C.out);
  r(ctx, 7, 22, 5, 7, C.skin);
  r(ctx, 9, 24, 2, 3, C.earIn);

  r(ctx, 36, 21, 6, 9, C.out);
  r(ctx, 36, 22, 5, 7, C.skin);
  r(ctx, 37, 24, 2, 3, C.earIn);

  // 통통한 아기 얼굴
  r(ctx, 14, 11, 20, 2, C.out);
  r(ctx, 11, 13, 26, 2, C.out);
  r(ctx, 10, 15, 28, 19, C.out);
  r(ctx, 11, 34, 26, 3, C.out);
  r(ctx, 14, 37, 20, 2, C.out);

  r(ctx, 14, 13, 20, 24, C.skin);
  r(ctx, 12, 15, 24, 20, C.skin);
  r(ctx, 11, 17, 26, 16, C.skin);

  r(ctx, 15, 18, 15, 3, C.skinHi);
  r(ctx, 13, 28, 4, 2, C.skinHi);
  r(ctx, 31, 28, 4, 2, C.skinHi);
  r(ctx, 14, 35, 20, 2, C.skinSh);

  // 곱슬 앞머리 (눈 위 여백 깔끔하게 확보!)
  r(ctx, 13, 12, 22, 4, C.hairOut);
  r(ctx, 12, 14, 24, 3, C.hair);
  r(ctx, 16, 13, 6, 2, C.hairHi);
  r(ctx, 26, 14, 4, 2, C.hairHi);
  r(ctx, 15, 17, 4, 2, C.hair);
  r(ctx, 22, 17, 5, 3, C.hair);
  r(ctx, 24, 17, 2, 2, C.hairHi);
  r(ctx, 30, 17, 3, 2, C.hair);

  // 볼터치
  r(ctx, 13, 28, 6, 3, C.blush);
  r(ctx, 14, 27, 4, 1, C.blushSoft);
  r(ctx, 29, 28, 6, 3, C.blush);
  r(ctx, 30, 27, 4, 1, C.blushSoft);

  // 눈 (y = 22..27, 앞머리와 깨끗이 분리!)
  if (mood === 'sleepy' || blink) {
    r(ctx, 14, 25, 6, 2, C.eyeDark);
    r(ctx, 15, 26, 4, 1, C.eyeDark);
    r(ctx, 28, 25, 6, 2, C.eyeDark);
    r(ctx, 29, 26, 4, 1, C.eyeDark);
  } else if (mood === 'happy') {
    r(ctx, 15, 22, 4, 2, C.eyeDark);
    r(ctx, 14, 24, 2, 2, C.eyeDark);
    r(ctx, 18, 24, 2, 2, C.eyeDark);

    r(ctx, 29, 22, 4, 2, C.eyeDark);
    r(ctx, 28, 24, 2, 2, C.eyeDark);
    r(ctx, 32, 24, 2, 2, C.eyeDark);
  } else if (mood === 'pout') {
    r(ctx, 14, 22, 3, 2, C.eyeDark);
    r(ctx, 17, 24, 3, 2, C.eyeDark);
    r(ctx, 14, 26, 3, 2, C.eyeDark);

    r(ctx, 31, 22, 3, 2, C.eyeDark);
    r(ctx, 28, 24, 3, 2, C.eyeDark);
    r(ctx, 31, 26, 3, 2, C.eyeDark);
  } else {
    [14, 28].forEach((ex) => {
      r(ctx, ex, 22, 6, 6, C.eyeDark);
      r(ctx, ex + 1, 26, 4, 2, C.eyeIris);
      r(ctx, ex + 1, 22, 2, 2, C.white);
      r(ctx, ex + 4, 26, 1, 1, C.white);
    });
    if (mood === 'working') {
      r(ctx, 14, 20, 4, 1, C.hairOut);
      r(ctx, 18, 21, 2, 1, C.hairOut);
      r(ctx, 30, 20, 4, 1, C.hairOut);
      r(ctx, 28, 21, 2, 1, C.hairOut);
    }
  }

  // 코 & 입
  r(ctx, 23, 27, 2, 2, C.skinSh);

  if (mood === 'sleepy') {
    r(ctx, 20, 30, 8, 5, C.out);
    r(ctx, 21, 31, 6, 3, C.mint);
    r(ctx, 22, 31, 4, 3, C.yel);
    r(ctx, 23, 32, 2, 2, C.yelHi);
  } else if (mood === 'pout') {
    r(ctx, 21, 32, 2, 1, C.mouth);
    r(ctx, 23, 31, 2, 1, C.mouth);
    r(ctx, 25, 32, 2, 1, C.mouth);
  } else if (mood === 'happy' || talkOpen) {
    r(ctx, 21, 30, 6, 4, C.mouth);
    r(ctx, 22, 31, 4, 3, C.mouthIn);
    r(ctx, 22, 30, 4, 1, C.white);
  } else if (mood === 'working') {
    r(ctx, 21, 31, 6, 2, C.mouth);
    r(ctx, 24, 32, 3, 3, C.cor);
  } else {
    r(ctx, 21, 31, 1, 1, C.mouth);
    r(ctx, 22, 32, 4, 1, C.mouth);
    r(ctx, 26, 31, 1, 1, C.mouth);
  }

  // 모자
  if (hat === 'helmet') {
    r(ctx, 14, 3, 20, 2, C.out);
    r(ctx, 11, 5, 26, 2, C.out);
    r(ctx, 9, 7, 30, 6, C.out);
    r(ctx, 6, 12, 36, 4, C.out);

    r(ctx, 14, 5, 20, 8, C.yel);
    r(ctx, 11, 7, 26, 6, C.yel);
    r(ctx, 14, 6, 7, 3, C.yelHi);
    r(ctx, 23, 4, 2, 9, C.yelSh);
    r(ctx, 23, 5, 1, 7, C.yelHi);
    r(ctx, 8, 13, 32, 2, C.yel);
    r(ctx, 8, 14, 32, 1, C.yelSh);
    r(ctx, 21, 8, 6, 4, C.white);
    r(ctx, 23, 9, 2, 2, C.cor);
  } else if (hat === 'beret') {
    r(ctx, 23, 3, 3, 3, C.out);
    r(ctx, 10, 6, 28, 7, C.out);
    r(ctx, 11, 7, 26, 5, C.cor);
    r(ctx, 14, 7, 8, 2, C.corHi);
    r(ctx, 12, 11, 24, 2, C.corSh);
  } else if (hat === 'goggles') {
    r(ctx, 10, 11, 28, 6, C.out);
    r(ctx, 11, 13, 26, 2, C.mintSh);
    [12, 26].forEach((gx) => {
      r(ctx, gx, 10, 10, 8, C.out);
      r(ctx, gx + 1, 11, 8, 6, C.mint);
      r(ctx, gx + 2, 12, 6, 4, '#B6F5FF');
      r(ctx, gx + 2, 12, 3, 2, C.white);
    });
  } else if (hat === 'headband') {
    r(ctx, 10, 12, 28, 5, C.out);
    r(ctx, 11, 13, 26, 3, C.yel);
    r(ctx, 14, 13, 8, 1, C.yelHi);
  } else {
    r(ctx, 22, 1, 4, 4, C.out);
    r(ctx, 23, 2, 2, 2, C.cor);
    r(ctx, 19, 5, 10, 3, C.out);
    r(ctx, 17, 8, 14, 4, C.out);
    r(ctx, 15, 11, 18, 3, C.out);
    r(ctx, 20, 6, 8, 2, C.yel);
    r(ctx, 18, 8, 12, 3, C.yel);
    r(ctx, 16, 11, 16, 2, C.cor);
    r(ctx, 21, 7, 2, 4, C.yelHi);
  }

  if (mood === 'happy') {
    r(ctx, 39, 5, 2, 2, C.cor);
    r(ctx, 42, 5, 2, 2, C.cor);
    r(ctx, 39, 7, 5, 2, C.cor);
    r(ctx, 40, 9, 3, 1, C.cor);
    r(ctx, 41, 10, 1, 1, C.cor);
  } else if (mood === 'sleepy') {
    r(ctx, 39, 5, 4, 1, C.out);
    r(ctx, 41, 6, 1, 1, C.out);
    r(ctx, 40, 7, 1, 1, C.out);
    r(ctx, 39, 8, 4, 1, C.out);
  }
}
