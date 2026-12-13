import { useRef, useState } from 'react';
import { DOLLS } from '../../data/collection';
import { brush, INK, IVORY, SUN } from '../../pixel/brush';
import { drawDoll } from '../../pixel/collectionArt';
import { scannerSound } from '../../utils/sound';
import { clamp } from './fruitBoard';
import { ramp } from './difficulty';
import { useRun, PlayButton, StartCard, useGame, useGameFrame, type GameProps } from './arcade';

const W = 180,
  H = 158;

export function ClawGame({ onComplete, bestScore }: GameProps) {
  const [playing, setPlaying] = useState(false);
  const { collection, clock } = useGame(playing);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [left, setLeft] = useState(3);
  const [message, setMessage] = useState('손가락으로 집게를 옮겨요');
  const [moving, setMoving] = useState(false);
  const [score, setScore] = useState(0);
  const machine = useRef({
    x: 90,
    at: -1,
    tries: 3,
    attempts: 0,
    score: 0,
    picked: -1,
    evaluated: false,
    belt: 0,
    toys: DOLLS.slice(),
    prizes: [] as string[],
    done: false,
  });

  function finish() {
    const s = machine.current;
    if (s.done) return;
    s.done = true;
    onComplete({
      gameId: 'claw',
      score: s.score,
      scoreUnit: '점',
      heartsEarned: 2,
      nutritionEarned: 10,
      prizes: s.prizes,
      bonus: s.prizes.length * 2,
      summaryText: '인형 ' + s.prizes.length + '개 · ' + s.score + '점',
      detail: s.prizes.length
        ? [...new Set(s.prizes)].map((id) => DOLLS.find((d) => d.id === id)!.name).join(' · ')
        : '다음엔 빛나는 인형을 노려 봐요.',
      bokjjyuReaction: s.prizes.length
        ? '새 친구가 생겼어요! 인형 도감에서 골라 방에 놓아 주세요.'
        : '집게가 살짝 비껴갔어요. 저랑 한 번 더 해 봐요!',
    });
  }
  useRun(score, finish);
  function drop() {
    const s = machine.current;
    if (clock.paused || s.at >= 0 || !s.tries || s.done) return;
    s.at = clock.now();
    s.picked = -1;
    s.evaluated = false;
    setMoving(true);
    setMessage('집게가 내려가요…');
    scannerSound.play('crane');
  }
  useGameFrame(playing, clock, (t, dt) => {
    const ctx = canvas.current?.getContext('2d');
    const s = machine.current;
    if (!ctx || s.done) return;
    const { rect, box, oval, gleam } = brush(ctx);
    const elapsed = s.at < 0 ? 0 : (clock.now() - s.at) / 1000;
    const speed = 18 + 30 * ramp(s.attempts, 8);
    s.belt = (s.belt + dt * speed) % 204;
    const position = (i: number) => ((i * 34 + s.belt + 34) % 204) - 12;
    const carried = elapsed >= 0.66;
    if (carried && !s.evaluated) {
      s.evaluated = true;
      s.attempts++;
      const i = s.toys.findIndex((_, i) => Math.abs(position(i) - s.x) <= 10);
      s.picked = i;
      if (i >= 0) {
        const exact = Math.abs(position(i) - s.x) <= 4;
        s.score += exact ? 150 : 100;
        s.prizes.push(s.toys[i].id);
        setScore(s.score);
        setMessage(s.toys[i].name + (exact ? ' 정중앙! +150' : ' 잡았다! +100'));
        scannerSound.play('sparkle');
      } else {
        setLeft(--s.tries);
        setMessage('아깝다! 인형이 오기 조금 전에 눌러요.');
        scannerSound.play('click');
      }
    }
    rect(0, 0, W, H, '#f7bdc9');
    for (let i = 0; i < W; i += 20) rect(i, 0, 10, H, '#ffcfca');
    box(3, 10, 174, 126, '#8dd6d7');
    rect(5, 12, 170, 45, '#b9e9e2');
    for (let i = 0; i < 18; i++)
      gleam(10 + ((i * 53) % 160), 27 + ((i * 33) % 89), IVORY, Math.floor(t * 3 + i) % 4 ? 1 : 2);
    box(0, 1, W, 12, '#d55d7a');
    for (let i = 0; i < 15; i++) oval(6 + i * 12, 7, 2, 2, (Math.floor(t * 5) + i) % 3 ? SUN : IVORY);
    box(0, 134, 180, 14, '#926576');
    for (let i = 0; i < 12; i++) rect((s.belt + i * 15) % 180, 136, 7, 9, '#fba981');
    const cx = elapsed > 1.26 ? s.x + (20 - s.x) * clamp((elapsed - 1.26) / 0.36, 0, 1) : s.x;
    const cy = 32 + 75 * clamp(elapsed <= 0.66 ? elapsed / 0.66 : (1.32 - elapsed) / 0.66, 0, 1);
    if (s.at < 0) {
      rect(s.x - 10, 27, 20, 107, '#ffffe659');
      for (let j = 40; j < 133; j += 6) rect(s.x, j, 1, 3, '#7c4868');
    }
    s.toys.forEach((item, i) => {
      const picked = s.picked === i;
      const x = picked ? cx : position(i);
      const y = picked ? cy + 1 + Math.max(0, elapsed - 1.62) * 370 : 107;
      ctx.save();
      ctx.translate(Math.round(x - 13), Math.round(y));
      ctx.scale(1.33, 1.33);
      drawDoll(ctx, item, 0, 0);
      ctx.restore();
      if (!picked && !collection.owned.includes(item.id) && !s.prizes.includes(item.id))
        gleam(x, 98, '#fff4a5');
    });
    rect(cx - 1, 16, 3, cy - 15, INK);
    box(cx - 11, 11, 22, 10, '#fed980');
    box(cx - 7, cy - 5, 14, 9, '#ff9558');
    for (const dir of [-1, 1]) {
      const arm = carried && elapsed < 1.62 ? 9 : 16;
      rect(cx + (dir > 0 ? 4 : -arm), cy, arm - 3, 4, INK);
      rect(cx + dir * arm - 2, cy + 2, 5, 13, INK);
      rect(cx + dir * arm - 1, cy + 3, 3, 10, IVORY);
      rect(cx + dir * arm - (dir > 0 ? 4 : 2), cy + 13, 7, 3, INK);
    }
    if (elapsed > 1.98) {
      s.at = -1;
      s.picked = -1;
      setMoving(false);
      if (!s.tries) {
        finish();
      }
    }
  });
  function aim(e: React.PointerEvent<HTMLCanvasElement>) {
    const s = machine.current;
    if (s.at >= 0 || clock.paused) return;
    const b = e.currentTarget.getBoundingClientRect();
    s.x = clamp(((e.clientX - b.left) * W) / b.width, 18, W - 18);
  }
  if (!playing)
    return (
      <StartCard
        icon="🧸"
        title="복쮸네 인형뽑기"
        onStart={() => {
          const arr = machine.current.toys;
          for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
          }
          setPlaying(true);
        }}
      >
        <p>집게를 좌우로 옮기고 인형이 오기 살짝 전에 내려요. 반짝이는 인형은 아직 없는 친구예요.</p>
        <p>
          성공하면 계속! 벨트가 점점 빨라져요. 세 번 놓치면 끝나요. 중복 인형도 보상 한도 안에서 코인으로
          바뀌어요.
        </p>
        <small>
          모은 인형 {DOLLS.filter((d) => collection.owned.includes(d.id)).length}/{DOLLS.length}
          {bestScore !== undefined && ' · 최고 ' + bestScore + '점'}
        </small>
      </StartCard>
    );
  return (
    <div className="minigame-stage claw-stage">
      <div className="minigame-hud">
        <span>기회 {'♥'.repeat(left)}</span>
        <span>인형 {machine.current.prizes.length}개</span>
        <span>{score}점</span>
      </div>
      <div className="arc-mission" aria-live="polite">
        {message}
      </div>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        className="play-canvas"
        aria-label="집게 좌우 위치 조절"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          aim(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) aim(e);
        }}
      />
      <div className="arc-choices">
        <PlayButton
          disabled={moving}
          aria-label="왼쪽으로"
          onPress={() => {
            machine.current.x = Math.max(18, machine.current.x - 12);
          }}
        >
          ◀
        </PlayButton>
        <PlayButton disabled={moving} onPress={drop}>
          {moving ? '뽑는 중…' : '집게 내리기'}
        </PlayButton>
        <PlayButton
          disabled={moving}
          aria-label="오른쪽으로"
          onPress={() => {
            machine.current.x = Math.min(162, machine.current.x + 12);
          }}
        >
          ▶
        </PlayButton>
      </div>
    </div>
  );
}
