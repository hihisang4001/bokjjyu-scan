import React, { useEffect, useRef, useState } from 'react';
import type { StageId } from '../../types';
import { drawHiResBaby } from '../../pixel/babyHiRes';
import { scannerSound } from '../../utils/sound';
import type { MiniGameResult } from './types';

interface HeartbeatRhythmGameProps {
  stage: StageId;
  bestScore?: number;
  onComplete: (result: MiniGameResult) => void;
}

interface RhythmNote {
  id: number;
  targetMs: number;
  freq: number;
  hit: boolean;
  missed: boolean;
}

// 20노트 따뜻한 오르골 자장가(작은 별 변주) 악보!
const SONG_NOTES: { beat: number; freq: number }[] = [
  { beat: 2, freq: 523.25 },
  { beat: 3.5, freq: 523.25 },
  { beat: 5, freq: 783.99 },
  { beat: 6.5, freq: 783.99 },
  { beat: 8, freq: 880.0 },
  { beat: 9.5, freq: 880.0 },
  { beat: 11, freq: 783.99 },
  { beat: 13.5, freq: 698.46 },
  { beat: 15, freq: 698.46 },
  { beat: 16.5, freq: 659.25 },
  { beat: 18, freq: 659.25 },
  { beat: 19.5, freq: 587.33 },
  { beat: 21, freq: 587.33 },
  { beat: 22.5, freq: 523.25 },
  { beat: 25, freq: 783.99 },
  { beat: 26.5, freq: 659.25 },
  { beat: 28, freq: 587.33 },
  { beat: 29.5, freq: 523.25 },
  { beat: 31, freq: 659.25 },
  { beat: 32.5, freq: 783.99 },
];

const BEAT_MS = 640;
const TRAVEL_MS = 1450;
const SONG_END_MS = 35 * BEAT_MS;

const GW = 160;
const GH = 156;
const TARGET_Y = 98;

