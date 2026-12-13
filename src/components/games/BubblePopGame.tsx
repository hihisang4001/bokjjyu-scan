import { useRef, useState } from 'react';
import { scannerSound } from '../../utils/sound';
import { linkSeconds } from './difficulty';
import { useGameFrame, useRun, StartCard, useGame, type GameProps } from './arcade';

const icons = ['♥', '★', '♫', '◆', '✿'];
const notes = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const cols = 5,
  rows = 6;

function adjacent(a: number, b: number) {
  return (
    Math.abs((a % cols) - (b % cols)) <= 1 && Math.abs(Math.floor(a / cols) - Math.floor(b / cols)) <= 1
  );
}
function makeBoard(prev: number[] = [], remove: number[] = []) {
  const next = Array<number>(cols * rows);
  for (let x = 0; x < cols; x++) {
    let row = rows - 1;
    for (let y = rows - 1; y >= 0; y--) {
      const i = y * cols + x;
      if (prev[i] !== undefined && !remove.includes(i)) next[row-- * cols + x] = prev[i];
    }
    while (row >= 0) next[row-- * cols + x] = Math.floor(Math.random() * icons.length);
  }
  if (!prev.length || !next.some((v, i) => i % cols !== 0 && v === next[i - 1])) {
    next[1] = next[2] = next[0];
  }
  return next;
}

