import { achievements, arrivals, available, ranks, trophies } from './shop';
import { calculatePregnancyStatus } from '../utils/pregnancy';
import { ROOMS, suit, type Outfit } from './playroom';
import { memoryRecordKey } from '../components/games/types';
import type { MiniGameBestScores, MiniGameId, MiniGameResult } from '../components/games/types';

export type Shelf = 'outfit' | 'decor' | 'paper' | 'doll' | 'pet' | 'frame';
export interface Collectible {
  id: string;
  name: string;
  shelf: Shelf;
  price?: number;
  release?: number;
  rank?: (typeof ranks)[number];
  hint?: string;
  outfit?: Outfit;
  colors?: [string, string];
  line?: string;
  fromWeek?: number;
}

export const dreamCave: Collectible = {
  id: 'dream-cave',
  name: '아기돼지 복동굴',
  shelf: 'decor',
  rank: '전설',
  line: '외할머니가 꿈에서 만난 두 돼지 가족이에요!',
};

export const dreamOutfit: Collectible = {
  id: 'dream-hood',
  shelf: 'outfit',
  name: '줄무늬 돼지옷',
  rank: '전설',
  outfit: suit('줄무늬 돼지옷', 'pig', '#fff0df', '#493940', 'stripes'),
};
export const dreamDoll: Collectible = {
  id: 'dream-plush',
  shelf: 'doll',
  name: '복돼지 인형',
  rank: '전설',
  colors: ['#ffb3ab', '#fff2d6'],
  line: '폭신폭신 복돼지를 꼬옥 안아 줄래요!',
};
export const dreamPet: Collectible = {
  id: 'dream-piglet',
  shelf: 'pet',
  name: '아기돼지 꿀이',
  rank: '전설',
  line: '꿀이야, 나랑 같이 폴짝폴짝 뛰어 보자!',
};
export const dreamExtras = [dreamOutfit, dreamDoll, dreamPet];
export const dreamGifts = [dreamCave, ...dreamExtras];

// Anchor the surprise to the day the family shared the dream, not the day
// the app is opened. A later visit must not keep moving the gift forward.
export function dreamWeek(edd: string) {
  const shared = calculatePregnancyStatus(edd, new Date(2026, 11, 14, 12));
  return Math.min(40, shared.unlockedMaxWeek + 1);
}

export function receiveDreamCave(state: Collection, unlocked: number, giftWeek: number): Collection {
  if (unlocked < giftWeek) return state;
  const missing = dreamGifts.filter((item) => !state.owned.includes(item.id));
  if (!missing.length) return state;
  // A family that already put the cave away should keep their room as they left it.
  return {
    ...state,
    owned: [...state.owned, ...missing.map((item) => item.id)],
    equipped:
      missing.includes(dreamCave) && !state.equipped.decor
        ? { ...state.equipped, decor: dreamCave.id }
        : state.equipped,
  };
}

export const DOLLS: Collectible[] = [
  ['beary', '꿀곰이', '#d99562', '#ffdfae'],
  ['lulu', '분홍 토끼', '#ff99ac', '#fff0e8'],
  ['pipi', '레몬 병아리', '#ffcf53', '#fff8aa'],
  ['momo', '바다 고양이', '#8e9ede', '#e6f9ff'],
  ['mint', '민트 개구리', '#6bc5a0', '#d8ffbe'],
  ['panda', '대나무 판다', '#fff7eb', '#5a4851'],
].map(([id, name, main, accent]) => ({
  id,
  name,
  shelf: 'doll',
  colors: [main, accent],
  hint: '인형뽑기에서 만나기',
  line: name + ' 친구랑 꼭 안고 있을래요!',
}));

function clothes(id: string, outfit: Outfit, cost: string | number): Collectible {
  return {
    id,
    name: outfit.name,
    shelf: 'outfit',
    outfit,
    ...(typeof cost === 'number' ? { price: cost } : { hint: cost }),
  };
}

