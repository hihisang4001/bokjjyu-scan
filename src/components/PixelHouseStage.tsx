import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ActiveInteraction, DoodleScene, SnackId, StageId, WeekData } from '../types';
import { ROOMS } from '../data/playroom';
import { findItem, type Collection } from '../data/collection';
import { displaySlots, drawDisplay } from '../pixel/collectionArt';
import { drawPlay } from '../pixel/play';
import { brush } from '../pixel/brush';
import { TOUCH_SPEECHES_BY_STAGE } from '../data/weeks';
import { pickVariedSpeech } from '../data/interactions';
import { getWeeklyPhoto } from '../data/weeklyPhotos';
import { PIXEL_H, PIXEL_W, drawPixelRoom } from '../pixel/rooms';
import {
  BabyMood,
  BabyPose,
  drawHiResBaby,
  getIntegerGrowthMetrics,
  getMoodForScene,
} from '../pixel/babyHiRes';
import { scannerSound } from '../utils/sound';
import {
  BASE_PALETTE,
  PROP_BOX,
  PROP_CAKE,
  PROP_CLOCK,
  PROP_DONUT,
  PROP_FOLATE,
  PROP_HAMMER_HIT,
  PROP_HAMMER_UP,
  PROP_HEART,
  PROP_HEATER,
  PROP_LEMON,
  PROP_MILK_BOTTLE,
  PROP_NOTE,
  PROP_NO_SIGN,
  PROP_OILCAN,
  PROP_PET_HAND,
  PROP_QUESTION,
  PROP_SIREN,
  PROP_STAR,
  PROP_STRAWBERRY,
  PROP_SUITCASE,
  PROP_TANGERINE,
  PROP_THERMOMETER,
  PROP_WATER_CUP,
  PROP_WRENCH,
  drawSprite,
} from '../pixel/sprites';

interface PixelHouseStageProps {
  weekData: WeekData;
  collection: Collection;
  covered: boolean;
  onPlay: (id: number | string) => void;
  displayBadge: string;
  scene: DoodleScene;
  annotation: string;
  speech: string;
  sceneKey: number;
  interaction: ActiveInteraction | null;
  bgmPlaying: boolean;
  onTapBokjjyu: () => void;
  onRubPet: () => void;
  onOpenFamilyPhoto: () => void;
}

// 1~6단계 각 방의 벽면 가구(창문/시계/거울/현관문)와 겹치지 않는 가족사진 액자 위치
const ROOM_FRAME_POS: Record<StageId, { left: string; top: string }> = {
  1: { left: '10%', top: '32.5%' },
  2: { left: '67.5%', top: '33.5%' },
  3: { left: '35%', top: '32.5%' },
  4: { left: '10%', top: '31.5%' },
  5: { left: '66.5%', top: '33.5%' },
  6: { left: '35%', top: '34.5%' },
};

interface PixelHeartPop {
  x: number;
  y: number;
  bornAt: number;
}

// 160x144 확장 방의 세로 시프트 (상단 0~44px은 말풍선 전용 여유 벽면)
const S = 36;
const WALL_S = 34;

