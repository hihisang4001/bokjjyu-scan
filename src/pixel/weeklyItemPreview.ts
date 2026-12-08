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

export const PREVIEW_SIZE = 48;

/**
 * 4~40주차(37종) 복쮸 방 신규 선물이 담고 있는 발달·응원 의미 설명!
 */
export const WEEKLY_ITEM_MEANINGS: Record<number, string> = {
  4: '수정란이 엄마 자궁 내막에 안전하게 착상해 “여기가 내 첫 집!” 하고 도장을 꾹 찍은 기념 깃발이에요.',
  5: '뇌·척수·심장의 기초 설계도가 그려지며 본격적인 1층 공사가 시작됐다는 뜻의 밝은 작업등과 작업대예요.',
  6: '분당 100~115회로 복쮸의 작은 심장이 처음 힘차게 뛰기 시작한 감동적인 순간을 담은 심장 발전소예요.',
  7: '지난주보다 크기가 두 배로 자라며 팔·다리 싹이 톡톡 돋아 공사가 빨라졌다는 의미의 벽돌과 안전 콘이에요.',
  8: '배아 시기를 지나 어엿한 태아로 접어들어, 기초 공사장을 벗어나 아늑한 벽돌방과 햇살 창문이 열렸어요.',
  9: '작은 팔다리를 스스로 꿈틀대기 시작하는 9주차! 다치지 않고 포근하게 놀라고 깔아 둔 폭신한 러그예요.',
  10: '주요 장기 형성이 거의 마무리된 10주차, 엄마와 아빠의 사랑을 방 벽에 걸어 둔 따뜻한 하트 액자예요.',
  11: '손가락·발가락이 또렷하게 갈라져 섬세한 작업이 가능해진 복쮸의 빨간 공구함과 생명이 자라는 미니 화분이에요.',
  12: '임신 초기의 가장 중요한 고비를 씩씩하게 넘긴 엄마와 복쮸에게 바치는 초기 완공 기념 황금 트로피예요!',
  13: '본격적인 안정기(중기) 입성! 방 평수가 쑥 넓어지며 별무늬 벽지와 상큼한 민트 페인트로 새 단장했어요.',
  14: '얼굴 근육이 발달해 찡그리거나 방긋 표정을 짓기 시작한 복쮸가 자기 표정을 연습하는 반짝이는 벽거울이에요.',
  15: '뼈대가 본격적으로 단단해지며 칼슘이 쑥쑥 필요한 시기! 엄마와 복쮸의 튼튼한 뼈를 응원하는 우유 선반이에요.',
  16: '귓속 뼈가 자리 잡아 엄마의 심장 소리와 다정한 목소리를 듣기 시작했다는 의미의 음표 청음 스피커예요.',
  17: '체온을 지켜 줄 보들보들한 지방층이 막 생기기 시작한 17주차! 포근하게 기대어 쉬는 솜 빈백 쿠션이에요.',
  18: '손으로 탯줄을 잡거나 꼼지락거리며 촉감이 발달하는 시기, 복쮸의 첫 단짝 친구가 되어 줄 애착 곰인형이에요.',
  19: '감각 신경이 활짝 열리며 엄마의 기분을 함께 느끼는 시기, 방 안을 화사하게 밝혀 주는 창턱 튤립 꽃병이에요.',
  20: '임신 절반(반환점) 돌파! 넉넉한 양수 속에서 자유롭게 헤엄치며 활발한 태동을 시작하는 에메랄드 수영장이에요.',
  21: '팔다리 힘이 세져 톡톡 찰 때마다 엄마가 태동을 또렷이 느낄 수 있게 된 복쮸의 신나는 비치볼이에요.',
  22: '눈썹과 속눈썹이 보송보송 자라며 또렷한 아기 얼굴이 완성되는 22주차, 수영장 그늘을 만들어 주는 미니 파라솔이에요.',
  23: '외부 음악과 아빠의 낮은 목소리까지 선명하게 구분해 듣는 23주차! 태교 음악이 흘러나오는 민트 라디오예요.',
  24: '미각 세포가 자라 양수의 은은한 맛을 느끼기 시작한 복쮸를 위한 달콤 상큼 풀사이드 과일 주스예요.',
  25: '균형 감각이 자라 물속에서 빙글빙글 재주를 부리는 25주차! 혼자 심심하지 않게 합류한 아기 오리 2호예요.',
  26: '감고 있던 눈꺼풀을 처음 깜빡이며 빛을 느끼기 시작하는 26주차, 복쮸가 곧 만날 밝은 세상을 뜻하는 무지개 햇살이에요.',
  27: '임신 중기를 건강하게 마치고 후기로 올라서는 복쮸와 엄마를 축하하는 졸업 가랜드와 금별 메달이에요!',
  28: '뇌 주름이 깊어지며 드디어 렘(REM) 수면과 꿈을 꾸기 시작한 복쮸의 머리 위로 걸어 둔 초승달·별 꿈 모빌이에요.',
  29: '근육과 폐가 부지런히 단련되며 힘찬 발차기가 늘어나는 29주차! 튼튼 체력 훈련용 놀이 매트와 미니 아령이에요.',
  30: '드디어 30주 돌파, 출산까지 딱 열 주 남은 카운트다운! 만날 날을 설레며 기다리는 별 벽시계예요.',
  31: '오감이 모두 완성되어 엄마가 웃고 움직일 때마다 신나게 반응하는 복쮸의 나무 흔들 목마 장난감이에요.',
  32: '세상에 나올 준비를 시작하며 차근차근 몸무게를 늘려 가는 32주차, 첫 번째로 챙겨 둔 이삿짐 박스예요.',
  33: '엄마로부터 소중한 항체를 전달받아 면역력이 쑥쑥 강해지는 시기! 복쮸를 지켜 주는 황금 면역 방패예요.',
  34: '폐 기능이 성숙해지며 바깥 세상에 나올 준비가 무르익는 34주차, 예쁘게 걸어 둔 아기 꼬까옷 행거예요.',
  35: '팔다리가 포동포동 통통해지며 귀여운 신생아 모습을 거의 다 갖춘 복쮸를 반기는 딸랑이 바구니와 가랜드예요.',
  36: '언제든 출발할 수 있도록 자세를 잡는 36주차! 엄마·아빠를 만나러 나갈 출발 현관문과 노란 캐리어예요.',
  37: '드디어 의학적인 만삭(조기 만삭) 달성! 37주까지 건강하게 키워 주신 엄마·아빠 가족사진 위에 빛나는 황금 왕관이에요.',
  38: '모든 장기가 완벽히 성숙해 바깥 세상 첫걸음을 기다리는 38주차, 현관 앞에 가지런히 놓인 빨간 아기 꼬까신이에요.',
  39: '복쮸도 엄마도 만남 준비 100% 완료! 언제든 건강하게 출발할 수 있다는 초록빛 탑승 게이트 READY 불빛이에요.',
  40: '열 달 동안 씩씩하게 집을 완공한 복쮸와 위대한 엄마·아빠를 축복하는 40주 대완공 축하 케이크와 콘페티예요!',
};

