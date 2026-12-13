export type MiniGameId =
  | 'catch'
  | 'bubbles'
  | 'memory'
  | 'tower'
  | 'rhythm'
  | 'runner'
  | 'fruit'
  | 'ocean'
  | 'claw'
  | 'cafe';

export interface MiniGameResult {
  gameId: MiniGameId;
  score: number;
  scoreUnit: string;
  lowerIsBetter?: boolean;
  heartsEarned: number;
  nutritionEarned: number;
  summaryText: string;
  bokjjyuReaction: string;
  prizes?: string[];
  bonus?: number;
  recordKey?: string;
  detail?: string;
  photos?: string[];
  fish?: string[];
  oceanDistance?: number;
  maxCombo?: number;
  playSeconds?: number;
  fewestMoves?: Record<number, number>;
}

export type MiniGameBestScores = Partial<Record<string, number>>;

// Six pairs was the only size in the original game. Keep its existing key.
export const memoryRecordKey = (pairs: number) => (pairs === 6 ? 'memory' : 'memory-' + pairs);
