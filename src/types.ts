export type Trimester = 'early' | 'mid' | 'late';

export type StageId = 1 | 2 | 3 | 4 | 5 | 6;

export type SilhouetteKind =
  | 'bean'
  | 'jellybear'
  | 'earlyBaby'
  | 'swimBaby'
  | 'chubbyBaby'
  | 'fullBaby';

export type DoodleScene =
  | 'idle'
  | 'hammer'
  | 'bricks'
  | 'battery'
  | 'inspector'
  | 'radar'
  | 'milkCafe'
  | 'pipes'
  | 'boiler'
  | 'fan'
  | 'paint'
  | 'bubbles'
  | 'expandWall'
  | 'feast'
  | 'bloodBoost'
  | 'elevator'
  | 'ramShare'
  | 'wallpaper'
  | 'kick'
  | 'boxes'
  | 'breathe'
  | 'oilGate'
  | 'massage'
  | 'nightGym'
  | 'rehearsal'
  | 'sleep'
  | 'seated';

export type SoundKind =
  | 'click'
  | 'scan'
  | 'heartbeat'
  | 'hammer'
  | 'crane'
  | 'bubble'
  | 'siren'
  | 'kick'
  | 'warmth'
  | 'alert'
  | 'sparkle'
  | 'unlock'
  | 'pet'
  | 'munch'
  | 'peekaboo'
  | 'milestone';

export type SnackId = 'strawberry' | 'tangerine' | 'milk' | 'water' | 'folate' | 'cake';

export interface ActiveInteraction {
  kind: 'pet' | 'snack' | 'peekaboo' | 'talk';
  snackId?: SnackId;
  startedAt: number;
  speech: string;
  mood?: 'happy' | 'normal' | 'pout' | 'calm' | 'working';
}

export type BondLogKind = 'talk' | 'snack' | 'pet' | 'peekaboo' | 'symptom';

export interface BondLogEntry {
  id: string;
  createdAt: number;
  dateKey: string; // YYYY.MM.DD
  timeLabel: string; // HH:MM
  gaLabel: string; // 예: 5주 2일차
  kind: BondLogKind;
  emoji: string;
  title: string;
  momNote?: string;
  bokjjyuReply: string;
}

export interface WeekData {
  week: number;
  stage: StageId;
  stageName: string;
  trimester: Trimester;
  silhouette: SilhouetteKind;
  sizeFruit: string;
  sizeMeasure: string;
  bpmLabel: string;
  projectTitle: string;
  unlockHeadline: string;
  idleSpeech: string;
  idleAnnotation: string;
  devFact: string;
  momTip: string;
  dadChance: string;
  newItemEmoji: string;
  newItemName: string;
  dadNote: string;
}

export interface SymptomOverride {
  title?: string;
  annotation?: string;
  speech?: string;
  fact?: string;
  momCareTip?: string;
  dadChance?: string;
  scene?: DoodleScene;
}

export interface SymptomData {
  id: string;
  emoji: string;
  shortLabel: string;
  fullLabel: string;
  trimester: Trimester;
  featuredTrimesters: Trimester[];
  scene: DoodleScene;
  soundKind: SoundKind;
  title: string;
  annotation: string;
  speech: string;
  fact: string;
  momCareTip: string;
  dadChance: string;
  safetyNote: string;
  variants?: Partial<Record<Trimester, SymptomOverride>>;
}

export interface PregnancyStatus {
  eddIso: string;
  weeks: number;
  days: number;
  totalDays: number;
  dDay: number;
  daysToNextWeek: number;
  unlockedMaxWeek: number;
  trimester: Trimester;
  progressPercent: number;
}
