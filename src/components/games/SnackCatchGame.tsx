import { ramp } from './difficulty';
import { useRun, useGame } from './arcade';
import React, { useEffect, useRef, useState } from 'react';
import type { StageId } from '../../types';
import { drawHiResBaby } from '../../pixel/babyHiRes';
import {
  BASE_PALETTE,
  PROP_CAKE,
  PROP_FOLATE,
  PROP_HEART,
  PROP_MILK_BOTTLE,
  PROP_STAR,
  PROP_STRAWBERRY,
  PROP_TANGERINE,
  PROP_WATER_CUP,
  drawSprite,
} from '../../pixel/sprites';
import { scannerSound } from '../../utils/sound';
import type { MiniGameResult } from './types';

interface SnackCatchGameProps {
  stage: StageId;
  bestScore?: number;
  onComplete: (result: MiniGameResult) => void;
}

interface FallingItem {
  id: number;
  x: number;
  y: number;
  vy: number;
  kind: 'strawberry' | 'tangerine' | 'milk' | 'water' | 'folate' | 'cake' | 'cloud';
  points: number;
}

interface CatchPop {
  x: number;
  y: number;
  kind: 'good' | 'super' | 'oops';
  bornAt: number;
}

const GW = 160;
const GH = 156;
const MAX_LIVES = 4;
const ORDERS = [
  { name: '딸기 우유', needs: ['strawberry', 'milk'] },
  { name: '귤 주스', needs: ['tangerine', 'water'] },
  { name: '과일 믹스', needs: ['tangerine', 'strawberry', 'milk'] },
];
const FOOD: Record<string, string> = { strawberry: '🍓', tangerine: '🍊', milk: '🥛', water: '💧' };

const GOOD_ITEMS: { kind: FallingItem['kind']; points: number; weight: number }[] = [
  { kind: 'strawberry', points: 10, weight: 26 },
  { kind: 'tangerine', points: 10, weight: 24 },
  { kind: 'water', points: 10, weight: 20 },
  { kind: 'milk', points: 15, weight: 15 },
  { kind: 'cake', points: 15, weight: 10 },
  { kind: 'folate', points: 25, weight: 10 },
];

function getItemSprite(kind: FallingItem['kind']): readonly string[] | null {
  switch (kind) {
    case 'strawberry':
      return PROP_STRAWBERRY;
    case 'tangerine':
      return PROP_TANGERINE;
    case 'milk':
      return PROP_MILK_BOTTLE;
    case 'water':
      return PROP_WATER_CUP;
    case 'folate':
      return PROP_FOLATE;
    case 'cake':
      return PROP_CAKE;
    default:
      return null;
  }
}

