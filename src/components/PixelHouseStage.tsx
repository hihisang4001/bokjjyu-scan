import React, { useEffect, useRef, useState } from 'react';
import type { DoodleScene, StageId, WeekData } from '../types';
import { TOUCH_SPEECHES_BY_TRIMESTER } from '../data/weeks';
import { PIXEL_H, PIXEL_W, drawPixelRoom } from '../pixel/rooms';
import {
  BABY_BLINK,
  BABY_HAPPY,
  BABY_IDLE,
  BABY_KICK,
  BABY_SLEEP,
  BABY_SWIM,
  BABY_WALK_A,
  BABY_WALK_B,
  BABY_WORK_HIT,
  BABY_WORK_RAISE,
  BASE_PALETTE,
  HAT_BERET,
  HAT_GOGGLES,
  HAT_HEADBAND,
  HAT_HELMET,
  HAT_PARTY,
  PROP_BOX,
  PROP_DONUT,
  PROP_HAMMER_HIT,
  PROP_HAMMER_UP,
  PROP_HEART,
  PROP_LEMON,
  PROP_MILK_BOTTLE,
  PROP_NO_SIGN,
  PROP_SIREN,
  PROP_STAR,
  PROP_SUITCASE,
  PROP_THERMOMETER,
  drawSprite,
} from '../pixel/sprites';

interface PixelHouseStageProps {
  weekData: WeekData;
  displayBadge: string;
  scene: DoodleScene;
  annotation: string;
  speech: string;
  sceneKey: number;
  onTapBokjjyu: () => void;
}

interface PixelHeartPop {
  x: number;
  y: number;
  bornAt: number;
}

function getHatForStage(stage: StageId, scene: DoodleScene): readonly string[] {
  if (stage <= 2 || scene === 'hammer' || scene === 'bricks' || scene === 'pipes' || scene === 'radar') {
    return HAT_HELMET;
  }
  if (stage === 3) return HAT_BERET;
  if (stage === 4) return HAT_GOGGLES;
  if (stage === 5) return HAT_HEADBAND;
  return HAT_PARTY;
}

function drawHat(
  ctx: CanvasRenderingContext2D,
  hat: readonly string[],
  bx: number,
  by: number,
  stage: StageId,
  scene: DoodleScene,
  flipX: boolean
) {
  const isGoggles = hat === HAT_GOGGLES;
  const isHeadband = hat === HAT_HEADBAND;
  const offsetY = isGoggles ? 1 : isHeadband ? 1 : stage === 6 && scene !== 'hammer' ? -5 : -4;
  drawSprite(ctx, hat, bx, by + offsetY, BASE_PALETTE, flipX);
}