export const CATALOG: Collectible[] = [
  clothes('berry', suit('딸기 요정', 'leaf', '#ec4868', '#ffe995', 'stars'), 50),
  clothes('rabbit', suit('달토끼 한 벌', 'bunny', '#a381cd', '#fff1ec', 'bow'), 90),
  clothes('honey', suit('꿀벌 산책복', 'bear', '#ffd558', '#7c5039', 'stripes'), 220),
  clothes(
    'penguin',
    suit('펭귄 탐험복', 'panda', '#364e77', '#fff1d1', 'apron'),
    '빙판 대모험 최고 기록'
  ),
  clothes('juice', suit('과일 가게 점장', 'sun', '#72b77f', '#fff1a2', 'apron'), '간식 받기 최고 기록'),
  clothes('sky', suit('비눗방울 요정', 'flower', '#8abfef', '#fffceb', 'heart'), '방울 잇기 최고 기록'),
  clothes('album', suit('기억 수집가', 'cat', '#ea8f79', '#fffec0', 'check'), '짝맞추기 최고 기록'),
  clothes('builder', suit('무지개 건축가', 'helmet', '#7f76cf', '#7bf6da', 'check'), '집 쌓기 최고 기록'),
  clothes('star', suit('무대 위 스타', 'phones', '#e971ae', '#fff093', 'stars'), '리듬 게임 최고 기록'),
  clothes('melon', suit('수박 정원사', 'leaf', '#36af78', '#285963', 'stripes'), '과일 합치기 최고 기록'),
  clothes(
    'captain',
    suit('산호 탐험복', 'sailor', '#f5786f', '#fff4c4', 'stripes'),
    '바닷속 탐험 최고 기록'
  ),
  clothes('dollmaker', suit('인형 친구', 'panda', '#dd8aaf', '#ffefbd', 'pocket'), '인형뽑기 최고 기록'),
  clothes('chef', suit('별 셰프', 'chef', '#ab5044', '#fff8e7', 'bow'), '작은 식당 최고 기록'),
  {
    id: 'piano',
    name: '별빛 피아노',
    shelf: 'decor',
    price: 100,
    line: '도미솔! 제 작은 연주를 들어 주세요.',
  },
  {
    id: 'bed',
    name: '구름 침대',
    shelf: 'decor',
    price: 120,
    line: '푹신한 이불 덮고 잠깐 쉬어 갈게요.',
  },
  { id: 'horse', name: '나무 목마', shelf: 'decor', price: 250, line: '흔들흔들, 엄마한테 달려가요!' },
  {
    id: 'tank',
    name: '산호 수족관',
    shelf: 'decor',
    hint: '바닷속 탐험 1구역 통과',
    line: '물고기 친구들아, 같이 헤엄치자!',
  },
  {
    id: 'cart',
    name: '디저트 카트',
    shelf: 'decor',
    hint: '식당에서 세 접시 완성',
    line: '갓 만든 디저트 한 조각 드릴게요!',
  },
  {
    id: 'cottage',
    name: '딸기 오두막',
    shelf: 'decor',
    hint: '딸기 타워 5층 완성',
    line: '작은 집 창문에도 불이 들어왔어요!',
  },
  {
    id: 'castle',
    name: '바다 궁전',
    shelf: 'decor',
    hint: '바다 타워 5층 완성',
    line: '성 꼭대기에 별을 걸어 볼까요?',
  },
  {
    id: 'lighthouse',
    name: '달빛 등대',
    shelf: 'decor',
    hint: '달빛 타워 5층 완성',
    line: '반짝반짝, 제가 길을 비춰 드릴게요!',
  },
  { id: 'peach', name: '복숭아 체크', shelf: 'paper', price: 30, colors: ['#f8c3b5', '#f69891'] },
  { id: 'forest', name: '숲의 산책', shelf: 'paper', price: 80, colors: ['#98dac1', '#408e76'] },
  { id: 'skyline', name: '소원 별자리', shelf: 'paper', price: 200, colors: ['#67548c', '#ffeeab'] },
  { id: 'gold', name: '추억의 금빛 액자', shelf: 'frame', hint: '가족사진 짝맞추기 완성' },
  { id: 'coral', name: '산호빛 액자', shelf: 'frame', price: 45, colors: ['#ff9077', '#ffe6d8'] },
  ...dreamGifts,
  ...DOLLS,
  ...trophies,
  ...arrivals,
];

