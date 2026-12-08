import React, { useMemo, useState } from 'react';
import { scannerSound } from '../../utils/sound';
import type { MiniGameResult } from './types';

interface MemoryMatchGameProps {
  bestMoves?: number;
  onComplete: (result: MiniGameResult) => void;
}

interface CardItem {
  uid: number;
  pairId: string;
  label: string;
  imgSrc?: string;
  emoji?: string;
}

const CARD_PAIRS: Omit<CardItem, 'uid'>[] = [
  { pairId: 'test', label: '두 줄의 기적', imgSrc: './couple-frame-pixel.png' },
  { pairId: 'us', label: '첫 아기집', imgSrc: './photos/w05_ultrasound.png' },
  { pairId: 'sunset', label: '노을 바다', imgSrc: './photos/w09_sunset_beach.png' },
  { pairId: 'berry', label: '달콤 딸기', emoji: '🍓' },
  { pairId: 'duck', label: '노란 오리', emoji: '🦆' },
  { pairId: 'milk', label: '든든 우유', emoji: '🥛' },
];

const CHEER_MESSAGES = [
  '우와, 한 번에 찾으셨어요! 엄마 기억력 최고예요!',
  '짝꿍 찾기 대성공! 제 두뇌도 같이 반짝반짝해져요!',
  '헤헤, 정말 잘하시네요 엄마! 다음 카드도 화이팅!',
  '딩동댕! 우리 엄마 완전 천재 아니세요?!',
  '짝꿍 만났어요! 복쮸가 방에서 물개박수 치고 있어요!',
];

function createShuffledDeck(): CardItem[] {
  const doubled: CardItem[] = [...CARD_PAIRS, ...CARD_PAIRS].map((item, idx) => ({
    ...item,
    uid: idx,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export const MemoryMatchGame: React.FC<MemoryMatchGameProps> = ({ bestMoves, onComplete }) => {
  const [deck, setDeck] = useState<CardItem[]>(() => createShuffledDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [cheer, setCheer] = useState('같은 그림 카드를 2장씩 찾아 보세요! 시간 제한은 없어요 ♥');
  const [result, setResult] = useState<MiniGameResult | null>(null);

  const isDone = useMemo(() => matchedPairs.length === CARD_PAIRS.length, [matchedPairs]);

  const restart = () => {
    setDeck(createShuffledDeck());
    setFlipped([]);
    setMatchedPairs([]);
    setMoves(0);
    setLocked(false);
    setCheer('새 카드가 섞였어요! 천천히 편하게 찾아 보세요 ♥');
    setResult(null);
    scannerSound.play('unlock');
  };

  const handleCardClick = (card: CardItem) => {
    if (locked || isDone) return;
    if (flipped.includes(card.uid) || matchedPairs.includes(card.pairId)) return;

    scannerSound.play('click');
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const first = deck.find((c) => c.uid === nextFlipped[0])!;
      const second = deck.find((c) => c.uid === nextFlipped[1])!;

      if (first.pairId === second.pairId) {
        const nextMatched = [...matchedPairs, first.pairId];
        setMatchedPairs(nextMatched);
        setFlipped([]);
        scannerSound.play('sparkle');
        setCheer(CHEER_MESSAGES[(nextMatched.length - 1) % CHEER_MESSAGES.length]);

        if (nextMatched.length === CARD_PAIRS.length) {
          const res: MiniGameResult = {
            gameId: 'memory',
            score: nextMoves,
            scoreUnit: '번',
            lowerIsBetter: true,
            heartsEarned: 3,
            nutritionEarned: 15,
            summaryText: `${nextMoves}번 만에 6쌍 모두 완성!`,
            bokjjyuReaction:
              nextMoves <= 9
                ? '우와!! 임신 건망증 같은 건 엄마한테 없나 봐요! 완전 기억력 천재예요!'
                : '짝꿍 카드 전부 찾아 주셔서 감사해요 엄마! 두뇌 태교 만점이에요!',
          };
          setResult(res);
          onComplete(res);
        }
      } else {
        setLocked(true);
        setCheer('아쉽지만 괜찮아요~ 방금 본 위치 기억해 두기!');
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>🃏 {matchedPairs.length} / {CARD_PAIRS.length}쌍</span>
        <span>👆 {moves}번 시도</span>
        {bestMoves !== undefined && <span>🏆 최소 {bestMoves}번</span>}
      </div>

      <p className="memory-cheer-bar">💬 “{cheer}”</p>

      <div className="memory-grid-wrap">
        <div className="memory-grid">
          {deck.map((card) => {
            const isOpen = flipped.includes(card.uid) || matchedPairs.includes(card.pairId);
            const isMatched = matchedPairs.includes(card.pairId);
            return (
              <button
                key={card.uid}
                type="button"
                className={`memory-card ${isOpen ? 'open' : ''} ${isMatched ? 'matched' : ''}`}
                onClick={() => handleCardClick(card)}
                aria-label={isOpen ? card.label : '뒤집힌 카드'}
              >
                {!isOpen ? (
                  <span className="memory-card-back">★</span>
                ) : card.imgSrc ? (
                  <span className="memory-card-photo">
                    <img src={card.imgSrc} alt={card.label} />
                  </span>
                ) : (
                  <span className="memory-card-emoji">{card.emoji}</span>
                )}
              </button>
            );
          })}
        </div>

        {result && (
          <div className="minigame-overlay">
            <h4>🎉 {result.summaryText}</h4>
            <p className="minigame-reward-line">
              ❤️ 하트 +{result.heartsEarned} · 🍼 영양 +{result.nutritionEarned}% 충전!
            </p>
            <p>“{result.bokjjyuReaction}”</p>
            <button type="button" className="primary-btn" onClick={restart}>
              다시 섞어서 한 판 더!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