export const HeartbeatRhythmGame: React.FC<HeartbeatRhythmGameProps> = ({
  stage,
  bestScore,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [judge, setJudge] = useState<string | null>(null);
  const [result, setResult] = useState<MiniGameResult | null>(null);

  const stRef = useRef({
    startTime: 0,
    notes: [] as RhythmNote[],
    score: 0,
    combo: 0,
    maxCombo: 0,
    hitCount: 0,
    happyUntil: 0,
    ringPulseUntil: 0,
  });

  const startGame = () => {
    stRef.current = {
      startTime: performance.now(),
      notes: SONG_NOTES.map((n, idx) => ({
        id: idx + 1,
        targetMs: n.beat * BEAT_MS,
        freq: n.freq,
        hit: false,
        missed: false,
      })),
      score: 0,
      combo: 0,
      maxCombo: 0,
      hitCount: 0,
      happyUntil: 0,
      ringPulseUntil: 0,
    };
    setScore(0);
    setCombo(0);
    setJudge(null);
    setResult(null);
    setPhase('playing');
    scannerSound.play('unlock');
  };

  const handleTap = () => {
    if (phase !== 'playing') return;
    const now = performance.now();
    const st = stRef.current;
    const elapsed = now - st.startTime;
    st.ringPulseUntil = now + 180;

    // 판정선(TARGET_Y)에 가장 가까운 미처리 노트 찾기
    let bestNote: RhythmNote | null = null;
    let bestAbs = Infinity;
    for (const n of st.notes) {
      if (n.hit || n.missed) continue;
      const d = Math.abs(n.targetMs - elapsed);
      if (d < bestAbs) {
        bestAbs = d;
        bestNote = n;
      }
    }

    if (bestNote && bestAbs <= 290) {
      bestNote.hit = true;
      const isPerfect = bestAbs <= 150;
      const pts = isPerfect ? 20 : 12;
      st.score += pts;
      st.combo += 1;
      st.maxCombo = Math.max(st.maxCombo, st.combo);
      st.hitCount += 1;
      st.happyUntil = now + 450;

      scannerSound.playNote(bestNote.freq, 0.34, 0.068);
      setScore(st.score);
      setCombo(st.combo);
      setJudge(isPerfect ? '★ PERFECT!' : '♥ GOOD!');
    } else {
      scannerSound.playNote(392.0, 0.14, 0.028);
      setJudge('톡! 박자 맞춰요~');
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const st = stRef.current;
      const t = now / 1000;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, GW, GH);

      // 밤하늘 오르골 콘서트 배경
      ctx.fillStyle = '#2B3154';
      ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = '#3B426E';
      ctx.fillRect(0, 0, GW, 72);

      // 반짝이는 작은 별들
      ctx.fillStyle = '#FFF5B3';
      for (let i = 0; i < 10; i++) {
        const sx = (i * 31 + 11) % (GW - 8);
        const sy = (i * 19 + 8) % 66;
        if ((Math.floor(t * 2.5) + i) % 3 !== 0) {
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      // 중앙 노트 레인
      ctx.fillStyle = 'rgba(255, 248, 232, 0.12)';
      ctx.fillRect(66, 0, 28, TARGET_Y + 10);

      // 판정 타겟 박스 (도트 사각 링)
      const pulse = now < st.ringPulseUntil;
      ctx.fillStyle = pulse ? '#F7C63E' : '#FFF5D6';
      ctx.fillRect(64, TARGET_Y - 10, 32, 2);
      ctx.fillRect(64, TARGET_Y + 8, 32, 2);
      ctx.fillRect(64, TARGET_Y - 10, 2, 20);
      ctx.fillRect(94, TARGET_Y - 10, 2, 20);

      if (phase === 'playing') {
        const elapsed = now - st.startTime;

        // 지나친 노트 처리 (실패해도 잔잔하게 오르골 음만 살짝 울려줘서 힐링 유지!)
        for (const n of st.notes) {
          if (!n.hit && !n.missed && elapsed - n.targetMs > 300) {
            n.missed = true;
            st.combo = 0;
            setCombo(0);
          }
        }

        // 노트 그리기
        for (const n of st.notes) {
          if (n.hit || n.missed) continue;
          const timeToHit = n.targetMs - elapsed;
          if (timeToHit > TRAVEL_MS || timeToHit < -300) continue;
          const prog = 1 - timeToHit / TRAVEL_MS;
          const ny = Math.round(prog * TARGET_Y);
          const nx = 73;

          // 핑크-옐로우 도트 하트 노트
          ctx.fillStyle = '#361F17';
          ctx.fillRect(nx, ny - 5, 14, 10);
          ctx.fillStyle = n.id % 2 === 0 ? '#FF8E9B' : '#F7C63E';
          ctx.fillRect(nx + 1, ny - 4, 12, 8);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(nx + 3, ny - 2, 3, 2);
        }

        if (elapsed >= SONG_END_MS) {
          const res: MiniGameResult = {
            gameId: 'rhythm',
            score: st.score,
            scoreUnit: '점',
            heartsEarned: 3,
            nutritionEarned: 15,
            summaryText: `${st.hitCount}/${SONG_NOTES.length}박자 성공 · ${st.score}점!`,
            bokjjyuReaction:
              '랄랄라~ 엄마랑 박자 맞춰서 오르골 연주하니까 너무 행복하고 포근해요!',
          };
          setResult(res);
          setPhase('done');
          onComplete(res);
          return;
        }
      }

      // 하단에서 리듬 타며 춤추는 복쮸!
      const happy = now < st.happyUntil;
      const bounce = happy ? -3 : Math.floor(t * 3) % 2 === 0 ? 0 : -1;
      drawHiResBaby(
        ctx,
        64,
        GH - 8 + bounce,
        stage,
        'idle',
        happy ? 'happy' : 'idle',
        happy ? 'happy' : 'normal',
        false,
        false
      );
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, stage, onComplete]);

  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>💓 {score}점</span>
        <span>🎵 {combo}콤보</span>
        {bestScore !== undefined && <span>🏆 최고 {bestScore}점</span>}
      </div>

      <div className="minigame-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={GW}
          height={GH}
          className="minigame-canvas"
          onPointerDown={(e) => {
            e.preventDefault();
            handleTap();
          }}
        />

        {judge && phase === 'playing' && (
          <span key={`${score}-${judge}`} className="rhythm-judge-pill">
            {judge}
          </span>
        )}

        {phase === 'playing' && (
          <button
            type="button"
            className="rhythm-tap-pad"
            onPointerDown={(e) => {
              e.preventDefault();
              handleTap();
            }}
          >
            💓 박자에 맞춰 여기를 톡!
          </button>
        )}

        {phase === 'ready' && (
          <div className="minigame-overlay">
            <h4>💓 두근두근 리듬 태교</h4>
            <p>
              하트 음표가 네모 칸에 쏙 들어올 때 화면을 톡 눌러 주세요!
              <br />
              엄마 손끝으로 8비트 오르골 자장가를 연주해요 🎵
            </p>
            <button type="button" className="primary-btn" onClick={startGame}>
              연주 시작!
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
              한 곡 더 연주하기!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