export function getWeeklyItemMeaning(week: number): string {
  return (
    WEEKLY_ITEM_MEANINGS[week] ??
    '이번 주 복쮸가 한 뼘 더 자라며 방에 새로 들인 소중한 성장 기념 아이템이에요!'
  );
}

/**
 * 48x48 100% 정수 픽셀 캔버스에 실제 복쮸 방(rooms.ts)과 동일한 도트 아이템을 확대 쇼케이스로 그립니다.
 */
export function drawWeeklyItemPreview(
  ctx: CanvasRenderingContext2D,
  week: number,
  t: number
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

  // 따뜻한 크림 스포트라이트 배경
  ctx.fillStyle = '#FFF6DF';
  ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

  // 팔각 픽셀 스포트라이트 바닥 원
  ctx.fillStyle = '#FFE9B8';
  ctx.fillRect(10, 6, 28, 36);
  ctx.fillRect(6, 10, 36, 28);
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(12, 8, 24, 32);
  ctx.fillRect(8, 12, 32, 24);

  // 사방에 은은하게 반짝이는 픽셀 반짝이
  const spPhase = Math.floor(t * 3) % 2 === 0;
  ctx.fillStyle = spPhase ? '#F7C63E' : '#FF9E8A';
  ctx.fillRect(5, 6, 2, 2);
  ctx.fillRect(41, 9, 2, 2);
  ctx.fillStyle = spPhase ? '#6ED4B5' : '#F7C63E';
  ctx.fillRect(7, 40, 2, 2);
  ctx.fillRect(40, 38, 2, 2);

  switch (week) {
    case 4: {
      // 🚩 부지 계약 빨간 깃발
      ctx.fillStyle = '#D7A876';
      ctx.fillRect(10, 36, 28, 5);
      ctx.fillStyle = '#7A4E31';
      ctx.fillRect(10, 36, 28, 1);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(18, 12, 3, 25);
      const wave = Math.round(Math.sin(t * 4) * 1);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(21, 12, 16, 11);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(21, 13, 14, 9);
      ctx.fillRect(34, 14 + wave, 2, 7);
      ctx.fillStyle = '#FFF5B3';
      ctx.fillRect(24, 16, 6, 3);
      break;
    }
    case 5: {
      // 💡 설계도 작업대 & 흔들리는 작업등
      const sway = Math.round(Math.sin(t * 2.4) * 2);
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(24 + sway, 3, 1, 7);
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(19 + sway, 10, 11, 4);
      ctx.fillStyle = '#FFF6B8';
      ctx.fillRect(21 + sway, 14, 7, 3);
      ctx.fillStyle = 'rgba(255, 232, 120, 0.28)';
      ctx.fillRect(13 + sway, 17, 23, 10);

      // 작업대 + 청사진
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(9, 25, 30, 16);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(10, 26, 28, 4);
      ctx.fillStyle = '#9E683B';
      ctx.fillRect(11, 30, 4, 10);
      ctx.fillRect(33, 30, 4, 10);
      ctx.fillStyle = '#6CC5B0';
      ctx.fillRect(13, 21, 22, 5);
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(16, 22, 10, 1);
      ctx.fillRect(19, 24, 13, 1);
      break;
    }
    case 6: {
      // ❤️‍🔥 두근두근 심장 발전소
      const beat = Math.floor(t * 3.6) % 2 === 0;
      ctx.fillStyle = '#361F17';
      ctx.fillRect(10, 14, 28, 24);
      ctx.fillStyle = '#6B625A';
      ctx.fillRect(11, 15, 26, 22);
      ctx.fillStyle = '#2A1D18';
      ctx.fillRect(14, 18, 20, 16);
      drawSprite(ctx, PROP_HEART, 20, beat ? 21 : 23, BASE_PALETTE);
      ctx.fillStyle = beat ? '#F7C63E' : '#FF7E72';
      ctx.fillRect(21, 10, 6, 4);
      if (beat) {
        drawSprite(ctx, PROP_STAR, 33, 7, BASE_PALETTE);
      }
      break;
    }
    case 7: {
      // 🧱 벽돌 더미 & 노란 안전 콘
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(20, 22, 22, 16);
      ctx.fillStyle = '#E0866B';
      ctx.fillRect(21, 31, 9, 6);
      ctx.fillRect(31, 31, 10, 6);
      ctx.fillRect(25, 24, 11, 6);
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(27, 18, 10, 4);

      // 안전 콘
      ctx.fillStyle = '#361F17';
      ctx.fillRect(7, 34, 11, 4);
      ctx.fillRect(9, 24, 7, 10);
      ctx.fillStyle = '#FF8A5B';
      ctx.fillRect(8, 35, 9, 2);
      ctx.fillRect(10, 25, 5, 9);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(10, 28, 5, 2);
      break;
    }
    case 8: {
      // 🪟 벽돌방 & 햇살 창문
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(10, 10, 28, 26);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(11, 11, 26, 24);
      ctx.fillStyle = '#FFF1C9';
      ctx.fillRect(13, 13, 22, 20);
      ctx.fillStyle = '#FFFCE8';
      ctx.fillRect(15, 15, 5, 16);
      ctx.fillRect(22, 15, 2, 16);
      ctx.fillStyle = '#A67243';
      ctx.fillRect(23, 13, 2, 20);
      ctx.fillRect(13, 22, 22, 2);
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(8, 35, 32, 4);
      ctx.fillStyle = '#E0AA72';
      ctx.fillRect(9, 36, 30, 2);
      break;
    }
    case 9: {
      // 🧶 폭신한 타원 도트 러그
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(5, 16, 38, 18);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(6, 17, 36, 16);
      ctx.fillStyle = '#FFF4CC';
      ctx.fillRect(10, 20, 28, 10);
      ctx.fillStyle = '#FF9E8A';
      ctx.fillRect(14, 22, 20, 6);
      break;
    }
    case 10: {
      // 🖼️ 벽면 하트 액자
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(10, 12, 28, 24);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(12, 14, 24, 20);
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(14, 16, 20, 16);
      const bob = Math.floor(t * 3) % 2;
      drawSprite(ctx, PROP_HEART, 20, 20 - bob, BASE_PALETTE);
      break;
    }
    case 11: {
      // 🧰 공구함 & 창턱 미니 화분
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(7, 22, 22, 16);
      ctx.fillRect(14, 18, 8, 4);
      ctx.fillStyle = '#D96B5A';
      ctx.fillRect(8, 23, 20, 14);
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(15, 27, 6, 4);

      // 미니 다육이 화분
      ctx.fillStyle = '#361F17';
      ctx.fillRect(32, 28, 10, 10);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(33, 29, 8, 8);
      ctx.fillStyle = '#66D1B0';
      ctx.fillRect(33, 23, 8, 5);
      ctx.fillRect(35, 20, 4, 3);
      break;
    }
    case 12: {
      // 🏆 축하 가랜드 & 황금 트로피
      const colors = ['#FF8E9B', '#F5C23B', '#7EE0C3'];
      ctx.fillStyle = '#7A543E';
      ctx.fillRect(6, 10, 36, 1);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = colors[i % 3];
        ctx.fillRect(9 + i * 8, 11, 6, 4);
        ctx.fillRect(11 + i * 8, 15, 2, 2);
      }
      ctx.fillStyle = '#361F17';
      ctx.fillRect(16, 35, 16, 5);
      ctx.fillRect(22, 30, 4, 5);
      ctx.fillRect(17, 19, 14, 11);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(18, 20, 12, 9);
      ctx.fillStyle = '#FFF5B3';
      ctx.fillRect(20, 21, 3, 6);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(18, 36, 12, 3);
      break;
    }
    case 13: {
      // 🎨 별무늬 벽지 & 민트 페인트통
      ctx.fillStyle = '#FFF5E1';
      ctx.fillRect(8, 8, 32, 20);
      ctx.fillStyle = '#F2DCB3';
      ctx.fillRect(13, 13, 3, 3);
      ctx.fillRect(27, 11, 3, 3);
      ctx.fillRect(34, 19, 2, 2);
      // 민트 페인트통
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(16, 20, 16, 18);
      ctx.fillStyle = '#7EE0C3';
      ctx.fillRect(17, 21, 14, 16);
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(17, 21, 14, 4);
      ctx.fillStyle = '#7EE0C3';
      ctx.fillRect(20, 25, 3, 4);
      break;
    }
    case 14: {
      // 🪞 반짝이는 둥근 벽거울
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(12, 12, 24, 24);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(13, 13, 22, 22);
      ctx.fillStyle = '#D9F4FA';
      ctx.fillRect(16, 16, 16, 16);
      const shine = Math.floor(t * 3) % 2;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(18 + shine, 18, 4, 11);
      ctx.fillRect(24 + shine, 18, 2, 7);
      break;
    }
    case 15: {
      // 🥛 칼슘 우유 미니 선반
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(10, 31, 28, 5);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(11, 32, 26, 3);
      drawSprite(ctx, PROP_MILK_BOTTLE, 19, 17, BASE_PALETTE);
      drawSprite(ctx, PROP_STAR, 31, 14, BASE_PALETTE);
      break;
    }
    case 16: {
      // 🔊 음표 청음 스피커
      ctx.fillStyle = '#361F17';
      ctx.fillRect(16, 18, 16, 21);
      ctx.fillStyle = '#847B72';
      ctx.fillRect(17, 19, 14, 19);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(21, 22, 6, 6);
      ctx.fillRect(20, 30, 8, 6);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(22, 23, 4, 4);
      const ny = Math.round(Math.sin(t * 4) * 2);
      drawSprite(ctx, PROP_NOTE, 20, 8 + ny, BASE_PALETTE);
      break;
    }
    case 17: {
      // 🛋️ 폭신한 솜 빈백 쿠션
      ctx.fillStyle = '#361F17';
      ctx.fillRect(9, 20, 30, 16);
      ctx.fillRect(12, 17, 24, 3);
      ctx.fillStyle = '#FFF4CC';
      ctx.fillRect(10, 21, 28, 14);
      ctx.fillRect(13, 18, 22, 3);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(14, 24, 20, 5);
      break;
    }
    case 18: {
      // 🧸 귀여운 애착 곰인형
      ctx.fillStyle = '#361F17';
      ctx.fillRect(14, 11, 6, 6);
      ctx.fillRect(28, 11, 6, 6);
      ctx.fillRect(16, 13, 16, 13);
      ctx.fillRect(14, 25, 20, 14);
      ctx.fillStyle = '#B57B50';
      ctx.fillRect(17, 14, 14, 11);
      ctx.fillRect(15, 26, 18, 12);
      ctx.fillStyle = '#F2D0A9';
      ctx.fillRect(20, 20, 8, 4);
      ctx.fillRect(19, 29, 10, 7);
      ctx.fillStyle = '#1E110E';
      ctx.fillRect(20, 17, 2, 2);
      ctx.fillRect(26, 17, 2, 2);
      ctx.fillRect(23, 21, 2, 1);
      break;
    }
    case 19: {
      // 🌷 창턱 튤립 꽃병 & 화분
      ctx.fillStyle = '#361F17';
      ctx.fillRect(12, 27, 10, 10);
      ctx.fillStyle = '#7AC7E8';
      ctx.fillRect(13, 28, 8, 8);
      ctx.fillStyle = '#5CA161';
      ctx.fillRect(16, 20, 2, 7);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(13, 15, 4, 5);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(18, 16, 4, 4);
      drawSprite(ctx, PROP_PLANT, 27, 24, BASE_PALETTE);
      break;
    }
    case 20: {
      // 🏊 에메랄드 수영장 & 노란 오리 1호
      ctx.fillStyle = '#6BD4C8';
      ctx.fillRect(6, 25, 36, 14);
      ctx.fillStyle = '#B8F7EE';
      const ws = Math.floor(t * 8) % 10;
      ctx.fillRect(8 + ws, 29, 8, 1);
      ctx.fillRect(26 - ws, 34, 8, 1);
      const dy = 17 + Math.round(Math.sin(t * 3) * 2);
      drawSprite(ctx, PROP_DUCK, 18, dy, BASE_PALETTE);
      break;
    }
    case 21: {
      // 🏖️ 알록달록 비치볼
      ctx.fillStyle = '#6BD4C8';
      ctx.fillRect(8, 30, 32, 9);
      const by = 14 + Math.round(Math.sin(t * 3.5) * 2);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(15, by, 18, 18);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(16, by + 1, 8, 8);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(24, by + 1, 8, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(16, by + 9, 8, 8);
      ctx.fillStyle = '#7AC7E8';
      ctx.fillRect(24, by + 9, 8, 8);
      break;
    }
    case 22: {
      // ⛱️ 줄무늬 미니 파라솔
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(23, 20, 2, 19);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(8, 12, 32, 10);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(9, 13, 8, 8);
      ctx.fillRect(25, 13, 8, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(17, 13, 8, 8);
      ctx.fillRect(33, 13, 6, 8);
      break;
    }
    case 23: {
      // 📻 민트 수영장 라디오
      ctx.fillStyle = '#361F17';
      ctx.fillRect(10, 20, 26, 16);
      ctx.fillStyle = '#66D1B0';
      ctx.fillRect(11, 21, 24, 14);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(14, 24, 8, 8);
      ctx.fillStyle = '#FFF5B3';
      ctx.fillRect(25, 24, 8, 4);
      const rn = Math.round(Math.sin(t * 3.5) * 2);
      drawSprite(ctx, PROP_NOTE, 28, 9 + rn, BASE_PALETTE);
      break;
    }
    case 24: {
      // 🧃 풀사이드 과일 주스
      ctx.fillStyle = '#361F17';
      ctx.fillRect(17, 19, 14, 19);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(18, 22, 12, 15);
      ctx.fillStyle = '#FFF5B3';
      ctx.fillRect(19, 23, 4, 10);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(26, 10, 3, 9);
      ctx.fillRect(28, 10, 5, 2);
      break;
    }
    case 25: {
      // 🐤 쪼꼬미 아기 오리 2호
      ctx.fillStyle = '#6BD4C8';
      ctx.fillRect(7, 27, 34, 12);
      const dy = 20 + Math.round(Math.sin(t * 3) * 1.5);
      drawSprite(ctx, PROP_DUCK, 10, dy - 3, BASE_PALETTE);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(27, dy + 2, 10, 8);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(28, dy + 3, 8, 6);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(36, dy + 5, 3, 2);
      break;
    }
    case 26: {
      // 🌈 창밖 무지개 햇살
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(10, 10, 28, 26);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(11, 11, 26, 24);
      ctx.fillStyle = '#FFF1C9';
      ctx.fillRect(13, 13, 22, 20);
      ctx.fillStyle = '#FF8E9B';
      ctx.fillRect(14, 17, 20, 3);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(14, 20, 20, 3);
      ctx.fillStyle = '#66D1B0';
      ctx.fillRect(14, 23, 20, 3);
      ctx.fillStyle = '#A67243';
      ctx.fillRect(23, 13, 2, 20);
      ctx.fillRect(13, 22, 22, 2);
      break;
    }
    case 27: {
      // 🏅 중기 졸업 가랜드 & 금별 메달
      const cols = ['#F5C23B', '#FF8E9B', '#7AC7E8', '#6ED4B5'];
      ctx.fillStyle = '#7A543E';
      ctx.fillRect(6, 10, 36, 1);
      cols.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(9 + i * 8, 11, 6, 4);
      });
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(20, 18, 8, 7);
      drawSprite(ctx, PROP_STAR, 19, 24, BASE_PALETTE);
      break;
    }
    case 28: {
      // 🌙 초승달·별 꿈 모빌
      const sw = Math.round(Math.sin(t * 2.5) * 2);
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(24, 6, 1, 10);
      ctx.fillRect(10 + sw, 16, 29, 2);
      drawSprite(ctx, PROP_MOON, 20 + sw, 20, BASE_PALETTE);
      drawSprite(ctx, PROP_STAR, 8 + sw, 22, BASE_PALETTE);
      drawSprite(ctx, PROP_STAR, 31 + sw, 22, BASE_PALETTE);
      break;
    }
    case 29: {
      // 🏋️ 놀이 매트 & 미니 아령
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(7, 25, 34, 13);
      ctx.fillStyle = '#7EE0C3';
      ctx.fillRect(8, 26, 32, 11);
      ctx.fillStyle = '#B8F2DF';
      ctx.fillRect(11, 28, 26, 7);

      ctx.fillStyle = '#361F17';
      ctx.fillRect(15, 14, 4, 8);
      ctx.fillRect(29, 14, 4, 8);
      ctx.fillRect(19, 17, 10, 2);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(16, 15, 2, 6);
      ctx.fillRect(30, 15, 2, 6);
      break;
    }
    case 30: {
      // ⏰ 30주 돌파 별 벽시계
      ctx.fillStyle = '#361F17';
      ctx.fillRect(12, 12, 24, 24);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(14, 14, 20, 20);
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(17, 17, 14, 14);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(23, 19, 2, 6);
      ctx.fillRect(23, 24, 5, 2);
      break;
    }
    case 31: {
      // 🎠 나무 흔들 목마
      const rock = Math.round(Math.sin(t * 3) * 1.5);
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(10, 34, 28, 3);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(15, 22 + rock, 18, 9);
      ctx.fillRect(11, 15 + rock, 9, 9);
      ctx.fillRect(16, 30 + rock, 3, 4);
      ctx.fillRect(28, 30 + rock, 3, 4);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(20, 22 + rock, 8, 4);
      break;
    }
    case 32: {
      // 📦 이삿짐 박스 1단
      drawSprite(ctx, PROP_BOX, 18, 22, BASE_PALETTE);
      drawSprite(ctx, PROP_HEART, 20, 11, BASE_PALETTE);
      break;
    }
    case 33: {
      // 🛡️ 황금 면역 방패
      ctx.fillStyle = '#361F17';
      ctx.fillRect(13, 11, 22, 24);
      ctx.fillRect(16, 35, 16, 3);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(15, 13, 18, 20);
      ctx.fillStyle = '#FFF5B3';
      ctx.fillRect(16, 14, 6, 17);
      drawSprite(ctx, PROP_HEART, 20, 19, BASE_PALETTE);
      break;
    }
    case 34: {
      // 👕 아기 꼬까옷 행거 & 박스 2단
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(11, 12, 20, 2);
      ctx.fillRect(11, 12, 2, 26);
      ctx.fillRect(29, 12, 2, 26);
      ctx.fillStyle = '#361F17';
      ctx.fillRect(15, 16, 12, 13);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(16, 17, 10, 11);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(19, 20, 4, 3);
      drawSprite(ctx, PROP_BOX, 31, 26, BASE_PALETTE);
      break;
    }
    case 35: {
      // 🎀 딸랑이 바구니 & 가랜드
      ctx.fillStyle = '#7A543E';
      ctx.fillRect(7, 11, 34, 1);
      ctx.fillStyle = '#FF8E9B';
      ctx.fillRect(11, 12, 6, 4);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(21, 12, 6, 4);
      ctx.fillStyle = '#7EE0C3';
      ctx.fillRect(31, 12, 6, 4);

      ctx.fillStyle = '#361F17';
      ctx.fillRect(14, 25, 20, 13);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(15, 26, 18, 11);
      ctx.fillStyle = '#FF8E9B';
      ctx.fillRect(17, 21, 6, 5);
      ctx.fillStyle = '#66D1B0';
      ctx.fillRect(25, 21, 6, 5);
      break;
    }
    case 36: {
      // 🧳 출발 현관문 & 노란 캐리어
      ctx.fillStyle = '#5C4033';
      ctx.fillRect(21, 9, 20, 30);
      ctx.fillStyle = '#C98A54';
      ctx.fillRect(23, 11, 16, 28);
      ctx.fillStyle = '#F5C23B';
      ctx.fillRect(25, 24, 3, 3);
      drawSprite(ctx, PROP_SUITCASE, 8, 25, BASE_PALETTE);
      break;
    }
    case 37: {
      // 👑 황금 만삭 왕관!
      const bob = Math.floor(t * 3) % 2;
      ctx.fillStyle = '#361F17';
      ctx.fillRect(10, 17 - bob, 28, 16);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(12, 23 - bob, 24, 8);
      ctx.fillRect(12, 18 - bob, 4, 6);
      ctx.fillRect(22, 16 - bob, 4, 8);
      ctx.fillRect(32, 18 - bob, 4, 6);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(22, 25 - bob, 4, 4);
      drawSprite(ctx, PROP_STAR, 7, 9, BASE_PALETTE);
      drawSprite(ctx, PROP_STAR, 34, 9, BASE_PALETTE);
      break;
    }
    case 38: {
      // 👟 현관 앞 빨간 아기 꼬까신 한 켤레!
      ctx.fillStyle = '#361F17';
      ctx.fillRect(9, 22, 13, 10);
      ctx.fillRect(26, 22, 13, 10);
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(10, 23, 11, 8);
      ctx.fillRect(27, 23, 11, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(12, 24, 5, 2);
      ctx.fillRect(29, 24, 5, 2);
      ctx.fillRect(10, 30, 11, 1);
      ctx.fillRect(27, 30, 11, 1);
      break;
    }
    case 39: {
      // 🟢 탑승 게이트 READY 불빛!
      const blink = Math.floor(t * 4) % 2 === 0;
      ctx.fillStyle = '#361F17';
      ctx.fillRect(9, 16, 30, 15);
      ctx.fillStyle = blink ? '#66D1B0' : '#3D9C7F';
      ctx.fillRect(11, 18, 26, 11);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(14, 22, 20, 3);
      if (blink) {
        drawSprite(ctx, PROP_STAR, 19, 6, BASE_PALETTE);
      }
      break;
    }
    case 40:
    default: {
      // 🎂 40주 축하 케이크 & 콘페티!
      ctx.fillStyle = '#361F17';
      ctx.fillRect(12, 28, 24, 12);
      ctx.fillStyle = '#C88E58';
      ctx.fillRect(13, 29, 22, 4);
      ctx.fillStyle = '#996438';
      ctx.fillRect(15, 33, 3, 6);
      ctx.fillRect(30, 33, 3, 6);
      drawSprite(ctx, PROP_CAKE, 19, 18, BASE_PALETTE);
      const shift = Math.floor(t * 6) % 10;
      ctx.fillStyle = '#FF8E9B';
      ctx.fillRect(9, 8 + shift, 3, 3);
      ctx.fillStyle = '#F7C63E';
      ctx.fillRect(36, 10 + ((shift + 4) % 10), 3, 3);
      ctx.fillStyle = '#66D1B0';
      ctx.fillRect(22, 5 + ((shift + 7) % 8), 3, 3);
      break;
    }
  }
}