export const SnackCatchGame: React.FC<SnackCatchGameProps> = ({ stage, bestScore, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [misses, setMisses] = useState(0);
  const [recipe, setRecipe] = useState({ cups: 0, step: 0 });
  const order = ORDERS[recipe.cups % ORDERS.length];
  const [caughtCount, setCaughtCount] = useState(0);
  const { clock, outfit } = useGame(phase === 'playing');

  const stateRef = useRef({
    babyX: 64,
    targetX: 64,
    facingLeft: false,
    happyUntil: 0,
    oopsUntil: 0,
    items: [] as FallingItem[],
    pops: [] as CatchPop[],
    nextId: 1,
    lives: MAX_LIVES,
    misses: 0,
    lastSpawn: 0,
    score: 0,
    caught: 0,
    step: 0,
    cups: 0,
    startTime: 0,
  });

  function finish() {
    const st = stateRef.current;
    const finalScore = st.score;
    const nutritionEarned = Math.min(40, Math.max(15, Math.round(finalScore / 5)));
    const res: MiniGameResult = {
      gameId: 'catch',
      score: finalScore,
      bonus: st.cups * 2,
      detail: '주스 ' + st.cups + '잔 완성 · 간식 ' + st.caught + '개',
      scoreUnit: '점',
      heartsEarned: 3,
      nutritionEarned,
      summaryText: `간식 ${st.caught}개 냠냠 · ${finalScore}점!`,
      bokjjyuReaction:
        finalScore >= 120
          ? '우와 엄마 최고예요!! 맛있는 간식 왕창 받아먹어서 배가 든든해요!'
          : '냠냠~ 엄마가 간식 챙겨 주셔서 힘이 불끈불끈 솟아나요!',
    };

    setPhase('done');
    onComplete(res);
  }
  useRun(score, finish);
  const startGame = () => {
    const now = clock.now();
    stateRef.current = {
      babyX: 64,
      targetX: 64,
      facingLeft: false,
      happyUntil: 0,
      oopsUntil: 0,
      items: [],
      pops: [],
      nextId: 1,
      lives: MAX_LIVES,
      misses: 0,
      lastSpawn: now,
      score: 0,
      caught: 0,
      step: 0,
      cups: 0,
      startTime: now,
    };
    setScore(0);
    setCaughtCount(0);
    setLives(MAX_LIVES);
    setMisses(0);

    setPhase('playing');
    scannerSound.play('unlock');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = clock.now();

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (clock.paused) return;
      const now = clock.now();
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;
      const st = stateRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, GW, GH);

      // 포근한 파스텔 하늘 + 구름 + 나무 바닥
      ctx.fillStyle = '#FFF5DF';
      ctx.fillRect(0, 0, GW, GH - 26);
      ctx.fillStyle = '#FCEAC6';
      ctx.fillRect(0, GH - 48, GW, 22);

      // 천천히 흐르는 도트 구름
      const c1 = (Math.floor(t * 7) % (GW + 32)) - 24;
      const c2 = ((Math.floor(t * 5) + 90) % (GW + 32)) - 24;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(c1, 18, 22, 6);
      ctx.fillRect(c1 + 4, 14, 14, 4);
      ctx.fillRect(c2, 34, 18, 5);
      ctx.fillRect(c2 + 3, 31, 11, 3);

      // 따뜻한 마룻바닥
      ctx.fillStyle = '#D9A773';
      ctx.fillRect(0, GH - 26, GW, 26);
      ctx.fillStyle = '#7A4E31';
      ctx.fillRect(0, GH - 26, GW, 2);
      ctx.fillStyle = '#BE8B58';
      ctx.fillRect(0, GH - 15, GW, 1);

      if (phase === 'playing') {
        const elapsed = (now - st.startTime) / 1000;
        const intensity = ramp(elapsed, 60);
        const dx = st.targetX - st.babyX;
        if (Math.abs(dx) > 0.6) {
          st.babyX += dx * Math.min(1, dt * 14);
          st.facingLeft = dx < 0;
        }

        // 플레이 시간이 길어질수록 간격을 줄인다.
        const spawnGap = 740 - 370 * intensity;
        if (now - st.lastSpawn > spawnGap) {
          st.lastSpawn = now;
          const isCloud = Math.random() < 0.13 + 0.12 * intensity;
          let kind: FallingItem['kind'] = 'strawberry';
          let points = 10;
          if (isCloud) {
            kind = 'cloud';
            points = -10;
          } else {
            const totalW = GOOD_ITEMS.reduce((a, b) => a + b.weight, 0);
            let r = Math.random() * totalW;
            for (const g of GOOD_ITEMS) {
              r -= g.weight;
              if (r <= 0) {
                kind = g.kind;
                points = g.points;
                break;
              }
            }
          }
          if (st.nextId % 3 === 1) {
            kind = ORDERS[st.cups % ORDERS.length].needs[st.step] as FallingItem['kind'];
            points = 10;
          }
          st.items.push({
            id: st.nextId++,
            x: 10 + Math.floor(Math.random() * (GW - 28)),
            y: -10,
            vy: (kind === 'cloud' ? 46 : 42 + Math.random() * 16) + 78 * intensity,
            kind,
            points,
          });
        }

        // 낙하 및 충돌 판정
        const babyCx = st.babyX + 16;
        const nextItems: FallingItem[] = [];
        for (const item of st.items) {
          item.y += item.vy * dt;
          const itemCx = item.x + 6;
          const hitX = Math.abs(itemCx - babyCx) < 17;
          const hitY = item.y >= GH - 54 && item.y <= GH - 18;

          if (hitX && hitY) {
            if (item.kind === 'cloud') {
              setLives(--st.lives);
              if (!st.lives) {
                finish();
                return;
              }
              st.oopsUntil = now + 520;
              st.pops.push({ x: babyCx, y: GH - 56, kind: 'oops', bornAt: now });
              scannerSound.play('alert');
            } else {
              st.score += item.points;
              st.caught += 1;
              const needs = ORDERS[st.cups % ORDERS.length].needs;
              if (item.kind === needs[st.step]) {
                st.step++;
                if (st.step === needs.length) {
                  st.score += 60;
                  st.step = 0;
                  st.cups++;
                  st.lives = Math.min(MAX_LIVES, st.lives + 1);
                  setLives(st.lives);
                  scannerSound.play('milestone');
                }
                setRecipe({ cups: st.cups, step: st.step });
              }
              st.happyUntil = now + 480;
              st.pops.push({
                x: babyCx,
                y: GH - 58,
                kind: item.points >= 25 ? 'super' : 'good',
                bornAt: now,
              });
              scannerSound.play(item.points >= 25 ? 'sparkle' : 'munch');
            }
            setScore(st.score);
            setCaughtCount(st.caught);
            continue;
          }

          if (item.y < GH + 8) {
            nextItems.push(item);
          } else if (item.kind !== 'cloud') {
            if (++st.misses === 3) {
              st.misses = 0;
              setLives(--st.lives);
              scannerSound.play('alert');
              if (!st.lives) {
                finish();
                return;
              }
            }
            setMisses(st.misses);
          }
        }
        st.items = nextItems;
      }

      // 떨어지는 아이템 그리기
      for (const item of st.items) {
        const ix = Math.round(item.x);
        const iy = Math.round(item.y);
        if (item.kind === 'cloud') {
          // 냄새 구름 (초록 도트 구름)
          ctx.fillStyle = '#361F17';
          ctx.fillRect(ix, iy + 2, 14, 7);
          ctx.fillRect(ix + 3, iy, 8, 9);
          ctx.fillStyle = '#7EC484';
          ctx.fillRect(ix + 1, iy + 3, 12, 5);
          ctx.fillRect(ix + 4, iy + 1, 6, 7);
          ctx.fillStyle = '#361F17';
          ctx.fillRect(ix + 4, iy + 4, 2, 1);
          ctx.fillRect(ix + 8, iy + 4, 2, 1);
        } else {
          if (item.kind === ORDERS[st.cups % ORDERS.length].needs[st.step]) {
            ctx.fillStyle = '#ffcf54';
            ctx.fillRect(ix - 3, iy - 3, 16, 16);
            ctx.fillStyle = '#fffae1';
            ctx.fillRect(ix - 2, iy - 2, 14, 14);
          }
          const sp = getItemSprite(item.kind);
          if (sp) drawSprite(ctx, sp, ix, iy, BASE_PALETTE);
        }
      }

      // 복쮸 그리기
      const bx = Math.round(st.babyX);
      const footY = GH - 14;
      const isHappy = now < st.happyUntil;
      const isOops = now < st.oopsUntil;
      const moving = phase === 'playing' && Math.abs(st.targetX - st.babyX) > 2;
      const pose = isHappy
        ? 'happy'
        : moving
          ? Math.floor(t * 10) % 2 === 0
            ? 'walkA'
            : 'walkB'
          : 'idle';
      const mood = isOops ? 'pout' : isHappy ? 'happy' : 'normal';

      ctx.fillStyle = 'rgba(54, 31, 23, 0.24)';
      ctx.fillRect(bx + 5, footY - 1, 22, 3);
      drawHiResBaby(ctx, bx, footY, stage, 'idle', pose, mood, false, st.facingLeft, outfit);

      // 획득 이펙트 팝업
      st.pops = st.pops.filter((p) => now - p.bornAt < 600);
      for (const p of st.pops) {
        const age = (now - p.bornAt) / 600;
        const py = Math.round(p.y - age * 16);
        if (p.kind === 'super') {
          drawSprite(ctx, PROP_STAR, Math.round(p.x - 4), py, BASE_PALETTE);
          drawSprite(ctx, PROP_HEART, Math.round(p.x + 5), py - 4, BASE_PALETTE);
        } else if (p.kind === 'good') {
          drawSprite(ctx, PROP_HEART, Math.round(p.x - 3), py, BASE_PALETTE);
        } else {
          ctx.fillStyle = '#FF7E72';
          ctx.fillRect(Math.round(p.x - 4), py, 8, 2);
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, stage, onComplete, clock, outfit]);

  const moveToPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (clock.paused || phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * GW;
    stateRef.current.targetX = Math.max(2, Math.min(GW - 34, relX - 16));
  };

  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>
          🍓 {score}점 ({caughtCount}개)
        </span>
        <span>
          {'♥'.repeat(lives)} · 놓침 {misses}/3
        </span>
        {phase === 'ready' && bestScore !== undefined && <span>🏆 최고 {bestScore}점</span>}
      </div>

      {phase === 'playing' && (
        <div className="arc-mission">
          {order.name}{' '}
          {order.needs.map((food, i) => (
            <span key={food} className={i === recipe.step ? 'order-next' : ''}>
              {i < recipe.step ? '✓' : FOOD[food]}
            </span>
          ))}{' '}
          · {recipe.cups}잔
        </div>
      )}
      <div className="minigame-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={GW}
          height={GH}
          className="minigame-canvas"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            moveToPointer(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === 'touch') moveToPointer(e);
          }}
        />

        {phase === 'ready' && (
          <div className="minigame-overlay">
            <h4>🍓 영양 간식 받기</h4>
            <p>
              좌우로 밀어 금빛 재료를 순서대로 받아요.
              <br />
              간식 세 개를 놓치거나 구름을 받으면 하트가 줄어요. 주스 한 잔에 60점과 하트 하나!
            </p>
            <button type="button" className="primary-btn" onClick={startGame}>
              게임 시작!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