function getSnackSprite(snackId?: SnackId): readonly string[] {
  switch (snackId) {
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
      return PROP_STRAWBERRY;
  }
}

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
  weekData, collection, covered, onPlay,
  displayBadge,
  scene,
  annotation,
  speech,
  sceneKey,
  interaction,
  bgmPlaying,
  onTapBokjjyu,
  onRubPet,
  onOpenFamilyPhoto,
}) => {
  const room = ROOMS[weekData.week];
  const outfit = findItem(collection.wear[weekData.week])?.outfit ?? room.outfit;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubbleTailRef = useRef<HTMLSpanElement | null>(null);
  const [touchSpeech, setTouchSpeech] = useState<string | null>(null);
  const firstRenderRef = useRef(true);

  // 손가락 문지르기 쓰다듬기 트래커
  const rubRef = useRef({
    down: false,
    dist: 0,
    lastX: 0,
    lastY: 0,
    triggered: false,
  });

  const animStateRef = useRef({
    x: 64,
    dir: 1 as 1 | -1,
    pauseUntil: 0,
    happyUntil: 0,
    hearts: [] as PixelHeartPop[],
  });

  useEffect(() => {
    setTouchSpeech(null);
    animStateRef.current.x = 64;
    animStateRef.current.happyUntil = 0;
  }, [sceneKey]);

  // 새 상호작용이 시작되면 터치 대사를 초기화하고 축하 하트 생성
  useEffect(() => {
    if (!interaction) return;
    setTouchSpeech(null);
    const now = performance.now();
    if (interaction.kind === 'pet' || interaction.kind === 'talk') {
      animStateRef.current.hearts.push(
        { x: 74, y: 48 + S, bornAt: now },
        { x: 90, y: 44 + S, bornAt: now + 120 }
      );
    }
  }, [interaction]);

  const activeSpeech = interaction?.speech ?? touchSpeech ?? speech;

  // 대사가 바뀔 때마다 동물의숲식 귀여운 타닥타닥 말소리 재생!
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      scannerSound.playTalkBlips(activeSpeech.length);
    }, 110);
    return () => window.clearTimeout(timer);
  }, [activeSpeech]);

  useLayoutEffect(() => {
    if (covered) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();
    let lastFrame = startMs;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      // The room uses pixel-sized steps. Avoid repainting it at 90–120 Hz
      // while the user is reading, without slowing the independent game loops.
      if (now !== startMs && now - lastFrame < 31) return;
      const dt = Math.max(0, Math.min(0.05, (now - lastFrame) / 1000));
      lastFrame = now;
      const t = (now - startMs) / 1000;
      const st = animStateRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, PIXEL_W, PIXEL_H);

      const hasActiveInteraction = interaction !== null;
      const interElapsed = interaction ? (now - interaction.startedAt) / 1000 : 0;

      const isNight = scene === 'nightGym' && !hasActiveInteraction;
      const playing = interaction?.kind === 'play' ? interaction.playWith : undefined;
      const isSwimPose =
        (!hasActiveInteraction || typeof playing === 'number') &&
        ((weekData.stage === 4 && scene === 'idle') || scene === 'bubbles');

      // 1) 4~40주 매주 1개씩 누적 업그레이드되는 16비트 픽셀 방 (160x144)
      drawPixelRoom(ctx, weekData.week, weekData.stage, t, isNight, playing === weekData.week, collection.equipped.paper);
      drawDisplay(ctx, collection, room, t, playing);
      if (scene === 'idle' && !interaction) {
        const { gleam } = brush(ctx);
        const lift = Math.round(Math.sin(t * 3) * 2);
        gleam(room.x + 5, room.y - 6 + lift, '#6c4636', 4);
        gleam(room.x + 5, room.y - 6 + lift, '#fff486', 3);
        gleam(room.x - 6, room.y - 3 - lift, '#fffde0', 1);
      }

      // 왼쪽 벽 성장 눈금표 (말풍선 아래 벽면)
      const growthRatio = Math.max(0.08, Math.min(1, (weekData.week - 4) / 36));
      ctx.fillStyle = '#361F17';
      ctx.fillRect(5, 22 + WALL_S, 6, 36);
      ctx.fillStyle = '#FFF7E6';
      ctx.fillRect(6, 23 + WALL_S, 4, 34);
      const fillH = Math.max(3, Math.round(growthRatio * 32));
      ctx.fillStyle = '#FF7E72';
      ctx.fillRect(7, 56 + WALL_S - fillH, 2, fillH);
      ctx.fillStyle = '#C9B190';
      for (let gy = 27 + WALL_S; gy <= 52 + WALL_S; gy += 6) {
        ctx.fillRect(6, gy, 2, 1);
      }

      // BGM 켜져 있을 때 말풍선 아래 좌우에 잔잔히 떠다니는 도트 음표!
      if (bgmPlaying) {
        const ny = Math.round(Math.sin(t * 2.4) * 3);
        drawSprite(ctx, PROP_NOTE, 14, 16 + WALL_S + ny, BASE_PALETTE);
        drawSprite(ctx, PROP_NOTE, 140, 18 + WALL_S - ny, BASE_PALETTE);
      }

      // 4단계 수영장에서 증상 또는 교감 놀이 중일 때 목재 부유 데크!
      if (weekData.stage === 4 && !isSwimPose) {
        ctx.fillStyle = '#361F17';
        ctx.fillRect(22, 81 + S, 116, 13);
        ctx.fillStyle = '#D9A773';
        ctx.fillRect(23, 82 + S, 114, 9);
        ctx.fillStyle = '#B88452';
        ctx.fillRect(23, 89 + S, 114, 2);
        ctx.fillStyle = '#FFF2D6';
        ctx.fillRect(25, 83 + S, 110, 1);
      }

      if (scene === 'bubbles' && weekData.stage !== 4 && !hasActiveInteraction) {
        ctx.fillStyle = '#52B8B0';
        ctx.fillRect(26, 76 + S, 108, 22);
        ctx.fillStyle = '#7CE6DA';
        ctx.fillRect(28, 78 + S, 104, 18);
        const ws = Math.floor(t * 8) % 12;
        ctx.fillStyle = '#C9FAF3';
        for (let wx = 32; wx < 126; wx += 14) {
          ctx.fillRect(wx + (ws % 6), 83 + S, 5, 1);
        }
      }

      const isTapHappy = now < st.happyUntil;
      const blink = t % 3.4 > 3.22;
      const growth = getIntegerGrowthMetrics(weekData.stage);
      const footY = isSwimPose ? 91 + S : 88 + S; // 127 / 124
      const by = footY - (35 + growth.torsoExtraH + growth.legExtraH);

      // 말풍선 꼬리가 실시간으로 복쮸를 가리키기 위한 현재 X 추적
      let currentBabyX = 64;

      // ===== [교감 모드 우선 연출: 쓰다듬기 / 간식 먹방 / 까꿍 / 태담] =====
      if (playing !== undefined) {
        currentBabyX = drawPlay(ctx, playing, weekData.stage, outfit, interElapsed);
      } else if (interaction) {
        const iMood: BabyMood =
          interaction.mood ?? (interaction.kind === 'pet' ? 'happy' : 'happy');

        if (interaction.kind === 'peekaboo') {
          // 🙈 까꿍 놀이 (0~1.05초: 이불 뒤 쏙 숨기 -> 1.05초~: 폴짝 튀어나오기!)
          const hiding = interElapsed < 1.05;
          const bx = 64;
          currentBabyX = bx;
          const popHop = hiding
            ? 14
            : -Math.round(Math.abs(Math.sin((interElapsed - 1.05) * 9)) * 7);

          // 바닥 그림자
          ctx.fillStyle = 'rgba(54, 31, 23, 0.24)';
          ctx.fillRect(bx + 4, footY - 1, 24, 3);

          // 복쮸 그리기 (숨을 땐 아래로 쏙, 나올 땐 만세 점프!)
          drawHiResBaby(
            ctx,
            bx,
            footY + popHop,
            weekData.stage,
            'idle',
            hiding ? 'seated' : 'happy',
            hiding ? 'normal' : 'happy',
            blink,
            false,
            outfit
          );

          // 앞쪽 귀여운 파스텔 줄무늬 까꿍 이불/상자!
          if (hiding) {
            const wiggle = Math.round(Math.sin(t * 14) * 1);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(54 + wiggle, 58 + S, 52, 30);
            ctx.fillStyle = '#FF9E8A';
            ctx.fillRect(55 + wiggle, 59 + S, 50, 28);
            ctx.fillStyle = '#FFF5D6';
            ctx.fillRect(55 + wiggle, 65 + S, 50, 5);
            ctx.fillRect(55 + wiggle, 76 + S, 50, 5);
            drawSprite(ctx, PROP_QUESTION, 76, 44 + S, BASE_PALETTE);
          } else {
            // 짠! 이불이 바닥으로 내려가고 별·하트 폭죽!
            ctx.fillStyle = '#361F17';
            ctx.fillRect(54, 80 + S, 52, 9);
            ctx.fillStyle = '#FF9E8A';
            ctx.fillRect(55, 81 + S, 50, 7);
            drawSprite(ctx, PROP_STAR, 44, 42 + S, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, 108, 42 + S, BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, 76, 26 + S, BASE_PALETTE);
          }
        } else if (interaction.kind === 'snack') {
          // 🍓 간식 주기 (0~0.45s: 떨어짐 -> 0.45~1.25s: 달려감 -> 1.25~2.3s: 냠냠 -> 2.3s~: 만세!)
          const snackSprite = getSnackSprite(interaction.snackId);
          const snackX = 104;
          let bx = 50;
          let pose: BabyPose = 'idle';
          let mood: BabyMood = 'happy';
          let showSnack = true;
          let snackY = 78 + S;

          if (interElapsed < 0.45) {
            const p = interElapsed / 0.45;
            snackY = Math.round(20 + S + p * p * 58);
            pose = 'idle';
            mood = 'normal';
          } else if (interElapsed < 1.25) {
            const p = (interElapsed - 0.45) / 0.8;
            bx = Math.round(50 + p * 26); // 50 -> 76까지 신나게 달려감!
            pose = Math.floor(t * 8) % 2 === 0 ? 'walkA' : 'walkB';
            mood = 'happy';
          } else if (interElapsed < 2.25) {
            bx = 76;
            pose = Math.floor(t * 7) % 2 === 0 ? 'workUp' : 'workHit';
            mood = 'happy';
            // 먹는 중 간식이 톡톡 흔들리다 후반에 쏙 사라짐!
            showSnack = interElapsed < 1.95;
            snackY = 77 + S + (Math.floor(t * 10) % 2);
            // 냠냠 하트/별 부스러기
            drawSprite(
              ctx,
              PROP_STAR,
              98,
              62 + S - Math.round(((interElapsed - 1.25) * 14) % 10),
              BASE_PALETTE
            );
          } else {
            bx = 76;
            pose = 'happy';
            mood = 'happy';
            showSnack = false;
            drawSprite(ctx, PROP_HEART, bx + 13, by - 14, BASE_PALETTE);
          }
          currentBabyX = bx;

          ctx.fillStyle = 'rgba(54, 31, 23, 0.24)';
          ctx.fillRect(bx + 16 - Math.round(growth.shadowW / 2), footY - 1, growth.shadowW, 3);

          drawHiResBaby(ctx, bx, footY, weekData.stage, 'idle', pose, mood, blink, false, outfit);

          if (showSnack) {
            drawSprite(ctx, snackSprite, snackX, snackY, BASE_PALETTE);
          }
        } else if (interaction.kind === 'pet') {
          // ✋ 쓰다듬기: 머리 위 손길이 살랑살랑 + 하트 퐁퐁!
          const bx = 64;
          currentBabyX = bx;
          const wiggleY = Math.floor(t * 6) % 2 === 0 ? 0 : -1;
          ctx.fillStyle = 'rgba(54, 31, 23, 0.24)';
          ctx.fillRect(bx + 16 - Math.round(growth.shadowW / 2), footY - 1, growth.shadowW, 3);

          drawHiResBaby(ctx, bx, footY + wiggleY, weekData.stage, 'idle', 'happy', 'happy', false, false, outfit);

          // 머리 위를 좌우로 부드럽게 쓰다듬는 엄마 손길!
          const handX = bx + 11 + Math.round(Math.sin(t * 9) * 5);
          drawSprite(ctx, PROP_PET_HAND, handX, by - 11, BASE_PALETTE);
          drawSprite(ctx, PROP_HEART, bx - 6, by + 2 - (Math.floor(t * 10) % 10), BASE_PALETTE);
          drawSprite(ctx, PROP_HEART, bx + 32, by + 4 - (Math.floor(t * 10 + 4) % 10), BASE_PALETTE);
        } else {
          // 💬 태담 말 걸기: 복쮸가 정면에서 반갑게 반응!
          const bx = 64;
          currentBabyX = bx;
          const hop = interElapsed < 1.2 ? -Math.round(Math.abs(Math.sin(t * 10)) * 4) : 0;
          const talkPose: BabyPose = iMood === 'happy' ? 'happy' : 'idle';
          ctx.fillStyle = 'rgba(54, 31, 23, 0.24)';
          ctx.fillRect(bx + 16 - Math.round(growth.shadowW / 2), footY - 1, growth.shadowW, 3);
          drawHiResBaby(ctx, bx, footY + hop, weekData.stage, 'idle', talkPose, iMood, blink, false, outfit);
          drawSprite(ctx, PROP_HEART, bx + 32, by + 2 + hop, BASE_PALETTE);
          drawSprite(ctx, PROP_STAR, bx - 10, by + 4 - hop, BASE_PALETTE);
        }
      } else if (isSwimPose) {
        // ===== [A] 튜브 수영 포즈 =====
        const mood = getMoodForScene(scene, isTapHappy);
        const bx = 64 + Math.round(Math.sin(t * 1.4) * 14);
        currentBabyX = bx;
        const hopY = isTapHappy ? -Math.round(Math.abs(Math.sin(t * 12)) * 6) : 0;
        const swimFootY = footY + Math.round(Math.sin(t * 3.2) * 2) + hopY;
        const flipX = Math.cos(t * 1.4) < 0;

        drawHiResBaby(ctx, bx, swimFootY, weekData.stage, scene, 'swim', mood, blink, flipX, outfit);

        for (let i = 0; i < 6; i++) {
          const prog = (t * 0.75 + i * 0.17) % 1;
          const bubX = bx - 2 + i * 7;
          const bubY = Math.round(62 + S - prog * 28);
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
        // ===== [B] 중·후기 '졸음 폭탄' 꿀잠 낮잠 =====
        const bx = 58;
        currentBabyX = bx;
        ctx.fillStyle = 'rgba(54, 31, 23, 0.22)';
        ctx.fillRect(bx + 1, footY - 2, 30, 4);
        drawHiResBaby(ctx, bx, footY, weekData.stage, scene, 'sleep', 'sleepy', true, false, outfit);

        const zOff = Math.floor(t * 4) % 9;
        ctx.fillStyle = '#361F17';
        ctx.fillRect(68, 52 + S - zOff, 5, 1);
        ctx.fillRect(71, 53 + S - zOff, 1, 1);
        ctx.fillRect(70, 54 + S - zOff, 1, 1);
        ctx.fillRect(68, 55 + S - zOff, 5, 1);
        ctx.fillStyle = '#F7C63E';
        ctx.fillRect(77, 44 + S - zOff, 4, 1);
        ctx.fillRect(79, 45 + S - zOff, 1, 1);
        ctx.fillRect(77, 46 + S - zOff, 4, 1);

        const chargeBar = Math.floor(t * 2.5) % 4;
        ctx.fillStyle = '#361F17';
        ctx.fillRect(102, 54 + S, 16, 24);
        ctx.fillRect(107, 51 + S, 6, 3);
        ctx.fillStyle = '#FFF8EA';
        ctx.fillRect(104, 56 + S, 12, 20);
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = b <= chargeBar ? '#66D1B0' : '#E6D5B8';
          ctx.fillRect(106, 69 + S - b * 6, 8, 4);
        }
      } else {
        // ===== [C] 일반 산책 & 24종 증상 연출 =====
        const mood = getMoodForScene(scene, isTapHappy);
        const hopY = isTapHappy ? -Math.round(Math.abs(Math.sin(t * 12)) * 6) : 0;
        const activeBy = by + hopY;
        let bx = 64;
        let flipX = false;

        if (scene === 'idle' && !isTapHappy) {
          const minX = 38;
          const maxX = weekData.stage === 6 ? 72 : 88;
          if (now > st.pauseUntil) {
            st.x += st.dir * 14.4 * dt;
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
          bx = 64;
        } else if (scene === 'pipes' || scene === 'oilGate' || scene === 'wallpaper') {
          bx = 74;
        } else if (scene === 'bricks') {
          bx = 54 + Math.round(Math.sin(t * 2.0) * 6);
        } else {
          bx = 64;
        }
        currentBabyX = bx;

        // 배경 레이어 소품
        switch (scene) {
          case 'battery': {
            ctx.fillStyle = '#361F17';
            ctx.fillRect(34, 78 + S, 92, 4);
            ctx.fillStyle = '#C98E14';
            ctx.fillRect(34, 79 + S, 92, 2);
            const sparkX = 36 + (Math.floor(t * 48) % 84);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(sparkX, 79 + S, 6, 2);
            break;
          }
          case 'paint': {
            const cols = ['#FF8E9B', '#F7C63E', '#66D1B0'];
            cols.forEach((c, idx) => {
              ctx.fillStyle = c;
              const rad = 34 - idx * 3;
              for (let a = 0; a <= 24; a++) {
                const ang = (a / 24) * Math.PI;
                const px = Math.round(80 + Math.cos(ang) * rad);
                const py = Math.round(62 + S - Math.sin(ang) * (rad * 0.72));
                ctx.fillRect(px, py, 2, 2);
              }
            });
            break;
          }
          case 'breathe': {
            const rad = 20 + Math.round(Math.sin(t * 1.6) * 5);
            drawPixelCircle(ctx, 80, 62 + S, rad, '#66D1B0');
            drawPixelCircle(ctx, 80, 62 + S, rad - 3, '#B3F5DF');
            break;
          }
          case 'bloodBoost': {
            ctx.fillStyle = '#361F17';
            ctx.fillRect(28, 38 + S, 104, 6);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(29, 39 + S, 102, 4);
            const shift = Math.floor(t * 36) % 92;
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(32 + shift, 40 + S, 8, 2);
            ctx.fillRect(32 + ((shift + 46) % 92), 40 + S, 8, 2);
            break;
          }
          case 'ramShare': {
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 28 + S, 28, 22);
            ctx.fillStyle = '#4A96BD';
            ctx.fillRect(109, 29 + S, 26, 20);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(113, 34 + S, 18, 1);
            ctx.fillRect(113, 39 + S, 12, 1);
            ctx.fillRect(113, 44 + S, 15, 1);
            const dOff = Math.floor(t * 20) % 24;
            ctx.fillStyle = '#66D1B0';
            ctx.fillRect(82 + dOff, 37 + S, 4, 4);
            break;
          }
          case 'wallpaper': {
            const paintH = 14 + Math.round((Math.sin(t * 4) * 0.5 + 0.5) * 26);
            ctx.fillStyle = '#B3F5DF';
            ctx.fillRect(106, 26 + S, 18, paintH);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(111, 31 + S, 2, 2);
            if (paintH > 22) ctx.fillRect(118, 42 + S, 2, 2);
            break;
          }
          default:
            break;
        }

        ctx.fillStyle = 'rgba(54, 31, 23, 0.24)';
        ctx.fillRect(bx + 16 - Math.round(growth.shadowW / 2), footY - 1, growth.shadowW, 3);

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
        }

        drawHiResBaby(ctx, bx, footY + hopY, weekData.stage, scene, pose, mood, blink, flipX, outfit);

        // 전경 소품
        switch (scene) {
          case 'battery': {
            const drainPhase = Math.floor(t * 3) % 3;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(18, 54 + S, 18, 28);
            ctx.fillRect(23, 51 + S, 8, 3);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(20, 56 + S, 14, 24);
            for (let bar = 0; bar < 3; bar++) {
              ctx.fillStyle = bar <= 2 - drainPhase ? '#F7C63E' : '#E6D5B8';
              ctx.fillRect(22, 73 + S - bar * 7, 10, 5);
            }
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(27, 42 + S, 3, 2);
            ctx.fillRect(25, 44 + S, 4, 2);
            ctx.fillRect(27, 46 + S, 3, 2);

            const leverTilt = Math.floor(t * 4.5) % 2 === 0 ? -2 : 2;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(92, 73 + S, 12, 14);
            ctx.fillStyle = '#847B72';
            ctx.fillRect(93, 74 + S, 10, 12);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(97 + leverTilt, 66 + S, 2, 7);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(96 + leverTilt, 64 + S, 4, 3);

            ctx.fillStyle = '#361F17';
            ctx.fillRect(130, 26 + S, 12, 62);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(131, 27 + S, 10, 60);
            for (let ty = 32 + S; ty < 82 + S; ty += 10) {
              ctx.fillStyle = '#361F17';
              ctx.fillRect(133, ty, 6, 5);
              ctx.fillStyle = '#D19110';
              ctx.fillRect(134, ty + 1, 4, 3);
            }
            ctx.fillStyle = '#361F17';
            ctx.fillRect(100, 22 + S, 46, 7);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(101, 23 + S, 44, 5);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(102, 23 + S, 42, 1);

            const liftY = 38 + S + Math.round(Math.sin(t * 3.2) * 8);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(112, 29 + S, 2, liftY - (29 + S));
            ctx.fillRect(105, liftY, 16, 9);
            ctx.fillStyle = '#FF7E72';
            ctx.fillRect(106, liftY + 1, 14, 7);
            ctx.fillStyle = '#FFF5B3';
            ctx.fillRect(111, liftY + 3, 4, 3);

            if (Math.floor(t * 5) % 2 === 0) {
              drawSprite(ctx, PROP_STAR, 102, 13 + S, BASE_PALETTE);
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
            ctx.fillStyle = '#361F17';
            ctx.fillRect(107 + shakeX, 68 + S, 17, 19);
            ctx.fillStyle = '#E68369';
            ctx.fillRect(108 + shakeX, 69 + S, 15, 8);
            ctx.fillRect(108 + shakeX, 78 + S, 15, 8);
            break;
          }
          case 'bricks': {
            const cartX = bx + 30;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(cartX - 4, 76 + S, 5, 2);
            ctx.fillRect(cartX, 74 + S, 22, 10);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(cartX + 1, 75 + S, 20, 7);
            ctx.fillStyle = '#E68369';
            ctx.fillRect(cartX + 3, 69 + S, 8, 5);
            ctx.fillRect(cartX + 12, 69 + S, 8, 5);
            ctx.fillRect(cartX + 7, 64 + S, 8, 5);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(cartX + 3, 83 + S, 4, 3);
            ctx.fillRect(cartX + 15, 83 + S, 4, 3);

            const liftY = 24 + S + Math.round(Math.sin(t * 2.5) * 6);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(118, 6, 1, liftY - 6);
            ctx.fillRect(112, liftY, 13, 7);
            ctx.fillStyle = '#FF8E9B';
            ctx.fillRect(113, liftY + 1, 11, 5);
            break;
          }
          case 'inspector': {
            const shake = Math.floor(t * 6) % 2;
            drawSprite(ctx, PROP_NO_SIGN, bx + 26, activeBy + 14 + shake, BASE_PALETTE);
            drawSprite(ctx, PROP_LEMON, 34, 56 + S + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            const cloudX = 116 + Math.round(Math.sin(t * 4) * 3);
            ctx.fillStyle = '#77BF7C';
            ctx.fillRect(cloudX, 50 + S, 12, 5);
            ctx.fillRect(cloudX + 2, 47 + S, 8, 3);
            const wv = Math.floor(t * 6) % 2;
            ctx.fillStyle = '#5CA161';
            ctx.fillRect(cloudX + 3 + wv, 43 + S, 1, 3);
            ctx.fillRect(cloudX + 8 - wv, 42 + S, 1, 4);
            break;
          }
          case 'radar': {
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
            const bob = Math.round(Math.sin(t * 3.2) * 2);
            drawSprite(ctx, PROP_MILK_BOTTLE, bx + 35, activeBy + 6 + bob, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, bx - 14, activeBy + 8 - bob, BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, bx + 13, activeBy - 16 + bob, BASE_PALETTE);
            break;
          }
          case 'pipes': {
            const hitting = Math.floor(t * 4.5) % 2 === 1;
            drawSprite(ctx, PROP_WRENCH, bx + 27, activeBy + (hitting ? 16 : 10), BASE_PALETTE);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(112, 48 + S, 22, 6);
            ctx.fillRect(112, 48 + S, 6, 12);
            ctx.fillStyle = '#66D1B0';
            ctx.fillRect(113, 49 + S, 20, 4);
            ctx.fillRect(113, 49 + S, 4, 10);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 76 + S, 14, 11);
            ctx.fillStyle = '#7AC7E8';
            ctx.fillRect(109, 77 + S, 12, 9);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(110, 78 + S, 10, 2);
            const dropY = 61 + S + (Math.floor(t * 20) % 14);
            ctx.fillStyle = '#4A96BD';
            ctx.fillRect(114, dropY, 3, 4);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(115, dropY + 1, 1, 1);
            break;
          }
          case 'boiler': {
            drawSprite(ctx, PROP_HEATER, 30, 78 + S, BASE_PALETTE);
            drawSprite(ctx, PROP_THERMOMETER, 112, 58 + S, BASE_PALETTE);
            if (Math.floor(t * 6) % 2 === 0) {
              ctx.fillStyle = '#FFF5B3';
              ctx.fillRect(34, 81 + S, 4, 2);
            }
            const steam = Math.floor(t * 7) % 12;
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(32, 74 + S - steam, 3, 3);
            ctx.fillRect(38, 70 + S - steam, 2, 2);
            ctx.fillRect(106, 62 + S - steam, 2, 2);
            break;
          }
          case 'fan': {
            const fx = 114;
            const fy = 62 + S;
            const phase = Math.floor(t * 1.5) % 2;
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
            const wind = Math.floor(t * 10) % 16;
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(104 - wind, 58 + S, 6, 1);
            ctx.fillRect(100 - wind, 66 + S, 5, 1);
            break;
          }
          case 'paint': {
            ctx.fillStyle = '#361F17';
            ctx.fillRect(106, 79 + S, 10, 8);
            ctx.fillStyle = '#7AC7E8';
            ctx.fillRect(107, 80 + S, 8, 6);
            ctx.fillStyle = '#FF8E9B';
            ctx.fillRect(98, 86 + S, 10, 2);
            drawSprite(ctx, PROP_HEART, 34, 46 + S + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            drawSprite(ctx, PROP_HEART, 118, 48 + S - Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            break;
          }
          case 'expandWall': {
            const push = Math.round((Math.sin(t * 4) * 0.5 + 0.5) * 4);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(50 - push, 52 + S, 7, 36);
            ctx.fillStyle = '#C88E58';
            ctx.fillRect(51 - push, 53 + S, 5, 34);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(103 + push, 52 + S, 7, 36);
            ctx.fillStyle = '#C88E58';
            ctx.fillRect(104 + push, 53 + S, 5, 34);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(40 - push, 68 + S, 8, 2);
            ctx.fillRect(112 + push, 68 + S, 8, 2);
            if (Math.floor(t * 4) % 2 === 0) {
              ctx.fillStyle = '#7AC7E8';
              ctx.fillRect(bx + 27, activeBy + 8, 2, 3);
            }
            break;
          }
          case 'feast': {
            ctx.fillStyle = '#361F17';
            ctx.fillRect(100, 74 + S, 24, 14);
            ctx.fillStyle = '#C88E58';
            ctx.fillRect(101, 75 + S, 22, 4);
            ctx.fillStyle = '#996438';
            ctx.fillRect(103, 79 + S, 3, 8);
            ctx.fillRect(118, 79 + S, 3, 8);
            drawSprite(ctx, PROP_DONUT, 102, 67 + S, BASE_PALETTE);
            drawSprite(ctx, PROP_STAR, 38, 52 + S + Math.round(Math.sin(t * 3.5) * 2), BASE_PALETTE);
            break;
          }
          case 'bloodBoost': {
            ctx.fillStyle = '#361F17';
            ctx.fillRect(106, 74 + S, 14, 13);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(107, 75 + S, 12, 11);
            ctx.fillStyle = '#7AC7E8';
            ctx.fillRect(109, 78 + S, 8, 5);
            const mist = Math.floor(t * 8) % 10;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(112, 70 + S - mist, 2, 2);
            ctx.fillRect(114, 66 + S - mist, 2, 2);
            break;
          }
          case 'elevator': {
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 34 + S, 18, 52);
            ctx.fillStyle = '#E8D9BE';
            ctx.fillRect(110, 36 + S, 14, 48);
            const elevY = 58 + S + Math.round(Math.sin(t * 2.2) * 14);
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
            if (Math.floor(t * 3) % 2 === 0) {
              drawSprite(ctx, PROP_QUESTION, bx + 13, activeBy - 14, BASE_PALETTE);
            }
            break;
          }
          case 'wallpaper': {
            const ry = 40 + S + Math.round((Math.sin(t * 4.5) * 0.5 + 0.5) * 16);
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
            const kicking = Math.floor(t * 4) % 2 === 0;
            const knock = kicking ? 2 : 0;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(102 + knock, 68 + S, 12, 18);
            ctx.fillStyle = '#FF8E9B';
            ctx.fillRect(103 + knock, 69 + S, 10, 16);
            ctx.fillStyle = '#FFF8EA';
            ctx.fillRect(105 + knock, 72 + S, 6, 10);
            if (kicking) {
              drawSprite(ctx, PROP_STAR, bx + 31, activeBy + 18, BASE_PALETTE);
              drawSprite(ctx, PROP_STAR, bx + 38, activeBy + 10, BASE_PALETTE);
            }
            break;
          }
          case 'boxes': {
            const stackX = weekData.stage === 6 ? 92 : 104;
            const wiggle = Math.floor(t * 3) % 2;
            drawSprite(ctx, PROP_BOX, stackX, 78 + S, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, stackX + 1, 70 + S, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, stackX - 1, 62 + S, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, stackX + wiggle, 54 + S, BASE_PALETTE);
            drawSprite(ctx, PROP_BOX, 34, 78 + S, BASE_PALETTE);
            break;
          }
          case 'breathe': {
            const puff = Math.floor(t * 5) % 8;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(bx + 26 + puff, activeBy + 15, 3, 2);
            ctx.fillRect(bx + 30 + puff, activeBy + 13, 2, 2);
            break;
          }
          case 'oilGate': {
            const hitting = Math.floor(t * 4.5) % 2 === 1;
            drawSprite(ctx, PROP_OILCAN, bx + 26, activeBy + (hitting ? 17 : 14), BASE_PALETTE);
            ctx.fillStyle = '#361F17';
            ctx.fillRect(112, 46 + S, 8, 40);
            ctx.fillStyle = '#C88E58';
            ctx.fillRect(113, 47 + S, 6, 38);
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(111, 66 + S, 4, 5);
            const drop = Math.floor(t * 12) % 10;
            ctx.fillStyle = '#F7C63E';
            ctx.fillRect(109, 64 + S + drop, 2, 3);
            break;
          }
          case 'massage': {
            ctx.fillStyle = '#361F17';
            ctx.fillRect(106, 68 + S, 14, 19);
            ctx.fillStyle = '#847B72';
            ctx.fillRect(107, 69 + S, 12, 17);
            drawSprite(ctx, PROP_SIREN, 108, 61 + S, BASE_PALETTE);
            if (Math.floor(t * 6) % 2 === 0) {
              ctx.fillStyle = 'rgba(255, 126, 114, 0.38)';
              ctx.fillRect(104, 57 + S, 18, 12);
            }
            break;
          }
          case 'nightGym': {
            const noteY = Math.round(Math.sin(t * 4) * 3);
            drawSprite(ctx, PROP_NOTE, 34, 42 + S + noteY, BASE_PALETTE);
            drawSprite(ctx, PROP_NOTE, 116, 44 + S - noteY, BASE_PALETTE);
            break;
          }
          case 'rehearsal': {
            if (weekData.stage !== 6) {
              drawSprite(ctx, PROP_SUITCASE, 104, 76 + S, BASE_PALETTE);
            }
            drawSprite(ctx, PROP_CLOCK, 36, 54 + S + Math.round(Math.sin(t * 3) * 2), BASE_PALETTE);
            const sig = Math.floor(t * 3) % 3;
            ctx.fillStyle = '#361F17';
            ctx.fillRect(108, 42 + S, 8, 20);
            ctx.fillStyle = sig === 0 ? '#FF7E72' : '#5C554E';
            ctx.fillRect(110, 44 + S, 4, 4);
            ctx.fillStyle = sig === 1 ? '#F7C63E' : '#5C554E';
            ctx.fillRect(110, 50 + S, 4, 4);
            ctx.fillStyle = sig === 2 ? '#66D1B0' : '#5C554E';
            ctx.fillRect(110, 56 + S, 4, 4);
            break;
          }
          case 'seated': {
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

      // 말풍선 꼬리가 복쮸 가로 위치를 부드럽게 추적!
      if (bubbleTailRef.current) {
        const pct = Math.max(14, Math.min(86, ((currentBabyX + 16) / PIXEL_W) * 100));
        bubbleTailRef.current.style.left = `${pct.toFixed(1)}%`;
      }

      // 4) 탭 / 쓰다듬기 시 떠오르는 도트 하트들
      st.hearts = st.hearts.filter((h) => now - h.bornAt < 950);
      st.hearts.forEach((h) => {
        const age = (now - h.bornAt) / 950;
        drawSprite(ctx, PROP_HEART, h.x - 3, h.y - Math.round(age * 18), BASE_PALETTE);
      });
    };

    render(startMs);
    return () => window.cancelAnimationFrame(rafId);
  }, [weekData.week, weekData.stage, scene, interaction, bgmPlaying, collection, covered, room, outfit]);

  const triggerTapCheer = (px: number, py: number) => {
    const now = performance.now();
    animStateRef.current.happyUntil = now + 1300;
    animStateRef.current.hearts.push({ x: px, y: py, bornAt: now });

    const pool = TOUCH_SPEECHES_BY_STAGE[weekData.stage];
    const picked = pickVariedSpeech(`touch_stage_${weekData.stage}`, pool);
    setTouchSpeech(picked);
    onTapBokjjyu();
  };

  // 터치 탭(인사) vs 손가락 스르륵 문지르기(쓰다듬기!) 자동 구분
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = rubRef.current;
    r.down = true;
    r.dist = 0;
    r.triggered = false;
    r.lastX = e.clientX;
    r.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = rubRef.current;
    if (!r.down) return;
    const dx = e.clientX - r.lastX;
    const dy = e.clientY - r.lastY;
    r.lastX = e.clientX;
    r.lastY = e.clientY;
    r.dist += Math.hypot(dx, dy);

    if (r.dist > 34 && !r.triggered) {
      r.triggered = true;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = Math.round(((e.clientX - rect.left) / rect.width) * PIXEL_W);
      const py = Math.round(((e.clientY - rect.top) / rect.height) * PIXEL_H);
      animStateRef.current.hearts.push({ x: px, y: py, bornAt: performance.now() });
      onRubPet();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = rubRef.current;
    const wasTap = r.down && r.dist < 12 && !r.triggered;
    r.down = false;
    if (wasTap) {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = Math.round(((e.clientX - rect.left) / rect.width) * PIXEL_W);
      const py = Math.round(((e.clientY - rect.top) / rect.height) * PIXEL_H);
      if (scene === 'idle' && !interaction) {
        const radius = Math.max(12, 22 * PIXEL_W / rect.width);
        if (Math.abs(px - room.x) < radius && Math.abs(py - room.y) < radius) {
          onPlay(weekData.week);
          return;
        }
        const slots = displaySlots(room);
        if (collection.equipped.pet && Math.abs(px - slots.pet) < 15 && Math.abs(py - 116) < 14) {
          onPlay(collection.equipped.pet);
          return;
        }
        if (collection.equipped.decor && px < 32 && Math.abs(py - slots.decor - 12) < 16) {
          onPlay(collection.equipped.decor);
          return;
        }
        if (collection.equipped.doll && px >= 131 && Math.abs(py - slots.doll - 10) < 16) {
          onPlay(collection.equipped.doll);
          return;
        }
        const earlier = Object.keys(ROOMS).map(Number).reverse()
          .find(w => w < weekData.week && w >= [0, 4, 8, 13, 20, 28, 36][weekData.stage] &&
            Math.hypot(px - ROOMS[w].x, py - ROOMS[w].y) < 9);
        if (earlier) {
          onPlay(earlier);
          return;
        }
      }
      triggerTapCheer(px, py);
    }
  };

  const frameColors=findItem(collection.equipped.frame)?.colors;
  const framePos = ROOM_FRAME_POS[weekData.stage];
  const isNightScene = scene === 'nightGym' && interaction === null;
  const weeklyPhoto = getWeeklyPhoto(weekData.week);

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
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          rubRef.current.down = false;
        }}
      >
        <canvas
          role="button"
          tabIndex={0}
          aria-label="복쮸의 뱃속 하우스 (터치하면 인사, 문지르면 쓰다듬기)"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerTapCheer(80, 54 + S);
            }
          }}
          ref={canvasRef}
          width={PIXEL_W}
          height={PIXEL_H}
          className="pixel-canvas"
        />

        {/* 방 벽에 걸린 엄마·아빠 16비트 도트 가족사진 액자 (누르면 확대 보기!) */}
        <button
          type="button"
          className={`room-couple-frame frame-${collection.equipped.frame ?? 'wood'} ${isNightScene ? 'night-dim' : ''}`}
          style={{ left: framePos.left, top: framePos.top, background: frameColors ? `repeating-linear-gradient(45deg, ${frameColors[0]} 0 4px, ${frameColors[1]} 4px 8px)` : undefined }}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onOpenFamilyPhoto();
          }}
          aria-label={`복쮸 방 벽에 걸린 ${weekData.week}주차 가족사진 액자 (${weeklyPhoto.title}) 크게 보기`}
          title={`${weekData.week}주차 추억 액자 · ${weeklyPhoto.title}`}
        >
          <span className="room-frame-pin" aria-hidden="true" />
          <span className="room-frame-inner">
            <img
              key={weeklyPhoto.id}
              src={weeklyPhoto.src}
              alt={`${weekData.week}주차 추억 도트 사진: ${weeklyPhoto.title}`}
              className="room-frame-img"
              draggable={false}
            />
          </span>
        </button>

        {/* 방 안 상단에 복쮸를 향해 실시간으로 꼬리가 따라가는 픽셀 말풍선 */}
        <div className="bokjjyu-bubble-layer" aria-live="polite">
          <div key={activeSpeech} className="bokjjyu-bubble">
            <p className="bokjjyu-bubble-text">
              <span className="bokjjyu-bubble-name">복쮸</span>
              “{activeSpeech}”
              <span className="rpg-cursor" aria-hidden="true">
                ▼
              </span>
            </p>
            <span
              ref={bubbleTailRef}
              className="bokjjyu-bubble-tail"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* 방 하단 좌우 구석 컴팩트 라벨 */}
        <span className="pixel-stage-tag">
          LV.{weekData.stage} {weekData.stageName}
        </span>
        <span className="pixel-action-tag">{annotation}</span>
      </div>
      <div className="room-play-row">
        <div><strong>{room.title}</strong><small>{outfit.name}</small></div>
        <button className="room-try" type="button" onClick={() => onPlay(weekData.week)}>
          <span aria-hidden="true">✦ </span>{room.action}
        </button>
      </div>
    </div>
  );
};
