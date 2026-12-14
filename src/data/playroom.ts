import type { SoundKind } from '../types';

export type Hat =
  | 'helmet'
  | 'beret'
  | 'goggles'
  | 'headband'
  | 'party'
  | 'pig'
  | 'panda'
  | 'crown'
  | 'duck'
  | 'bear'
  | 'bunny'
  | 'chef'
  | 'cap'
  | 'sun'
  | 'leaf'
  | 'bow'
  | 'phones'
  | 'night'
  | 'flower'
  | 'sailor'
  | 'cat';
export type Pattern = 'check' | 'pocket' | 'stars' | 'heart' | 'stripes' | 'bow' | 'apron';

export interface Outfit {
  name: string;
  hat: Hat;
  fabric: string;
  trim: string;
  pattern: Pattern;
  shoes?: boolean;
  effect?: 'wings' | 'tail' | 'sparkles';
}

export function suit(name: string, hat: Hat, fabric: string, trim: string, pattern: Pattern): Outfit {
  return { name, hat, fabric, trim, pattern };
}

export interface Playroom {
  title: string;
  outfit: Outfit;
  x: number;
  y: number;
  action: string;
  line: string;
  sound: SoundKind;
}

// Coordinates are centers of the original gifts on the 160 × 144 room canvas.
function room(
  title: string,
  outfit: Outfit,
  x: number,
  y: number,
  action: string,
  line: string,
  sound: SoundKind = 'sparkle'
): Playroom {
  return { title, outfit, x, y, action, line, sound };
}

