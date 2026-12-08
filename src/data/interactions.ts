import type { SnackId } from '../types';

export interface SnackItem {
  id: SnackId;
  emoji: string;
  label: string;
  annotation: string;
  speeches: string[];
}

export const SNACKS_LIST: SnackItem[] = [
  {
    id: 'strawberry',
    emoji: '🍓',
    label: '딸기',
    annotation: '🍓 딸기 냠냠!',
    speeches: [
      '우와! 새콤달콤 딸기예요! 엄마, 저 힘 불끈 났어요!',
      '냠냠! 딸기 향기가 방 안 가득 퍼졌어요! 정말 맛있어요!',
    ],
  },
  {
    id: 'tangerine',
    emoji: '🍊',
    label: '귤',
    annotation: '🍊 비타민 톡톡!',
    speeches: [
      '상큼한 귤 최고예요! 비타민C 충전 완료했어요 엄마!',
      '냠냠~ 시큼달콤해서 입맛이 싹 돌아요! 엄마도 하나 드세요!',
    ],
  },
  {
    id: 'milk',
    emoji: '🥛',
    label: '우유',
    annotation: '🥛 칼슘 꿀꺽!',
    speeches: [
      '꿀꺽꿀꺽! 칼슘이 쏙쏙 들어와서 제 뼈대가 튼튼해져요!',
      '고소한 우유 감사해요 엄마! 키가 1mm 더 큰 것 같아요!',
    ],
  },
  {
    id: 'water',
    emoji: '💧',
    label: '따뜻한 물',
    annotation: '💧 수분 촉촉!',
    speeches: [
      '시원하고 깨끗한 물 감사해요! 뱃속 집이 촉촉해졌어요!',
      '엄마도 물 자주 드셔 주셔서 감사해요! 컨디션 최고예요!',
    ],
  },
  {
    id: 'folate',
    emoji: '💊',
    label: '엽산',
    annotation: '💛 엽산 파워!',
    speeches: [
      '오늘도 엽산 챙겨 주셨군요! 제 두뇌랑 신경이 반짝반짝 자라요!',
      '꿀꺽! 엄마가 잊지 않고 챙겨 주시는 엽산이 제일 든든해요!',
    ],
  },
  {
    id: 'cake',
    emoji: '🍰',
    label: '케이크',
    annotation: '🍰 달콤 파티!',
    speeches: [
      '우와 달콤한 케이크다!! 엄마 기분 좋아지시면 저도 신나요!',
      '냠냠! 오늘 하루 고생한 엄마랑 저를 위한 특별 간식이에요!',
    ],
  },
];

export const PET_SPEECHES: string[] = [
  '엄마 손 정말 따뜻해요~ 더 쓰다듬어 주세요!',
  '헤헤, 간지러운데 기분이 너무 좋아요 엄마!',
  '엄마가 토닥토닥해 주시니까 마음이 포근해져요!',
  '배시시~ 엄마 손길 받을 때가 하루 중 제일 행복해요!',
  '좋아요 좋아! 엄마 사랑이 뱃속까지 쏙쏙 들어와요!',
];

export const PEEKABOO_SPEECHES: string[] = [
  '까꿍!! 엄마 깜짝 놀라셨죠?! 헤헤!',
  '짜잔! 복쮸 여기 숨어 있었어요~ 엄마 웃으셨다!',
  '까꿍~!! 엄마랑 노는 게 세상에서 제일 재밌어요!',
  '짠! 찾기 성공! 엄마가 웃으시면 저도 덩달아 신나요!',
];

export const MILESTONE_SPEECHES: string[] = [
  '엄마! 교감 하트가 10개나 모였어요! 매일 저 챙겨 주셔서 정말 사랑해요!',
  '우와, 엄마랑 벌써 이렇게 많이 놀았어요! 저 진짜 복 받은 아기예요!',
  '엄마 사랑 가득 받아서 씩씩하게 크고 있어요! 세상에서 제일 사랑해요!',
];

export interface QuickTalkItem {
  label: string;
  text: string;
}

export const QUICK_TALK_CHIPS: QuickTalkItem[] = [
  { label: '사랑해 ❤️', text: '복쮸야 사랑해!' },
  { label: '잘 놀고 있어?', text: '오늘 잘 놀고 있어?' },
  { label: '좀 힘들어 😢', text: '엄마 오늘 좀 힘들고 피곤해' },
  { label: '아빠도 같이 있어!', text: '아빠도 옆에서 같이 보고 있어!' },
  { label: '뭐 먹고 싶어?', text: '오늘 뭐 맛있는 거 먹고 싶어?' },
  { label: '잘 자 🌙', text: '복쮸야 잘 자, 좋은 꿈 꿔!' },
];

