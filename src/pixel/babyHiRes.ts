import { brush } from './brush';
import type { Outfit } from '../data/playroom';
import { drawCostumeHat, drawShirt } from './costume';
import type { DoodleScene, StageId } from '../types';

export type BabyMood = 'normal' | 'happy' | 'working' | 'sleepy' | 'calm' | 'pout';

export type BabyPose =
  | 'idle'
  | 'walkA'
  | 'walkB'
  | 'happy'
  | 'workUp'
  | 'workHit'
  | 'push'
  | 'seated'
  | 'kick'
  | 'sleep'
  | 'swim';

export function getMoodForScene(scene: DoodleScene, isTapHappy: boolean): BabyMood {
  if (isTapHappy) return 'happy';
  switch (scene) {
    case 'sleep':
      return 'sleepy';
    case 'breathe':
      return 'calm';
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
    case 'ramShare':
    case 'rehearsal':
    case 'seated':
      return 'happy';
    case 'nightGym':
      return 'normal'; // "밤엔 제가 눈이 말똥해요!" -> 초롱초롱 말똥한 눈!
    default:
      return 'normal';
  }
}

export function getHatKind(
  stage: StageId,
  scene: DoodleScene
): 'helmet' | 'beret' | 'goggles' | 'headband' | 'party' {
  if (scene === 'bubbles') return 'goggles';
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

export function shouldShowPacifier(
  stage: StageId,
  scene: DoodleScene,
  mood: BabyMood
): boolean {
  if (mood === 'sleepy') return true;
  return scene === 'idle' && mood === 'normal' && stage <= 4;
}

// 100% 정수 픽셀 헬퍼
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

const C = {
  out: '#361F17',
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
  hat: 'helmet' | 'beret' | 'goggles' | 'headband' | 'party',
  chubbyExtra = 0
) {
  const wAdd = chubbyExtra * 2;
  switch (hat) {
    case 'helmet': {
      r(ctx, x + 9 - chubbyExtra, y - 5, 14 + wAdd, 1, C.out);
      r(ctx, x + 7 - chubbyExtra, y - 4, 18 + wAdd, 1, C.out);
      r(ctx, x + 6 - chubbyExtra, y - 3, 20 + wAdd, 6, C.out);
      r(ctx, x + 4 - chubbyExtra, y + 3, 24 + wAdd, 3, C.out);

      r(ctx, x + 9 - chubbyExtra, y - 4, 14 + wAdd, 1, C.yel);
      r(ctx, x + 7 - chubbyExtra, y - 3, 18 + wAdd, 6, C.yel);
      r(ctx, x + 9 - chubbyExtra, y - 3, 5, 2, C.yelHi);
      r(ctx, x + 8 - chubbyExtra, y - 1, 3, 2, C.yelHi);
      r(ctx, x + 15, y - 5, 2, 7, C.yelSh);
      r(ctx, x + 15, y - 4, 1, 5, C.yelHi);
      r(ctx, x + 7 - chubbyExtra, y + 2, 18 + wAdd, 1, C.yelSh);

      r(ctx, x + 5 - chubbyExtra, y + 3, 22 + wAdd, 2, C.yel);
      r(ctx, x + 5 - chubbyExtra, y + 4, 22 + wAdd, 1, C.yelSh);
      r(ctx, x + 7 - chubbyExtra, y + 3, 8, 1, C.yelHi);

      r(ctx, x + 14, y - 1, 4, 3, C.white);
      r(ctx, x + 15, y, 2, 2, C.cor);
      break;
    }

    case 'beret': {
      // 완벽 좌우 대칭 짝수 폭 (flipX 시 1px 튐 없음!)
      r(ctx, x + 15, y - 6, 2, 2, C.out);
      r(ctx, x + 7 - chubbyExtra, y - 4, 18 + wAdd, 1, C.out);
      r(ctx, x + 5 - chubbyExtra, y - 3, 22 + wAdd, 5, C.out);
      r(ctx, x + 7 - chubbyExtra, y + 2, 18 + wAdd, 2, C.out);

      r(ctx, x + 8 - chubbyExtra, y - 3, 16 + wAdd, 4, C.cor);
      r(ctx, x + 6 - chubbyExtra, y - 2, 20 + wAdd, 3, C.cor);
      r(ctx, x + 9 - chubbyExtra, y - 3, 6, 2, C.corHi);
      r(ctx, x + 8 - chubbyExtra, y + 1, 16 + wAdd, 2, C.corSh);
      break;
    }

    case 'goggles': {
      r(ctx, x + 6 - chubbyExtra, y + 1, 20 + wAdd, 4, C.out);
      r(ctx, x + 7 - chubbyExtra, y + 2, 18 + wAdd, 2, C.mintSh);

      [x + 8, x + 17].forEach((lx) => {
        r(ctx, lx, y, 7, 6, C.out);
        r(ctx, lx + 1, y + 1, 5, 4, C.mint);
        r(ctx, lx + 2, y + 2, 3, 2, '#B6F5FF');
        r(ctx, lx + 2, y + 1, 2, 1, C.white);
      });
      break;
    }

    case 'headband': {
      r(ctx, x + 6 - chubbyExtra, y + 2, 20 + wAdd, 4, C.out);
      r(ctx, x + 7 - chubbyExtra, y + 3, 18 + wAdd, 2, C.yel);
      r(ctx, x + 9 - chubbyExtra, y + 3, 6, 1, C.yelHi);
      // 머리 바깥쪽 리본 매듭 꼬리
      const knotX = x + 26 + chubbyExtra;
      r(ctx, knotX, y + 3, 4, 3, C.out);
      r(ctx, knotX, y + 4, 3, 1, C.yel);
      r(ctx, knotX + 1, y + 5, 3, 2, C.out);
      r(ctx, knotX + 1, y + 5, 2, 1, C.yelSh);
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
  const wAdd = chubbyExtra * 2;

  // 귀
  r(ctx, x + 4 - chubbyExtra, y + 8, 4, 6, C.out);
  r(ctx, x + 5 - chubbyExtra, y + 9, 3, 4, C.skin);
  r(ctx, x + 6 - chubbyExtra, y + 10, 1, 2, C.earIn);

  r(ctx, x + 24 + chubbyExtra, y + 8, 4, 6, C.out);
  r(ctx, x + 24 + chubbyExtra, y + 9, 3, 4, C.skin);
  r(ctx, x + 25 + chubbyExtra, y + 10, 1, 2, C.earIn);

  // 두상
  r(ctx, x + 9 - chubbyExtra, y + 1, 14 + wAdd, 1, C.out);
  r(ctx, x + 7 - chubbyExtra, y + 2, 18 + wAdd, 2, C.out);
  r(ctx, x + 6 - chubbyExtra, y + 4, 20 + wAdd, 12, C.out);
  r(ctx, x + 7 - chubbyExtra, y + 16, 18 + wAdd, 2, C.out);
  r(ctx, x + 9 - chubbyExtra, y + 18, 14 + wAdd, 1, C.out);

  r(ctx, x + 9 - chubbyExtra, y + 2, 14 + wAdd, 16, C.skin);
  r(ctx, x + 7 - chubbyExtra, y + 4, 18 + wAdd, 12, C.skin);
  r(ctx, x + 8 - chubbyExtra, y + 3, 16 + wAdd, 14, C.skin);

  r(ctx, x + 10, y + 6, 12, 2, C.skinHi);
  r(ctx, x + 8, y + 12, 3, 2, C.skinHi);
  r(ctx, x + 21, y + 12, 3, 2, C.skinHi);
  r(ctx, x + 9 - chubbyExtra, y + 17, 14 + wAdd, 1, C.skinSh);

  // 앞머리
  r(ctx, x + 9 - chubbyExtra, y + 2, 14 + wAdd, 3, C.hairOut);
  r(ctx, x + 8 - chubbyExtra, y + 3, 16 + wAdd, 2, C.hair);
  r(ctx, x + 11, y + 2, 4, 2, C.hairHi);
  r(ctx, x + 17, y + 3, 3, 1, C.hairHi);
  r(ctx, x + 11, y + 5, 2, 1, C.hair);
  r(ctx, x + 15, y + 5, 3, 2, C.hair);
  r(ctx, x + 16, y + 5, 1, 1, C.hairHi);
  r(ctx, x + 20, y + 5, 2, 1, C.hair);

  // 볼터치
  r(ctx, x + 8, y + 13, 3, 2, C.blush);
  r(ctx, x + 21, y + 13, 3, 2, C.blush);

  // 눈 표정
  if (mood === 'sleepy' || mood === 'calm' || blink) {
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
    r(ctx, x + 9, y + 9, 2, 1, C.eyeDark);
    r(ctx, x + 11, y + 10, 2, 1, C.eyeDark);
    r(ctx, x + 9, y + 11, 2, 1, C.eyeDark);

    r(ctx, x + 21, y + 9, 2, 1, C.eyeDark);
    r(ctx, x + 19, y + 10, 2, 1, C.eyeDark);
    r(ctx, x + 21, y + 11, 2, 1, C.eyeDark);
  } else {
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

  // 코 & 입 / 쪽쪽이
  r(ctx, x + 15, y + 12, 2, 1, C.skinSh);

  if (showPacifier) {
    r(ctx, x + 13, y + 14, 6, 4, C.out);
    r(ctx, x + 14, y + 15, 4, 2, C.mint);
    r(ctx, x + 15, y + 15, 2, 2, C.yel);
    r(ctx, x + 15, y + 16, 2, 1, C.yelHi);
  } else if (mood === 'calm') {
    // 후~ 천천히 숨 내쉬는 동그란 입
    r(ctx, x + 15, y + 14, 2, 2, C.mouth);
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

export function drawHiResBaby(
  ctx: CanvasRenderingContext2D,
  x: number,
  footY: number,
  stage: StageId,
  scene: DoodleScene,
  pose: BabyPose,
  mood: BabyMood,
  blink: boolean,
  flipX = false,
  outfit?: Outfit
): void {
  const rx = Math.round(x);
  const hat = outfit?.hat ?? getHatKind(stage, scene);
  const drawHat = (y: number, extra: number) => {
    if (hat === 'helmet' || hat === 'beret' || hat === 'headband' || hat === 'goggles' || hat === 'party') {
      drawDetailedHat(ctx, 0, y, hat, extra);
    } else if (outfit) drawCostumeHat(ctx, outfit, y, extra);
  };
  const ov = outfit ? { main: outfit.fabric, sh: outfit.fabric, hi: outfit.trim } : getOverallPalette(stage);
  const g = getIntegerGrowthMetrics(stage);
  const totalH = 35 + g.torsoExtraH + g.legExtraH;
  const ry = Math.round(footY - totalH);

  ctx.save();
  if (flipX) {
    ctx.translate(rx + 32, ry);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(rx, ry);
  }

  if(outfit?.effect){
    const {oval,gleam,rect}=brush(ctx);
    const color=outfit.trim;
    if(outfit.effect==='wings'){
      for(const dir of [-1,1]){
        oval(16+dir*13,19,6,5,color); oval(16+dir*12,26,5,3,color);
        oval(16+dir*14,19,4,3,'#ffffffbd');gleam(16+dir*17,24,'#ffefac',1);
      }
    }else if(outfit.effect==='tail'){
      oval(30,30,5,3,color);oval(33,26,2,4,outfit.fabric);oval(35,31,3,2,outfit.fabric);
    }else{
      gleam(-1,14,'#fff5b0',2);gleam(32,7,color,2);
      rect(32,25,2,2,'#ffeb8e');rect(2,5,1,1,'#fff6d2');
    }
  }
  // ===== 1) 꿀잠 자는 복쮸 (중·후기 낮잠 변형 등) =====
  if (pose === 'sleep') {
    const sy = g.torsoExtraH + g.legExtraH;
    r(ctx, 1, 19 + sy, 14, 11, C.out);
    r(ctx, 2, 20 + sy, 12, 9, C.white);
    r(ctx, 2, 26 + sy, 12, 3, '#E8DFD1');

    drawDetailedFace(ctx, -2, 10 + sy, 'sleepy', true, true, 0);

    r(ctx, 13, 18 + sy, 19, 14, C.out);
    r(ctx, 14, 19 + sy, 17, 12, outfit?.fabric ?? C.mint);
    r(ctx, 14, 19 + sy, 17, 3, outfit?.trim ?? C.mintHi);
    r(ctx, 14, 28 + sy, 17, 3, outfit ? '#482c3138' : C.mintSh);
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
    const swimChubby = g.cheekExtraW > 0 ? 1 : 0;
    drawDetailedFace(ctx, 0, 1 + sy, mood, blink, false, swimChubby);
    if (stage >= 4) {
      r(ctx, 6 - swimChubby, 6 + sy, 2, 4, C.hair);
      r(ctx, 24 + swimChubby, 6 + sy, 2, 4, C.hair);
    }
    if (outfit) drawHat(1 + sy, swimChubby);
    else drawDetailedHat(ctx, 0, 1 + sy, 'goggles', swimChubby);

    r(ctx, 9, 19 + sy, 14, 6, C.out);
    r(ctx, 10, 20 + sy, 12, 5, C.shirt);

    // 탭해서 신났을 땐 양팔 만세!
    if (mood === 'happy') {
      r(ctx, 3, 15 + sy, 5, 7, C.out);
      r(ctx, 4, 16 + sy, 3, 2, C.skin);
      r(ctx, 4, 18 + sy, 3, 3, C.shirt);
      r(ctx, 24, 15 + sy, 5, 7, C.out);
      r(ctx, 25, 16 + sy, 3, 2, C.skin);
      r(ctx, 25, 18 + sy, 3, 3, C.shirt);
    } else {
      r(ctx, 4, 20 + sy, 6, 4, C.out);
      r(ctx, 5, 21 + sy, 4, 2, C.skin);
      r(ctx, 22, 20 + sy, 6, 4, C.out);
      r(ctx, 23, 21 + sy, 4, 2, C.skin);
    }

    r(ctx, 3, 23 + sy, 26, 8, C.out);
    r(ctx, 4, 24 + sy, 24, 6, outfit?.fabric ?? C.yel);
    r(ctx, 6, 24 + sy, 5, 6, outfit?.trim ?? C.white);
    r(ctx, 21, 24 + sy, 5, 6, outfit?.trim ?? C.white);
    r(ctx, 4, 28 + sy, 24, 2, '#381e3233');
    r(ctx, 8, 25 + sy, 16, 1, '#ffffff70');
    ctx.restore();
    return;
  }

  // ===== 3) 서 있는 / 걷는 / 작업 / 밀기 / 착석 / 발차기 =====
  const bob = pose === 'walkA' || pose === 'walkB' ? -1 : pose === 'seated' ? 4 : 0;
  const torsoY = 20 + bob;
  const torsoH = 10 + g.torsoExtraH;
  const legY = torsoY + torsoH - 1;
  const legH = 6 + g.legExtraH;
  const bodyPad = stage >= 5 ? 1 : 0;

  const legColor = stage === 1 ? '#E8CCA2' : stage === 2 ? C.white : ov.main;
  const legShade = stage === 1 ? '#D4B082' : stage === 2 ? '#D8E3EC' : ov.sh;

  // -- 다리 --
  if (pose === 'seated') {
    // 바닥에 톡 주저앉아 두 발 앞으로 뻗은 귀여운 착석 자세!
    r(ctx, 5, legY - 2, 9, 5, C.out);
    r(ctx, 6, legY - 1, 5, 3, legColor);
    r(ctx, 6, legY - 1, 3, 3, C.skin);
    r(ctx, 18, legY - 2, 9, 5, C.out);
    r(ctx, 21, legY - 1, 5, 3, legColor);
    r(ctx, 23, legY - 1, 3, 3, C.skin);
  } else if (pose === 'walkA') {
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

  // -- 몸통 --
  const bx0 = 8 - bodyPad;
  const bw = 16 + bodyPad * 2;
  r(ctx, bx0, torsoY, bw, torsoH, C.out);

  if (stage === 1) {
    r(ctx, bx0 + 1, torsoY + 1, bw - 2, torsoH - 2, '#FFF2D6');
    r(ctx, bx0 + 1, torsoY + 1, bw - 2, 2, '#FFE0B5');
    r(ctx, bx0 + 1, torsoY + torsoH - 3, bw - 2, 2, '#E8CCA2');
    r(ctx, bx0 + 3, torsoY + 2, bw - 6, 2, C.yel);
    r(ctx, 15, torsoY + 5, 2, 2, C.cor);
  } else if (stage === 2) {
    r(ctx, bx0 + 1, torsoY + 1, bw - 2, torsoH - 5, C.shirt);
    r(ctx, bx0 + 1, torsoY + torsoH - 4, bw - 2, 3, C.white);
    r(ctx, bx0 + 1, torsoY + torsoH - 2, bw - 2, 1, '#D8E3EC');
    r(ctx, bx0 + 2, torsoY + torsoH - 4, 2, 2, C.yel);
    r(ctx, bx0 + bw - 4, torsoY + torsoH - 4, 2, 2, C.yel);
    r(ctx, 15, torsoY + 3, 2, 2, C.cor);
  } else {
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

  if (outfit) {
    drawShirt(ctx, outfit, torsoY, torsoH, bodyPad);
    if (outfit.shoes && pose !== 'seated' && pose !== 'kick') {
      r(ctx, 10, legY + legH - (pose === 'walkB' ? 4 : 3), 4, 2, '#ed4b49');
      r(ctx, 18, legY + legH - (pose === 'walkA' ? 4 : 3), 4, 2, '#ed4b49');
    }
  }
  // -- 팔 (완벽 좌우 대칭!) --
  const armL = bx0 - 4;
  const armR = bx0 + bw - 1;
  if (pose === 'happy') {
    // 왼팔 [armL-1, armL+4), 오른팔 [armR+1, armR+6) => 합 32 완벽 대칭!
    r(ctx, armL - 1, torsoY - 4, 5, 7, C.out);
    r(ctx, armL, torsoY - 1, 3, 3, C.shirt);
    r(ctx, armL, torsoY - 3, 3, 2, C.skin);

    r(ctx, armR + 1, torsoY - 4, 5, 7, C.out);
    r(ctx, armR + 2, torsoY - 1, 3, 3, C.shirt);
    r(ctx, armR + 2, torsoY - 3, 3, 2, C.skin);
  } else if (pose === 'push') {
    // 양옆 벽을 영차영차 밀어내는 포즈!
    r(ctx, armL - 3, torsoY + 1, 8, 5, C.out);
    r(ctx, armL + 1, torsoY + 2, 3, 3, C.shirt);
    r(ctx, armL - 2, torsoY + 2, 3, 3, C.skin);

    r(ctx, armR, torsoY + 1, 8, 5, C.out);
    r(ctx, armR + 1, torsoY + 2, 3, 3, C.shirt);
    r(ctx, armR + 4, torsoY + 2, 3, 3, C.skin);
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

  // -- 얼굴 & 단계별 모자 (chubbyExtra 반영!) --
  const showPacifier = shouldShowPacifier(stage, scene, mood);
  drawDetailedFace(ctx, 0, 2 + bob, mood, blink, showPacifier, g.cheekExtraW);
  if (stage >= 4) {
    r(ctx, 6 - g.cheekExtraW, 7 + bob, 2, 4, C.hair);
    r(ctx, 24 + g.cheekExtraW, 7 + bob, 2, 4, C.hair);
  }
  drawHat(2 + bob, g.cheekExtraW);

  ctx.restore();
}

/**
 * 스타듀밸리식 대화창 전용 48 x 48 클로즈업 아기 얼굴 초상화 (캔버스 아기와 100% 동기화!)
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
      : mood === 'calm'
        ? '#DFF5EE'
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

  // 얼굴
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

  // 앞머리 + 4~6단계 구레나룻(옆머리) 동기화
  r(ctx, 13, 12, 22, 4, C.hairOut);
  r(ctx, 12, 14, 24, 3, C.hair);
  r(ctx, 16, 13, 6, 2, C.hairHi);
  r(ctx, 26, 14, 4, 2, C.hairHi);
  r(ctx, 15, 17, 4, 2, C.hair);
  r(ctx, 22, 17, 5, 3, C.hair);
  r(ctx, 24, 17, 2, 2, C.hairHi);
  r(ctx, 30, 17, 3, 2, C.hair);
  if (stage >= 4) {
    r(ctx, 11, 18, 3, 6, C.hair);
    r(ctx, 34, 18, 3, 6, C.hair);
  }

  // 볼터치
  r(ctx, 13, 28, 6, 3, C.blush);
  r(ctx, 14, 27, 4, 1, C.blushSoft);
  r(ctx, 29, 28, 6, 3, C.blush);
  r(ctx, 30, 27, 4, 1, C.blushSoft);

  // 눈
  if (mood === 'sleepy' || mood === 'calm' || blink) {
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

  // 코 & 입 (쪽쪽이 조건 통일 + pout 말하기 지원!)
  r(ctx, 23, 27, 2, 2, C.skinSh);
  const portraitPacifier = shouldShowPacifier(stage, scene, mood) && !talkOpen;

  if (portraitPacifier) {
    r(ctx, 20, 30, 8, 5, C.out);
    r(ctx, 21, 31, 6, 3, C.mint);
    r(ctx, 22, 31, 4, 3, C.yel);
    r(ctx, 23, 32, 2, 2, C.yelHi);
  } else if (mood === 'calm') {
    r(ctx, 22, 31, 4, talkOpen ? 3 : 2, C.mouth);
    r(ctx, 23, 31, 2, 1, C.mouthIn);
  } else if (talkOpen) {
    r(ctx, 21, 30, 6, 4, C.mouth);
    r(ctx, 22, 31, 4, 3, C.mouthIn);
    r(ctx, 22, 30, 4, 1, C.white);
  } else if (mood === 'pout') {
    r(ctx, 21, 32, 2, 1, C.mouth);
    r(ctx, 23, 31, 2, 1, C.mouth);
    r(ctx, 25, 32, 2, 1, C.mouth);
  } else if (mood === 'happy') {
    r(ctx, 21, 30, 6, 4, C.mouth);
    r(ctx, 22, 31, 4, 3, C.mouthIn);
  } else if (mood === 'working') {
    r(ctx, 21, 31, 6, 2, C.mouth);
    r(ctx, 24, 32, 3, 3, C.cor);
  } else {
    r(ctx, 21, 31, 1, 1, C.mouth);
    r(ctx, 22, 32, 4, 1, C.mouth);
    r(ctx, 26, 31, 1, 1, C.mouth);
  }

  // 모자 (머리띠 리본 꼬리까지 동기화!)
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
    r(ctx, 23, 3, 2, 3, C.out);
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
    r(ctx, 38, 13, 5, 4, C.out);
    r(ctx, 38, 14, 4, 2, C.yel);
    r(ctx, 40, 16, 4, 3, C.out);
    r(ctx, 40, 17, 3, 1, C.yelSh);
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

  // 상태 미니 이모티콘 (sleepy에만 Z, calm엔 평온 민트 반짝!)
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
  } else if (mood === 'calm') {
    r(ctx, 40, 6, 3, 1, C.mintSh);
    r(ctx, 41, 5, 1, 3, C.mintSh);
  }
}
