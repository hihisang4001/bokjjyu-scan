import { useRef, useState } from 'react';
import { WEEKLY_PHOTO_ALBUM } from '../../data/weeklyPhotos';
import { scannerSound } from '../../utils/sound';
import { StartCard, useGame, useGameFrame, type GameProps } from './arcade';
import { memoryRecordKey, type MiniGameBestScores } from './types';

interface Card {
  id: string;
  label: string;
  src?: string;
}
const toys = ['🍓', '🐥', '🍼', '🌙', '🧸', '🌷', '🎀', '🍊'];
function shuffle<T>(input: T[]) {
  const items = input.slice();
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function MemoryMatchGame({
  bestScores,
  onComplete,
}: GameProps & { bestScores: MiniGameBestScores }) {
  const [pairs, setPairs] = useState(6);
  const bestScore = bestScores[memoryRecordKey(pairs)];
  const [deck, setDeck] = useState<Card[]>([]);
  const { week, collection, clock } = useGame(deck.length > 0);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [peek, setPeek] = useState(false);
  const closeAt = useRef(0);
  const album = WEEKLY_PHOTO_ALBUM.slice(0, week - 3);
  const start = () => {
    const cards: Card[] = shuffle(album)
      .sort((a, b) => Number(collection.photos.includes(a.id)) - Number(collection.photos.includes(b.id)))
      .slice(0, pairs)
      .map((photo) => ({ id: photo.id, label: photo.title, src: photo.src }));
    for (const icon of shuffle(toys).slice(0, pairs - cards.length))
      cards.push({ id: icon, label: icon });
    setDeck(shuffle([...cards, ...cards]));
    setPeek(true);
    closeAt.current = clock.now() + (pairs === 8 ? 850 : 1600);
  };

  useGameFrame(peek || flipped.length === 2, clock, () => {
    if (closeAt.current && clock.now() >= closeAt.current) {
      closeAt.current = 0;
      setPeek(false);
      setFlipped([]);
    }
  });
  function flip(i: number) {
    if (clock.paused || peek || closeAt.current || flipped.includes(i) || matched.includes(deck[i].id))
      return;
    if (!flipped.length) {
      setFlipped([i]);
      scannerSound.play('click');
      return;
    }
    const count = moves + 1;
    setMoves(count);
    if (deck[flipped[0]].id !== deck[i].id) {
      setFlipped([...flipped, i]);
      closeAt.current = clock.now() + 720;
      return;
    }
    const next = [...matched, deck[i].id];
    setMatched(next);
    setFlipped([]);
    scannerSound.play('sparkle');
    if (next.length === pairs) {
      const photos = next.filter((id) => album.some((p) => p.id === id));
      onComplete({
        gameId: 'memory',
        score: count,
        scoreUnit: '번',
        lowerIsBetter: true,
        recordKey: memoryRecordKey(pairs),
        photos,
        prizes: ['gold'],
        bonus: Math.max(1, pairs * 2 - count) + pairs - 3,
        heartsEarned: 3,
        nutritionEarned: 15,
        summaryText: pairs + '쌍을 ' + count + '번 만에 완성!',
        detail: '추억 사진 ' + photos.length + '장을 도감에 담았어요.',
        bokjjyuReaction: '사진 속 우리 가족을 다 찾았어요! 액자에 담아 두고두고 봐요.',
      });
    }
  }

  if (!deck.length)
    return (
      <StartCard icon="🃏" title="복쮸네 추억 짝맞추기" onStart={start}>
        <p>잠깐 보여 드리는 카드를 기억했다가 똑같은 두 장을 찾아 주세요. 사진은 도감에 모여요.</p>
        <div className="arc-choices">
          {[4, 6, 8].map((n) => (
            <button type="button" key={n} aria-pressed={pairs === n} onClick={() => setPairs(n)}>
              {n}쌍
            </button>
          ))}
        </div>
        <small>
          {pairs}쌍 {bestScore !== undefined ? '최소 ' + bestScore + '번' : '첫 기록에 도전해 보세요!'}
        </small>
      </StartCard>
    );
  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>
          찾은 짝 {matched.length}/{pairs}
        </span>
        <span>{moves}번 시도</span>
      </div>
      <div className="arc-mission">
        {peek
          ? '위치를 기억해 주세요!'
          : flipped.length === 2
            ? '이 자리를 기억해 둘까요?'
            : '사진 두 장을 골라 주세요.'}
      </div>
      <div
        className="match-board"
        style={{ gridTemplateColumns: 'repeat(' + (pairs === 6 ? 3 : 4) + ', 1fr)' }}
      >
        {deck.map((card, i) => {
          const done = matched.includes(card.id);
          const face = peek || flipped.includes(i) || done;
          return (
            <button
              key={i}
              type="button"
              disabled={done || peek}
              onClick={() => flip(i)}
              className={done ? 'match-found' : face ? 'match-show' : ''}
              aria-label={face ? card.label : i + 1 + '번 카드'}
            >
              {face ? card.src ? <img alt="" src={card.src} draggable={false} /> : card.label : '✦'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
