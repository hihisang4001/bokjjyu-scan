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

type RhythmDifficulty = 'normal' | 'hard';
type Lane = 0 | 1 | 2;

interface RhythmNote {
  id: number;
  lane: Lane;
  targetMs: number;
  freq: number;
  hit: boolean;
  missed: boolean;
}

interface ChartEntry {
  beat: number;
  lane: Lane;
  freq: number;
  hardOnly?: boolean;
}

// 3레인 오르골 경쾌한 멜로디 + 계단 연타 + 엇박 + 도전 모드 동시타(화음) 악보!
const CHART_ENTRIES: ChartEntry[] = [
  // 파트 1: 도-미-솔-도 워밍업 계단
  { beat: 3, lane: 0, freq: 523.25 },
  { beat: 4, lane: 1, freq: 659.25 },
  { beat: 5, lane: 2, freq: 783.99 },
  { beat: 6, lane: 1, freq: 659.25 },
  { beat: 7, lane: 0, freq: 523.25 },
  { beat: 7.5, lane: 1, freq: 587.33 },
  { beat: 8, lane: 2, freq: 659.25 },
  { beat: 9, lane: 1, freq: 783.99 },
  // 파트 2: 엇박 + 빠른 지그재그
  { beat: 10.5, lane: 0, freq: 880.0 },
  { beat: 11, lane: 2, freq: 783.99 },
  { beat: 12, lane: 1, freq: 659.25 },
  { beat: 12.5, lane: 0, freq: 587.33 },
  { beat: 13, lane: 1, freq: 523.25 },
  { beat: 14, lane: 2, freq: 587.33 },
  { beat: 14.5, lane: 1, freq: 659.25 },
  { beat: 15, lane: 0, freq: 783.99 },
  { beat: 15, lane: 2, freq: 1046.5, hardOnly: true }, // 동시타!
  // 파트 3: 연타 챌린지 구간
  { beat: 17, lane: 2, freq: 1046.5 },
  { beat: 17.5, lane: 2, freq: 1046.5 },
  { beat: 18, lane: 1, freq: 880.0 },
  { beat: 18.5, lane: 0, freq: 783.99 },
  { beat: 19, lane: 1, freq: 880.0 },
  { beat: 19.5, lane: 2, freq: 1046.5 },
  { beat: 20.5, lane: 0, freq: 698.46 },
  { beat: 21, lane: 1, freq: 659.25 },
  { beat: 21.5, lane: 2, freq: 587.33 },
  { beat: 22, lane: 1, freq: 523.25 },
  { beat: 22, lane: 0, freq: 659.25, hardOnly: true }, // 동시타!
  // 파트 4: 좌우 번갈아 8비트 고속 구간
  { beat: 24, lane: 0, freq: 523.25 },
  { beat: 24.5, lane: 2, freq: 659.25 },
  { beat: 25, lane: 0, freq: 783.99 },
  { beat: 25.5, lane: 2, freq: 880.0 },
  { beat: 26, lane: 1, freq: 1046.5 },
  { beat: 26.5, lane: 0, freq: 880.0 },
  { beat: 27, lane: 2, freq: 783.99 },
  { beat: 27.5, lane: 1, freq: 659.25 },
  { beat: 28, lane: 0, freq: 587.33 },
  { beat: 28.5, lane: 1, freq: 659.25 },
  { beat: 29, lane: 2, freq: 783.99 },
  { beat: 29.5, lane: 1, freq: 880.0 },
  // 파트 5: 피날레 폭풍 콤보!
  { beat: 31, lane: 0, freq: 783.99 },
  { beat: 31, lane: 2, freq: 1046.5, hardOnly: true },
  { beat: 32, lane: 1, freq: 880.0 },
  { beat: 32.5, lane: 0, freq: 783.99 },
  { beat: 33, lane: 1, freq: 659.25 },
  { beat: 33.5, lane: 2, freq: 783.99 },
  { beat: 34, lane: 1, freq: 880.0 },
  { beat: 34.5, lane: 2, freq: 1046.5 },
  { beat: 35, lane: 0, freq: 783.99 },
  { beat: 35.5, lane: 1, freq: 880.0 },
  { beat: 36, lane: 2, freq: 1046.5 },
  { beat: 36, lane: 0, freq: 523.25, hardOnly: true },
  { beat: 37, lane: 1, freq: 1318.51 },
];

