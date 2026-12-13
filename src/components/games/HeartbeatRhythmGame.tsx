import React, { useEffect, useRef, useState } from 'react';
import { songSpeed } from './difficulty';
import { StartCard, useRun, useGame } from './arcade';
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
  holdMs: number;
  held: boolean;
  played: boolean;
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

const TRACKS = [
  {
    name: '달빛 산책',
    beat: 550,
    melody: [0, 2, 3, 2, 5, 4, 3, 2, 1, 0, 2, 4, 3, 2, 1, 0, 3, 4, 5, 7, 5, 4, 2, 0],
  },
  {
    name: '파도 왈츠',
    beat: 460,
    melody: [2, 5, 7, 3, 5, 6, 1, 3, 5, 3, 4, 3, 2, 3, 5, 6, 5, 2, 3, 4, 5, 3, 1, 0],
  },
  { name: '별빛 축제', beat: 430, melody: [] },
];
const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
const GW = 160;
const GH = 166;
const TARGET_Y = 104;
const LANE_CENTERS: Record<Lane, number> = { 0: 32, 1: 80, 2: 128 };
const LANE_COLORS: Record<Lane, string> = { 0: '#F7C63E', 1: '#FF8E9B', 2: '#6ED4B5' };

export const HeartbeatRhythmGame: React.FC<HeartbeatRhythmGameProps> = ({
  stage,
  bestScore,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [difficulty, setDifficulty] = useState<RhythmDifficulty>('normal');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [round, setRound] = useState(1);
  const [lives, setLives] = useState(6);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [judge, setJudge] = useState<{ text: string; tone: 'perfect' | 'great' | 'miss' } | null>(null);
  const { clock, outfit } = useGame(phase === 'playing', () => held.current.clear());
  const [trackIndex, setTrackIndex] = useState(0);
  const track = TRACKS[trackIndex];
  // Tie the sustain bonus to the original press, even if a second tap lands
  // in the same lane just before the tail crosses the target.
  const held = useRef(new Map<Lane, RhythmNote | null>());

  const stRef = useRef({
    diff: 'hard' as RhythmDifficulty,
    startTime: 0,
    endMs: 0,
    notes: [] as RhythmNote[],
    round: 1,
    lives: 6,
    missed: 0,
    sustains: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfects: 0,
    greats: 0,
    goods: 0,
    happyUntil: 0,
    laneFlashUntil: [0, 0, 0] as [number, number, number],
  });

  const startGame = (selectedDiff: RhythmDifficulty = difficulty, lap = 1) => {
    const cfg = DIFF_CONFIG[selectedDiff];
    const beat = (track.beat * cfg.beatMs) / DIFF_CONFIG.normal.beatMs / songSpeed(lap);
    const chart: ChartEntry[] = track.melody.length
      ? track.melody.map((pitch, i) => ({
          lane: (pitch % 3) as Lane,
          beat: i + 3 + (trackIndex === 1 && i % 3 === 1 ? 0.25 : 0),
          freq: SCALE[pitch],
        }))
      : CHART_ENTRIES;
    const filtered = chart.filter((e) => selectedDiff === 'hard' || !e.hardOnly);
    held.current.clear();
    const notes: RhythmNote[] = filtered.map((e, idx) => ({
      id: idx + 1,
      lane: e.lane,
      targetMs: e.beat * beat,
      holdMs:
        idx % 6 === 2 && (filtered[idx + 1]?.beat ?? 40) - e.beat >= 0.95 ? Math.round(beat * 0.66) : 0,
      held: false,
      played: false,
      freq: e.freq,
      hit: false,
      missed: false,
    }));

    const nextLives = lap === 1 ? 6 : Math.min(6, stRef.current.lives + 2);
    stRef.current = {
      ...stRef.current,
      round: lap,
      lives: nextLives,
      diff: selectedDiff,
      startTime: clock.now(),
      endMs: notes[notes.length - 1].targetMs + 1000,
      notes,
      happyUntil: 0,
      laneFlashUntil: [0, 0, 0],
    };
    setRound(lap);
    setLives(nextLives);
    setJudge(lap > 1 ? { text: '앙코르! ' + songSpeed(lap).toFixed(2) + '배', tone: 'perfect' } : null);
    setPhase('playing');
    scannerSound.play('unlock');
  };

  function finish() {
    const st = stRef.current;
    const hitTotal = st.perfects + st.greats + st.goods;
    const acc = Math.round((hitTotal / Math.max(1, hitTotal + st.missed)) * 100);
    const computedGrade = acc >= 92 ? 'S+' : acc >= 82 ? 'S' : acc >= 68 ? 'A' : 'B';

    const res: MiniGameResult = {
      gameId: 'rhythm',
      maxCombo: st.maxCombo,
      score: st.score,
      bonus: Math.floor(st.maxCombo / 3),
      detail: track.name + ' ' + st.round + '회차 · 길게 누르기 ' + st.sustains + '번 성공',
      scoreUnit: '점',
      heartsEarned: computedGrade.startsWith('S') ? 3 : 2,
      nutritionEarned: 15,
      summaryText: `[${computedGrade}등급] ${st.score}점 · 정확도 ${acc}% (최대 ${st.maxCombo}콤보)`,
      bokjjyuReaction: computedGrade.startsWith('S')
        ? '와아아!! 엄마 손끝이 피아니스트 같아요! 복쮸 신나서 춤췄어요!'
        : '랄랄라~ 빠른 박자도 멋지게 연주해 주셔서 정말 신났어요 엄마!',
    };
    setPhase('done');
    onComplete(res);
  }
  useRun(score, finish);

  const tapLane = (lane: Lane) => {
    if (phase !== 'playing' || clock.paused || held.current.has(lane)) return;
    held.current.set(lane, null);
    const now = clock.now();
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
      held.current.set(lane, bestNote);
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
    const release = (e: KeyboardEvent) => {
      if (['KeyA', 'ArrowLeft'].includes(e.code)) held.current.delete(0);
      if (['KeyS', 'Space', 'ArrowDown'].includes(e.code)) held.current.delete(1);
      if (['KeyD', 'ArrowRight'].includes(e.code)) held.current.delete(2);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', release);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', release);
    };
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (clock.paused) {
        held.current.clear();
        return;
      }
      const now = clock.now();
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
        ctx.fillStyle = flashing ? 'rgba(255, 245, 200, 0.25)' : 'rgba(255, 248, 232, 0.08)';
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
        const travel = cfg.travelMs / songSpeed(st.round);

        for (const n of st.notes) {
          if (!n.played && elapsed >= n.targetMs) {
            n.played = true;
            if (elapsed - n.targetMs < 100) scannerSound.playNote(n.freq / 2, 0.25, 0.035);
          }
          if (
            n.hit &&
            n.holdMs &&
            !n.held &&
            held.current.get(n.lane) === n &&
            elapsed >= n.targetMs + n.holdMs &&
            elapsed <= n.targetMs + n.holdMs + 90
          ) {
            n.held = true;
            st.sustains++;
            st.score += 35;
            setScore(st.score);
            scannerSound.playNote(n.freq * 1.5, 0.19, 0.05);
            setJudge({ text: '길게 +35', tone: 'perfect' });
          }
          if (!n.hit && !n.missed && elapsed - n.targetMs > cfg.goodMs + 30) {
            n.missed = true;
            st.missed++;
            setLives(--st.lives);
            if (st.lives <= 0) {
              finish();
              return;
            }
            st.combo = 0;
            setCombo(0);
            setJudge({ text: 'MISS', tone: 'miss' });
          }
        }

        // 내려오는 3레인 도트 음표 노트
        for (const n of st.notes) {
          if (n.missed || n.held || (n.hit && !n.holdMs)) continue;
          const timeToHit = n.targetMs - elapsed;
          if (timeToHit > travel || timeToHit < -Math.max(220, n.holdMs)) continue;
          const prog = 1 - timeToHit / travel;
          const ny = Math.round(prog * TARGET_Y);
          const cx = LANE_CENTERS[n.lane];

          if (n.holdMs) {
            const tail = Math.round((TARGET_Y * n.holdMs) / travel);
            ctx.fillStyle = LANE_COLORS[n.lane];
            ctx.fillRect(cx - 5, ny - tail, 10, Math.min(tail, TARGET_Y - ny + tail));
            ctx.fillStyle = '#fff';
            ctx.fillRect(cx - 1, ny - tail, 2, Math.min(tail, TARGET_Y - ny + tail));
            if (n.hit) continue;
          }
          ctx.fillStyle = '#1E110E';
          ctx.fillRect(cx - 12, ny - 5, 24, 10);
          ctx.fillStyle = LANE_COLORS[n.lane];
          ctx.fillRect(cx - 11, ny - 4, 22, 8);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cx - 9, ny - 3, 18, 2);
        }

        if (elapsed >= st.endMs) {
          startGame(st.diff, st.round + 1);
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
        false,
        outfit
      );
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, stage, onComplete, track, outfit, clock]);

  if (phase === 'ready')
    return (
      <StartCard icon="🎵" title="두근두근 리듬" onStart={() => startGame(difficulty)} label="연주 시작">
        <p>
          같은 색을 박자에 맞춰 눌러요. 긴 음은 끝까지 누르면 35점 추가! 한 곡을 마치면 하트 두 개를
          회복하고 더 빠르게 이어져요.
        </p>
        <div className="arc-choices">
          {TRACKS.map((song, i) => (
            <button
              key={song.name}
              type="button"
              aria-pressed={i === trackIndex}
              onClick={() => setTrackIndex(i)}
            >
              {song.name}
            </button>
          ))}
        </div>
        <div className="arc-choices">
          {(['normal', 'hard'] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={difficulty === d}
              onClick={() => setDifficulty(d)}
            >
              {DIFF_CONFIG[d].label}
            </button>
          ))}
        </div>
        <small>
          {bestScore ? '최고 ' + bestScore + '점 · ' : ''}
          {trackIndex === 2 && difficulty === 'hard'
            ? '별빛 축제 도전은 양손 동시 연주예요.'
            : '한 손으로 연주할 수 있어요.'}
        </small>
      </StartCard>
    );

  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>💓 {score}점</span>
        <span>🔥 {combo}콤보</span>
        <span>
          {round}회차 · ♥ {lives}
        </span>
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
      </div>

      {/* 3레인 대형 도트 리듬 터치 패드 (양손 멀티터치 지원!) */}
      <div className="rhythm-3pad-grid" role="group" aria-label="3레인 리듬 터치 패드">
        <button
          type="button"
          className="rhythm-lane-btn lane-0"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            tapLane(0);
          }}
          onLostPointerCapture={() => held.current.delete(0)}
        >
          <span>💛</span>
          <strong>왼쪽</strong>
        </button>
        <button
          type="button"
          className="rhythm-lane-btn lane-1"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            tapLane(1);
          }}
          onLostPointerCapture={() => held.current.delete(1)}
        >
          <span>💖</span>
          <strong>가운데</strong>
        </button>
        <button
          type="button"
          className="rhythm-lane-btn lane-2"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            tapLane(2);
          }}
          onLostPointerCapture={() => held.current.delete(2)}
        >
          <span>💚</span>
          <strong>오른쪽</strong>
        </button>
      </div>
    </div>
  );
};
