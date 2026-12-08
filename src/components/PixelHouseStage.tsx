import React, { useEffect, useRef, useState } from 'react';
import type { DoodleScene, WeekData } from '../types';
import { TOUCH_SPEECHES_BY_TRIMESTER } from '../data/weeks';
import { PIXEL_H, PIXEL_W, drawPixelRoom } from '../pixel/rooms';
import {
  BabyPose,
  drawHiResBaby,
  getIntegerGrowthMetrics,
  getMoodForScene,
} from '../pixel/babyHiRes';
import { BabyPortraitCanvas } from './BabyPortraitCanvas';
import {
  BASE_PALETTE,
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
  const [tapHappyFlag, setTapHappyFlag] = useState(false);

  // 아기 자율 산책 + 탭 점프 상태
  const animStateRef = useRef({
    x: 64,
    dir: 1 as 1 | -1,
    pauseUntil: 0,
    happyUntil: 0,
    hearts: [] as PixelHeartPop[],
  });

  useEffect(() => {
    setTouchSpeech(null);
    setTapHappyFlag(false);
    animStateRef.current.x = 64;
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

      // 1) 6단계 진화하는 16비트 픽셀 방
      drawPixelRoom(ctx, weekData.stage, t, isNight);

      // 방 왼쪽 벽에 '복쮸 성장 눈금표' 표시 (주차에 따라 게이지가 쑥쑥 올라감!)
      const growthRatio = Math.max(0.08, Math.min(1, (weekData.week - 4) / 36));
      ctx.fillStyle = '#4A2F24';
      ctx.fillRect(4, 22, 6, 36);
      ctx.fillStyle = '#FFF7E6';
      ctx.fillRect(5, 23, 4, 34);
      const fillH = Math.max(3, Math.round(growthRatio * 32));
      ctx.fillStyle = '#FF8A7A';
      ctx.fillRect(6, 56 - fillH, 2, fillH);
      // 눈금선
      ctx.fillStyle = '#C9B190';
      for (let gy = 27; gy <= 52; gy += 6) {
        ctx.fillRect(5, gy, 2, 1);
      }

      // 중기 수영장 외 단계에서 '뽀글 태동' 클릭 시 미니 튜브 수영장
      if (scene === 'bubbles' && weekData.stage !== 4) {
        ctx.fillStyle = '#52B8B0';
        ctx.fillRect(28, 76, 104, 22);
        ctx.fillStyle = '#7CE6DA';
        ctx.fillRect(30, 78, 100, 18);
        const ws = Math.floor(t * 8) % 12;
        ctx.fillStyle = '#C9FAF3';
        for (let wx = 34; wx < 122; wx += 14) {
          ctx.fillRect(wx + (ws % 6), 83, 5, 1);
        }
      }

      // 2) 큼직하고 칼같이 선명한 정수 픽셀 아기 복쮸 위치 & 포즈 계산
      const isTapHappy = now < st.happyUntil;
      const mood = getMoodForScene(scene, isTapHappy);
      const blink = t % 3.4 > 3.22;
      const growth = getIntegerGrowthMetrics(weekData.stage);

      let bx = 64;
      // footY = 발바닥이 바닥에 닿는 고정 정수 좌표 (성장할수록 발을 디딘 채 위로 쑥쑥!)
      const footY = isPoolScene ? 91 : 88;
      const by = footY - (35 + growth.torsoExtraH + growth.legExtraH);
      let flipX = false;

      if (isPoolScene && !isTapHappy) {
        // 튜브 타고 둥둥 수영!
        bx = 64 + Math.round(Math.sin(t * 1.4) * 14);
        const swimFootY = footY + Math.round(Math.sin(t * 3.2) * 2);
        flipX = Math.cos(t * 1.4) < 0;
        drawHiResBaby(ctx, bx, swimFootY, weekData.week, weekData.stage, scene, 'swim', mood, blink, flipX);

        for (let i = 0; i < 6; i++) {
          const prog = (t * 0.75 + i * 0.17) % 1;
          const bubX = bx - 4 + i * 8;
          const bubY = Math.round(62 - prog * 30);
          ctx.fillStyle = '#4A96BD';
          ctx.fillRect(bubX, bubY, 3, 3);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bubX + 1, bubY + 1, 1, 1);
        }
      } else {
        if (scene === 'idle' && !isTapHappy) {
          // 방 안을 아장아장 자유롭게 산책!
          if (now > st.pauseUntil) {
            st.x += st.dir * 0.24;
            if (st.x > 92) {
              st.x = 92;
              st.dir = -1;
              st.pauseUntil = now + 1400;
            } else if (st.x < 34) {
              st.x = 34;
              st.dir = 1;
              st.pauseUntil = now + 1400;
            }
          }
          bx = Math.round(st.x);
          flipX = st.dir < 0;
        } else if (scene === 'hammer') {
          bx = 70;
          flipX = false;
        } else if (scene === 'battery') {
          bx = 58;
          flipX = false;
        } else if (scene === 'bricks') {
          bx = 56 + Math.round(Math.sin(t * 2.2) * 7);
          flipX = false;
        } else {
          bx = 64;
          flipX = false;
        }

        const hopY = isTapHappy ? -Math.round(Math.abs(Math.sin(t * 12)) * 6) : 0;

        // 바닥 픽셀 타원 그림자 (정수 폭!)
        ctx.fillStyle = 'rgba(54, 31, 23, 0.24)';
        ctx.fillRect(bx + 16 - Math.round(growth.shadowW / 2), footY - 1, growth.shadowW, 3);

        // 포즈 결정
        let pose: BabyPose = 'idle';
        if (isTapHappy) {
          pose = 'happy';
        } else if (
          scene === 'hammer' ||
          scene === 'battery' ||
          scene === 'pipes' ||
          scene === 'oilGate'
        ) {
          pose = Math.floor(t * 4.5) % 2 === 0 ? 'workUp' : 'workHit';
        } else if (scene === 'kick' || scene === 'nightGym') {
          pose = Math.floor(t * 4) % 2 === 0 ? 'kick' : 'idle';
        } else if (scene === 'feast' || scene === 'milkCafe' || scene === 'paint') {
          pose = Math.floor(t * 3) % 2 === 0 ? 'happy' : 'idle';
        } else if (scene === 'idle') {
          if (now > st.pauseUntil) {
            pose = Math.floor(t * 5.2) % 2 === 0 ? 'walkA' : 'walkB';
          } else {
            pose = 'idle';
          }
        } else {
          pose = Math.floor(t * 3) % 2 === 0 ? 'idle' : 'walkA';
        }

        drawHiResBaby(
          ctx,
          bx,
          footY + hopY,
          weekData.week,
          weekData.stage,
          scene,
          pose,
          mood,
          blink,
          flipX
        );

        // 3) 증상별 생생한 도트 소품 & 애니메이션!
        switch (scene) {
          case 'battery': {
            // 왼쪽: 엄마 배터리 (전력을 보내며 눈금이 깜빡깜빡)
            const drainPhase = Math.floor(t * 3) % 3;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(16, 52, 18, 28);
            ctx.fillRect(21, 49, 8, 3);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(18, 54, 14, 24);
            for (let bar = 0; bar < 3; bar++) {
              ctx.fillStyle = bar <= 2 - drainPhase ? '#F7C63E' : '#E6D5B8';
              ctx.fillRect(20, 71 - bar * 7, 10, 5);
            }
            // 번개 ⚡ 마크 (배터리 위)
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(25, 39, 3, 2);
            ctx.fillRect(23, 41, 4, 2);
            ctx.fillRect(25, 43, 3, 2);
            ctx.fillRect(24, 45, 2, 2);

            // 바닥을 지나 크레인으로 흐르는 노란 전력선!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(34, 76, 86, 4);
            ctx.fillStyle = '#C98E14';
            ctx.fillRect(34, 77, 86, 2);
            // 전류를 타고 오른쪽 크레인으로 쌩쌩 이동하는 빛 펄스!
            const sparkX = 36 + (Math.floor(t * 48) % 80);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(sparkX, 77, 6, 2);

            // 복쮸 앞 조종 레버 콘솔 (팔 움직임에 맞춰 레버가 딸깍딸깍!)
            const leverTilt = Math.floor(t * 4.5) % 2 === 0 ? -2 : 2;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(92, 72, 12, 15);
            ctx.fillStyle = '#7C746B';
            ctx.fillRect(93, 73, 10, 13);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(97 + leverTilt, 65, 2, 7);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(96 + leverTilt, 63, 4, 3);

            // 오른쪽: 풀가동 중인 노란 미니 크레인!
            // 크레인 기둥 (타워)
            ctx.fillStyle = '#361F17';
            ctx.fillRect(126, 26, 12, 62);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(127, 27, 10, 60);
            // 트러스 구멍 무늬
            ctx.fillStyle = '#361F17';
            for (let ty = 32; ty < 82; ty += 10) {
              ctx.fillRect(129, ty, 6, 5);
              ctx.fillStyle = '#D19110';
              ctx.fillRect(130, ty + 1, 4, 3);
              ctx.fillStyle = '#361F17';
            }
            // 크레인 붐 (가로 팔)
            ctx.fillStyle = '#361F17';
            ctx.fillRect(96, 22, 46, 7);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(97, 23, 44, 5);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(98, 23, 42, 1);

            // 위아래로 씩씩하게 들리는 크레인 와이어 & 하트 벽돌!
            const liftY = 38 + Math.round(Math.sin(t * 3.2) * 8);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 29, 2, liftY - 29);
            // 갈고리 + 벽돌
            ctx.fillStyle = '#361F17';
            ctx.fillRect(101, liftY, 16, 9);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(102, liftY + 1, 14, 7);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(107, liftY + 3, 4, 3);

            // 풀가동 반짝 별!
            if (Math.floor(t * 5) % 2 === 0) {
              drawSprite(ctx, PROP_STAR, 98, 13, BASE_PALETTE);
            }
            break;
          }

          case 'hammer': {
            const hitting = Math.floor(t * 4.5) % 2 === 1;
            if (hitting) {
              drawSprite(ctx, PROP_HAMMER_HIT, bx + 29, by + 20, BASE_PALETTE);
              drawSprite(ctx, PROP_STAR, bx + 38, by + 13, BASE_PALETTE);
              drawSprite(ctx, PROP_HEART, bx + 35, by + 4, BASE_PALETTE);
            } else {
              drawSprite(ctx, PROP_HAMMER_UP, bx + 26, by + 9, BASE_PALETTE);
            }
            // 두드리는 벽돌 타겟
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(114, 68, 18, 19);
            ctx.fillStyle = '#E68369';
            ctx.fillRect(115, 69, 16, 8);
            ctx.fillRect(115, 78, 16, 8);
            break;
          }

          case 'bricks': {
            const cartX = bx + 32;
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(cartX, 75, 22, 9);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(cartX + 1, 76, 20, 6);
            ctx.fillStyle = '#E68369';
            ctx.fillRect(cartX + 3, 70, 8, 5);
            ctx.fillRect(cartX + 12, 70, 8, 5);
            ctx.fillRect(cartX + 7, 65, 8, 5);
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(cartX + 3, 83, 4, 3);
            ctx.fillRect(cartX + 15, 83, 4, 3);

            const liftY = 24 + Math.round(Math.sin(t * 2.5) * 6);
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(36, 10, 1, liftY - 10);
            ctx.fillRect(30, liftY, 13, 7);
            ctx.fillStyle = '#FF8E9B';
            ctx.fillRect(31, liftY + 1, 11, 5);
            break;
          }

          case 'inspector': {
            const shake = Math.floor(t * 6) % 2;
            drawSprite(ctx, PROP_NO_SIGN, bx + 30, by + 13 + shake, BASE_PALETTE);
            drawSprite(ctx, PROP_LEMON, 34, 54 + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            const cloudX = 118 + Math.round(Math.sin(t * 4) * 3);
            ctx.fillStyle = '#89C98E';
            ctx.fillRect(cloudX, 50, 11, 5);
            ctx.fillRect(cloudX + 2, 47, 7, 3);
            break;
          }

          case 'radar': {
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(bx + 15, by - 10, 2, 6);
            ctx.fillStyle = '#FF7E79';
            ctx.fillRect(bx + 14, by - 12, 4, 2);

            const ring = Math.floor(t * 16) % 20;
            ctx.strokeStyle = '#6ED4B5';
            ctx.lineWidth = 1;
            ctx.strokeRect(bx + 16 - ring, by - 11 - Math.floor(ring / 2), ring * 2, ring);
            break;
          }

          case 'milkCafe': {
            const bob = Math.round(Math.sin(t * 3.2) * 2);
            drawSprite(ctx, PROP_MILK_BOTTLE, bx + 35, by + 2 + bob, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, bx - 14, by + 4 - bob, BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, bx + 13, by - 11 + bob, BASE_PALETTE);
            break;
          }

          case 'pipes': {
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(108, 48, 22, 6);
            ctx.fillRect(108, 48, 6, 12);
            ctx.fillStyle = '#6ED4B5';
            ctx.fillRect(109, 49, 20, 4);
            ctx.fillRect(109, 49, 4, 10);

            const dropY = 61 + (Math.floor(t * 22) % 18);
            ctx.fillStyle = '#4A96BD';
            ctx.fillRect(110, dropY, 3, 4);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(111, dropY + 1, 1, 1);
            break;
          }

          case 'boiler': {
            drawSprite(ctx, PROP_THERMOMETER, 110, 56, BASE_PALETTE);
            const steam = Math.floor(t * 8) % 12;
            ctx.fillStyle = '#FFF6E3';
            ctx.fillRect(36, 66 - steam, 3, 3);
            ctx.fillRect(42, 70 - steam, 2, 2);
            ctx.fillRect(104, 64 - steam, 2, 2);
            break;
          }

          case 'fan': {
            const fx = 116;
            const fy = 60;
            const phase = Math.floor(t * 5) % 2;
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(fx, fy, 2, 18);
            ctx.fillStyle = phase === 0 ? '#6ED4B5' : '#F7C63E';
            ctx.fillRect(fx - 6, fy - 2, 14, 4);
            ctx.fillStyle = phase === 0 ? '#F7C63E' : '#6ED4B5';
            ctx.fillRect(fx - 1, fy - 7, 4, 14);
            break;
          }

          case 'paint': {
            const cols = ['#FF8E9B', '#F7C63E', '#6ED4B5'];
            cols.forEach((c, idx) => {
              ctx.fillStyle = c;
              const rad = 32 - idx * 3;
              for (let a = 0; a <= 22; a++) {
                const ang = (a / 22) * Math.PI;
                const px = Math.round(80 + Math.cos(ang) * rad);
                const py = Math.round(62 - Math.sin(ang) * (rad * 0.72));
                ctx.fillRect(px, py, 2, 2);
              }
            });
            drawSprite(ctx, PROP_HEART, 34, 46 + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, 118, 48 - Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            break;
          }

          case 'expandWall': {
            const push = Math.round(Math.sin(t * 4) * 3);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(36 - push, 68, 12, 3);
            ctx.fillRect(34 - push, 66, 3, 7);
            ctx.fillRect(112 + push, 68, 12, 3);
            ctx.fillRect(123 + push, 66, 3, 7);
            break;
          }

          case 'feast': {
            const bob = Math.round(Math.sin(t * 3.5) * 2);
            drawSprite(ctx, PROP_DONUT, 110, 52 + bob, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, 38, 52 - bob, BASE_PALETTE);
            break;
          }

          case 'bloodBoost': {
            const shift = Math.floor(t * 28) % 68;
            drawSprite(ctx, PROP_HEART, 38 + shift, 40, BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, 114 - shift, 48, BASE_PALETTE);
            break;
          }

          case 'elevator': {
            const sy = Math.round(Math.sin(t * 3) * 3);
            drawSprite(ctx, PROP_STAR, bx - 10, by - 4 + sy, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, bx + 34, by - 4 - sy, BASE_PALETTE);
            break;
          }

          case 'ramShare': {
            const dOff = Math.floor(t * 14) % 12;
            for (let dx = 34; dx < 122; dx += 12) {
              ctx.fillStyle = '#6ED4B5';
              ctx.fillRect(dx + dOff - 6, 40, 4, 4);
            }
            break;
          }

          case 'wallpaper': {
            const ry = 42 + Math.round(Math.sin(t * 4) * 8);
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(112, ry, 14, 6);
            ctx.fillStyle = '#6ED4B5';
            ctx.fillRect(113, ry + 1, 12, 4);
            ctx.fillStyle = '#4A2F24';
            ctx.fillRect(118, ry + 6, 2, 12);
            drawSprite(ctx, PROP_STAR, 104, ry - 4, BASE_PALETTE);
            break;
          }

          case 'kick': {
            const kicking = Math.floor(t * 4) % 2 === 0;
            if (kicking) {
              drawSprite(ctx, PROP_STAR, bx + 33, by + 18, BASE_PALETTE);
              drawSprite(ctx, PROP_STAR, bx + 40, by + 11, BASE_PALETTE);
            }
            break;
          }

          case 'boxes': {
            drawSprite(ctx, PROP_BOX, 108, 76, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, 110, 68, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, 107, 60, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, 34, 76, BASE_PALETTE);
            break;
          }

          case 'breathe': {
            const rad = 22 + Math.round(Math.sin(t * 1.8) * 6);
            ctx.strokeStyle = '#6ED4B5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(80, 68, rad, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }

          case 'oilGate': {
            const drop = Math.floor(t * 14) % 12;
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(114, 68 + drop, 2, 3);
            drawSprite(ctx, PROP_STAR, 110, 60, BASE_PALETTE);
            break;
          }

          case 'massage': {
            drawSprite(ctx, PROP_SIREN, 112, 56, BASE_PALETTE);
            if (Math.floor(t * 6) % 2 === 0) {
              ctx.fillStyle = 'rgba(255, 126, 121, 0.35)';
              ctx.fillRect(108, 52, 16, 12);
            }
            break;
          }

          case 'nightGym': {
            const noteY = Math.round(Math.sin(t * 4) * 3);
            drawSprite(ctx, PROP_STAR, 34, 42 + noteY, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, 118, 44 - noteY, BASE_PALETTE);
            break;
          }

          case 'rehearsal': {
            drawSprite(ctx, PROP_SUITCASE, 106, 74, BASE_PALETTE);
            const blinkLight = Math.floor(t * 5) % 2 === 0;
            ctx.fillStyle = blinkLight ? '#FF7E79' : '#F7C63E';
            ctx.fillRect(111, 66, 4, 4);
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
  }, [weekData.week, weekData.stage, scene]);

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.round(((e.clientX - rect.left) / rect.width) * PIXEL_W);
    const py = Math.round(((e.clientY - rect.top) / rect.height) * PIXEL_H);

    const now = performance.now();
    animStateRef.current.happyUntil = now + 1300;
    animStateRef.current.hearts.push({ x: px, y: py, bornAt: now });
    setTapHappyFlag(true);
    window.setTimeout(() => setTapHappyFlag(false), 1300);

    const pool = TOUCH_SPEECHES_BY_TRIMESTER[weekData.trimester];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setTouchSpeech(picked);
    onTapBokjjyu();
  };

  const activeSpeech = touchSpeech ?? speech;
  const currentMood = getMoodForScene(scene, tapHappyFlag);

  return (
    <div className="pixel-stage-frame">
      {/* 게임 상단 미니 상태 HUD */}
      <div className="pixel-hud-bar">
        <span className="pixel-hud-pill">{displayBadge}</span>
        <span className="pixel-hud-meta">
          {weekData.sizeFruit} ({weekData.sizeMeasure})
        </span>
      </div>

      {/* 16비트 도트 캔버스 */}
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

        <span className="pixel-action-tag">{annotation}</span>
      </div>

      {/* 스타듀밸리식 48x48 표정 초상화 + RPG 대화창 */}
      <div className="rpg-dialog-box rpg-dialog-with-portrait">
        <BabyPortraitCanvas
          stage={weekData.stage}
          scene={scene}
          mood={currentMood}
          speechKey={`${sceneKey}-${activeSpeech}`}
        />

        <div className="rpg-dialog-body">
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
    </div>
  );
};
