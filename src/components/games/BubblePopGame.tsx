import React, { useEffect, useRef, useState } from 'react';
import { scannerSound } from '../../utils/sound';
import type { MiniGameResult } from './types';

interface BubblePopGameProps {
  bestScore?: number;
  onComplete: (result: MiniGameResult) => void;
}

interface Bubble {
  id: number;
  x: number; // % 10..86
  y: number; // % 105..-10
  speed: number;
  size: number; // px 40..58
  kind: 'bubble' | 'heart' | 'star' | 'note';
  emoji: string;
  points: number;
  swayOffset: number;
}

interface PopBurst {
  id: number;
  x: number;
  y: number;
  text: string;
}

// 맑은 펜타토닉 오르골 음계 (아무 순서로 터뜨려도 예쁜 화음이 됨!)
const ORGEL_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
const DURATION_SEC = 25;

export const BubblePopGame: React.FC<BubblePopGameProps> = ({ bestScore, onComplete }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [popped, setPopped] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION_SEC);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [bursts, setBursts] = useState<PopBurst[]>([]);
  const [result, setResult] = useState<MiniGameResult | null>(null);

  const ref = useRef({
    nextId: 1,
    noteIdx: 0,
    score: 0,
    popped: 0,
    startTime: 0,
    lastSpawn: 0,
    bubbles: [] as Bubble[],
  });

  const startGame = () => {
    const now = performance.now();
    ref.current = {
      nextId: 1,
      noteIdx: 0,
      score: 0,
      popped: 0,
      startTime: now,
      lastSpawn: 0,
      bubbles: [],
    };
    setScore(0);
    setPopped(0);
    setTimeLeft(DURATION_SEC);
    setBubbles([]);
    setBursts([]);
    setResult(null);
    setPhase('playing');
    scannerSound.play('unlock');
  };

  useEffect(() => {
    if (phase !== 'playing') return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = ref.current;

      const elapsed = (now - st.startTime) / 1000;
      const remain = Math.max(0, DURATION_SEC - elapsed);
      setTimeLeft(Math.ceil(remain));

      if (remain <= 0) {
        const res: MiniGameResult = {
          gameId: 'bubbles',
          score: st.score,
          scoreUnit: '점',
          heartsEarned: 2,
          nutritionEarned: 10,
          summaryText: `방울 ${st.popped}개 톡톡 · ${st.score}점!`,
          bokjjyuReaction:
            '까르르~ 오르골 방울 소리 들으면서 노니까 마음이 너무 포근하고 신나요 엄마!',
        };
        setResult(res);
        setPhase('done');
        onComplete(res);
        return;
      }

      if (now - st.lastSpawn > 540 && st.bubbles.length < 11) {
        st.lastSpawn = now;
        const r = Math.random();
        const spec =
          r < 0.22
            ? { kind: 'heart' as const, emoji: '💖', points: 15, size: 46 }
            : r < 0.36
              ? { kind: 'star' as const, emoji: '⭐', points: 20, size: 44 }
              : r < 0.52
                ? { kind: 'note' as const, emoji: '🎵', points: 15, size: 46 }
                : { kind: 'bubble' as const, emoji: '🫧', points: 10, size: 52 };
        st.bubbles.push({
          id: st.nextId++,
          x: 10 + Math.random() * 76,
          y: 104,
          speed: 24 + Math.random() * 18,
          size: spec.size,
          kind: spec.kind,
          emoji: spec.emoji,
          points: spec.points,
          swayOffset: Math.random() * Math.PI * 2,
        });
      }

      st.bubbles = st.bubbles
        .map((b) => ({
          ...b,
          y: b.y - b.speed * dt,
          x: Math.max(6, Math.min(86, b.x + Math.sin(now / 480 + b.swayOffset) * 10 * dt)),
        }))
        .filter((b) => b.y > -16);

      setBubbles([...st.bubbles]);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, onComplete]);

  const handlePop = (b: Bubble) => {
    if (phase !== 'playing') return;
    const st = ref.current;
    st.bubbles = st.bubbles.filter((item) => item.id !== b.id);
    st.score += b.points;
    st.popped += 1;

    const noteFreq = ORGEL_SCALE[st.noteIdx % ORGEL_SCALE.length];
    st.noteIdx += 1;
    scannerSound.playNote(noteFreq, 0.26, 0.06);

    setScore(st.score);
    setPopped(st.popped);
    setBubbles([...st.bubbles]);

    const burstId = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-6), { id: burstId, x: b.x, y: b.y, text: `+${b.points}` }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== burstId));
    }, 520);
  };

  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>🫧 {score}점 ({popped}개)</span>
        <span>⏱️ {timeLeft}초</span>
        {bestScore !== undefined && <span>🏆 최고 {bestScore}점</span>}
      </div>

      <div className="bubble-arena">
        {bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`bubble-orb bubble-${b.kind}`}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.size}px`,
              height: `${b.size}px`,
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              handlePop(b);
            }}
            aria-label={`${b.emoji} 방울 터뜨리기`}
          >
            <span>{b.emoji}</span>
          </button>
        ))}

        {bursts.map((bp) => (
          <span
            key={bp.id}
            className="bubble-pop-text"
            style={{ left: `${bp.x}%`, top: `${bp.y}%` }}
            aria-hidden="true"
          >
            {bp.text}
          </span>
        ))}

        {phase === 'ready' && (
          <div className="minigame-overlay">
            <h4>🫧 뽀글뽀글 비눗방울 톡톡</h4>
            <p>
              둥실둥실 떠오르는 방울을 톡톡 터뜨려 주세요!
              <br />
              터질 때마다 맑은 오르골 음계가 울려요 🎵
            </p>
            <button type="button" className="primary-btn" onClick={startGame}>
              게임 시작!
            </button>
          </div>
        )}

        {phase === 'done' && result && (
          <div className="minigame-overlay">
            <h4>🎉 {result.summaryText}</h4>
            <p className="minigame-reward-line">
              ❤️ 하트 +{result.heartsEarned} · 🍼 영양 +{result.nutritionEarned}% 충전!
            </p>
            <p>“{result.bokjjyuReaction}”</p>
            <button type="button" className="primary-btn" onClick={startGame}>
              한 판 더 하기!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