export interface TalkReply {
  speech: string;
  mood: 'happy' | 'normal' | 'pout' | 'calm' | 'working';
  annotation: string;
}

export function generateBokjjyuReply(input: string): TalkReply {
  const msg = input.trim();

  if (/사랑|좋아|예뻐|이뻐|귀여|보고\s?싶/.test(msg)) {
    return {
      speech: '저도 엄마·아빠 세상에서 제일 사랑해요! 얼른 건강하게 만나러 갈게요!',
      mood: 'happy',
      annotation: '❤️ 사랑 고백!',
    };
  }
  if (/아빠|남편|신랑/.test(msg)) {
    return {
      speech: '아빠 안녕하세요! 엄마 옆에서 맛있는 거랑 마사지 잘 챙겨 드리고 계시죠?!',
      mood: 'happy',
      annotation: '💛 아빠 안녕!',
    };
  }
  if (/힘들|피곤|졸려|졸리|아파|아프|울렁|입덧|속\s?안|무거|지쳐|슬퍼|우울/.test(msg)) {
    return {
      speech: '엄마 오늘 정말 고생 많으셨어요… 다 제가 크느라 그런 거니까 미안해요. 오늘은 푹 쉬세요!',
      mood: 'pout',
      annotation: '🤍 엄마 토닥토닥',
    };
  }
  if (/먹고|배고|밥|간식|과일|딸기|귤|케이크|야식|맛있/.test(msg)) {
    return {
      speech: '엄마가 지금 딱 떠오르는 맛있는 거 드세요! 엄마가 맛있게 드시면 저도 최고예요!',
      mood: 'happy',
      annotation: '🍓 맛있는 거 최고!',
    };
  }
  if (/잘\s?자|굿나잇|꿈|자자|밤|잘자/.test(msg)) {
    return {
      speech: '엄마도 오늘 하루 수고 많으셨어요! 포근한 이불 덮고 저랑 같이 좋은 꿈 꿔요!',
      mood: 'calm',
      annotation: '🌙 잘 자요 엄마!',
    };
  }
  if (/병원|검진|진료|의사/.test(msg)) {
    return {
      speech: '병원 가는 날인가요?! 제가 화면에서 제일 씩씩하고 귀여운 포즈로 인사드릴게요!',
      mood: 'happy',
      annotation: '✨ 씩씩하게 인사!',
    };
  }
  if (/잘\s?놀|뭐\s?해|뭐해|어때|잘\s?있|안녕|하이/.test(msg)) {
    return {
      speech: '네 엄마! 저 방에서 씩씩하게 집 짓고 잘 놀고 있어요! 말 걸어 주셔서 너무 신나요!',
      mood: 'happy',
      annotation: '💬 신나는 수다!',
    };
  }
  if (/고마|감사|최고|대견|잘했/.test(msg)) {
    return {
      speech: '헤헤, 엄마가 칭찬해 주셔서 기분이 날아갈 것 같아요! 더 튼튼하게 자랄게요!',
      mood: 'happy',
      annotation: '★ 칭찬 감사해요!',
    };
  }
  if (/미안/.test(msg)) {
    return {
      speech: '엄마 전혀 미안해하지 마세요! 엄마는 지금도 충분히 최고로 잘하고 계세요!',
      mood: 'calm',
      annotation: '💛 엄마 최고예요!',
    };
  }
  if (/노래|음악|태교/.test(msg)) {
    return {
      speech: '엄마가 좋아하시는 노래 들려주세요! 상단 🎵 오르골 버튼도 켜면 같이 리듬 탈 수 있어요!',
      mood: 'happy',
      annotation: '🎵 노래 좋아요!',
    };
  }

  const fallbacks: TalkReply[] = [
    {
      speech: `“${msg.slice(0, 18)}${msg.length > 18 ? '…' : ''}” 다 들었어요 엄마! 엄마 목소리가 제일 포근해요!`,
      mood: 'happy',
      annotation: '💬 엄마 목소리 ♥',
    },
    {
      speech: '엄마가 다정하게 말 걸어 주시니까 방 안이 반짝반짝해졌어요! 또 이야기해 주세요!',
      mood: 'happy',
      annotation: '✨ 다정한 태담!',
    },
  ];
  return fallbacks[msg.length % fallbacks.length];
}
