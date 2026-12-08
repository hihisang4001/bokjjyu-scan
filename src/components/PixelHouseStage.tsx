import React, { useEffect, useRef, useState } from 'react';
import type { DoodleScene, WeekData } from '../types';
import { TOUCH_SPEECHES_BY_STAGE } from '../data/weeks';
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
  PROP_CLOCK,
  PROP_DONUT,
  PROP_HAMMER_HIT,
  PROP_HAMMER_UP,
  PROP_HEART,
  PROP_HEATER,
  PROP_LEMON,
  PROP_MILK_BOTTLE,
  PROP_NOTE,
  PROP_NO_SIGN,
  PROP_OILCAN,
  PROP_QUESTION,
  PROP_SIREN,
  PROP_STAR,
  PROP_SUITCASE,
  PROP_THERMOMETER,
  PROP_WRENCH,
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

// 100% 정수 픽셀 원 테두리 (안티앨리어싱 블러 제로!)
function drawPixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.fillStyle = color;
  const steps = Math.max(24, radius * 4);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * radius);
    const py = Math.round(cy + Math.sin(a) * radius);
    ctx.fillRect(px, py, 2, 2);
  }
}

// 100% 정수 픽셀 사각 링 (strokeRect 블러 대체!)
function drawPixelRectOutline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  if (rw < 2 || rh < 2) return;
  ctx.fillStyle = color;
  ctx.fillRect(rx, ry, rw, 1);
  ctx.fillRect(rx, ry + rh - 1, rw, 1);
  ctx.fillRect(rx, ry, 1, rh);
  ctx.fillRect(rx + rw - 1, ry, 1, rh);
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
  const happyTimerRef = useRef<number | null>(null);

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
    if (happyTimerRef.current) {
      window.clearTimeout(happyTimerRef.current);
      happyTimerRef.current = null;
    }
    animStateRef.current.x = 64;
    animStateRef.current.happyUntil = 0;
  }, [sceneKey]);

  useEffect(() => {
    return () => {
      if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
    };
  }, []);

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
      // 4단계 수영장에서도 증상을 누르면 모든 증상 연출이 정상 재생되도록 분리!
      const isSwimPose = (weekData.stage === 4 && scene === 'idle') || scene === 'bubbles';

      // 1) 6단계 진화하는 16비트 픽셀 방
      drawPixelRoom(ctx, weekData.stage, t, isNight);

      // 왼쪽 벽 성장 눈금표 (x=5..10, 1단계 기둥 x=0..3과 완전 분리!)
      const growthRatio = Math.max(0.08, Math.min(1, (weekData.week - 4) / 36));
      ctx.fillStyle = '#361F17';
      ctx.fillRect(5, 22, 6, 36);
      ctx.fillStyle = '#FFF7E6';
      ctx.fillRect(6, 23, 4, 34);
      const fillH = Math.max(3, Math.round(growthRatio * 32));
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(7, 56 - fillH, 2, fillH);
      ctx.fillStyle = '#C9B190';
      for (let gy = 27; gy <= 52; gy += 6) {
        ctx.fillRect(6, gy, 2, 1);
      }

      // 4단계 수영장에서 증상 버튼을 눌렀을 때: 아기가 안전하게 올라서서 연기할 목재 부유 데크!
      if (weekData.stage === 4 && !isSwimPose) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(22, 81, 116, 13);
        ctx.fillStyle = '#D9A773';
        ctx.fillRect(23, 82, 114, 9);
        ctx.fillStyle = '#B88452';
        ctx.fillRect(23, 89, 114, 2);
        ctx.fillStyle = '#FFF2D6';
        ctx.fillRect(25, 83, 110, 1);
      }

      // 비4단계에서 '뽀글 태동' 클릭 시 미니 튜브 수영장
      if (scene === 'bubbles' && weekData.stage !== 4) {
        ctx.fillStyle = '#52B8B0';
        ctx.fillRect(26, 76, 108, 22);
        ctx.fillStyle = '#7CE6DA';
        ctx.fillRect(28, 78, 104, 18);
        const ws = Math.floor(t * 8) % 12;
        ctx.fillStyle = '#C9FAF3';
        for (let wx = 32; wx < 126; wx += 14) {
          ctx.fillRect(wx + (ws % 6), 83, 5, 1);
        }
      }

      // 2) 아기 위치·포즈·감정 계산
      const isTapHappy = now < st.happyUntil;
      const mood = getMoodForScene(scene, isTapHappy);
      const blink = t % 3.4 > 3.22;
      const growth = getIntegerGrowthMetrics(weekData.stage);

      let bx = 64;
      const footY = isSwimPose ? 91 : 88;
      const hopY = isTapHappy ? -Math.round(Math.abs(Math.sin(t * 12)) * 6) : 0;
      const by = footY - (35 + growth.torsoExtraH + growth.legExtraH);
      const activeBy = by + hopY;
      let flipX = false;

      // ===== [A] 튜브 수영 포즈 (4단계 기본 Idle 또는 뽀글 태동) =====
      if (isSwimPose) {
        bx = 64 + Math.round(Math.sin(t * 1.4) * 14);
        const swimFootY = footY + Math.round(Math.sin(t * 3.2) * 2) + (isTapHappy ? hopY : 0);
        flipX = Math.cos(t * 1.4) < 0;

        drawHiResBaby(
          ctx,
          bx,
          swimFootY,
          weekData.stage,
          scene,
          'swim',
          mood,
          blink,
          flipX
        );

        // 올라오는 도트 물방울 (탭 시 물보라 추가!)
        for (let i = 0; i < 6; i++) {
          const prog = (t * 0.75 + i * 0.17) % 1;
          const bubX = bx - 2 + i * 7;
          const bubY = Math.round(62 - prog * 28);
          ctx.fillStyle = '#4A96BD';
          ctx.fillRect(bubX, bubY, 3, 3);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bubX + 1, bubY + 1, 1, 1);
        }
        if (isTapHappy) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bx - 3, footY - 4, 3, 2);
          ctx.fillRect(bx + 32, footY - 4, 3, 2);
        }
      } else if (scene === 'sleep') {
        // ===== [B] 중·후기 '졸음 폭탄' 꿀잠 낮잠 전용 포즈! =====
        bx = 58;
        ctx.fillStyle = 'rgba(54, 31, 23, 0.22)';
        ctx.fillRect(bx + 1, footY - 2, 30, 4);
        drawHiResBaby(
          ctx,
          bx,
          footY,
          weekData.stage,
          scene,
          'sleep',
          'sleepy',
          true,
          false
        );

        // 둥둥 Zzz 도트 + 충전 하트 배터리
        const zOff = Math.floor(t * 4) % 9;
        ctx.fillStyle = '#361F17';
        ctx.fillRect(68, 52 - zOff, 5, 1);
        ctx.fillRect(71, 53 - zOff, 1, 1);
        ctx.fillRect(70, 54 - zOff, 1, 1);
        ctx.fillRect(68, 55 - zOff, 5, 1);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(77, 44 - zOff, 4, 1);
        ctx.fillRect(79, 45 - zOff, 1, 1);
        ctx.fillRect(77, 46 - zOff, 4, 1);

        const chargeBar = Math.floor(t * 2.5) % 4;
        ctx.fillStyle = '#361F17';
        ctx.fillRect(102, 54, 16, 24);
        ctx.fillRect(107, 51, 6, 3);
        ctx.fillStyle = '#FFF8EA';
        ctx.fillRect(104, 56, 12, 20);
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = b <= chargeBar ? '#66D1B0' : '#E6D5B8';
          ctx.fillRect(106, 69 - b * 6, 8, 4);
        }
      } else {
        // ===== [C] 서 있거나 걷거나 작업하는 복쮸 =====
        if (scene === 'idle' && !isTapHappy) {
          // 6단계는 캐리어(x=108)와 안 겹치게 산책 우측 한계를 72로 제한!
          const minX = 38;
          const maxX = weekData.stage === 6 ? 72 : 88;
          if (now > st.pauseUntil) {
            st.x += st.dir * 0.24;
            if (st.x > maxX) {
              st.x = maxX;
              st.dir = -1;
              st.pauseUntil = now + 1400;
            } else if (st.x < minX) {
              st.x = minX;
              st.dir = 1;
              st.pauseUntil = now + 1400;
            }
          }
          bx = Math.round(st.x);
          flipX = st.dir < 0;
        } else if (scene === 'hammer') {
          bx = 70;
        } else if (scene === 'battery') {
          bx = 64; // 오른손이 레버(x=95)에 딱 닿는 위치!
        } else if (scene === 'pipes' || scene === 'oilGate' || scene === 'wallpaper') {
          bx = 74; // 파이프/문틀/롤러에 바로 밀착!
        } else if (scene === 'bricks') {
          bx = 54 + Math.round(Math.sin(t * 2.0) * 6);
        } else {
          bx = 64;
        }

        // ===== 배경 레이어 소품 (아기 뒤에 그려져 얼굴·무릎을 절대 가리지 않음!) =====
        switch (scene) {
          case 'battery': {
            // 노란 전력선을 아기 뒤쪽 바닥에 먼저 그림 (무릎 겹침 해결!)
            ctx.fillStyle = '#361F17';
            ctx.fillRect(34, 78, 92, 4);
            ctx.fillStyle = '#C98E14';
            ctx.fillRect(34, 79, 92, 2);
            const sparkX = 36 + (Math.floor(t * 48) % 84);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(sparkX, 79, 6, 2);
            break;
          }

          case 'paint': {
            // 파스텔 무지개 아치를 아기 뒤 벽면에 그림!
            const cols = ['#FF8E9B', '#F7C63E', '#66D1B0'];
            cols.forEach((c, idx) => {
              ctx.fillStyle = c;
              const rad = 34 - idx * 3;
              for (let a = 0; a <= 24; a++) {
                const ang = (a / 24) * Math.PI;
                const px = Math.round(80 + Math.cos(ang) * rad);
                const py = Math.round(62 - Math.sin(ang) * (rad * 0.72));
                ctx.fillRect(px, py, 2, 2);
              }
            });
            break;
          }

          case 'breathe': {
            // 정수 픽셀 호흡 링을 아기 뒤에 배치! (안티앨리어싱 제로!)
            const rad = 20 + Math.round(Math.sin(t * 1.6) * 5);
            drawPixelCircle(ctx, 80, 62, rad, '#66D1B0');
            drawPixelCircle(ctx, 80, 62, rad - 3, '#B3F5DF');
            break;
          }

          case 'bloodBoost': {
            // 뒤쪽 벽면 온수 혈류 파이프 + 쌩쌩 지나가는 하트 펄스!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(28, 38, 104, 6);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(29, 39, 102, 4);
            const shift = Math.floor(t * 36) % 92;
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(32 + shift, 40, 8, 2);
            ctx.fillRect(32 + ((shift + 46) % 92), 40, 8, 2);
            break;
          }

          case 'ramShare': {
            // 뒤쪽 설계도 보드 + 전송 패킷!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 28, 28, 22);
            ctx.fillStyle = '#4A96BD';
            ctx.fillRect(109, 29, 26, 20);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(113, 34, 18, 1);
            ctx.fillRect(113, 39, 12, 1);
            ctx.fillRect(113, 44, 15, 1);
            const dOff = Math.floor(t * 20) % 24;
            ctx.fillStyle = '#66D1B0';
            ctx.fillRect(82 + dOff, 37, 4, 4);
            break;
          }

          case 'wallpaper': {
            // 새 민트 별무늬 벽지가 실제로 칠해지는 스트립!
            const paintH = 14 + Math.round((Math.sin(t * 4) * 0.5 + 0.5) * 26);
            ctx.fillStyle = '#B3F5DF';
            ctx.fillRect(106, 26, 18, paintH);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(111, 31, 2, 2);
            if (paintH > 22) ctx.fillRect(118, 42, 2, 2);
            break;
          }

          default:
            break;
        }

        // 바닥 그림자
        ctx.fillStyle = 'rgba(54, 31, 23, 0.24)';
        ctx.fillRect(bx + 16 - Math.round(growth.shadowW / 2), footY - 1, growth.shadowW, 3);

        // 포즈 결정 (증상별 자연스러운 맞춤 포즈!)
        let pose: BabyPose = 'idle';
        if (isTapHappy) {
          pose = 'happy';
        } else if (scene === 'seated') {
          pose = 'seated';
        } else if (scene === 'expandWall') {
          pose = 'push';
        } else if (
          scene === 'hammer' ||
          scene === 'battery' ||
          scene === 'pipes' ||
          scene === 'oilGate' ||
          scene === 'wallpaper'
        ) {
          pose = Math.floor(t * 4.5) % 2 === 0 ? 'workUp' : 'workHit';
        } else if (scene === 'kick' || scene === 'nightGym') {
          pose = Math.floor(t * 4) % 2 === 0 ? 'kick' : 'idle';
        } else if (
          scene === 'feast' ||
          scene === 'milkCafe' ||
          scene === 'massage' ||
          scene === 'rehearsal'
        ) {
          pose = Math.floor(t * 3) % 2 === 0 ? 'happy' : 'idle';
        } else if (scene === 'bricks') {
          pose = Math.floor(t * 4.5) % 2 === 0 ? 'walkA' : 'walkB';
        } else if (scene === 'idle') {
          if (now > st.pauseUntil) {
            pose = Math.floor(t * 5.2) % 2 === 0 ? 'walkA' : 'walkB';
          } else {
            pose = 'idle';
          }
        } else {
          // inspector, radar, boiler, fan, paint, bloodBoost, elevator, ramShare, boxes, breathe
          pose = 'idle';
        }

        drawHiResBaby(
          ctx,
          bx,
          footY + hopY,
          weekData.stage,
          scene,
          pose,
          mood,
          blink,
          flipX
        );

        // ===== 전경 소품 & 애니메이션 (activeBy 연동 + 손·벽 밀착!) =====
        switch (scene) {
          case 'battery': {
            // 왼쪽: 엄마 배터리 (창문·작업대와 덜 겹치게 x=18, y=54)
            const drainPhase = Math.floor(t * 3) % 3;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(18, 54, 18, 28);
            ctx.fillRect(23, 51, 8, 3);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(20, 56, 14, 24);
            for (let bar = 0; bar < 3; bar++) {
              ctx.fillStyle = bar <= 2 - drainPhase ? '#F7C63E' : '#E6D5B8';
              ctx.fillRect(22, 73 - bar * 7, 10, 5);
            }
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(27, 42, 3, 2);
            ctx.fillRect(25, 44, 4, 2);
            ctx.fillRect(27, 46, 3, 2);

            // 복쮸 오른손에 딱 닿는 조종 레버 (x=93..103)
            const leverTilt = Math.floor(t * 4.5) % 2 === 0 ? -2 : 2;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(92, 73, 12, 14);
            ctx.fillStyle = '#847B72';
            ctx.fillRect(93, 74, 10, 12);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(97 + leverTilt, 66, 2, 7);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(96 + leverTilt, 64, 4, 3);

            // 오른쪽: 노란 미니 크레인
            ctx.fillStyle = '#361F17';
            ctx.fillRect(130, 26, 12, 62);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(131, 27, 10, 60);
            for (let ty = 32; ty < 82; ty += 10) {
              ctx.fillStyle = '#361F17';
              ctx.fillRect(133, ty, 6, 5);
              ctx.fillStyle = '#D19110';
              ctx.fillRect(134, ty + 1, 4, 3);
            }
            ctx.fillStyle = '#361F17';
            ctx.fillRect(100, 22, 46, 7);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(101, 23, 44, 5);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(102, 23, 42, 1);

            const liftY = 38 + Math.round(Math.sin(t * 3.2) * 8);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(112, 29, 2, liftY - 29);
            ctx.fillRect(105, liftY, 16, 9);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(106, liftY + 1, 14, 7);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(111, liftY + 3, 4, 3);

            if (Math.floor(t * 5) % 2 === 0) {
              drawSprite(ctx, PROP_STAR, 102, 13, BASE_PALETTE);
            }
            break;
          }

          case 'hammer': {
            const hitting = Math.floor(t * 4.5) % 2 === 1;
            const shakeX = hitting ? 1 : 0;
            if (hitting) {
              drawSprite(ctx, PROP_HAMMER_HIT, bx + 28, activeBy + 20, BASE_PALETTE);
              drawSprite(ctx, PROP_STAR, bx + 36, activeBy + 12, BASE_PALETTE);
              drawSprite(ctx, PROP_HEART, bx + 33, activeBy + 3, BASE_PALETTE);
            } else {
              drawSprite(ctx, PROP_HAMMER_UP, bx + 26, activeBy + 9, BASE_PALETTE);
            }
            // 망치 헤드(x=107)에 정확히 닿는 벽돌 타겟!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(107 + shakeX, 68, 17, 19);
            ctx.fillStyle = '#E68369';
            ctx.fillRect(108 + shakeX, 69, 15, 8);
            ctx.fillRect(108 + shakeX, 78, 15, 8);
            break;
          }

          case 'bricks': {
            // 손에 딱 연결된 수레 손잡이 + 벽돌 잔뜩 수레!
            const cartX = bx + 30;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(cartX - 4, 76, 5, 2); // 손잡이 바
            ctx.fillRect(cartX, 74, 22, 10);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(cartX + 1, 75, 20, 7);
            ctx.fillStyle = '#E68369';
            ctx.fillRect(cartX + 3, 69, 8, 5);
            ctx.fillRect(cartX + 12, 69, 8, 5);
            ctx.fillRect(cartX + 7, 64, 8, 5);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(cartX + 3, 83, 4, 3);
            ctx.fillRect(cartX + 15, 83, 4, 3);

            // 창문(x=16..48)을 피해 중앙 오른쪽(x=114) 도르래!
            const liftY = 24 + Math.round(Math.sin(t * 2.5) * 6);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(118, 10, 1, liftY - 10);
            ctx.fillRect(112, liftY, 13, 7);
            ctx.fillStyle = '#FF8E9B';
            ctx.fillRect(113, liftY + 1, 11, 5);
            break;
          }

          case 'inspector': {
            // 오른손에 딱 밀착된 NO 팻말 + 꼬불꼬불 냄새 연기 + 레몬
            const shake = Math.floor(t * 6) % 2;
            drawSprite(ctx, PROP_NO_SIGN, bx + 26, activeBy + 14 + shake, BASE_PALETTE);
            drawSprite(ctx, PROP_LEMON, 34, 56 + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);

            const cloudX = 116 + Math.round(Math.sin(t * 4) * 3);
            ctx.fillStyle = '#77BF7C';
            ctx.fillRect(cloudX, 50, 12, 5);
            ctx.fillRect(cloudX + 2, 47, 8, 3);
            // 꼬불꼬불 냄새 연기선
            const wv = Math.floor(t * 6) % 2;
            ctx.fillStyle = '#5CA161';
            ctx.fillRect(cloudX + 3 + wv, 43, 1, 3);
            ctx.fillRect(cloudX + 8 - wv, 42, 1, 4);
            break;
          }

          case 'radar': {
            // 점프(activeBy) 연동 안테나 + 100% 정수 픽셀 레이더 파동!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(bx + 15, activeBy - 10, 2, 6);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(bx + 14, activeBy - 12, 4, 2);

            const ring = 4 + (Math.floor(t * 16) % 18);
            drawPixelRectOutline(
              ctx,
              bx + 16 - ring,
              activeBy - 11 - Math.floor(ring / 2),
              ring * 2,
              ring,
              '#66D1B0'
            );
            break;
          }

          case 'milkCafe': {
            // 모자 높이를 넉넉히 피한 상단 하트 + 젖병 + 작은 MILK 간판!
            const bob = Math.round(Math.sin(t * 3.2) * 2);
            drawSprite(ctx, PROP_MILK_BOTTLE, bx + 35, activeBy + 6 + bob, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, bx - 14, activeBy + 8 - bob, BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, bx + 13, activeBy - 16 + bob, BASE_PALETTE);
            break;
          }

          case 'pipes': {
            // 손에 든 스패너 + 파이프 + 물방울 + 파란 양동이!
            const hitting = Math.floor(t * 4.5) % 2 === 1;
            drawSprite(ctx, PROP_WRENCH, bx + 27, activeBy + (hitting ? 16 : 10), BASE_PALETTE);

            ctx.fillStyle = '#361F17';
            ctx.fillRect(112, 48, 22, 6);
            ctx.fillRect(112, 48, 6, 12);
            ctx.fillStyle = '#66D1B0';
            ctx.fillRect(113, 49, 20, 4);
            ctx.fillRect(113, 49, 4, 10);

            // 파란 물 양동이
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 76, 14, 11);
            ctx.fillStyle = '#7AC7E8';
            ctx.fillRect(109, 77, 12, 9);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(110, 78, 10, 2);

            const dropY = 61 + (Math.floor(t * 20) % 14);
            ctx.fillStyle = '#4A96BD';
            ctx.fillRect(114, dropY, 3, 4);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(115, dropY + 1, 1, 1);
            break;
          }

          case 'boiler': {
            // 따뜻한 빨간 도트 난로(보일러 본체) + 온도계 + 모락모락 김!
            drawSprite(ctx, PROP_HEATER, 30, 78, BASE_PALETTE);
            drawSprite(ctx, PROP_THERMOMETER, 112, 58, BASE_PALETTE);
            // 난로 불빛 반짝
            if (Math.floor(t * 6) % 2 === 0) {
              ctx.fillStyle = '#FFF5B3';
              ctx.fillRect(34, 81, 4, 2);
            }
            const steam = Math.floor(t * 7) % 12;
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(32, 74 - steam, 3, 3);
            ctx.fillRect(38, 70 - steam, 2, 2);
            ctx.fillRect(106, 62 - steam, 2, 2);
            break;
          }

          case 'fan': {
            // 진짜 슬로우 모션 바람개비 + 흐르는 픽셀 바람선!
            const fx = 114;
            const fy = 62;
            const phase = Math.floor(t * 1.5) % 2; // 슬로우모션!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(fx, fy, 2, 25);
            if (phase === 0) {
              ctx.fillStyle = '#66D1B0';
              ctx.fillRect(fx - 6, fy - 2, 14, 4);
              ctx.fillStyle = '#F7C63E';
              ctx.fillRect(fx - 1, fy - 7, 4, 14);
            } else {
              ctx.fillStyle = '#F7C63E';
              ctx.fillRect(fx - 5, fy - 5, 4, 4);
              ctx.fillRect(fx + 3, fy + 3, 4, 4);
              ctx.fillStyle = '#66D1B0';
              ctx.fillRect(fx + 3, fy - 5, 4, 4);
              ctx.fillRect(fx - 5, fy + 3, 4, 4);
            }
            // 느긋한 바람선
            const wind = Math.floor(t * 10) % 16;
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(104 - wind, 58, 6, 1);
            ctx.fillRect(100 - wind, 66, 5, 1);
            break;
          }

          case 'paint': {
            // 바닥에 엎질러진 물감통 + 파스텔 물감 웅덩이 + 위로 하트!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(106, 79, 10, 8);
            ctx.fillStyle = '#7AC7E8';
            ctx.fillRect(107, 80, 8, 6);
            ctx.fillStyle = '#FF8E9B';
            ctx.fillRect(98, 86, 10, 2);
            drawSprite(ctx, PROP_HEART, 34, 46 + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, 118, 48 - Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            break;
          }

          case 'expandWall': {
            // 양옆에 밀려나는 나무 가벽 + 화살표 + 땀방울!
            const push = Math.round((Math.sin(t * 4) * 0.5 + 0.5) * 4);
            // 좌측 가벽
            ctx.fillStyle = '#361F17';
            ctx.fillRect(50 - push, 52, 7, 36);
            ctx.fillStyle = '#C88E58';
            ctx.fillRect(51 - push, 53, 5, 34);
            // 우측 가벽
            ctx.fillStyle = '#361F17';
            ctx.fillRect(103 + push, 52, 7, 36);
            ctx.fillStyle = '#C88E58';
            ctx.fillRect(104 + push, 53, 5, 34);
            // 확장 화살표
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(40 - push, 68, 8, 2);
            ctx.fillRect(112 + push, 68, 8, 2);
            // 땀방울
            if (Math.floor(t * 4) % 2 === 0) {
              ctx.fillStyle = '#7AC7E8';
              ctx.fillRect(bx + 27, activeBy + 8, 2, 3);
            }
            break;
          }

          case 'feast': {
            // 아기 앞 미니 식탁 위 도넛 + 우유잔!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(100, 74, 24, 14);
            ctx.fillStyle = '#C88E58';
            ctx.fillRect(101, 75, 22, 4);
            ctx.fillStyle = '#996438';
            ctx.fillRect(103, 79, 3, 8);
            ctx.fillRect(118, 79, 3, 8);
            drawSprite(ctx, PROP_DONUT, 102, 67, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, 38, 52 + Math.round(Math.sin(t * 3.5) * 2), BASE_PALETTE);
            break;
          }

          case 'bloodBoost': {
            // 미니 가습기 + 모락모락 김!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(106, 74, 14, 13);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(107, 75, 12, 11);
            ctx.fillStyle = '#7AC7E8';
            ctx.fillRect(109, 78, 8, 5);
            const mist = Math.floor(t * 8) % 10;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(112, 70 - mist, 2, 2);
            ctx.fillRect(114, 66 - mist, 2, 2);
            break;
          }

          case 'elevator': {
            // 옆에서 위아래로 오르내리는 하트 혈액 엘리베이터 + 머리 위 회전 어지럼 별!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 34, 18, 52);
            ctx.fillStyle = '#E8D9BE';
            ctx.fillRect(110, 36, 14, 48);
            const elevY = 58 + Math.round(Math.sin(t * 2.2) * 14);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(111, elevY, 12, 12);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(112, elevY + 1, 10, 10);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(115, elevY + 4, 4, 4);

            const sx = Math.round(Math.cos(t * 5) * 10);
            drawSprite(ctx, PROP_STAR, bx + 13 + sx, activeBy - 10, BASE_PALETTE);
            break;
          }

          case 'ramShare': {
            // 깜빡이는 도트 물음표(?)!
            if (Math.floor(t * 3) % 2 === 0) {
              drawSprite(ctx, PROP_QUESTION, bx + 13, activeBy - 14, BASE_PALETTE);
            }
            break;
          }

          case 'wallpaper': {
            // 손과 연결된 페인트 롤러!
            const ry = 40 + Math.round((Math.sin(t * 4.5) * 0.5 + 0.5) * 16);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(107, ry, 16, 6);
            ctx.fillStyle = '#66D1B0';
            ctx.fillRect(108, ry + 1, 14, 4);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(114, ry + 6, 2, 20);
            drawSprite(ctx, PROP_STAR, 101, ry - 4, BASE_PALETTE);
            break;
          }

          case 'kick': {
            // 발차기에 흔들리는 푹신 쿠션 타겟 + 코믹 별!
            const kicking = Math.floor(t * 4) % 2 === 0;
            const knock = kicking ? 2 : 0;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(102 + knock, 68, 12, 18);
            ctx.fillStyle = '#FF8E9B';
            ctx.fillRect(103 + knock, 69, 10, 16);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(105 + knock, 72, 6, 10);
            if (kicking) {
              drawSprite(ctx, PROP_STAR, bx + 31, activeBy + 18, BASE_PALETTE);
              drawSprite(ctx, PROP_STAR, bx + 38, activeBy + 10, BASE_PALETTE);
            }
            break;
          }

          case 'boxes': {
            // 천장 가까이까지 4단 적재된 이삿짐 박스! (6단계 캐리어와 안 겹치게 x=94 배치)
            const stackX = weekData.stage === 6 ? 92 : 104;
            const wiggle = Math.floor(t * 3) % 2;
            drawSprite(ctx, PROP_BOX, stackX, 78, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, stackX + 1, 70, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, stackX - 1, 62, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, stackX + wiggle, 54, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, 34, 78, BASE_PALETTE);
            break;
          }

          case 'breathe': {
            // 아기 입 앞 후~ 하~ 파스텔 입김 픽셀!
            const puff = Math.floor(t * 5) % 8;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(bx + 26 + puff, activeBy + 15, 3, 2);
            ctx.fillRect(bx + 30 + puff, activeBy + 13, 2, 2);
            break;
          }

          case 'oilGate': {
            // 손에 든 노란 기름통 + 바로 앞 삐걱 문틀 경첩!
            const hitting = Math.floor(t * 4.5) % 2 === 1;
            drawSprite(ctx, PROP_OILCAN, bx + 26, activeBy + (hitting ? 17 : 14), BASE_PALETTE);

            // 5단계에서도 출구 문틀이 보이도록 경첩 프레임 표시
            ctx.fillStyle = '#361F17';
            ctx.fillRect(112, 46, 8, 40);
            ctx.fillStyle = '#C88E58';
            ctx.fillRect(113, 47, 6, 38);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(111, 66, 4, 5); // 경첩

            const drop = Math.floor(t * 12) % 10;
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(109, 64 + drop, 2, 3);
            break;
          }

          case 'massage': {
            // 호출 콘솔 위 깜빡이는 코랄 사이렌!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(106, 68, 14, 19);
            ctx.fillStyle = '#847B72';
            ctx.fillRect(107, 69, 12, 17);
            drawSprite(ctx, PROP_SIREN, 108, 61, BASE_PALETTE);
            if (Math.floor(t * 6) % 2 === 0) {
              ctx.fillStyle = 'rgba(255, 126, 114, 0.38)';
              ctx.fillRect(104, 57, 18, 12);
            }
            break;
          }

          case 'nightGym': {
            // 진짜 도트 음표(♪)!
            const noteY = Math.round(Math.sin(t * 4) * 3);
            drawSprite(ctx, PROP_NOTE, 34, 42 + noteY, BASE_PALETTE);
            drawSprite(ctx, PROP_NOTE, 116, 44 - noteY, BASE_PALETTE);
            break;
          }

          case 'rehearsal': {
            // 6단계는 배경 캐리어 재사용(중복 제거!), 1~5단계만 캐리어 추가 + 스톱워치 & 출발 신호등!
            if (weekData.stage !== 6) {
              drawSprite(ctx, PROP_SUITCASE, 104, 76, BASE_PALETTE);
            }
            drawSprite(ctx, PROP_CLOCK, 36, 54 + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            const sig = Math.floor(t * 3) % 3;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 42, 8, 20);
            ctx.fillStyle = sig === 0 ? '#FF7E72' : '#5C554E';
            ctx.fillRect(110, 44, 4, 4);
            ctx.fillStyle = sig === 1 ? '#F7C63E' : '#5C554E';
            ctx.fillRect(110, 50, 4, 4);
            ctx.fillStyle = sig === 2 ? '#66D1B0' : '#5C554E';
            ctx.fillRect(110, 56, 4, 4);
            break;
          }

          case 'seated': {
            // 후기 '화장실 자주': 아래로 착석 완료 화살표 ↓!
            const dy = Math.round(Math.sin(t * 4) * 2);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(bx + 15, activeBy - 16 + dy, 2, 7);
            ctx.fillRect(bx + 13, activeBy - 11 + dy, 6, 2);
            ctx.fillRect(bx + 14, activeBy - 9 + dy, 4, 2);
            drawSprite(ctx, PROP_HEART, bx + 34, activeBy + 8, BASE_PALETTE);
            break;
          }

          default:
            break;
        }
      }

      // 4) 탭 시 떠오르는 도트 하트들
      st.hearts = st.hearts.filter((h) => now - h.bornAt < 950);
      st.hearts.forEach((h) => {
        const age = (now - h.bornAt) / 950;
        drawSprite(ctx, PROP_HEART, h.x - 3, h.y - Math.round(age * 18), BASE_PALETTE);
      });
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [weekData.week, weekData.stage, scene]);

  const triggerTapCheer = (px: number, py: number) => {
    const now = performance.now();
    animStateRef.current.happyUntil = now + 1300;
    animStateRef.current.hearts.push({ x: px, y: py, bornAt: now });
    setTapHappyFlag(true);
    if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
    happyTimerRef.current = window.setTimeout(() => {
      setTapHappyFlag(false);
      happyTimerRef.current = null;
    }, 1300);

    const pool = TOUCH_SPEECHES_BY_STAGE[weekData.stage];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setTouchSpeech(picked);
    onTapBokjjyu();
  };

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.round(((e.clientX - rect.left) / rect.width) * PIXEL_W);
    const py = Math.round(((e.clientY - rect.top) / rect.height) * PIXEL_H);
    triggerTapCheer(px, py);
  };

  const activeSpeech = touchSpeech ?? speech;
  const currentMood = getMoodForScene(scene, tapHappyFlag);

  return (
    <div className="pixel-stage-frame">
      <div className="pixel-hud-bar">
        <span className="pixel-hud-pill">{displayBadge}</span>
        <span className="pixel-hud-meta">
          {weekData.sizeFruit} ({weekData.sizeMeasure})
        </span>
      </div>

      <div
        className="pixel-canvas-wrap"
        onClick={handleStageTap}
        role="button"
        tabIndex={0}
        aria-label="복쮸의 뱃속 하우스 (터치하면 복쮸가 반갑게 폴짝 뛰어요)"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerTapCheer(80, 54);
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
