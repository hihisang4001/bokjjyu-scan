import { useRef, useState } from 'react';
import { WEEKLY_PHOTO_ALBUM } from '../../data/weeklyPhotos';
import { scannerSound } from '../../utils/sound';
import { useRun, StartCard, useGame, useGameFrame, type GameProps } from './arcade';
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
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [chances, setChances] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [fewest, setFewest] = useState<Record<number, number>>({});
  const [moves, setMoves] = useState(0);
  const [peek, setPeek] = useState(false);
  const closeAt = useRef(0);
  const album = WEEKLY_PHOTO_ALBUM.slice(0, week - 3);
  const start = (size: number, lap: number, found: string[]) => {
    setRound(lap);
    setPairs(size);
    setMatched([]);
    setMoves(0);
    setChances(Math.max(4, size + 4 - lap));
    const cards: Card[] = shuffle(album)
      .sort(
        (a, b) =>
          Number(collection.photos.includes(a.id) || found.includes(a.id)) -
          Number(collection.photos.includes(b.id) || found.includes(b.id))
      )
      .slice(0, size)
      .map((photo) => ({ id: photo.id, label: photo.title, src: photo.src }));
    for (const icon of shuffle(toys).slice(0, size - cards.length)) cards.push({ id: icon, label: icon });
    setDeck(shuffle([...cards, ...cards]));
    setPeek(true);
    closeAt.current = clock.now() + Math.max(650, (size === 8 ? 1250 : 1600) - (lap - 1) * 100);
  };

  function finish() {
    const cleared = Object.keys(fewest).length > 0;
    onComplete({
      gameId: 'memory',
      score,
      scoreUnit: '점',
      recordKey: 'memory-points',
      fewestMoves: fewest,
      photos,
      prizes: cleared ? ['gold'] : [],
      bonus: Math.floor(score / 120),
      heartsEarned: cleared ? 3 : score ? 1 : 0,
      nutritionEarned: score ? 15 : 0,
      summaryText: '추억 짝맞추기 ' + score + '점',
      detail: round + '판 도전 · 추억 사진 ' + photos.length + '장',
      bokjjyuReaction: '맞춘 사진을 도감에 모아 두고두고 봐요!',
    });
  }
  useRun(score, finish);
  useGameFrame(peek || flipped.length === 2 || matched.length === pairs, clock, () => {
    if (closeAt.current && clock.now() >= closeAt.current) {
      closeAt.current = 0;
      if (!chances) {
        finish();
        return;
      }
      if (matched.length === pairs) {
        start(Math.min(8, pairs + 2), round + 1, photos);
        return;
      }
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
      setChances(chances - 1);
      setFlipped([...flipped, i]);
      closeAt.current = clock.now() + 720;
      return;
    }
    const next = [...matched, deck[i].id];
    setMatched(next);
    setFlipped([]);
    scannerSound.play('sparkle');
    const id = deck[i].id;
    if (album.some((photo) => photo.id === id) && !photos.includes(id)) setPhotos([...photos, id]);
    const complete = next.length === pairs;
    setScore(score + 10 * pairs + (complete ? 100 + chances * 10 : 0));
    if (complete) {
      setFewest({ ...fewest, [pairs]: Math.min(count, fewest[pairs] ?? Infinity) });
      closeAt.current = clock.now() + 650;
    }
  }

  if (!deck.length)
    return (
      <StartCard icon="🃏" title="복쮸네 추억 짝맞추기" onStart={() => start(pairs, 1, [])}>
        <p>
          처음 시작할 카드 수를 골라요. 모두 맞히면 다음 판으로 이어져요. 틀릴 때마다 기회가 하나씩
          줄어요.
        </p>
        <div className="arc-choices">
          {[4, 6, 8].map((n) => (
            <button type="button" key={n} aria-pressed={pairs === n} onClick={() => setPairs(n)}>
              {n}쌍
            </button>
          ))}
        </div>
        <small>
          최고 {bestScores['memory-points'] ?? 0}점 · {pairs}쌍{' '}
          {bestScore !== undefined ? '최소 ' + bestScore + '번' : '첫 기록에 도전해 보세요!'}
        </small>
      </StartCard>
    );
  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>
          {round}판 · {matched.length}/{pairs}쌍
        </span>
        <span>{score}점</span>
        <span>기회 {chances}번</span>
      </div>
      <div className="arc-mission">
        {matched.length === pairs
          ? moves + '번 만에 성공! 다음 판으로'
          : peek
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
