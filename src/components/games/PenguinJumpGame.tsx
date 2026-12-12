import { findItem } from '../../data/collection';
import { useGame } from './arcade';
import React, { useEffect, useRef, useState } from 'react';
import type { StageId } from '../../types';
import { drawHiResBaby } from '../../pixel/babyHiRes';
import {
  BASE_PALETTE,
  PROP_BOX,
  PROP_HEART,
  PROP_STAR,
  PROP_STRAWBERRY,
  drawSprite,
} from '../../pixel/sprites';
import { scannerSound } from '../../utils/sound';
import type { MiniGameResult } from './types';

interface PenguinJumpGameProps {
  stage: StageId;
  bestDistance?: number;
  onComplete: (result: MiniGameResult) => void;
}

interface Obstacle {
  id: number;
  x: number;
  w: number;
  h: number;
  kind: 'cone' | 'box' | 'puddle' | 'bird';
  yOffset: number; // 공중 장애물(새/구름) 높이
}

interface Pickup {
  id: number;
  x: number;
  y: number;
  kind: 'star' | 'berry' | 'heart';
  taken: boolean;
}

const GW = 160;
const GH = 132;
const GROUND_Y = GH - 24; // 108
const BABY_X = 22;
const GRAVITY = 420;
const JUMP_VY = -168;
const DOUBLE_JUMP_VY = -148;