export function BubblePopGame({ bestScore, onComplete }: GameProps) {
  const [board, setBoard] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(linkSeconds(0));
  const deadline = useRef(0);
  const [moves, setMoves] = useState(0);
  const [bestChain, setBestChain] = useState(0);
  const [message, setMessage] = useState('같은 무늬를 이어요. 대각선도 OK!');
  const [selected, setSelected] = useState<number[]>([]);
  const path = useRef<number[]>([]);
  const pointer = useRef<number | null>(null);
  const point = useRef({ x: 0, y: 0 });
  const reset = () => {
    pointer.current = null;
    path.current = [];
    setSelected([]);
  };
  const { clock } = useGame(board.length > 0, reset);
  function finish() {
    onComplete({
      gameId: 'bubbles',
      score,
      scoreUnit: '점',
      heartsEarned: score ? 2 : 0,
      nutritionEarned: score ? 12 : 0,
      bonus: bestChain,
      summaryText: '방울 잇기 ' + score + '점',
      detail: moves + '번 연결 · 가장 긴 멜로디 ' + bestChain + '음',
      bokjjyuReaction: '엄마가 그려 준 멜로디가 물방울처럼 톡톡! 또 듣고 싶어요.',
    });
  }
  useRun(score, finish);
  useGameFrame(board.length > 0, clock, () => {
    const left = deadline.current - clock.now();
    if (left <= 0) {
      finish();
      return;
    }
    const next = Math.ceil(left / 100) / 10;
    if (next !== seconds) setSeconds(next);
  });
  const extend = (index: number) => {
    const list = path.current;
    const last = list[list.length - 1];
    if (last === index || index < 0 || index >= board.length) return;
    if (list.length && (!adjacent(last, index) || board[last] !== board[index])) return;
    if (list[list.length - 2] === index) list.pop();
    else if (!list.includes(index)) {
      list.push(index);
      scannerSound.playNote(notes[(list.length - 1) % notes.length], 0.16);
    }
    setSelected([...list]);
  };

  // A fast thumb swipe may arrive as a single event several cells away.
  // Sample the line between events, ignoring the gaps around corners.
  function trace(e: React.PointerEvent<HTMLDivElement>) {
    if (pointer.current !== e.pointerId || clock.paused) return;
    const b = e.currentTarget.getBoundingClientRect();
    const start = point.current;
    const x = Math.max(-1, Math.min(cols + 1, ((e.clientX - b.left) / b.width) * cols));
    const y = Math.max(-1, Math.min(rows + 1, ((e.clientY - b.top) / b.height) * rows));
    const steps = Math.ceil(Math.hypot(x - start.x, y - start.y) * 4);
    for (let step = 1; step <= steps; step++) {
      const px = start.x + ((x - start.x) * step) / steps;
      const py = start.y + ((y - start.y) * step) / steps;
      const col = Math.floor(px),
        row = Math.floor(py);
      if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
      if (Math.hypot(px - col - 0.5, py - row - 0.5) < 0.48) extend(row * cols + col);
    }
    point.current = { x, y };
  }

  const finishChain = () => {
    const chain = path.current;
    reset();
    if (clock.paused || chain.length < 2 || clock.now() >= deadline.current) return;
    const isBurst = chain.length >= 5;
    const removed = isBurst ? board.flatMap((v, i) => (v === board[chain[0]] ? [i] : [])) : chain;
    const gain = chain.length * (chain.length + 1) * 5 + (removed.length - chain.length) * 10;
    const best = Math.max(bestChain, chain.length);
    const total = score + gain;
    if (isBurst) scannerSound.play('sparkle');
    setBestChain(best);
    setMessage((isBurst ? '같은 무늬 모두 팡! +2초 ' : chain.length + '개 연결! ') + '+' + gain + '점');
    setScore(total);
    const time = linkSeconds(moves + 1) + (isBurst ? 2 : 0);
    deadline.current = clock.now() + time * 1000;
    setSeconds(Math.ceil(time * 10) / 10);
    setMoves(moves + 1);
    setBoard(makeBoard(board, removed));
  };
  if (!board.length)
    return (
      <StartCard
        icon="🫧"
        title="오르골 방울 잇기"
        onStart={() => {
          deadline.current = clock.now() + linkSeconds(0) * 1000;
          setBoard(makeBoard());
        }}
      >
        <p>같은 무늬의 이웃 방울을 두 개 이상 이어 손을 떼세요. 한 음씩 멜로디가 생겨요.</p>
        <p>
          성공할 때마다 시간이 다시 차요. 갈수록 빨라져요! 다섯 개를 이으면 같은 무늬가 모두 터지고 2초 더
          받아요.
        </p>
        {bestScore !== undefined && <small>최고 {bestScore}점</small>}
      </StartCard>
    );
  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>{score}점</span>
        <span>최장 {bestChain}개</span>
        <span className={seconds <= 2 ? 'low-time' : ''}>{seconds.toFixed(1)}초</span>
      </div>
      <div className="arc-mission" aria-live="polite">
        {selected.length ? selected.length + '개 연결 중' : message}
      </div>
      <div
        className="link-board"
        onPointerDown={(e) => {
          if (clock.paused || pointer.current !== null) return;
          const el = (e.target as Element).closest('[data-cell]');
          if (!el) return;
          pointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          const index = Number(el.getAttribute('data-cell'));
          point.current = { x: (index % cols) + 0.5, y: Math.floor(index / cols) + 0.5 };
          extend(index);
        }}
        onPointerMove={trace}
        onPointerUp={(e) => {
          if (e.pointerId !== pointer.current) return;
          trace(e);
          finishChain();
        }}
        onLostPointerCapture={(e) => {
          if (pointer.current === e.pointerId) reset();
        }}
        onPointerCancel={reset}
      >
        {board.map((value, index) => (
          <button
            key={index}
            type="button"
            data-cell={index}
            aria-pressed={selected.includes(index)}
            onClick={(e) => {
              if (!e.detail) {
                if (selected[selected.length - 1] === index) finishChain();
                else extend(index);
              }
            }}
            className={'orb orb-' + value}
          >
            {icons[value]}
          </button>
        ))}
        <svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
          <polyline
            points={selected
              .map((i) => (i % cols) * 20 + 10 + ',' + (Math.floor(i / cols) * 20 + 10))
              .join(' ')}
            stroke="#fffbe7"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>
    </div>
  );
}