export const ROOMS: Record<number, Playroom> = {
  4: room(
    '꽃밭 위 첫 터',
    suit('새싹 작업복', 'helmet', '#77b8ac', '#ffea80', 'pocket'),
    119,
    92,
    '깃발 흔들기',
    '여기예요! 우리 집이 될 자리를 찾았어요!',
    'unlock'
  ),
  5: room(
    '파란 설계실',
    suit('꼬마 설계사', 'beret', '#5e96da', '#f9df8f', 'check'),
    29,
    97,
    '설계도 그리기',
    '지붕은 세모, 창문은 네모! 같이 그려 봐요.',
    'hammer'
  ),
  6: room(
    '하트 발전소',
    suit('두근두근 멜빵', 'helmet', '#ec7274', '#fff4ca', 'heart'),
    131,
    68,
    '전등 켜기',
    '하나, 둘, 두근! 제가 불을 켰어요.',
    'heartbeat'
  ),
  7: room(
    '벽돌 공방',
    suit('벽돌공 셔츠', 'cap', '#ee9962', '#87474a', 'stripes'),
    137,
    98,
    '벽돌 올리기',
    '한 장 더 올리면 제 키만 하겠어요!',
    'hammer'
  ),
  8: room(
    '햇살 벽돌집',
    suit('햇살 체크 셔츠', 'leaf', '#ee9b59', '#fff0af', 'check'),
    34,
    68,
    '창 열기',
    '산들산들, 빵 냄새 같은 바람이에요!',
    'warmth'
  ),
  9: room(
    '누비 러그방',
    suit('딸기 줄무늬', 'bunny', '#ea8498', '#fff4ec', 'stripes'),
    60,
    123,
    '러그에서 빙글',
    '보들보들 양말 신고 슈우욱! 한 번 더요!',
    'kick'
  ),
  10: room(
    '장미빛 편지방',
    suit('하트 리본', 'bow', '#b888cd', '#fff1ec', 'heart'),
    79,
    67,
    '하트 보내기',
    '제가 보낸 편지 받으셨어요? 사랑해요!',
    'heartbeat'
  ),
  11: room(
    '햇살 화원',
    suit('화원 앞치마', 'flower', '#58ac83', '#fff3b2', 'apron'),
    27,
    76,
    '화분 물주기',
    '꽃도 저처럼 쑥쑥 자라나 봐요!',
    'bubble'
  ),
  12: room(
    '첫 준공식',
    suit('꼬마 신사', 'party', '#566891', '#ffe278', 'bow'),
    23,
    99,
    '트로피 들기',
    '우리가 해냈어요. 이 상은 엄마 아빠한테 드릴게요!',
    'milestone'
  ),
  13: room(
    '민트 화실',
    suit('물감 멜빵', 'beret', '#4db7b3', '#ffeaca', 'pocket'),
    23,
    100,
    '벽지 칠하기',
    '휘리릭! 민트색 밤하늘에 별을 그려요.',
    'scan'
  ),
  14: room(
    '거울 무도회',
    suit('라일락 무도복', 'crown', '#b28ddd', '#fff5bc', 'bow'),
    113,
    63,
    '거울 놀이',
    '어라, 저 친구가 저를 따라 해요. 까꿍!',
    'peekaboo'
  ),
  15: room(
    '우유 가게',
    suit('우유 가게 유니폼', 'chef', '#80baca', '#fffbe4', 'apron'),
    137,
    77,
    '우유 마시기',
    '꿀꺽꿀꺽, 하얀 콧수염이 났어요!',
    'munch'
  ),
  16: room(
    '오르골 연습실',
    suit('별빛 디제이', 'phones', '#795da8', '#ffe378', 'stars'),
    40,
    98,
    '음악에 맞춰 춤추기',
    '쿵짝쿵짝! 제 어깨가 들썩여요.',
    'sparkle'
  ),
  17: room(
    '구름 낮잠방',
    suit('솜사탕 잠옷', 'night', '#938cdb', '#fff4b0', 'stars'),
    25,
    118,
    '쿠션에 폭',
    '구름 속에 폭 파묻혀서 조금만 잘게요…',
    'warmth'
  ),
  18: room(
    '곰돌이 아지트',
    suit('곰돌이 후드', 'bear', '#c5895b', '#ffe7bc', 'pocket'),
    128,
    101,
    '곰인형 안기',
    '곰돌이랑 꼬옥, 엄마도 같이 안아요!',
    'pet'
  ),
  19: room(
    '튤립 온실',
    suit('정원사 원피스', 'sun', '#de7e9b', '#fff4ae', 'check'),
    27,
    74,
    '튤립 피우기',
    '톡톡 물방울을 주면 무슨 색 꽃이 필까요?',
    'bubble'
  ),
  20: room(
    '오리 수영장',
    suit('민트 물안경', 'goggles', '#f5b542', '#fff5d5', 'stripes'),
    22,
    109,
    '오리랑 헤엄치기',
    '둥실둥실, 오리가 제 옆을 따라와요!',
    'bubble'
  ),
  21: room(
    '부표 경주장',
    suit('꼬마 선장', 'sailor', '#458cc7', '#ffebdb', 'stripes'),
    135,
    115,
    '비치볼 받기',
    '통통! 공이 튜브에 맞고 멀리도 날아가요!',
    'kick'
  ),
  22: room(
    '파라솔 해변',
    suit('바캉스 밀짚모자', 'sun', '#e9787b', '#fff4b1', 'check'),
    26,
    85,
    '파라솔 아래 쉬기',
    '파도가 노래해요. 잠깐 같이 들어요!',
    'warmth'
  ),
  23: room(
    '음악 분수',
    suit('파도 헤드폰', 'phones', '#9b83e6', '#9cfff3', 'stars'),
    76,
    70,
    '분수 연주하기',
    '라디오를 켜면 물방울이 춤을 춰요!',
    'bubble'
  ),
  24: room(
    '귤빛 주스 바',
    suit('과즙 팡팡', 'leaf', '#f98e43', '#fff5a8', 'heart'),
    142,
    93,
    '주스 건배',
    '귤 한 조각 동동! 엄마 잔이랑 짠!',
    'munch'
  ),
  25: room(
    '오리 가족 연못',
    suit('아기 오리 후드', 'duck', '#f3c13f', '#ff864b', 'pocket'),
    35,
    112,
    '오리 기차 놀이',
    '꽥꽥, 아기 오리도 왔어요. 저를 따라오세요!',
    'bubble'
  ),
  26: room(
    '무지개 유리 돔',
    suit('무지개 요정', 'flower', '#ed8fb7', '#b0ffef', 'stars'),
    131,
    64,
    '무지갯빛 물결',
    '물 위에 무지개를 그렸어요. 손으로 잡아 볼까요?',
    'scan'
  ),
  27: room(
    '물 위 시상식',
    suit('금메달 수영복', 'crown', '#5279ca', '#ffe076', 'bow'),
    104,
    62,
    '메달 목에 걸기',
    '반짝이는 금메달이에요! 우리 함께 해냈어요!',
    'milestone'
  ),
  28: room(
    '달빛 다락방',
    suit('초승달 잠옷', 'night', '#52639c', '#ffda6b', 'stars'),
    80,
    55,
    '모빌 아래 낮잠',
    '빙글빙글, 별 하나가 꿈속으로 내려와요.',
    'warmth'
  ),
  29: room(
    '퍼즐 체육관',
    suit('민트 운동복', 'headband', '#49ac93', '#fff4b7', 'stripes'),
    30,
    119,
    '꼬마 아령 들기',
    '으쌰으쌰! 하나 더 들어 볼게요!',
    'kick'
  ),
  30: room(
    '별시계 탑',
    suit('시간 여행자', 'cat', '#8464bf', '#ffdc68', 'pocket'),
    56,
    60,
    '별시계 돌리기',
    '땡! 시계에서 노란 별이 쏟아져요!',
    'unlock'
  ),
  31: room(
    '목장 놀이터',
    suit('꼬마 목장지기', 'sun', '#468ab5', '#fff3c2', 'check'),
    30,
    102,
    '목마 타기',
    '다그닥 다그닥, 구름 끝까지 달려요!',
    'crane'
  ),
  32: room(
    '이사 준비방',
    suit('이삿짐 멜빵', 'cap', '#d88d5e', '#f8efb8', 'pocket'),
    131,
    103,
    '상자 까꿍',
    '상자에 뭐가 들었게요? 바로 저예요!',
    'peekaboo'
  ),
  33: room(
    '종이 상자 성',
    suit('용감한 기사', 'crown', '#4f88b8', '#ffe696', 'heart'),
    95,
    66,
    '방패 번쩍',
    '우리 성을 지키는 꼬마 기사 복쮸입니다!',
    'unlock'
  ),
  34: room(
    '꼬까옷 양장점',
    suit('레몬 외출복', 'bow', '#f0b543', '#fffbe2', 'check'),
    56,
    92,
    '갈아입기 놀이',
    '노란 옷이랑 분홍 옷, 둘 다 잘 어울리죠?',
    'peekaboo'
  ),
  35: room(
    '리본 포장소',
    suit('선물 포장사', 'bunny', '#d46f7b', '#ffdf80', 'bow'),
    118,
    110,
    '딸랑이 포장하기',
    '딸랑딸랑, 제일 좋아하는 장난감도 챙겼어요.',
    'sparkle'
  ),
  36: room(
    '여행 대합실',
    suit('기차 여행 재킷', 'sailor', '#457bb2', '#fff3cf', 'pocket'),
    114,
    104,
    '캐리어 끌기',
    '또르르르, 제 작은 가방도 따라와요!',
    'crane'
  ),
  37: room(
    '왕관 사진관',
    suit('황금 왕관 예복', 'crown', '#cb5868', '#ffdf80', 'bow'),
    76,
    47,
    '기념사진 찍기',
    '하나 둘 셋, 치즈! 활짝 웃는 사진이에요!',
    'scan'
  ),
  38: room(
    '빨간 카펫 길',
    { ...suit('빨간 꼬까신', 'beret', '#cd5559', '#fff2cc', 'check'), shoes: true },
    122,
    116,
    '꼬까신 신고 걷기',
    '콩콩콩! 제 발자국이 이렇게나 작아요!',
    'kick'
  ),
  39: room(
    '별빛 출발역',
    suit('별빛 탐험대', 'cap', '#396e8e', '#ffd46b', 'stars'),
    138,
    54,
    '탑승권 흔들기',
    '초록불이 켜졌어요. 엄마랑 어디로 갈까요?',
    'unlock'
  ),
  40: room(
    '우리 집 꽃 정원',
    suit('꽃길 파티복', 'party', '#ee7a90', '#fff3ab', 'bow'),
    34,
    100,
    '축하 파티',
    '처음 꽂았던 깃발 기억나요? 우리 집이 완성됐어요!',
    'milestone'
  ),
};
