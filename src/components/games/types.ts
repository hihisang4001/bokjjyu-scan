export type MiniGameId = 'catch' | 'bubbles' | 'memory' | 'tower' | 'rhythm' | 'runner';

export interface MiniGameResult {
  gameId: MiniGameId;
  score: number;
  scoreUnit: string;
  lowerIsBetter?: boolean;
  heartsEarned: number;
  nutritionEarned: number;
  summaryText: string;
  bokjjyuReaction: string;
}

export type MiniGameBestScores = Partial<Record<MiniGameId, number>>;