const DIFF_CONFIG: Record<
  RhythmDifficulty,
  {
    label: string;
    beatMs: number;
    travelMs: number;
    perfectMs: number;
    greatMs: number;
    goodMs: number;
    scoreMult: number;
  }
> = {
  normal: {
    label: '🌿 보통',
    beatMs: 430,
    travelMs: 1120,
    perfectMs: 95,
    greatMs: 160,
    goodMs: 215,
    scoreMult: 1,
  },
  hard: {
    label: '🔥 도전!',
    beatMs: 335,
    travelMs: 880,
    perfectMs: 80,
    greatMs: 140,
    goodMs: 185,
    scoreMult: 1.35,
  },
};

const GW = 160;
const GH = 152;
const TARGET_Y = 104;
const LANE_CENTERS: Record<Lane, number> = { 0: 32, 1: 80, 2: 128 };
const LANE_COLORS: Record<Lane, string> = { 0: '#F7C63E', 1: '#FF8E9B', 2: '#6ED4B5' };

export const HeartbeatRhythmGame: React.FC<HeartbeatRhythmGameProps> = ({
  stage,
  bestScore,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [difficulty, setDifficulty] = useState<RhythmDifficulty>('hard');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [judge, setJudge] = useState<{ text: string; tone: 'perfect' | 'great' | 'miss' } | null>(
    null
  );
  const [result, setResult] = useState<MiniGameResult | null>(null);
  const [grade, setGrade] = useState<string>('S');

  const stRef = useRef({
    diff: 'hard' as RhythmDifficulty,
    startTime: 0,
    endMs: 0,
    notes: [] as RhythmNote[],
    totalNotes: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfects: 0,
    greats: 0,
    goods: 0,
    happyUntil: 0,
    laneFlashUntil: [0, 0, 0] as [number, number, number],
  });

  const startGame = (selectedDiff: RhythmDifficulty = difficulty) => {
    const cfg = DIFF_CONFIG[selectedDiff];
    const filtered = CHART_ENTRIES.filter((e) => selectedDiff === 'hard' || !e.hardOnly);
    const notes: RhythmNote[] = filtered.map((e, idx) => ({
      id: idx + 1,
      lane: e.lane,
      targetMs: e.beat * cfg.beatMs,
      freq: e.freq,
      hit: false,
      missed: false,
    }));

    stRef.current = {
      diff: selectedDiff,
      startTime: performance.now(),
      endMs: 39.5 * cfg.beatMs,
      notes,
      totalNotes: notes.length,
      score: 0,
      combo: 0,
      maxCombo: 0,
      perfects: 0,
      greats: 0,
      goods: 0,
      happyUntil: 0,
      laneFlashUntil: [0, 0, 0],
    };
    setScore(0);
    setCombo(0);
    setJudge(null);
    setResult(null);
    setPhase('playing');
    scannerSound.play('unlock');
  };

  const tapLane = (lane: Lane) => {
    if (phase !== 'playing') return;
    const now = performance.now();
    const st = stRef.current;
    const cfg = DIFF_CONFIG[st.diff];
    const elapsed = now - st.startTime;
    st.laneFlashUntil[lane] = now + 150;

    let bestNote: RhythmNote | null = null;
    let bestAbs = Infinity;
    for (const n of st.notes) {
      if (n.lane !== lane || n.hit || n.missed) continue;
      const d = Math.abs(n.targetMs - elapsed);
      if (d < bestAbs) {
        bestAbs = d;
        bestNote = n;
      }
    }

    if (bestNote && bestAbs <= cfg.goodMs) {
      bestNote.hit = true;
      st.combo += 1;
      st.maxCombo = Math.max(st.maxCombo, st.combo);
      st.happyUntil = now + 380;

      const comboBonus = Math.min(1.6, 1 + st.combo * 0.02);
      let basePts = 10;
      if (bestAbs <= cfg.perfectMs) {
        basePts = 30;
        st.perfects += 1;
        setJudge({ text: `★ PERFECT!`, tone: 'perfect' });
      } else if (bestAbs <= cfg.greatMs) {
        basePts = 20;
        st.greats += 1;
        setJudge({ text: '♥ GREAT!', tone: 'great' });
      } else {
        basePts = 10;
        st.goods += 1;
        setJudge({ text: 'GOOD', tone: 'great' });
      }

      st.score += Math.round(basePts * cfg.scoreMult * comboBonus);
      scannerSound.playNote(bestNote.freq, 0.28, 0.068);
      setScore(st.score);
      setCombo(st.combo);
    } else {
      st.combo = 0;
      setCombo(0);
      setJudge({ text: 'MISS', tone: 'miss' });
      scannerSound.playNote(240, 0.1, 0.025);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing' || e.repeat) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        tapLane(0);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'Space') {
        e.preventDefault();
        tapLane(1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        tapLane(2);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const st = stRef.current;
      const cfg = DIFF_CONFIG[st.diff];
      const t = now / 1000;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, GW, GH);

      // 밤하늘 오르골 스테이지 배경
      ctx.fillStyle = '#252B4A';
      ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = st.combo >= 10 ? '#3E386E' : '#313860';
      ctx.fillRect(0, 0, GW, TARGET_Y + 8);

      // 별 반짝임 (고콤보 시 더 빠르게 반짝!)
      ctx.fillStyle = '#FFF5B3';
      for (let i = 0; i < 12; i++) {
        const sx = (i * 31 + 9) % (GW - 6);
        const sy = (i * 19 + 5) % (TARGET_Y - 8);
        if ((Math.floor(t * (st.combo >= 10 ? 5 : 2.5)) + i) % 3 !== 0) {
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      // 3개 레인 트랙 + 누를 때 빛기둥
      ([0, 1, 2] as Lane[]).forEach((lane) => {
        const cx = LANE_CENTERS[lane];
        const flashing = now < st.laneFlashUntil[lane];
        ctx.fillStyle = flashing
          ? 'rgba(255, 245, 200, 0.25)'
          : 'rgba(255, 248, 232, 0.08)';
        ctx.fillRect(cx - 18, 0, 36, TARGET_Y + 12);

        // 레인 경계 점선
        ctx.fillStyle = 'rgba(255, 248, 232, 0.16)';
        ctx.fillRect(cx - 18, 0, 1, TARGET_Y + 12);
        ctx.fillRect(cx + 18, 0, 1, TARGET_Y + 12);

        // 타겟 판정 박스
        ctx.fillStyle = flashing ? '#FFFFFF' : LANE_COLORS[lane];
        ctx.fillRect(cx - 15, TARGET_Y - 7, 30, 2);
        ctx.fillRect(cx - 15, TARGET_Y + 6, 30, 2);
        ctx.fillRect(cx - 15, TARGET_Y - 7, 2, 15);
        ctx.fillRect(cx + 13, TARGET_Y - 7, 2, 15);
      });

      if (phase === 'playing') {
        const elapsed = now - st.startTime;

        for (const n of st.notes) {
          if (!n.hit && !n.missed && elapsed - n.targetMs > cfg.goodMs + 30) {
            n.missed = true;
            st.combo = 0;
            setCombo(0);
            setJudge({ text: 'MISS', tone: 'miss' });
          }
        }

        // 내려오는 3레인 도트 음표 노트
        for (const n of st.notes) {
          if (n.hit || n.missed) continue;
          const timeToHit = n.targetMs - elapsed;
          if (timeToHit > cfg.travelMs || timeToHit < -200) continue;
          const prog = 1 - timeToHit / cfg.travelMs;
          const ny = Math.round(prog * TARGET_Y);
          const cx = LANE_CENTERS[n.lane];

          ctx.fillStyle = '#1E110E';
          ctx.fillRect(cx - 12, ny - 5, 24, 10);
          ctx.fillStyle = LANE_COLORS[n.lane];
          ctx.fillRect(cx - 11, ny - 4, 22, 8);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cx - 9, ny - 3, 18, 2);
        }

        if (elapsed >= st.endMs) {
          const hitTotal = st.perfects + st.greats + st.goods;
          const acc = Math.round((hitTotal / Math.max(1, st.totalNotes)) * 100);
          const computedGrade =
            acc >= 92 ? 'S+' : acc >= 82 ? 'S' : acc >= 68 ? 'A' : 'B';
          setGrade(computedGrade);

          const res: MiniGameResult = {
            gameId: 'rhythm',
            score: st.score,
            scoreUnit: '점',
            heartsEarned: computedGrade.startsWith('S') ? 3 : 2,
            nutritionEarned: 15,
            summaryText: `[${computedGrade}등급] ${st.score}점 · 정확도 ${acc}% (최대 ${st.maxCombo}콤보)`,
            bokjjyuReaction:
              computedGrade.startsWith('S')
                ? '와아아!! 엄마 손끝이 피아니스트 같아요! 복쮸 신나서 춤췄어요!'
                : '랄랄라~ 빠른 박자도 멋지게 연주해 주셔서 정말 신났어요 엄마!',
          };
          setResult(res);
          setPhase('done');
          onComplete(res);
          return;
        }
      }

      // 하단 중앙에서 리듬에 맞춰 춤추는 복쮸!
      const happy = now < st.happyUntil || st.combo >= 8;
      const danceX = st.combo >= 5 ? Math.round(Math.sin(t * 9) * 3) : 0;
      const bounce = happy ? -Math.round(Math.abs(Math.sin(t * 11)) * 4) : 0;
      drawHiResBaby(
        ctx,
        64 + danceX,
        GH - 4 + bounce,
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
        <span>🔥 {combo}콤보</span>
        {bestScore !== undefined && <span>🏆 최고 {bestScore}점</span>}
      </div>

      <div className="minigame-canvas-wrap">
        <canvas ref={canvasRef} width={GW} height={GH} className="minigame-canvas" />

        {judge && phase === 'playing' && (
          <span
            key={`${score}-${combo}-${judge.text}`}
            className={`rhythm-judge-pill tone-${judge.tone}`}
          >
            {judge.text}
          </span>
        )}

        {phase === 'ready' && (
          <div className="minigame-overlay">
            <h4>💓 두근두근 3레인 리듬 태교</h4>
            <p>
              3줄로 빠르게 내려오는 노트를 아래 버튼으로 톡톡 연주해 주세요!
              <br />
              <strong>🔥 도전! 모드</strong>는 고속 템포 + 양손 동시타까지 나와요!
            </p>
            <div className="rhythm-diff-row">
              {(['normal', 'hard'] as RhythmDifficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`rhythm-diff-btn ${difficulty === d ? 'active' : ''}`}
                  onClick={() => {
                    scannerSound.play('click');
                    setDifficulty(d);
                  }}
                >
                  {DIFF_CONFIG[d].label}
                </button>
              ))}
            </div>
            <button type="button" className="primary-btn" onClick={() => startGame(difficulty)}>
              {DIFF_CONFIG[difficulty].label} 연주 시작!
            </button>
          </div>
        )}

        {phase === 'done' && result && (
          <div className="minigame-overlay">
            <h4>
              🏆 {grade}등급 · {result.score}점!
            </h4>
            <p className="minigame-reward-line">
              ❤️ 하트 +{result.heartsEarned} · 🍼 영양 +{result.nutritionEarned}% 충전!
            </p>
            <p>{result.summaryText}</p>
            <p>“{result.bokjjyuReaction}”</p>
            <button type="button" className="primary-btn" onClick={() => startGame(difficulty)}>
              다시 도전하기!
            </button>
          </div>
        )}
      </div>

      {/* 3레인 대형 도트 리듬 터치 패드 (양손 멀티터치 지원!) */}
      <div className="rhythm-3pad-grid" role="group" aria-label="3레인 리듬 터치 패드">
        <button
          type="button"
          className="rhythm-lane-btn lane-0"
          disabled={phase !== 'playing'}
          onPointerDown={(e) => {
            e.preventDefault();
            tapLane(0);
          }}
        >
          <span>💛</span>
          <strong>왼쪽</strong>
        </button>
        <button
          type="button"
          className="rhythm-lane-btn lane-1"
          disabled={phase !== 'playing'}
          onPointerDown={(e) => {
            e.preventDefault();
            tapLane(1);
          }}
        >
          <span>💖</span>
          <strong>가운데</strong>
        </button>
        <button
          type="button"
          className="rhythm-lane-btn lane-2"
          disabled={phase !== 'playing'}
          onPointerDown={(e) => {
            e.preventDefault();
            tapLane(2);
          }}
        >
          <span>💚</span>
          <strong>오른쪽</strong>
        </button>
      </div>
    </div>
  );
};
