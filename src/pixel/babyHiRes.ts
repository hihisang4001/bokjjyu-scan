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
    case 'battery':
    case 'breathe':
      return 'sleepy';
    case 'inspector':
    case 'radar':
    case 'dizzy' as DoodleScene:
    case 'elevator':
    case 'paint':
    case 'massage':
      return 'pout';
    case 'hammer':
    case 'bricks':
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

// 픽셀 단위 사각형 헬퍼 (항상 정수 좌표)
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

// ==================== 컬러 팔레트 (16비트 스타듀밸리 웜 톤) ====================
const C = {
  out: '#4A2F24', // 따뜻한 초코 브라운 외곽선
  skinHi: '#FFEADA', // 피부 하이라이트
  skin: '#FFD5BA', // 보송보송 아기 피부
  skinSh: '#F0B28F', // 피부 음영
  earIn: '#F5A598', // 귀 안쪽 핑크
  blush: '#FF8A96', // 발그레 볼터치
  blushSoft: '#FFB8C0',
  hairOut: '#5B3624',
  hair: '#875539',
  hairHi: '#B37B58',
  eyeDark: '#241612',
  eyeIris: '#664030',
  white: '#FFFFFF',
  mouth: '#C85E63',
  mouthIn: '#E88A8E',
  shirt: '#FFF8EA',
  shirtSh: '#E8D9BE',
  overall: '#86BFE0', // 파스텔 데님/하늘 멜빵
  overallSh: '#5E98BD',
  overallHi: '#B2DEF5',
  yelHi: '#FFF5B8',
  yel: '#F7C63E',
  yelSh: '#D49514',
  corHi: '#FFB8AE',
  cor: '#FF8478',
  corSh: '#D65A52',
  mintHi: '#B5F5E1',
  mint: '#6ED4B5',
  mintSh: '#44A387',
  wood: '#C98E57',
  woodSh: '#946032',
};

function getOverallPalette(stage: StageId) {
  if (stage <= 2) {
    // 1~2단계: 사랑스러운 하늘 멜빵 우주복
    return { main: C.overall, sh: C.overallSh, hi: C.overallHi };
  }
  if (stage === 3) {
    // 3단계: 살구 코랄 멜빵
    return { main: C.cor, sh: C.corSh, hi: C.corHi };
  }
  if (stage === 4) {
    // 4단계: 민트 수영복
    return { main: C.mint, sh: C.mintSh, hi: C.mintHi };
  }
  // 5~6단계: 해바라기 옐로우 멜빵
  return { main: '#F5C953', sh: '#CE981E', hi: '#FFE899' };
}

