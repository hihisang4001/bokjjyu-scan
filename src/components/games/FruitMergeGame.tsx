import { useRef, useState } from 'react';
import { drawFruit } from '../../pixel/fruitArt';
import { brush, IVORY, SUN } from '../../pixel/brush';
import { scannerSound } from '../../utils/sound';
import { ramp } from './difficulty';
import { useRun, PlayButton, StartCard, useGame, useGameFrame, type GameProps } from './arcade';
import {
  ballAt,
  clamp,
  FRUITS,
  HEIGHT,
  LINE,
  stepFruit,
  harvestFruit,
  STEPS_PER_SEC,
  WIDTH,
  type Ball,
} from './fruitBoard';

const randomFruit = () => Math.floor(Math.random() * 4);

export function FruitMergeGame({ onComplete, bestScore }: GameProps) {
  const [playing, setPlaying] = useState(false);
  const { clock } = useGame(playing, () => {
    sim.current.input = -1;
  });
  const canvas = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [drops, setDrops] = useState(0);
  const [shaken, setShaken] = useState(false);
  const [closing, setClosing] = useState(false);
  const [notice, setNotice] = useState('같은 과일을 맞혀 보세요!');
  const sim = useRef({
    balls: [] as Ball[],
    pops: [] as { x: number; y: number; time: number }[],
    x: 100,
    level: 0,
    next: 0,
    waiting: 0,
    penalty: 0,
    step: 0,
    lastMerge: -10,
    chain: 0,
    longest: 0,
    top: 0,
    score: 0,
    input: -1,
    done: false,
    drops: 0,
    harvests: 0,
    closeAt: 0,
  });
  // Allow the last fruit or a shake to finish its cascade before scoring.
  const settled = () =>
    sim.current.balls.every(
      (f) => f.level !== FRUITS.length - 1 && f.age > 0.28 && Math.abs(f.vy) < 15 && Math.abs(f.vx) < 15
    );
  function packBasket() {
    if (clock.paused || sim.current.closeAt) return;
    if (settled()) {
      finish();
      return;
    }
    sim.current.closeAt = clock.now() + 2400;
    sim.current.input = -1;
    setClosing(true);
  }
  function finish() {
    const s = sim.current;
    if (s.done || clock.paused) return;
    s.done = true;
    onComplete({
      gameId: 'fruit',
      score: s.score,
      scoreUnit: '점',
      summaryText: '과일 바구니 ' + s.score + '점',
      bonus: s.top + s.longest,
      heartsEarned: s.top >= 5 ? 3 : 2,
      nutritionEarned: 15,
      detail:
        (s.harvests ? '수박 ' + s.harvests + '통 수확 · ' : '') +
        '가장 큰 과일은 ' +
        FRUITS[s.top].name +
        ' · 최대 ' +
        s.longest +
        '연쇄',
      bokjjyuReaction:
        s.top === 7
          ? '커다란 수박 완성! 우리 모두 한 조각씩 나눠요!'
          : '동글동글 과일이 쌓이는 게 너무 재밌었어요!',
    });
  }
  useRun(score, packBasket);
  useGameFrame(playing, clock, (time, dt) => {
    const ctx = canvas.current?.getContext('2d');
    const s = sim.current;
    if (!ctx || s.done) return;
    s.step += dt * STEPS_PER_SEC;
    while (s.step >= 1) {
      stepFruit(s.balls, (f) => {
        s.chain = time - s.lastMerge < 0.95 ? s.chain + 1 : 1;
        s.longest = Math.max(s.longest, s.chain);
        s.lastMerge = time;
        s.top = Math.max(s.top, f.level);
        s.score += 5 * 2 ** f.level * s.chain;
        s.pops.push({ x: f.x, y: f.y, time });
        setScore(s.score);
        setNotice(FRUITS[f.level].name + ' 완성! ' + (s.chain > 1 ? s.chain + '연쇄' : ''));
        scannerSound.playNote(330 * 2 ** (f.level / 7), 0.2);
      });
      harvestFruit(s.balls, (f) => {
        s.harvests++;
        s.pops.push({ x: f.x, y: f.y, time });
        setShaken(false);
        setNotice('수박 ' + s.harvests + '통 수확! 흔들기 충전');
        scannerSound.play('milestone');
      });
      s.step--;
    }
    const grace = 2 - ramp(s.drops, 65);
    const overflow = s.balls.some((f) => f.age > 0.65 && f.y - f.r < LINE && Math.abs(f.vy) < 12);
    s.penalty = overflow ? s.penalty + dt : 0;
    if (s.penalty > grace || (s.closeAt && (settled() || clock.now() >= s.closeAt))) {
      finish();
      return;
    }
    const { rect, gleam } = brush(ctx);
    rect(0, 0, WIDTH, HEIGHT, '#fff1cc');
    for (let j = 0; j < WIDTH; j += 20) {
      rect(j, LINE, 10, HEIGHT - LINE, '#fff7df');
      rect(j, 0, 10, LINE - 1, '#ffd5ac');
    }
    if (s.penalty) rect(0, LINE - 5, (WIDTH * s.penalty) / grace, 4, '#dc4e5f');
    for (let x = 0; x < WIDTH; x += 9) rect(x, LINE, 5, 1, '#b85743');
    if (!s.closeAt && clock.now() >= s.waiting) {
      for (let y = LINE; y < HEIGHT; y += 6) rect(s.x, y, 1, 3, '#af73568a');
      drawFruit(ctx, s.x, 24, s.level);
    }
    for (const f of s.balls) drawFruit(ctx, f.x, f.y, f.level);
    s.pops = s.pops.filter((p) => time - p.time < 0.45);
    for (const p of s.pops) {
      const rad = (time - p.time) * 55 + 10;
      for (let i = 0; i < 6; i++)
        gleam(p.x + rad * Math.sin(i), p.y + rad * Math.cos(i), i % 2 ? IVORY : SUN);
    }
  });

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    const s = sim.current;
    const box = e.currentTarget.getBoundingClientRect();
    const r = FRUITS[s.level].r;
    s.x = clamp(((e.clientX - box.left) * WIDTH) / box.width, r, WIDTH - r);
  }
  if (!playing)
    return (
      <StartCard
        title="복쮸의 과일 바구니"
        icon="🍉"
        onStart={() => {
          sim.current.next = randomFruit();
          setPlaying(true);
        }}
      >
        <p>좌우로 움직인 뒤 손을 떼면 과일이 떨어져요. 같은 과일끼리 합쳐 수박을 만들어 보세요.</p>
        <p>
          점선 위의 빨간 막대가 차면 끝나요. 갈수록 빨리 차요. 수박은 자동으로 수확하고 흔들기가 다시
          생겨요.
        </p>
        <small>체리 → 포도 → 귤 → 사과 → 복숭아 → 배 → 멜론 → 수박</small>
        {bestScore !== undefined && <small>최고 {bestScore}점</small>}
      </StartCard>
    );
  const s = sim.current;
  return (
    <div className="minigame-stage fruit-stage">
      <div className="minigame-hud">
        <span>{score}점</span>
        <span>다음은 {FRUITS[s.next].name}</span>
      </div>
      <div className="arc-mission">{notice}</div>
      <canvas
        width={WIDTH}
        height={HEIGHT}
        ref={canvas}
        className="play-canvas"
        aria-label="과일을 떨어뜨릴 위치 선택"
        onPointerDown={(e) => {
          if (clock.paused || s.closeAt || s.input >= 0 || clock.now() < s.waiting) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          s.input = e.pointerId;
          move(e);
        }}
        onPointerMove={(e) => {
          if (s.input === e.pointerId) move(e);
        }}
        onPointerCancel={() => {
          s.input = -1;
        }}
        onLostPointerCapture={(e) => {
          if (s.input === e.pointerId) s.input = -1;
        }}
        onPointerUp={(e) => {
          if (s.input !== e.pointerId || clock.paused || s.done) return;
          s.input = -1;
          move(e);
          s.balls.push(ballAt(s.x, 24, s.level));
          s.top = Math.max(s.top, s.level);
          s.level = s.next;
          const radius = FRUITS[s.level].r;
          s.x = clamp(s.x, radius, WIDTH - radius);
          s.next = randomFruit();
          s.waiting = clock.now() + 420;
          setDrops(++s.drops);
          scannerSound.play('click');
        }}
      />
      <div className="arc-choices">
        <PlayButton
          disabled={closing || shaken || !drops}
          onPress={() => {
            if (clock.paused) return;
            s.balls.forEach((f, i) => {
              f.vy = -96;
              f.vx += i % 2 ? 96 : -96;
              f.age = 0;
            });
            setShaken(true);
            scannerSound.play('bubble');
          }}
        >
          {shaken ? '흔들기 사용 완료' : '한 번 흔들기'}
        </PlayButton>
        <PlayButton disabled={closing || drops < 5} onPress={packBasket}>
          {closing ? '합치는 중…' : drops < 5 ? '5개부터 마무리' : '바구니 완성'}
        </PlayButton>
      </div>
    </div>
  );
}