export const PixelHouseStage: React.FC<PixelHouseStageProps> = ({
  weekData,
  displayBadge,
  scene,
  annotation,
  speech,
  sceneKey,
  onTapBokjjyu,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [touchSpeech, setTouchSpeech] = useState<string | null>(null);

  // 아기 자율 산책 + 탭 점프 상태
  const animStateRef = useRef({
    x: 72,
    dir: 1 as 1 | -1,
    pauseUntil: 0,
    happyUntil: 0,
    hearts: [] as PixelHeartPop[],
  });

  useEffect(() => {
    setTouchSpeech(null);
    animStateRef.current.x = 72;
    animStateRef.current.happyUntil = 0;
  }, [sceneKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      const t = (now - startMs) / 1000;
      const st = animStateRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, PIXEL_W, PIXEL_H);

      const isNight = scene === 'nightGym';
      const isPoolScene = weekData.stage === 4 || scene === 'bubbles';

      // 1) 6단계 진화하는 16비트 픽셀 방 그리기
      drawPixelRoom(ctx, weekData.stage, t, isNight);

      // 만약 중기 수영장이 아닌 단계에서 '뽀글 태동' 버튼을 눌렀을 때 미니 튜브 수영장 표시
      if (scene === 'bubbles' && weekData.stage !== 4) {
        ctx.fillStyle = '#52B8B0';
        ctx.fillRect(34, 77, 92, 20);
        ctx.fillStyle = '#7CE6DA';
        ctx.fillRect(36, 79, 88, 16);
        const ws = Math.floor(t * 8) % 12;
        ctx.fillStyle = '#C9FAF3';
        for (let wx = 40; wx < 116; wx += 14) {
          ctx.fillRect(wx + (ws % 6), 83, 5, 1);
        }
      }

      // 2) 복쮸 위치 & 포즈 결정
      const isTapHappy = now < st.happyUntil;
      const hat = getHatForStage(weekData.stage, scene);

      let bx = 72;
      let by = isPoolScene ? 66 : 62;
      let flipX = false;

      if (scene === 'battery') {
        // 꿀잠 자는 복쮸!
        bx = 64;
        by = 68;
        // 바닥 그림자
        ctx.fillStyle = 'rgba(74, 50, 40, 0.22)';
        ctx.fillRect(bx + 1, by + 10, 19, 3);
        drawSprite(ctx, BABY_SLEEP, bx, by, BASE_PALETTE);

        // 충전 배터리 도트 UI (오른쪽)
        const chargeLevel = Math.floor(t * 3) % 4;
        ctx.fillStyle = '#4A3228';
        ctx.fillRect(102, 50, 18, 28);
        ctx.fillRect(107, 47, 8, 3);
        ctx.fillStyle = '#FFF6E3';
        ctx.fillRect(104, 52, 14, 24);
        for (let bar = 0; bar < 3; bar++) {
          ctx.fillStyle = bar <= chargeLevel ? (bar === 2 ? '#6ED4B5' : '#F5C23B') : '#E5D8C0';
          ctx.fillRect(106, 68 - bar * 7, 10, 5);
        }
        // 노란 충전선 (점선)
        ctx.fillStyle = '#F5C23B';
        for (let px = 84; px < 102; px += 3) {
          if ((px + Math.floor(t * 10)) % 6 < 3) {
            ctx.fillRect(px, 73, 2, 2);
          }
        }
        // 둥둥 Zzz 도트
        const zOff = Math.floor(t * 4) % 8;
        ctx.fillStyle = '#4A3228';
        ctx.fillRect(72, 56 - zOff, 4, 1);
        ctx.fillRect(74, 57 - zOff, 1, 1);
        ctx.fillRect(73, 58 - zOff, 1, 1);
        ctx.fillRect(72, 59 - zOff, 4, 1);
        ctx.fillStyle = '#F5C23B';
        ctx.fillRect(79, 49 - zOff, 3, 1);
        ctx.fillRect(80, 50 - zOff, 1, 1);
        ctx.fillRect(79, 51 - zOff, 3, 1);
      } else if (isPoolScene && !isTapHappy) {
        // 수영장 튜브 타고 둥둥!
        bx = 71 + Math.round(Math.sin(t * 1.4) * 14);
        by = 67 + Math.round(Math.sin(t * 3.2) * 1.5);
        flipX = Math.cos(t * 1.4) < 0;
        drawSprite(ctx, BABY_SWIM, bx, by, BASE_PALETTE, flipX);
        drawSprite(ctx, HAT_GOGGLES, bx + 1, by + 2, BASE_PALETTE, flipX);

        // 올라오는 도트 물방울
        for (let i = 0; i < 6; i++) {
          const prog = (t * 0.75 + i * 0.17) % 1;
          const bubX = bx - 8 + i * 7;
          const bubY = Math.round(66 - prog * 28);
          ctx.fillStyle = '#4A96BD';
          ctx.fillRect(bubX, bubY, 3, 3);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bubX + 1, bubY + 1, 1, 1);
        }
      } else {
        // 서 있거나 걷거나 작업하는 SD 복쮸!
        if (scene === 'idle' && !isTapHappy) {
          // 방 안을 아장아장 자유롭게 산책!
          if (now > st.pauseUntil) {
            st.x += st.dir * 0.22;
            if (st.x > 102) {
              st.x = 102;
              st.dir = -1;
              st.pauseUntil = now + 1300;
            } else if (st.x < 44) {
              st.x = 44;
              st.dir = 1;
              st.pauseUntil = now + 1300;
            }
          }
          bx = Math.round(st.x);
          flipX = st.dir < 0;
        } else if (scene === 'hammer') {
          bx = 84;
          flipX = false;
        } else if (scene === 'bricks') {
          bx = 68 + Math.round(Math.sin(t * 2.2) * 8);
          flipX = false;
        } else {
          bx = 72;
          flipX = false;
        }

        // 탭했을 때 폴짝 점프!
        const hopY = isTapHappy ? -Math.round(Math.abs(Math.sin(t * 12)) * 5) : 0;

        // 발밑 픽셀 타원 그림자
        ctx.fillStyle = 'rgba(74, 50, 40, 0.24)';
        ctx.fillRect(bx + 3, by + 17, 10, 2);

        // 포즈 선택
        let sprite: readonly string[] = BABY_IDLE;
        if (isTapHappy) {
          sprite = BABY_HAPPY;
        } else if (scene === 'hammer' || scene === 'pipes' || scene === 'oilGate') {
          sprite = Math.floor(t * 4.5) % 2 === 0 ? BABY_WORK_RAISE : BABY_WORK_HIT;
        } else if (scene === 'kick' || scene === 'nightGym') {
          sprite = Math.floor(t * 4) % 2 === 0 ? BABY_KICK : BABY_IDLE;
        } else if (scene === 'feast' || scene === 'milkCafe' || scene === 'paint') {
          sprite = Math.floor(t * 3) % 2 === 0 ? BABY_HAPPY : BABY_IDLE;
        } else if (scene === 'idle') {
          if (now > st.pauseUntil) {
            sprite = Math.floor(t * 5.5) % 2 === 0 ? BABY_WALK_A : BABY_WALK_B;
          } else {
            // 3초마다 귀엽게 눈 깜빡임
            sprite = t % 3.2 > 3.0 ? BABY_BLINK : BABY_IDLE;
          }
        } else {
          sprite = Math.floor(t * 3) % 2 === 0 ? BABY_IDLE : BABY_WALK_A;
        }

        drawSprite(ctx, sprite, bx, by + hopY, BASE_PALETTE, flipX);
        drawHat(ctx, hat, bx, by + hopY, weekData.stage, scene, flipX);

        // 3) 증상별 생생한 도트 소품 & 애니메이션 오버레이!
        switch (scene) {
          case 'hammer': {
            const hitting = Math.floor(t * 4.5) % 2 === 1;
            if (hitting) {
              drawSprite(ctx, PROP_HAMMER_HIT, bx + 15, by + 9, BASE_PALETTE);
              drawSprite(ctx, PROP_STAR, bx + 23, by + 4, BASE_PALETTE);
              drawSprite(ctx, PROP_HEART, bx + 20, by - 4, BASE_PALETTE);
            } else {
              drawSprite(ctx, PROP_HAMMER_UP, bx + 13, by + 1, BASE_PALETTE);
            }
            // 두드리는 벽돌 타겟
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(108, 65, 16, 15);
            ctx.fillStyle = '#E68369';
            ctx.fillRect(109, 66, 14, 6);
            ctx.fillRect(109, 73, 14, 6);
            break;
          }

          case 'bricks': {
            // 수레에 벽돌 잔뜩 + 위에서 내려오는 도르래 벽돌
            const cartX = bx + 18;
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(cartX, 71, 20, 8);
            ctx.fillStyle = '#F5C23B';
            ctx.fillRect(cartX + 1, 72, 18, 5);
            ctx.fillStyle = '#E68369';
            ctx.fillRect(cartX + 3, 66, 7, 5);
            ctx.fillRect(cartX + 11, 66, 7, 5);
            ctx.fillRect(cartX + 7, 61, 7, 5);
            // 바퀴
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(cartX + 3, 78, 4, 3);
            ctx.fillRect(cartX + 13, 78, 4, 3);

            // 위쪽 도르래
            const liftY = 26 + Math.round(Math.sin(t * 2.5) * 6);
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(42, 10, 1, liftY - 10);
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(36, liftY, 13, 7);
            ctx.fillStyle = '#FF8E9B';
            ctx.fillRect(37, liftY + 1, 11, 5);
            break;
          }

          case 'inspector': {
            const shake = Math.floor(t * 6) % 2;
            drawSprite(ctx, PROP_NO_SIGN, bx + 15, by + 3 + shake, BASE_PALETTE);
            drawSprite(ctx, PROP_LEMON, 46, 56 + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            // 초록 냄새 구름 밀어내기
            const cloudX = 112 + Math.round(Math.sin(t * 4) * 3);
            ctx.fillStyle = '#89C98E';
            ctx.fillRect(cloudX, 52, 10, 5);
            ctx.fillRect(cloudX + 2, 49, 6, 3);
            break;
          }

          case 'radar': {
            // 헬멧 위 미니 안테나 + 퍼지는 민트 레이더 링
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(bx + 7, by - 9, 2, 5);
            ctx.fillStyle = '#FF7E79';
            ctx.fillRect(bx + 6, by - 11, 4, 2);

            const ring = Math.floor(t * 14) % 16;
            ctx.strokeStyle = '#6ED4B5';
            ctx.lineWidth = 1;
            ctx.strokeRect(bx + 8 - ring, by - 10 - Math.floor(ring / 2), ring * 2, ring);
            break;
          }

          case 'milkCafe': {
            const bob = Math.round(Math.sin(t * 3.2) * 2);
            drawSprite(ctx, PROP_MILK_BOTTLE, bx + 20, by - 8 + bob, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, bx - 12, by - 4 - bob, BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, bx + 5, by - 14 + bob, BASE_PALETTE);
            break;
          }

          case 'pipes': {
            // 벽면 민트 급수 파이프 + 떨어지는 물방울
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(102, 48, 22, 6);
            ctx.fillRect(102, 48, 6, 12);
            ctx.fillStyle = '#6ED4B5';
            ctx.fillRect(103, 49, 20, 4);
            ctx.fillRect(103, 49, 4, 10);

            const dropY = 61 + (Math.floor(t * 22) % 16);
            ctx.fillStyle = '#4A96BD';
            ctx.fillRect(104, dropY, 3, 4);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(105, dropY + 1, 1, 1);
            break;
          }

          case 'boiler': {
            drawSprite(ctx, PROP_THERMOMETER, 104, 56, BASE_PALETTE);
            // 모락모락 따뜻한 김 픽셀
            const steam = Math.floor(t * 8) % 10;
            ctx.fillStyle = '#FFF6E3';
            ctx.fillRect(48, 64 - steam, 3, 3);
            ctx.fillRect(54, 68 - steam, 2, 2);
            ctx.fillRect(98, 62 - steam, 2, 2);
            break;
          }

          case 'fan': {
            // 빙글빙글 도트 바람개비
            const fx = 108;
            const fy = 60;
            const phase = Math.floor(t * 5) % 2;
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(fx, fy, 2, 16);
            ctx.fillStyle = phase === 0 ? '#6ED4B5' : '#F5C23B';
            ctx.fillRect(fx - 5, fy - 2, 12, 4);
            ctx.fillStyle = phase === 0 ? '#F5C23B' : '#6ED4B5';
            ctx.fillRect(fx - 1, fy - 6, 4, 12);
            break;
          }

          case 'paint': {
            // 파스텔 도트 무지개 아치 + 하트
            const cols = ['#FF8E9B', '#F5C23B', '#6ED4B5'];
            cols.forEach((c, idx) => {
              ctx.fillStyle = c;
              const r = 24 - idx * 3;
              for (let a = 0; a <= 18; a++) {
                const rad = (a / 18) * Math.PI;
                const px = Math.round(80 + Math.cos(rad) * r);
                const py = Math.round(60 - Math.sin(rad) * (r * 0.75));
                ctx.fillRect(px, py, 2, 2);
              }
            });
            drawSprite(ctx, PROP_HEART, 46, 46 + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, 106, 48 - Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            break;
          }

          case 'expandWall': {
            const push = Math.round(Math.sin(t * 4) * 3);
            ctx.fillStyle = '#F5C23B';
            ctx.fillRect(46 - push, 66, 12, 3);
            ctx.fillRect(44 - push, 64, 3, 7);
            ctx.fillRect(102 + push, 66, 12, 3);
            ctx.fillRect(113 + push, 64, 3, 7);
            break;
          }

          case 'feast': {
            const bob = Math.round(Math.sin(t * 3.5) * 2);
            drawSprite(ctx, PROP_DONUT, 102, 52 + bob, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, 48, 52 - bob, BASE_PALETTE);
            break;
          }

          case 'bloodBoost': {
            const shift = Math.floor(t * 28) % 60;
            drawSprite(ctx, PROP_HEART, 46 + shift, 44, BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, 106 - shift, 52, BASE_PALETTE);
            break;
          }

          case 'elevator': {
            const sy = Math.round(Math.sin(t * 3) * 3);
            drawSprite(ctx, PROP_STAR, bx - 6, by - 10 + sy, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, bx + 16, by - 10 - sy, BASE_PALETTE);
            break;
          }

          case 'ramShare': {
            // 점선 데이터 블록 전송
            const dOff = Math.floor(t * 14) % 12;
            for (let dx = 42; dx < 114; dx += 12) {
              ctx.fillStyle = '#6ED4B5';
              ctx.fillRect(dx + dOff - 6, 46, 4, 4);
            }
            break;
          }

          case 'wallpaper': {
            const ry = 44 + Math.round(Math.sin(t * 4) * 8);
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(106, ry, 14, 6);
            ctx.fillStyle = '#6ED4B5';
            ctx.fillRect(107, ry + 1, 12, 4);
            ctx.fillStyle = '#4A3228';
            ctx.fillRect(112, ry + 6, 2, 12);
            drawSprite(ctx, PROP_STAR, 98, ry - 4, BASE_PALETTE);
            break;
          }

          case 'kick': {
            const kicking = Math.floor(t * 4) % 2 === 0;
            if (kicking) {
              drawSprite(ctx, PROP_STAR, bx + 19, by + 7, BASE_PALETTE);
              drawSprite(ctx, PROP_STAR, bx + 25, by + 2, BASE_PALETTE);
            }
            break;
          }

          case 'boxes': {
            drawSprite(ctx, PROP_BOX, 102, 71, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, 104, 63, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, 101, 55, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, 42, 71, BASE_PALETTE);
            break;
          }

          case 'breathe': {
            const rad = 14 + Math.round(Math.sin(t * 1.8) * 5);
            ctx.strokeStyle = '#6ED4B5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(80, 68, rad, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }

          case 'oilGate': {
            const drop = Math.floor(t * 14) % 12;
            ctx.fillStyle = '#F5C23B';
            ctx.fillRect(108, 66 + drop, 2, 3);
            drawSprite(ctx, PROP_STAR, 104, 58, BASE_PALETTE);
            break;
          }

          case 'massage': {
            drawSprite(ctx, PROP_SIREN, 104, 56, BASE_PALETTE);
            if (Math.floor(t * 6) % 2 === 0) {
              ctx.fillStyle = 'rgba(255, 126, 121, 0.35)';
              ctx.fillRect(100, 52, 16, 12);
            }
            break;
          }

          case 'nightGym': {
            const noteY = Math.round(Math.sin(t * 4) * 3);
            drawSprite(ctx, PROP_STAR, 44, 44 + noteY, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, 110, 46 - noteY, BASE_PALETTE);
            break;
          }

          case 'rehearsal': {
            drawSprite(ctx, PROP_SUITCASE, 100, 69, BASE_PALETTE);
            const blink = Math.floor(t * 5) % 2 === 0;
            ctx.fillStyle = blink ? '#FF7E79' : '#F5C23B';
            ctx.fillRect(105, 62, 4, 4);
            break;
          }

          default:
            break;
        }
      }

      // 4) 탭했을 때 떠오르는 도트 하트들
      st.hearts = st.hearts.filter((h) => now - h.bornAt < 950);
      st.hearts.forEach((h) => {
        const age = (now - h.bornAt) / 950;
        drawSprite(ctx, PROP_HEART, h.x - 3, h.y - Math.round(age * 18), BASE_PALETTE);
      });
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [weekData.stage, scene]);

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.round(((e.clientX - rect.left) / rect.width) * PIXEL_W);
    const py = Math.round(((e.clientY - rect.top) / rect.height) * PIXEL_H);

    const now = performance.now();
    animStateRef.current.happyUntil = now + 1100;
    animStateRef.current.hearts.push({ x: px, y: py, bornAt: now });

    const pool = TOUCH_SPEECHES_BY_TRIMESTER[weekData.trimester];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setTouchSpeech(picked);
    onTapBokjjyu();
  };

  const activeSpeech = touchSpeech ?? speech;

  return (
    <div className="pixel-stage-frame">
      {/* 게임 상단 미니 상태 HUD */}
      <div className="pixel-hud-bar">
        <span className="pixel-hud-pill">{displayBadge}</span>
        <span className="pixel-hud-meta">
          {weekData.sizeFruit} ({weekData.sizeMeasure})
        </span>
      </div>

      {/* 16비트 도트 캔버스 (클릭 시 복쮸 폴짝!) */}
      <div
        className="pixel-canvas-wrap"
        onClick={handleStageTap}
        role="button"
        tabIndex={0}
        aria-label="복쮸의 뱃속 하우스 (터치하면 복쮸가 반갑게 폴짝 뛰어요)"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onTapBokjjyu();
          }
        }}
      >
        <canvas
          ref={canvasRef}
          width={PIXEL_W}
          height={PIXEL_H}
          className="pixel-canvas"
        />

        {/* 방 우측 하단 도트 액션 태그 */}
        <span className="pixel-action-tag">{annotation}</span>
      </div>

      {/* 클래식 16비트 RPG 대화창 */}
      <div className="rpg-dialog-box">
        <div className="rpg-dialog-head">
          <span className="rpg-nameplate">복쮸</span>
          <span className="rpg-stage-label">
            LV.{weekData.stage} {weekData.stageName}
          </span>
        </div>
        <p className="rpg-dialog-text">
          “{activeSpeech}”
          <span className="rpg-cursor" aria-hidden="true">
            ▼
          </span>
        </p>
      </div>
    </div>
  );
};