function drawDetailedHat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hat: 'helmet' | 'beret' | 'goggles' | 'headband' | 'party'
) {
  switch (hat) {
    case 'helmet': {
      // 노란 안전모 (3단계 입체 음영 + 중앙 능선 + 하트 마크)
      r(ctx, x + 9, y - 5, 14, 1, C.out);
      r(ctx, x + 7, y - 4, 18, 1, C.out);
      r(ctx, x + 6, y - 3, 20, 6, C.out);
      r(ctx, x + 4, y + 3, 24, 3, C.out);

      // 돔 채우기
      r(ctx, x + 9, y - 4, 14, 1, C.yel);
      r(ctx, x + 7, y - 3, 18, 6, C.yel);
      // 하이라이트 (왼쪽 위)
      r(ctx, x + 9, y - 3, 5, 2, C.yelHi);
      r(ctx, x + 8, y - 1, 3, 2, C.yelHi);
      // 중앙 안전 능선
      r(ctx, x + 15, y - 5, 2, 7, C.yelSh);
      r(ctx, x + 15, y - 4, 1, 5, C.yelHi);
      // 돔 하단 음영
      r(ctx, x + 7, y + 2, 18, 1, C.yelSh);
      // 챙
      r(ctx, x + 5, y + 3, 22, 2, C.yel);
      r(ctx, x + 5, y + 4, 22, 1, C.yelSh);
      r(ctx, x + 7, y + 3, 8, 1, C.yelHi);
      // 앞쪽 작은 흰색 하트 엠블럼
      r(ctx, x + 14, y - 1, 4, 3, C.white);
      r(ctx, x + 15, y, 2, 2, C.cor);
      break;
    }

    case 'beret': {
      // 살구 코랄 화가 베레모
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
      // 반짝이는 민트 물안경 (이마 위)
      r(ctx, x + 6, y + 1, 20, 4, C.out);
      r(ctx, x + 7, y + 2, 18, 2, C.mintSh);

      // 왼쪽/오른쪽 렌즈
      [x + 8, x + 17].forEach((lx) => {
        r(ctx, lx, y, 7, 6, C.out);
        r(ctx, lx + 1, y + 1, 5, 4, C.mint);
        r(ctx, lx + 2, y + 2, 3, 2, '#B6F5FF');
        r(ctx, lx + 2, y + 1, 2, 1, C.white);
      });
      break;
    }

    case 'headband': {
      // 스포티 노란 헤어밴드 + 리본 꼬리
      r(ctx, x + 6, y + 2, 20, 4, C.out);
      r(ctx, x + 7, y + 3, 18, 2, C.yel);
      r(ctx, x + 9, y + 3, 6, 1, C.yelHi);
      // 오른쪽 리본 꼬리
      r(ctx, x + 26, y + 3, 4, 3, C.out);
      r(ctx, x + 26, y + 4, 3, 1, C.yel);
      r(ctx, x + 27, y + 5, 3, 2, C.out);
      r(ctx, x + 27, y + 5, 2, 1, C.yelSh);
      break;
    }

    case 'party': {
      // 파티 꼬깔 모자 + 코랄 방울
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
  showPacifier: boolean
) {
  // ===== 1. 동글동글 아기 귀 (좌/우) =====
  // 왼쪽 귀
  r(ctx, x + 4, y + 8, 4, 6, C.out);
  r(ctx, x + 5, y + 9, 3, 4, C.skin);
  r(ctx, x + 6, y + 10, 1, 2, C.earIn);
  // 오른쪽 귀
  r(ctx, x + 24, y + 8, 4, 6, C.out);
  r(ctx, x + 24, y + 9, 3, 4, C.skin);
  r(ctx, x + 25, y + 10, 1, 2, C.earIn);

  // ===== 2. 통통한 아기 두상 & 볼살 (18 x 16) =====
  r(ctx, x + 9, y + 1, 14, 1, C.out);
  r(ctx, x + 7, y + 2, 18, 2, C.out);
  r(ctx, x + 6, y + 4, 20, 11, C.out);
  r(ctx, x + 7, y + 15, 18, 2, C.out);
  r(ctx, x + 9, y + 17, 14, 1, C.out);

  // 피부 베이스
  r(ctx, x + 9, y + 2, 14, 15, C.skin);
  r(ctx, x + 7, y + 4, 18, 11, C.skin);
  r(ctx, x + 8, y + 3, 16, 13, C.skin);

  // 피부 하이라이트 (이마 & 볼 위)
  r(ctx, x + 10, y + 4, 10, 3, C.skinHi);
  r(ctx, x + 8, y + 11, 3, 2, C.skinHi);
  r(ctx, x + 21, y + 11, 3, 2, C.skinHi);

  // 턱·귀 옆 음영
  r(ctx, x + 9, y + 16, 14, 1, C.skinSh);
  r(ctx, x + 8, y + 15, 2, 1, C.skinSh);
  r(ctx, x + 22, y + 15, 2, 1, C.skinSh);

  // ===== 3. 복슬복슬 아기 앞머리 컬 =====
  r(ctx, x + 9, y + 2, 14, 3, C.hairOut);
  r(ctx, x + 8, y + 3, 16, 3, C.hair);
  r(ctx, x + 10, y + 2, 12, 2, C.hair);
  r(ctx, x + 11, y + 2, 4, 2, C.hairHi);
  r(ctx, x + 17, y + 3, 3, 1, C.hairHi);
  // 귀여운 앞머리 가닥 (이마 위로 살짝 내려온 컬)
  r(ctx, x + 11, y + 5, 3, 2, C.hair);
  r(ctx, x + 15, y + 5, 3, 3, C.hair);
  r(ctx, x + 16, y + 6, 1, 2, C.hairHi);
  r(ctx, x + 20, y + 5, 2, 2, C.hair);

  // ===== 4. 발그레 볼터치 =====
  r(ctx, x + 8, y + 12, 4, 2, C.blush);
  r(ctx, x + 9, y + 11, 2, 1, C.blushSoft);
  r(ctx, x + 20, y + 12, 4, 2, C.blush);
  r(ctx, x + 21, y + 11, 2, 1, C.blushSoft);

  // ===== 5. 눈 표정 (4 x 5 촉촉한 큰 눈!) =====
  if (mood === 'sleepy' || blink) {
    // 평온한 감은 눈
    r(ctx, x + 9, y + 10, 4, 1, C.eyeDark);
    r(ctx, x + 10, y + 11, 2, 1, C.eyeDark);
    r(ctx, x + 19, y + 10, 4, 1, C.eyeDark);
    r(ctx, x + 20, y + 11, 2, 1, C.eyeDark);
  } else if (mood === 'happy') {
    // 반달 웃음 눈 (^ ^)
    r(ctx, x + 10, y + 8, 2, 1, C.eyeDark);
    r(ctx, x + 9, y + 9, 1, 2, C.eyeDark);
    r(ctx, x + 12, y + 9, 1, 2, C.eyeDark);

    r(ctx, x + 20, y + 8, 2, 1, C.eyeDark);
    r(ctx, x + 19, y + 9, 1, 2, C.eyeDark);
    r(ctx, x + 22, y + 9, 1, 2, C.eyeDark);
  } else if (mood === 'pout') {
    // 귀여운 > < 찡긋 표정
    r(ctx, x + 9, y + 8, 2, 1, C.eyeDark);
    r(ctx, x + 11, y + 9, 2, 1, C.eyeDark);
    r(ctx, x + 9, y + 10, 2, 1, C.eyeDark);

    r(ctx, x + 21, y + 8, 2, 1, C.eyeDark);
    r(ctx, x + 19, y + 9, 2, 1, C.eyeDark);
    r(ctx, x + 21, y + 10, 2, 1, C.eyeDark);
  } else {
    // 초롱초롱 큰 아기 눈 (하이라이트 2개 + 홍채 명암)
    [x + 9, x + 19].forEach((ex) => {
      r(ctx, ex, y + 8, 4, 4, C.eyeDark);
      r(ctx, ex + 1, y + 11, 2, 1, C.eyeIris);
      r(ctx, ex, y + 8, 2, 2, C.white); // 큰 하이라이트
      r(ctx, ex + 3, y + 11, 1, 1, C.white); // 작은 하이라이트
    });
    // 집중 모드(working)일 때 귀여운 힘준 눈썹
    if (mood === 'working') {
      r(ctx, x + 9, y + 6, 3, 1, C.hairOut);
      r(ctx, x + 12, y + 7, 1, 1, C.hairOut);
      r(ctx, x + 20, y + 6, 3, 1, C.hairOut);
      r(ctx, x + 19, y + 7, 1, 1, C.hairOut);
    }
  }

  // ===== 6. 작은 단추 코 & 입 / 쪽쪽이(공갈젖꼭지) =====
  r(ctx, x + 15, y + 11, 2, 1, C.skinSh);

  if (showPacifier && (mood === 'normal' || mood === 'sleepy')) {
    // 귀여운 노란/민트 쪽쪽이(공갈젖꼭지)! — 아기 느낌 200%
    r(ctx, x + 13, y + 13, 6, 4, C.out);
    r(ctx, x + 14, y + 14, 4, 2, C.mint);
    r(ctx, x + 15, y + 14, 2, 2, C.yel);
    r(ctx, x + 15, y + 15, 2, 2, C.yelHi);
  } else if (mood === 'happy') {
    // 활짝 웃는 입
    r(ctx, x + 14, y + 13, 4, 3, C.mouth);
    r(ctx, x + 15, y + 14, 2, 2, C.mouthIn);
  } else if (mood === 'pout') {
    // 귀여운 삐죽 물결 입
    r(ctx, x + 14, y + 14, 1, 1, C.mouth);
    r(ctx, x + 15, y + 13, 2, 1, C.mouth);
    r(ctx, x + 17, y + 14, 1, 1, C.mouth);
  } else if (mood === 'working') {
    // 집중해서 혀 살짝 낼름!
    r(ctx, x + 14, y + 13, 4, 1, C.mouth);
    r(ctx, x + 16, y + 14, 2, 2, C.cor);
  } else {
    // 방긋 아기 미소
    r(ctx, x + 14, y + 13, 1, 1, C.mouth);
    r(ctx, x + 15, y + 14, 2, 1, C.mouth);
    r(ctx, x + 17, y + 13, 1, 1, C.mouth);
  }
}

/**
 * 주차(4~40주)에 따른 아기 크기 스케일 (쪼꼬미 0.85x -> 만삭 든든 복쮸 1.22x)
 */
export function getGrowthScaleForWeek(week: number): number {
  const t = Math.max(0, Math.min(1, (week - 4) / 36));
  return 0.85 + t * 0.37;
}

/**
 * 32 x 36 고해상도 16비트 도트 아기 '복쮸' 렌더러 (주차별 크기 + 복장·앞머리 성장 반영)
 */
export function drawHiResBaby(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  week: number,
  stage: StageId,
  scene: DoodleScene,
  pose: BabyPose,
  mood: BabyMood,
  blink: boolean,
  flipX = false
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const hat = getHatKind(stage, scene);
  const ov = getOverallPalette(stage);
  const scale = getGrowthScaleForWeek(week);

  ctx.save();
  // 발바닥 중앙(x + 16, y + 35) 기준으로 커져서 항상 바닥에 딱 붙어 성장!
  ctx.translate(rx + 16, ry + 35);
  ctx.scale(flipX ? -scale : scale, scale);
  ctx.translate(-16, -35);

  // ===== 1) 꿀잠 자는 복쮸 (베개 + 민트 별 이불) =====
  if (pose === 'sleep') {
    // 푹신한 흰 베개
    r(ctx, 1, 19, 14, 11, C.out);
    r(ctx, 2, 20, 12, 9, C.white);
    r(ctx, 2, 26, 12, 3, '#E8DFD1');

    // 귀여운 아기 얼굴 (베개 위)
    drawDetailedFace(ctx, -2, 11, 'sleepy', true, true);

    // 푹신한 민트 별무늬 이불
    r(ctx, 13, 18, 19, 14, C.out);
    r(ctx, 14, 19, 17, 12, C.mint);
    r(ctx, 14, 19, 17, 3, C.mintHi);
    r(ctx, 14, 28, 17, 3, C.mintSh);
    // 이불 위 노란 별 패턴
    r(ctx, 18, 23, 2, 2, C.yelHi);
    r(ctx, 25, 25, 2, 2, C.yelHi);
    r(ctx, 23, 21, 1, 1, C.white);

    // 이불 위로 살짝 나온 오동통 손
    r(ctx, 11, 24, 4, 4, C.out);
    r(ctx, 12, 25, 2, 2, C.skin);
    ctx.restore();
    return;
  }

  // ===== 2) 수영장 튜브 탄 복쮸 =====
  if (pose === 'swim') {
    // 머리 + 물안경
    drawDetailedFace(ctx, 0, 2, mood, blink, false);
    drawDetailedHat(ctx, 0, 2, 'goggles');

    // 상체
    r(ctx, 9, 19, 14, 6, C.out);
    r(ctx, 10, 20, 12, 5, C.shirt);

    // 오동통한 팔 파닥파닥
    r(ctx, 4, 20, 6, 4, C.out);
    r(ctx, 5, 21, 4, 2, C.skin);
    r(ctx, 22, 20, 6, 4, C.out);
    r(ctx, 23, 21, 4, 2, C.skin);

    // 줄무늬 노란 튜브
    r(ctx, 3, 23, 26, 8, C.out);
    r(ctx, 4, 24, 24, 6, C.yel);
    r(ctx, 6, 24, 5, 6, C.white);
    r(ctx, 21, 24, 5, 6, C.white);
    r(ctx, 4, 28, 24, 2, C.yelSh);
    r(ctx, 8, 25, 16, 1, C.yelHi);
    ctx.restore();
    return;
  }

  // ===== 3) 서 있는 / 걷는 / 작업하는 / 발차기 32x36 SD 아기 복쮸 =====
  const bob = pose === 'walkA' || pose === 'walkB' ? -1 : 0;

  // -- 다리 & 오동통한 맨발 --
  if (pose === 'walkA') {
    // 왼발 앞, 오른발 뒤
    r(ctx, 9, 29, 6, 6, C.out);
    r(ctx, 10, 29, 4, 3, ov.main);
    r(ctx, 10, 32, 4, 2, C.skin);
    r(ctx, 17, 28, 6, 5, C.out);
    r(ctx, 18, 28, 4, 2, ov.sh);
    r(ctx, 18, 30, 4, 2, C.skinSh);
  } else if (pose === 'walkB') {
    r(ctx, 9, 28, 6, 5, C.out);
    r(ctx, 10, 28, 4, 2, ov.sh);
    r(ctx, 10, 30, 4, 2, C.skinSh);
    r(ctx, 17, 29, 6, 6, C.out);
    r(ctx, 18, 29, 4, 3, ov.main);
    r(ctx, 18, 32, 4, 2, C.skin);
  } else if (pose === 'kick') {
    // 왼발 고정, 오른발 높이 퍽! 발차기
    r(ctx, 9, 29, 6, 6, C.out);
    r(ctx, 10, 29, 4, 3, ov.main);
    r(ctx, 10, 32, 4, 2, C.skin);
    // 오른다리 앞으로 쭉!
    r(ctx, 21, 25, 8, 5, C.out);
    r(ctx, 21, 26, 4, 3, ov.main);
    r(ctx, 25, 26, 3, 3, C.skin);
  } else {
    // 기본 양발 나란히 (발가락 느낌)
    [9, 17].forEach((lx) => {
      r(ctx, lx, 29, 6, 6, C.out);
      r(ctx, lx + 1, 29, 4, 2, ov.main);
      r(ctx, lx + 1, 31, 4, 3, C.skin);
      r(ctx, lx + 2, 31, 2, 1, C.skinHi);
    });
  }

  // -- 몸통 (주차별 의상 성장: 1단계 포근한 속싸개 → 2단계 배냇저고리+기저귀 → 3단계~ 멜빵 우주복!) --
  if (stage === 1) {
    // 1단계(4~7주): 쪼꼬미 아기 속싸개(포대기) + 노란 리본 띠
    r(ctx, 8, 19 + bob, 16, 11, C.out);
    r(ctx, 9, 20 + bob, 14, 9, '#FFF2D6');
    r(ctx, 9, 20 + bob, 14, 2, '#FFE0B5');
    r(ctx, 9, 27 + bob, 14, 2, '#E8CCA2');
    // 속싸개 대각선 여밈 + 가운데 코랄 하트 핀
    r(ctx, 11, 21 + bob, 10, 2, '#F7C63E');
    r(ctx, 15, 24 + bob, 2, 2, C.cor);
  } else if (stage === 2) {
    // 2단계(8~12주): 크림 배냇저고리 + 몽글몽글 흰 기저귀!
    r(ctx, 8, 19 + bob, 16, 11, C.out);
    r(ctx, 9, 20 + bob, 14, 5, C.shirt);
    r(ctx, 9, 20 + bob, 14, 1, C.shirtSh);
    // 몽글몽글 흰 기저귀 + 노란 테이프
    r(ctx, 9, 25 + bob, 14, 4, C.white);
    r(ctx, 9, 28 + bob, 14, 1, '#D8E3EC');
    r(ctx, 10, 25 + bob, 2, 2, C.yel);
    r(ctx, 20, 25 + bob, 2, 2, C.yel);
    r(ctx, 15, 22 + bob, 2, 2, C.cor);
  } else {
    // 3~6단계(13~40주): 쑥쑥 자란 아기 멜빵 우주복!
    r(ctx, 8, 19 + bob, 16, 11, C.out);
    r(ctx, 9, 20 + bob, 14, 9, C.shirt);
    r(ctx, 9, 20 + bob, 14, 2, C.shirtSh);

    r(ctx, 9, 24 + bob, 14, 5, ov.main);
    r(ctx, 11, 20 + bob, 10, 5, ov.main);
    r(ctx, 10, 20 + bob, 2, 4, ov.sh);
    r(ctx, 20, 20 + bob, 2, 4, ov.sh);
    r(ctx, 9, 28 + bob, 14, 1, ov.sh);
    r(ctx, 12, 24 + bob, 8, 1, ov.hi);

    r(ctx, 11, 22 + bob, 2, 2, C.yel);
    r(ctx, 19, 22 + bob, 2, 2, C.yel);
    r(ctx, 15, 25 + bob, 2, 2, C.cor);
  }

  // -- 팔 (포즈별 움직임!) --
  if (pose === 'happy') {
    // 양팔 만세!
    r(ctx, 3, 15 + bob, 5, 7, C.out);
    r(ctx, 4, 18 + bob, 4, 3, C.shirt);
    r(ctx, 4, 16 + bob, 3, 2, C.skin);

    r(ctx, 24, 15 + bob, 5, 7, C.out);
    r(ctx, 24, 18 + bob, 4, 3, C.shirt);
    r(ctx, 25, 16 + bob, 3, 2, C.skin);
  } else if (pose === 'workUp') {
    // 왼팔 자연스럽게, 오른팔 높이 치켜듦!
    r(ctx, 4, 20 + bob, 5, 6, C.out);
    r(ctx, 5, 21 + bob, 3, 2, C.shirt);
    r(ctx, 5, 23 + bob, 3, 2, C.skin);

    r(ctx, 23, 15 + bob, 6, 7, C.out);
    r(ctx, 24, 19 + bob, 4, 2, C.shirt);
    r(ctx, 25, 16 + bob, 3, 3, C.skin);
  } else if (pose === 'workHit') {
    // 오른팔 힘차게 앞으로 내려침!
    r(ctx, 4, 20 + bob, 5, 6, C.out);
    r(ctx, 5, 21 + bob, 3, 2, C.shirt);
    r(ctx, 5, 23 + bob, 3, 2, C.skin);

    r(ctx, 23, 21 + bob, 7, 5, C.out);
    r(ctx, 24, 22 + bob, 3, 3, C.shirt);
    r(ctx, 27, 22 + bob, 2, 3, C.skin);
  } else {
    const lShift = pose === 'walkA' ? -1 : pose === 'walkB' ? 1 : 0;
    // 왼팔
    r(ctx, 4, 20 + bob + lShift, 5, 6, C.out);
    r(ctx, 5, 21 + bob + lShift, 3, 2, C.shirt);
    r(ctx, 5, 23 + bob + lShift, 3, 2, C.skin);
    // 오른팔
    r(ctx, 23, 20 + bob - lShift, 5, 6, C.out);
    r(ctx, 24, 21 + bob - lShift, 3, 2, C.shirt);
    r(ctx, 24, 23 + bob - lShift, 3, 2, C.skin);
  }

  // -- 얼굴 & 단계별 모자 (5~6단계엔 풍성한 옆머리 추가!) --
  const showPacifier = scene === 'idle' && mood === 'normal' && stage <= 4;
  drawDetailedFace(ctx, 0, 2 + bob, mood, blink, showPacifier);
  if (stage >= 4) {
    // 중·후기에는 머리카락이 더 풍성하게 자란 모습!
    r(ctx, 6, 7 + bob, 2, 4, C.hair);
    r(ctx, 24, 7 + bob, 2, 4, C.hair);
  }
  drawDetailedHat(ctx, 0, 2 + bob, hat);

  ctx.restore();
}

/**
 * 스타듀밸리식 대화창 전용 48 x 48 클로즈업 아기 얼굴 초상화!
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

  // 따뜻한 파스텔 배경 + 반짝이
  const bgColor =
    mood === 'sleepy'
      ? '#DCE9F2'
      : mood === 'pout'
        ? '#FCE4E1'
        : mood === 'happy'
          ? '#FFF3C9'
          : '#F7EBD5';
  r(ctx, 0, 0, 48, 48, bgColor);

  // 배경 코너 부드러운 픽셀 점
  r(ctx, 4, 5, 2, 2, '#FFFFFF');
  r(ctx, 41, 7, 2, 2, '#FFFFFF');
  r(ctx, 6, 39, 1, 1, '#FFFFFF');

  const hat = getHatKind(stage, scene);
  const ov = getOverallPalette(stage);

  // ===== 어깨 & 단계별 의상 상단 (y = 38..48) =====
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

  // ===== 동그란 귀 (좌/우) =====
  r(ctx, 6, 21, 6, 9, C.out);
  r(ctx, 7, 22, 5, 7, C.skin);
  r(ctx, 9, 24, 2, 3, C.earIn);

  r(ctx, 36, 21, 6, 9, C.out);
  r(ctx, 36, 22, 5, 7, C.skin);
  r(ctx, 37, 24, 2, 3, C.earIn);

  // ===== 통통한 아기 얼굴 (28 x 25) =====
  r(ctx, 14, 11, 20, 2, C.out);
  r(ctx, 11, 13, 26, 2, C.out);
  r(ctx, 10, 15, 28, 19, C.out);
  r(ctx, 11, 34, 26, 3, C.out);
  r(ctx, 14, 37, 20, 2, C.out);

  r(ctx, 14, 13, 20, 24, C.skin);
  r(ctx, 12, 15, 24, 20, C.skin);
  r(ctx, 11, 17, 26, 16, C.skin);

  // 피부 하이라이트 & 턱 음영
  r(ctx, 15, 16, 15, 4, C.skinHi);
  r(ctx, 13, 28, 4, 2, C.skinHi);
  r(ctx, 31, 28, 4, 2, C.skinHi);
  r(ctx, 14, 35, 20, 2, C.skinSh);
  r(ctx, 12, 33, 3, 2, C.skinSh);
  r(ctx, 33, 33, 3, 2, C.skinSh);

  // ===== 복슬복슬 곱슬 앞머리 =====
  r(ctx, 13, 12, 22, 5, C.hairOut);
  r(ctx, 12, 14, 24, 4, C.hair);
  r(ctx, 15, 13, 18, 3, C.hair);
  r(ctx, 16, 13, 6, 2, C.hairHi);
  r(ctx, 26, 14, 4, 2, C.hairHi);
  // 귀여운 이마 컬 3가닥
  r(ctx, 15, 17, 4, 3, C.hair);
  r(ctx, 22, 17, 5, 4, C.hair);
  r(ctx, 24, 18, 2, 2, C.hairHi);
  r(ctx, 30, 17, 3, 3, C.hair);

  // ===== 발그레 볼터치 =====
  r(ctx, 13, 28, 6, 3, C.blush);
  r(ctx, 14, 27, 4, 1, C.blushSoft);
  r(ctx, 29, 28, 6, 3, C.blush);
  r(ctx, 30, 27, 4, 1, C.blushSoft);

  // ===== 눈 (6 x 6 대형 초롱초롱 눈!) =====
  if (mood === 'sleepy' || blink) {
    r(ctx, 14, 24, 6, 2, C.eyeDark);
    r(ctx, 15, 25, 4, 1, C.eyeDark);
    r(ctx, 28, 24, 6, 2, C.eyeDark);
    r(ctx, 29, 25, 4, 1, C.eyeDark);
  } else if (mood === 'happy') {
    r(ctx, 15, 21, 4, 2, C.eyeDark);
    r(ctx, 14, 23, 2, 2, C.eyeDark);
    r(ctx, 18, 23, 2, 2, C.eyeDark);

    r(ctx, 29, 21, 4, 2, C.eyeDark);
    r(ctx, 28, 23, 2, 2, C.eyeDark);
    r(ctx, 32, 23, 2, 2, C.eyeDark);
  } else if (mood === 'pout') {
    r(ctx, 14, 21, 3, 2, C.eyeDark);
    r(ctx, 17, 23, 3, 2, C.eyeDark);
    r(ctx, 14, 25, 3, 2, C.eyeDark);

    r(ctx, 31, 21, 3, 2, C.eyeDark);
    r(ctx, 28, 23, 3, 2, C.eyeDark);
    r(ctx, 31, 25, 3, 2, C.eyeDark);
  } else {
    [14, 28].forEach((ex) => {
      r(ctx, ex, 21, 6, 6, C.eyeDark);
      r(ctx, ex + 1, 25, 4, 2, C.eyeIris);
      r(ctx, ex + 1, 21, 2, 2, C.white); // 큰 하이라이트
      r(ctx, ex + 4, 25, 1, 1, C.white); // 작은 하이라이트
    });
    if (mood === 'working') {
      r(ctx, 14, 19, 4, 1, C.hairOut);
      r(ctx, 18, 20, 2, 1, C.hairOut);
      r(ctx, 30, 19, 4, 1, C.hairOut);
      r(ctx, 28, 20, 2, 1, C.hairOut);
    }
  }

  // ===== 코 & 말하는 입 =====
  r(ctx, 23, 26, 2, 2, C.skinSh);

  if (mood === 'sleepy') {
    // 앙증맞은 쪽쪽이
    r(ctx, 20, 29, 8, 5, C.out);
    r(ctx, 21, 30, 6, 3, C.mint);
    r(ctx, 22, 30, 4, 3, C.yel);
    r(ctx, 23, 31, 2, 2, C.yelHi);
  } else if (mood === 'pout') {
    r(ctx, 21, 31, 2, 1, C.mouth);
    r(ctx, 23, 30, 2, 1, C.mouth);
    r(ctx, 25, 31, 2, 1, C.mouth);
  } else if (mood === 'happy' || talkOpen) {
    r(ctx, 21, 30, 6, 4, C.mouth);
    r(ctx, 22, 31, 4, 3, C.mouthIn);
    r(ctx, 22, 30, 4, 1, C.white);
  } else if (mood === 'working') {
    r(ctx, 21, 30, 6, 2, C.mouth);
    r(ctx, 24, 31, 3, 3, C.cor);
  } else {
    r(ctx, 21, 30, 1, 1, C.mouth);
    r(ctx, 22, 31, 4, 1, C.mouth);
    r(ctx, 26, 30, 1, 1, C.mouth);
  }

  // ===== 모자 (48x48 포트레이트 스케일) =====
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

  // 상태 미니 이모티콘 (우측 상단)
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