// Keep every purchased costume's effects in the same place for the room, previews and games.
for (const item of CATALOG) {
  if (!item.outfit || (!item.price && !item.rank)) continue;
  item.outfit.effect =
    item.id === 'mermaid'
      ? 'tail'
      : ['wings', 'fairy', 'dawn', 'honey'].includes(item.id)
        ? 'wings'
        : 'sparkles';
}

// Weekly clothes are earned by reaching a week. Their availability follows
// the calendar, so they never get charged or stored as shop purchases.
const weeklyOutfits = Object.entries(ROOMS)
  .reverse()
  .map(
    ([week, room]): Collectible => ({
      id: 'week-' + week,
      shelf: 'outfit',
      fromWeek: Number(week),
      name: room.outfit.name,
      outfit: room.outfit,
    })
  );

export const previousOutfits = (viewing: number, unlocked: number) =>
  weeklyOutfits.filter((item) => item.fromWeek! < viewing && item.fromWeek! <= unlocked);
const byId = new Map([...CATALOG, ...weeklyOutfits].map((item) => [item.id, item]));
export const findItem = (id?: string) => (id ? byId.get(id) : undefined);
export interface Collection {
  coins: number;
  owned: string[];
  equipped: Partial<Record<Shelf, string>>;
  wear: Record<number, string>;
  photos: string[];
  fish: string[];
}
export const COLLECTION_KEY = 'bokjjyu_collection_v1';
export const FISH = ['흰동가리', '나비고기', '파랑쥐치', '해마', '복어', '초록 거북'];
const recordPrizes: Record<MiniGameId, string> = {
  runner: 'penguin',
  catch: 'juice',
  bubbles: 'sky',
  memory: 'album',
  tower: 'builder',
  rhythm: 'star',
  fruit: 'melon',
  ocean: 'captain',
  claw: 'dollmaker',
  cafe: 'chef',
};

const unique = (ids: string[]) => [...new Set(ids)];
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? unique(v.filter((id) => typeof id === 'string')) : [];

export function readCollection(raw: string | null, best: MiniGameBestScores = {}): Collection {
  let data: Partial<Collection> = {};
  try {
    data = JSON.parse(raw || '{}') || {};
  } catch {
    /* damaged save */
  }
  const owned = strings(data.owned).filter((id) => CATALOG.some((item) => item.id === id));
  // Players with an existing personal best have already met the outfit goal.
  // No replay, score changes or duplicate coin rewards during an upgrade.
  for (const gameId of Object.keys(recordPrizes) as MiniGameId[]) {
    const keys = gameId === 'memory' ? ['memory', 'memory-4', 'memory-8', 'memory-points'] : [gameId];
    const prize = recordPrizes[gameId];
    if (keys.some((key) => (best[key] ?? 0) > 0) && !owned.includes(prize)) owned.push(prize);
  }
  for (const a of achievements) {
    if ((best[a.key] ?? 0) >= a.goal && !owned.includes(a.id)) owned.push(a.id);
  }
  const equipped: Collection['equipped'] = {};
  const wear: Collection['wear'] = {};
  for (const id of owned) {
    const item = findItem(id)!;
    if (data.equipped?.[item.shelf] === id) equipped[item.shelf] = id;
  }
  for (let w = 4; w <= 40; w++) {
    const id = data.wear?.[w];
    const item = findItem(id);
    if (id && item?.outfit && (owned.includes(id) || (item.fromWeek ?? Infinity) < w)) wear[w] = id;
  }
  return {
    coins: Number.isSafeInteger(data.coins) ? Math.max(0, data.coins!) : 0,
    owned,
    equipped,
    wear,
    photos: strings(data.photos),
    fish: strings(data.fish).filter((f) => FISH.includes(f)),
  };
}