export const PenguinJumpGame: React.FC<PenguinJumpGameProps> = ({ stage, bestDistance, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [distance, setDistance] = useState(0);
  const [trail, setTrail] = useState('별 3개를 모아요');
  const [bonus, setBonus] = useState(0);
  const [lives, setLives] = useState(3);
  const { clock, outfit } = useGame(phase === 'playing');

  const stRef = useRef({
    y: 0, // 땅 위 높이(음수 = 공중)
    vy: 0,
    jumpsLeft: 2,
    speed: 74,
    distance: 0,
    bonus: 0,
    lives: 3,
    stars: 0,
    bonusUntil: 0,
    nextStar: 0,
    trips: 0,
    invulnUntil: 0,
    happyUntil: 0,
    obstacles: [] as Obstacle[],
    pickups: [] as Pickup[],
    nextId: 1,
    nextSpawnDist: 38,
    scrollX: 0,
  });

  const startGame = () => {
    stRef.current = {
      y: 0,
      vy: 0,
      jumpsLeft: 2,
      speed: 74,
      distance: 0,
      bonus: 0,
      lives: 3,
      stars: 0,
      bonusUntil: 0,
      nextStar: 0,
      trips: 0,
      invulnUntil: 0,
      happyUntil: 0,
      obstacles: [],
      pickups: [],
      nextId: 1,
      nextSpawnDist: 35,
      scrollX: 0,
    };
    setDistance(0);
    setBonus(0);
    setLives(3);

    setPhase('playing');
    scannerSound.play('unlock');
  };

  const triggerJump = () => {
    if (clock.paused || phase !== 'playing') return;
    const st = stRef.current;
    if (st.jumpsLeft <= 0) return;
    if (st.jumpsLeft === 2) {
      st.vy = JUMP_VY;
      scannerSound.playNote(523.25, 0.14, 0.05);
    } else {
      st.vy = DOUBLE_JUMP_VY;
      scannerSound.playNote(783.99, 0.16, 0.055);
    }
    st.jumpsLeft -= 1;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (clock.paused || phase !== 'playing') return;
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        triggerJump();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase]);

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
      const st = stRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, GW, GH);

      // 거리에 따라 설원 아침 -> 노을 -> 오로라 별밤으로 분위기 변화!
      const transformed = now < st.bonusUntil;
      const cycle = transformed ? 2 : Math.floor(st.distance / 120) % 3;
      const skyTop = cycle === 0 ? '#DDF4FF' : cycle === 1 ? '#FFE0C4' : '#28335C';
      const skyBot = cycle === 0 ? '#F4FCFF' : cycle === 1 ? '#FFF4D8' : '#3E4F82';
      ctx.fillStyle = skyTop;
      ctx.fillRect(0, 0, GW, GROUND_Y - 26);
      ctx.fillStyle = skyBot;
      ctx.fillRect(0, GROUND_Y - 26, GW, 26);

      // 밤하늘 반짝 별
      if (cycle === 2) {
        ctx.fillStyle = '#FFF7C2';
        for (let i = 0; i < 12; i++) {
          const sx = (((i * 29 - Math.floor(st.scrollX * 0.12)) % GW) + GW) % GW;
          const sy = (i * 17 + 7) % 52;
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      // 원경 눈산 / 언덕 (패럴랙스 스크롤!)
      const hillShift = Math.floor(st.scrollX * 0.25) % 80;
      ctx.fillStyle = cycle === 2 ? '#596A9E' : '#C5E6F5';
      for (let hx = -hillShift; hx < GW + 80; hx += 80) {
        ctx.fillRect(hx + 8, GROUND_Y - 18, 44, 18);
        ctx.fillRect(hx + 16, GROUND_Y - 26, 28, 8);
        ctx.fillRect(hx + 24, GROUND_Y - 31, 12, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(hx + 24, GROUND_Y - 31, 12, 4);
        ctx.fillStyle = cycle === 2 ? '#596A9E' : '#C5E6F5';
      }

      // 구름
      const cloudShift = Math.floor(st.scrollX * 0.35) % (GW + 40);
      ctx.fillStyle = cycle === 2 ? 'rgba(255,255,255,0.28)' : '#FFFFFF';
      const cx1 = GW - cloudShift;
      ctx.fillRect(cx1, 16, 20, 5);
      ctx.fillRect(cx1 + 4, 13, 12, 3);
      const cx2 = ((GW + 80 - cloudShift) % (GW + 40)) - 20;
      ctx.fillRect(cx2, 28, 16, 4);
      ctx.fillRect(cx2 + 3, 25, 10, 3);

      // 빙판·눈길 트랙 바닥 (남극탐험 감성!)
      ctx.fillStyle = '#E8F7FF';
      ctx.fillRect(0, GROUND_Y, GW, GH - GROUND_Y);
      ctx.fillStyle = '#6FB2D8';
      ctx.fillRect(0, GROUND_Y, GW, 2);
      ctx.fillStyle = '#B8E0F5';
      ctx.fillRect(0, GROUND_Y + 8, GW, 2);
      const dashShift = Math.floor(st.scrollX) % 20;
      ctx.fillStyle = '#8CC8E8';
      for (let gx = -dashShift; gx < GW + 20; gx += 20) {
        ctx.fillRect(gx, GROUND_Y + 4, 9, 2);
        ctx.fillRect(gx + 10, GROUND_Y + 14, 7, 2);
      }

      if (phase === 'playing') {
        // 가속 (부드럽게 점점 신나짐)
        st.speed = Math.min(138, 74 + st.distance * 0.16);
        const movePx = st.speed * dt;
        st.scrollX += movePx;
        st.distance += movePx * 0.14;
        setDistance(Math.floor(st.distance));

        // 중력 및 착지
        st.vy += GRAVITY * dt;
        st.y += st.vy * dt;
        if (st.y >= 0) {
          st.y = 0;
          st.vy = 0;
          st.jumpsLeft = 2;
        }

        // 장애물 & 공중 간식 스폰
        if (transformed && now > st.nextStar) {
          st.nextStar = now + 280;
          st.pickups.push({
            id: st.nextId++,
            x: GW + 8,
            y: GROUND_Y - 22 - 28 * Math.abs(Math.sin(t * 2)),
            kind: 'heart',
            taken: false,
          });
        }
        if (!transformed && st.distance >= st.nextSpawnDist) {
          const minGap = Math.max(14, 24 - st.distance * 0.02);
          st.nextSpawnDist = st.distance + minGap + Math.random() * 14;

          const r = Math.random();
          let obs: Obstacle;
          if (r < 0.34) {
            obs = { id: st.nextId++, x: GW + 10, w: 10, h: 12, kind: 'cone', yOffset: 0 };
          } else if (r < 0.64) {
            obs = { id: st.nextId++, x: GW + 10, w: 12, h: 11, kind: 'box', yOffset: 0 };
          } else if (r < 0.84) {
            obs = { id: st.nextId++, x: GW + 10, w: 18, h: 6, kind: 'puddle', yOffset: 0 };
          } else {
            // 낮게 날아오는 냄새 구름 (뛰어넘거나 2단 점프!)
            obs = {
              id: st.nextId++,
              x: GW + 10,
              w: 14,
              h: 9,
              kind: 'bird',
              yOffset: st.distance > 40 ? 18 : 10,
            };
          }
          st.obstacles.push(obs);

          // 장애물 위나 사이에 반짝이는 간식/별 스폰!
          if (Math.random() < 0.92) {
            const pr = Math.random();
            st.pickups.push({
              id: st.nextId++,
              x: GW + 12 + (Math.random() < 0.5 ? 0 : 28),
              y: GROUND_Y - (obs.yOffset > 0 ? 44 : 32 + Math.floor(Math.random() * 14)),
              kind: pr < 0.23 ? 'berry' : pr < 0.9 ? 'star' : 'heart',
              taken: false,
            });
          }
        }

        // 복쮸 히트박스 (너그럽게 안쪽으로 살짝 줄여 공정하고 쾌적하게!)
        const babyLeft = BABY_X + 9;
        const babyRight = BABY_X + 23;
        const babyBottom = GROUND_Y + st.y;
        const babyTop = babyBottom - 26;

        // 픽업 이동 & 획득 판정
        st.pickups = st.pickups.filter((pk) => {
          pk.x -= movePx;
          if (!pk.taken) {
            const hit =
              pk.x + 10 > babyLeft && pk.x < babyRight && pk.y + 10 > babyTop && pk.y < babyBottom;
            if (hit) {
              pk.taken = true;
              const add = pk.kind === 'heart' ? 20 : 10;
              st.bonus += add;
              if (pk.kind === 'star' && !transformed) {
                st.stars++;
                if (st.stars >= 3) {
                  st.stars = 0;
                  st.trips++;
                  st.bonusUntil = now + 5200;
                  st.obstacles = [];
                  st.nextSpawnDist = st.distance + 24;
                  scannerSound.play('milestone');
                }
              }
              st.happyUntil = now + 380;
              setBonus(st.bonus);
              scannerSound.play(pk.kind === 'heart' ? 'sparkle' : 'munch');
              return false;
            }
          }
          return pk.x > -16;
        });

        // 장애물 이동 & 충돌 판정
        setTrail(
          now < st.bonusUntil
            ? '판다 변신! 하트 길 ' + Math.ceil((st.bonusUntil - now) / 1000) + '초'
            : ['아침 설원', '노을 고개', '별빛 언덕'][cycle] + ' · 별 ' + st.stars + '/3'
        );
        const isInvuln = now < st.invulnUntil || now < st.bonusUntil;
        st.obstacles = st.obstacles.filter((ob) => {
          ob.x -= movePx * (ob.kind === 'bird' ? 1.12 : 1);
          const obLeft = ob.x + 2;
          const obRight = ob.x + ob.w - 2;
          const obBottom = GROUND_Y - ob.yOffset;
          const obTop = obBottom - ob.h + 2;

          if (
            !isInvuln &&
            now >= st.invulnUntil &&
            st.lives > 0 &&
            obRight > babyLeft &&
            obLeft < babyRight &&
            obBottom > babyTop &&
            obTop < babyBottom
          ) {
            st.lives -= 1;
            setLives(st.lives);
            st.invulnUntil = now + 1250;
            scannerSound.play('alert');

            if (st.lives <= 0) {
              const distM = Math.floor(st.distance);
              const totalScore = distM + st.bonus;
              const nutritionEarned = Math.min(30, Math.max(10, Math.round(totalScore / 15)));
              const res: MiniGameResult = {
                gameId: 'runner',
                score: distM,
                bonus: Math.floor(st.bonus / 30) + st.trips * 2,
                detail: '스테이지 ' + (Math.floor(distM / 120) + 1) + ' · 하트 길 ' + st.trips + '회',
                scoreUnit: 'm',
                heartsEarned: distM >= 120 ? 3 : 2,
                nutritionEarned,
                summaryText: `${distM}m 돌파! (간식 보너스 +${st.bonus})`,
                bokjjyuReaction:
                  distM >= 200
                    ? `우와!! ${distM}m나 신나게 달렸어요! 엄마 점프 타이밍 진짜 프로예요!`
                    : `깡총깡총 ${distM}m 대모험 완료! 저랑 같이 뛰어 주셔서 너무 재밌었어요 엄마!`,
              };

              setPhase('done');
              onComplete(res);
            }
          }
          return ob.x + ob.w > -10;
        });
      }

      // 픽업 그리기
      for (const pk of st.pickups) {
        const px = Math.round(pk.x);
        const py = Math.round(pk.y + Math.sin(t * 5 + pk.id) * 2);
        const sp = pk.kind === 'berry' ? PROP_STRAWBERRY : pk.kind === 'heart' ? PROP_HEART : PROP_STAR;
        drawSprite(ctx, sp, px, py, BASE_PALETTE);
      }

      // 장애물 그리기
      for (const ob of st.obstacles) {
        const ox = Math.round(ob.x);
        const oy = Math.round(GROUND_Y - ob.yOffset - ob.h);
        if (ob.kind === 'cone') {
          // 주황 안전 콘
          ctx.fillStyle = '#361F17';
          ctx.fillRect(ox, oy + 9, 10, 3);
          ctx.fillRect(ox + 2, oy + 2, 6, 7);
          ctx.fillRect(ox + 4, oy, 2, 2);
          ctx.fillStyle = '#FF7E5F';
          ctx.fillRect(ox + 1, oy + 10, 8, 1);
          ctx.fillRect(ox + 3, oy + 3, 4, 6);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(ox + 3, oy + 5, 4, 2);
        } else if (ob.kind === 'box') {
          drawSprite(ctx, PROP_BOX, ox, oy + 1, BASE_PALETTE);
        } else if (ob.kind === 'puddle') {
          // 빙판 구멍(남극탐험 오마주!)
          ctx.fillStyle = '#2B5B84';
          ctx.fillRect(ox, GROUND_Y, ob.w, 6);
          ctx.fillStyle = '#4A96BD';
          ctx.fillRect(ox + 2, GROUND_Y + 1, ob.w - 4, 4);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(ox + 4, GROUND_Y + 2, 4, 1);
        } else {
          // 날아오는 초록 냄새 구름
          const bob = Math.round(Math.sin(t * 8 + ob.id) * 1.5);
          ctx.fillStyle = '#361F17';
          ctx.fillRect(ox, oy + 2 + bob, 14, 7);
          ctx.fillRect(ox + 3, oy + bob, 8, 9);
          ctx.fillStyle = '#7EC484';
          ctx.fillRect(ox + 1, oy + 3 + bob, 12, 5);
          ctx.fillRect(ox + 4, oy + 1 + bob, 6, 7);
          ctx.fillStyle = '#361F17';
          ctx.fillRect(ox + 4, oy + 4 + bob, 2, 1);
          ctx.fillRect(ox + 8, oy + 4 + bob, 2, 1);
        }
      }

      // 복쮸 그리기 (무적 중일 땐 살짝 깜빡임)
      const invulnBlink = now < st.invulnUntil && Math.floor(now / 90) % 2 === 0;
      const shadowW = Math.max(10, Math.round(22 + st.y * 0.2));
      ctx.fillStyle = 'rgba(43, 91, 132, 0.25)';
      ctx.fillRect(BABY_X + 16 - Math.floor(shadowW / 2), GROUND_Y - 1, shadowW, 3);

      if (!invulnBlink) {
        const inAir = st.y < -2;
        const pose = inAir
          ? 'happy'
          : phase === 'playing'
            ? Math.floor(t * 11) % 2 === 0
              ? 'walkA'
              : 'walkB'
            : 'idle';
        const mood = now < st.invulnUntil ? 'pout' : now < st.happyUntil || inAir ? 'happy' : 'normal';
        drawHiResBaby(
          ctx,
          BABY_X,
          Math.round(GROUND_Y + st.y),
          stage,
          'idle',
          pose,
          mood,
          false,
          false,
          transformed ? findItem('penguin')?.outfit : outfit
        );
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, stage, onComplete, clock, outfit]);

  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>
          🐧 {distance}m (+{bonus})
        </span>
        <span>
          {'❤️'.repeat(Math.max(0, lives))}
          {'🤍'.repeat(Math.max(0, 3 - lives))}
        </span>
        {bestDistance !== undefined && <span>🏆 최고 {bestDistance}m</span>}
      </div>

      {phase === 'playing' && <div className="arc-mission">{trail}</div>}
      <div className="minigame-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={GW}
          height={GH}
          className="minigame-canvas"
          onPointerDown={(e) => {
            e.preventDefault();
            triggerJump();
          }}
        />

        {phase === 'ready' && (
          <div className="minigame-overlay">
            <h4>🐧 복쮸의 빙판 대모험</h4>
            <p>
              별 3개를 모으면 판다로 변신해 하트 길을 달려요!
              <br />
              <strong>공중에서 한 번 더 누르면 2단 점프!</strong> (하트 3칸 ❤️❤️❤️)
            </p>
            <button type="button" className="primary-btn" onClick={startGame}>
              출발하기!
            </button>
          </div>
        )}
      </div>
      {phase === 'playing' && (
        <button
          type="button"
          className="runner-jump-pad"
          onPointerDown={(e) => {
            e.preventDefault();
            triggerJump();
          }}
        >
          깡총! 한 번 더 누르면 2단 점프
        </button>
      )}
    </div>
  );
};
