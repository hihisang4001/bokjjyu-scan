import { suit, type Hat, type Pattern } from './playroom';
import type { Collectible } from './collection';

export const ranks = ['일반', '고급', '희귀', '영웅', '전설'] as const;
export function rankOf(item: Collectible) {
  if (item.rank) return item.rank;
  if (!item.price) return item.fromWeek ? '일반' : '희귀';
  return ranks[
    item.price >= 1500 ? 4 : item.price >= 500 ? 3 : item.price >= 200 ? 2 : item.price >= 80 ? 1 : 0
  ];
}
export function available(item: Collectible, week: number) {
  return (item.release ?? 4) <= week;
}

function outfit(
  release: number,
  price: number,
  id: string,
  name: string,
  hat: Hat,
  fabric: string,
  trim: string,
  pattern: Pattern
): Collectible {
  return { id, name, release, price, shelf: 'outfit', outfit: suit(name, hat, fabric, trim, pattern) };
}
function paper(
  release: number,
  price: number,
  id: string,
  name: string,
  base: string,
  accent: string
): Collectible {
  return { id, name, release, price, shelf: 'paper', colors: [base, accent] };
}
function frame(
  release: number,
  price: number,
  id: string,
  name: string,
  base: string,
  accent: string
): Collectible {
  return { id, name, release, price, shelf: 'frame', colors: [base, accent] };
}
function decor(release: number, price: number, id: string, name: string, line: string): Collectible {
  return { id, name, release, price, shelf: 'decor', line };
}

export const arrivals: Collectible[] = [
  paper(5, 35, 'rain', '여우비', '#aadfea', '#538ac2'),
  outfit(6, 45, 'sprout', '새싹 정원사', 'leaf', '#7abb75', '#fff1a5', 'apron'),
  decor(7, 80, 'bloom', '튤립 화분', '봉오리가 활짝! 저도 꽃처럼 쑥쑥 자라요.'),
  frame(8, 40, 'mint-frame', '민트 사탕', '#45ab95', '#ddffdb'),
  outfit(9, 100, 'duckling', '꼬마 오리', 'duck', '#7ccae4', '#fff499', 'pocket'),
  paper(10, 50, 'petals', '벚꽃 소풍', '#ffd7d8', '#eb8b9c'),
  decor(11, 100, 'lamp', '초승달 등불', '달님이 제 꿈을 지켜 준대요.'),
  outfit(12, 120, 'berry-chef', '체리 파티시에', 'chef', '#cb536a', '#ffd1b4', 'apron'),
  frame(13, 90, 'lilac-frame', '라일락 편지', '#7b62aa', '#efcaff'),
  paper(14, 80, 'clouds', '솜사탕 구름', '#8dd4e8', '#fffdeb'),
  outfit(15, 200, 'kitten', '치즈 고양이', 'cat', '#ed934e', '#ffe4aa', 'stripes'),
  decor(16, 220, 'train', '칙칙폭폭 기차', '칙칙폭폭! 다음 역은 엄마 품이에요.'),
  outfit(17, 100, 'painter', '바다 화가', 'beret', '#5aa3c4', '#fce08e', 'check'),
  paper(18, 110, 'honeycomb', '꿀벌 마을', '#ffe39c', '#cf873d'),
  decor(19, 250, 'clock', '뻐꾸기 시계', '똑딱똑딱, 우리 만날 날을 세고 있어요.'),
  outfit(20, 250, 'moon', '꿈나라 잠옷', 'night', '#7674be', '#fff6bd', 'stars'),
  frame(21, 200, 'opal-frame', '오팔 물결', '#287bb0', '#92f4e6'),
  paper(22, 200, 'waves', '쪽빛 파도', '#618fce', '#adf6fa'),
  decor(23, 300, 'balloon', '구름 열기구', '둥실둥실 하늘에서 우리 집을 찾았어요!'),
  outfit(24, 500, 'fairy', '수국 날개', 'flower', '#8864c5', '#92efe0', 'bow'),
  paper(25, 230, 'bamboo', '대나무 길', '#a0d9bd', '#45896c'),
  outfit(26, 220, 'skipper', '노을 선장', 'sailor', '#284884', '#f67a66', 'stripes'),
  decor(27, 500, 'carousel', '회전목마', '빙글빙글! 엄마도 같이 탈래요?'),
  frame(28, 280, 'sunset-frame', '노을 리본', '#cc5263', '#ffca77'),
  outfit(29, 550, 'snow', '눈꽃 왕자', 'crown', '#92d7ea', '#fcf8fd', 'stars'),
  paper(30, 500, 'lanterns', '여름밤 등불', '#424276', '#ffa579'),
  decor(31, 650, 'globe', '첫눈 스노볼', '살짝 흔들면 우리 집에 첫눈이 내려요.'),
  outfit(32, 300, 'dj', '복숭아 디제이', 'phones', '#f39898', '#72dcd5', 'heart'),
  paper(33, 650, 'aurora', '오로라 숲', '#353067', '#76e3c9'),
  frame(34, 600, 'galaxy-frame', '은하 보석', '#48348b', '#edbcfc'),
  decor(35, 780, 'fountain', '무지개 분수', '물방울이 햇빛을 만나 무지개가 됐어요!'),
  outfit(36, 750, 'starlily', '별꽃 무도회', 'bow', '#bd5086', '#ffe899', 'stars'),
  paper(37, 1500, 'orbit', '우주선 하우스', '#292555', '#8ad7ff'),
  decor(38, 800, 'rocket', '달나라 로켓', '셋, 둘, 하나! 달나라로 출발해요!'),
  paper(39, 1600, 'atlantis', '바닷속 궁전', '#15648a', '#77e5dd'),
  outfit(40, 1800, 'dawn', '새벽빛 천사', 'crown', '#eda54f', '#fff6cd', 'heart'),
];

export const achievements = [
  {
    id: 'mermaid',
    key: 'ocean-distance',
    goal: 1000,
    unit: 'm',
    title: '바닷속 탐험',
    look: suit('인어공주', 'crown', '#269f9f', '#a9fff5', 'stripes'),
  },
  {
    id: 'master',
    key: 'tower',
    goal: 50,
    unit: '층',
    title: '집 쌓기',
    look: suit('황금 건축가', 'helmet', '#eaa02b', '#fff4a2', 'apron'),
  },
  {
    id: 'polar',
    key: 'runner',
    goal: 500,
    unit: 'm',
    title: '빙판 대모험',
    look: suit('오로라 펭귄', 'panda', '#343975', '#75f0dc', 'heart'),
  },
  {
    id: 'wings',
    key: 'rhythm-combo',
    goal: 100,
    unit: '콤보',
    title: '리듬',
    look: suit('별빛 날개', 'phones', '#7553ac', '#ffdf85', 'stars'),
  },
];
export const trophies: Collectible[] = achievements.map(({ id, look, title, goal, unit }) => ({
  id,
  name: look.name,
  outfit: look,
  shelf: 'outfit',
  rank: '전설',
  hint: title + ' ' + goal + unit,
}));