// Outfit choices belong to a week so a new week always opens in its own clothes.
export function equip(state: Collection, week: number, item: Collectible, unlocked = week): Collection {
  if (item.fromWeek && (item.fromWeek >= week || item.fromWeek > unlocked)) return state;
  const buying = !item.fromWeek && !state.owned.includes(item.id);
  if (buying && (!available(item, unlocked) || item.price === undefined || item.price > state.coins))
    return state;
  const next = {
    ...state,
    owned: buying ? [...state.owned, item.id] : state.owned,
    coins: state.coins - (buying ? item.price! : 0),
    wear: { ...state.wear },
    equipped: { ...state.equipped },
  };
  if (item.shelf === 'outfit') {
    if (state.wear[week] === item.id) delete next.wear[week];
    else next.wear[week] = item.id;
  } else if (state.equipped[item.shelf] === item.id) delete next.equipped[item.shelf];
  else next.equipped[item.shelf] = item.id;
  return next;
}

export interface Reward {
  coins: number;
  unlocked: Collectible[];
  record: boolean;
  duplicates: number;
  duplicateCoins: number;
  recordCoins: number;
  discoveries: string[];
}

// Points (or floors/metres) worth one step toward the per-run coin cap.
const steps: Record<MiniGameId, number> = {
  ocean: 45,
  runner: 30,
  tower: 2,
  cafe: 90,
  bubbles: 140,
  catch: 35,
  memory: 100,
  rhythm: 550,
  fruit: 150,
  claw: 120,
};
export function settleGame(state: Collection, best: MiniGameBestScores, result: MiniGameResult) {
  const key = result.recordKey ?? result.gameId;
  const old = best[key];
  const record =
    result.score > 0 &&
    (old === undefined || (result.lowerIsBetter ? result.score < old : result.score > old));
  const prizes = (result.prizes ?? []).filter((id) => findItem(id));
  const duplicateCount = prizes.filter(
    (id, i) => findItem(id)?.shelf === 'doll' && (state.owned.includes(id) || prizes.indexOf(id) < i)
  ).length;
  const scores = { ...best };
  if (record) scores[key] = result.score;
  if (result.oceanDistance && result.oceanDistance > (best['ocean-distance'] ?? 0))
    scores['ocean-distance'] = result.oceanDistance;
  if (result.maxCombo && result.maxCombo > (best['rhythm-combo'] ?? 0))
    scores['rhythm-combo'] = result.maxCombo;
  for (const a of achievements) if ((scores[a.key] ?? 0) >= a.goal) prizes.push(a.id);
  if (record) prizes.push(recordPrizes[result.gameId]);
  const unlocked = unique(prizes)
    .filter((id) => !state.owned.includes(id))
    .map((id) => findItem(id)!);
  const progress = result.gameId === 'ocean' ? (result.oceanDistance ?? result.score) : result.score;
  const earned =
    1 + Math.floor(progress / steps[result.gameId]) + Math.min(4, Math.floor((result.bonus ?? 0) / 3));
  // A quick exit still saves the record. Only active play raises the payout ceiling.
  const seconds = result.playSeconds ?? Infinity;
  const cap = seconds < 8 ? 1 : Math.min(22, 4 + Math.floor((seconds - 8) / 2));
  const base = result.score > 0 ? Math.min(cap, earned) : 0;
  const recordCoins = record ? (seconds < 8 ? 1 : 3) : 0;
  const duplicateCoins = Math.min(duplicateCount, cap - base);
  const coins = base + recordCoins + duplicateCoins;
  const photos = unique([...state.photos, ...(result.photos ?? [])]);
  const fish = unique([...state.fish, ...(result.fish ?? [])]);
  const discoveries = fish.filter((f) => !state.fish.includes(f));
  const collection = {
    ...state,
    coins: state.coins + coins,
    owned: [...state.owned, ...unlocked.map((item) => item.id)],
    photos,
    fish,
  };
  for (const [size, moves] of Object.entries(result.fewestMoves ?? {})) {
    const board = memoryRecordKey(Number(size));
    if (moves > 0 && moves < (best[board] ?? Infinity)) scores[board] = moves;
  }
  return {
    collection,
    scores,
    reward: {
      coins,
      unlocked,
      record,
      duplicates: duplicateCount,
      duplicateCoins,
      recordCoins,
      discoveries,
    },
  };
}
