import React, { useEffect, useRef, useState } from 'react';
import { scannerSound } from '../../utils/sound';
import type { MiniGameResult } from './types';

interface HouseTowerGameProps {
  bestFloors?: number;
  onComplete: (result: MiniGameResult) => void;
}

interface TowerBlock {
  x: number;
  w: number;
  color: string;
  windowColor: string;
}

const GW = 160;
const GH = 172;
const BLOCK_H = 14;
const BASE_Y = GH - 18;

const FLOOR_THEMES = [
  { color: '#F6C89F', win: '#FFF5B3' },
  { color: '#FF9E8A', win: '#FFF8EB' },
  { color: '#7EE0C3', win: '#FFFDF7' },
  { color: '#F7C63E', win: '#FFF8E2' },
  { color: '#9BD7F0', win: '#FFFDF7' },
  { color: '#E8B5D6', win: '#FFF8EB' },
];

export const HouseTowerGame: React.FC<HouseTowerGameProps> = ({ bestFloors, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [floors, setFloors] = useState(0);
  const [perfectStreak, setPerfectStreak] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);
  const [result, setResult] = useState<MiniGameResult | null>(null);

  const stRef = useRef({
    stack: [] as TowerBlock[],
    curX: 46,
    curW: 68,
    dir: 1 as 1 | -1,
    speed: 62,
    cameraY: 0,
    targetCamY: 0,
    perfectCount: 0,
    perfectFlashUntil: 0,
  });

  const startGame = () => {
    stRef.current = {
      stack: [{ x: 46, w: 68, color: '#D7A876', windowColor: '#FFF5B3' }],
      curX: 16,
      curW: 68,
      dir: 1,
      speed: 62,
      cameraY: 0,
      targetCamY: 0,
      perfectCount: 0,
      perfectFlashUntil: 0,
    };
    setFloors(0);
    setPerfectStreak(0);
    setBanner(null);
    setResult(null);
    setPhase('playing');
    scannerSound.play('unlock');
  };

  const dropBlock = () => {
    if (phase !== 'playing') return;
    const st = stRef.current;
    const prev = st.stack[st.stack.length - 1];
    const diff = st.curX - prev.x;
    const absDiff = Math.abs(diff);

    // 빗나감 -> 아쉽게 마무리 (지금까지 쌓은 층수 축하!)
    if (absDiff >= st.curW - 3) {
      const built = st.stack.length - 1;
      scannerSound.play('warmth');
      const res: MiniGameResult = {
        gameId: 'tower',
        score: built,
        scoreUnit: '층',
        heartsEarned: built >= 5 ? 3 : 2,
        nutritionEarned: Math.min(25, 10 + built),
        summaryText: `복쮸 하우스 ${built}층 건축 성공!`,
        bokjjyuReaction:
          built >= 10
            ? `우와 ${built}층 초고층 복쮸 타워예요!! 엄마 진짜 건축 천재예요!`
            : built >= 5
              ? `${built}층이나 튼튼하게 쌓아 주셨어요! 전망이 너무 좋아요 엄마!`
              : '헤헤, 처음이라 조금 흔들렸죠? 저랑 같이 한 번 더 쌓아 봐요 엄마!',
      };
      setResult(res);
      setPhase('done');
      onComplete(res);
      return;
    }

    const theme = FLOOR_THEMES[(st.stack.length - 1) % FLOOR_THEMES.length];
    let placedX = st.curX;
    let placedW = st.curW;

    if (absDiff <= 3.5) {
      // PERFECT! 아래 층과 정확히 스냅 + 살짝 폭 회복 보너스
      placedX = prev.x;
      placedW = Math.min(68, prev.w + 2);
      st.perfectCount += 1;
      st.perfectFlashUntil = performance.now() + 450;
      setPerfectStreak(st.perfectCount);
      setBanner(st.perfectCount >= 2 ? `★ PERFECT x${st.perfectCount}!` : '★ PERFECT!');
      scannerSound.play('sparkle');
    } else {
      const left = Math.max(prev.x, st.curX);
      const right = Math.min(prev.x + prev.w, st.curX + st.curW);
      placedX = left;
      placedW = Math.max(8, right - left);
      st.perfectCount = 0;
      setPerfectStreak(0);
      setBanner(null);
      scannerSound.play('hammer');
    }

    st.stack.push({
      x: placedX,
      w: placedW,
      color: theme.color,
      windowColor: theme.win,
    });

    const newFloors = st.stack.length - 1;
    setFloors(newFloors);

    // 다음 층 준비
    st.curW = placedW;
    st.curX = newFloors % 2 === 0 ? 10 : GW - placedW - 10;
    st.dir = newFloors % 2 === 0 ? 1 : -1;
    st.speed = Math.min(126, 62 + newFloors * 4.2);

    if (newFloors >= 5) {
      st.targetCamY = (newFloors - 4) * BLOCK_H;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = stRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, GW, GH);

      // 층수에 따라 하늘색이 낮 -> 노을 -> 별빛으로 서서히 변함!
      const heightProg = Math.min(1, st.cameraY / 160);
      ctx.fillStyle =
        heightProg < 0.45 ? '#FFF5DF' : heightProg < 0.8 ? '#FFE0C4' : '#313B66';
      ctx.fillRect(0, 0, GW, GH);

      if (heightProg >= 0.65) {
        ctx.fillStyle = '#FFF7C2';
        for (let i = 0; i < 12; i++) {
          const sx = (i * 37 + 13) % (GW - 8);
          const sy = (i * 29 + 9) % (GH - 30);
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      st.cameraY += (st.targetCamY - st.cameraY) * Math.min(1, dt * 8);

      // 땅
      const groundY = Math.round(BASE_Y + st.cameraY);
      if (groundY < GH) {
        ctx.fillStyle = '#8CC98B';
        ctx.fillRect(0, groundY, GW, GH - groundY);
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(0, groundY, GW, 2);
      }

      // 쌓인 층들 그리기
      st.stack.forEach((blk, idx) => {
        const y = Math.round(BASE_Y - (idx + 1) * BLOCK_H + st.cameraY);
        if (y > GH + 4 || y < -BLOCK_H) return;
        const rx = Math.round(blk.x);
        const rw = Math.round(blk.w);

        ctx.fillStyle = '#361F17';
        ctx.fillRect(rx, y, rw, BLOCK_H);
        ctx.fillStyle = blk.color;
        ctx.fillRect(rx + 1, y + 1, rw - 2, BLOCK_H - 2);
        // 상단 하이라이트
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(rx + 1, y + 1, rw - 2, 2);

        // 창문 디테일 (너비 24px 이상일 때)
        if (rw >= 24 && idx > 0) {
          ctx.fillStyle = '#5C4033';
          ctx.fillRect(rx + Math.floor(rw / 2) - 4, y + 4, 8, 6);
          ctx.fillStyle = blk.windowColor;
          ctx.fillRect(rx + Math.floor(rw / 2) - 3, y + 5, 6, 4);
        }
      });

      // 현재 크레인에 매달려 움직이는 층
      if (phase === 'playing') {
        st.curX += st.dir * st.speed * dt;
        if (st.curX <= 4) {
          st.curX = 4;
          st.dir = 1;
        } else if (st.curX + st.curW >= GW - 4) {
          st.curX = GW - 4 - st.curW;
          st.dir = -1;
        }

        const curY = Math.round(BASE_Y - (st.stack.length + 1) * BLOCK_H + st.cameraY - 12);
        const rx = Math.round(st.curX);
        const rw = Math.round(st.curW);
        const theme = FLOOR_THEMES[(st.stack.length - 1) % FLOOR_THEMES.length];

        // 크레인 줄
        ctx.fillStyle = '#5C4033';
        ctx.fillRect(rx + Math.floor(rw / 2), 0, 2, Math.max(0, curY));

        // 매달린 블록
        ctx.fillStyle = '#361F17';
        ctx.fillRect(rx, curY, rw, BLOCK_H);
        ctx.fillStyle = theme.color;
        ctx.fillRect(rx + 1, curY + 1, rw - 2, BLOCK_H - 2);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(rx + 1, curY + 1, rw - 2, 2);
      }

      // PERFECT 반짝이 효과
      if (now < st.perfectFlashUntil) {
        ctx.fillStyle = 'rgba(255, 245, 179, 0.35)';
        ctx.fillRect(0, 0, GW, GH);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>🧱 {floors}층</span>
        {perfectStreak > 0 && <span>✨ {perfectStreak}연속</span>}
        {bestFloors !== undefined && <span>🏆 최고 {bestFloors}층</span>}
      </div>

      <div className="minigame-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={GW}
          height={GH}
          className="minigame-canvas"
          onPointerDown={(e) => {
            e.preventDefault();
            dropBlock();
          }}
        />

        {banner && phase === 'playing' && (
          <span key={`${floors}-${banner}`} className="tower-perfect-banner">
            {banner}
          </span>
        )}

        {phase === 'ready' && (
          <div className="minigame-overlay">
            <h4>🧱 복쮸 집 높이 쌓기</h4>
            <p>
              크레인에 매달린 층이 가운데 올 때 화면을 톡 눌러 주세요!
              <br />
              딱 맞게 올리면 ✨ PERFECT 보너스!
            </p>
            <button type="button" className="primary-btn" onClick={startGame}>
              건축 시작!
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
              더 높게 도전하기!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
