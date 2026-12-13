import { useGame, useRun } from './arcade';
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

const BUILDINGS = [
  { id: 'cottage', name: '딸기', colors: ['#f6999b', '#de656f', '#ffc5a2'], win: '#fff2ce' },
  { id: 'castle', name: '바다', colors: ['#89cce2', '#4f93ba', '#68cdb2'], win: '#eafff8' },
  { id: 'lighthouse', name: '달빛', colors: ['#656c99', '#9481c0', '#ffc766'], win: '#fff699' },
];

export const HouseTowerGame: React.FC<HouseTowerGameProps> = ({ bestFloors, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [themeIndex, setThemeIndex] = useState(0);
  const building = BUILDINGS[themeIndex];
  const [floors, setFloors] = useState(0);
  const [perfectStreak, setPerfectStreak] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);
  const { clock } = useGame(phase === 'playing');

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

    setPhase('playing');
    scannerSound.play('unlock');
  };

  const finishBuilding = () => {
    if (phase !== 'playing' || clock.paused) return;
    const st = stRef.current;
    const built = st.stack.length - 1;
    scannerSound.play('warmth');
    const res: MiniGameResult = {
      gameId: 'tower',
      score: built,
      prizes: built >= 5 ? [building.id] : [],
      detail:
        building.name +
        ' 타워 · ' +
        (built >= 5 ? '미니어처 완성!' : '5층을 쌓으면 방에 놓을 수 있어요.'),
      bonus: Math.floor(built / 2),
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

    setPhase('done');
    onComplete(res);
  };

  useRun(floors, finishBuilding);

  const dropBlock = () => {
    if (clock.paused || phase !== 'playing') return;
    const st = stRef.current;
    const prev = st.stack[st.stack.length - 1];
    const diff = st.curX - prev.x;
    const absDiff = Math.abs(diff);

    // 빗나감 -> 아쉽게 마무리 (지금까지 쌓은 층수 축하!)
    if (absDiff >= st.curW - 3) {
      finishBuilding();
      return;
    }

    const theme = { color: building.colors[(st.stack.length - 1) % 3], win: building.win };
    let placedX = st.curX;
    let placedW = st.curW;

    if (absDiff <= 3.5) {
      // PERFECT! 아래 층과 정확히 스냅 + 살짝 폭 회복 보너스
      placedX = prev.x;
      placedW = Math.min(68, prev.w + 2);
      st.perfectCount += 1;
      st.perfectFlashUntil = clock.now() + 450;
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
    if (newFloors === 5) {
      setBanner('5층 완성! 기념품 확보');
      scannerSound.play('milestone');
    }
    if (st.perfectCount > 0 && st.perfectCount % 3 === 0 && placedW < 68) {
      const extra = Math.min(12, 68 - placedW, 2 * (placedX - 4), 2 * (GW - 4 - placedX - placedW));
      placedW += Math.max(0, extra);
      st.stack[newFloors].w = placedW;
      st.stack[newFloors].x -= Math.max(0, extra) / 2;
      setBanner('정확하게 3번! 바닥 확장');
    }

    // 다음 층 준비
    st.stack[newFloors].x = Math.max(4, Math.min(GW - 4 - placedW, st.stack[newFloors].x));
    st.curW = placedW;
    st.curX = newFloors % 2 === 0 ? 10 : GW - placedW - 10;
    st.dir = newFloors % 2 === 0 ? 1 : -1;
    st.speed = Math.min(126, 62 + newFloors * 4.2);

    if (newFloors >= 5) {
      st.targetCamY = (newFloors - 4) * BLOCK_H;
    }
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
      const st = stRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, GW, GH);

      // 층수에 따라 하늘색이 낮 -> 노을 -> 별빛으로 서서히 변함!
      const heightProg = Math.min(1, st.cameraY / 160);
      ctx.fillStyle = heightProg < 0.45 ? '#FFF5DF' : heightProg < 0.8 ? '#FFE0C4' : '#313B66';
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

      // A different skyline, masonry and window style for each collectible.
      const skyline = ['#edc3aa', '#abcdd1', '#9b98c4'][themeIndex];
      for (let i = 0; i < 9; i++) {
        const base = GH - 32 - ((i * 29) % 40) + Math.round(st.cameraY * 0.42);
        ctx.fillStyle = skyline;
        if (base < GH) ctx.fillRect(i * 19, base, 17, GH - base);
        if (base < GH) {
          ctx.fillStyle = '#fff3c3';
          for (let j = 0; j < 3; j++) ctx.fillRect(i * 19 + 2 + j * 5, base + 4, 3, 4);
        }
      }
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
          const count = Math.min(4, Math.floor(rw / 14));
          for (let i = 0; i < count; i++) {
            const cx = rx + Math.round(((i + 0.5) * rw) / count);
            ctx.fillStyle = '#5C4033';
            ctx.fillRect(cx - 4, y + 4, 8, 7);
            ctx.fillStyle = blk.windowColor;
            ctx.fillRect(cx - 3, y + 5, 6, 5);
            ctx.fillStyle = '#784e4c';
            if (themeIndex === 0) ctx.fillRect(cx, y + 5, 1, 5);
            else if (themeIndex === 1) ctx.fillRect(cx - 3, y + 7, 6, 1);
            else ctx.fillRect(cx - 1, y + 6, 2, 2);
          }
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
        const theme = { color: building.colors[(st.stack.length - 1) % 3], win: building.win };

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
  }, [phase, clock, building, themeIndex]);

  return (
    <div className="minigame-stage">
      <div className="minigame-hud">
        <span>
          {building.name} {floors}층 {floors >= 5 ? '🏠' : '/ 5'}
        </span>
        {perfectStreak > 0 && <span>✨ {perfectStreak}연속</span>}
        {phase === 'ready' && bestFloors !== undefined && <span>🏆 최고 {bestFloors}층</span>}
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
              탭해서 5층을 쌓으면 방에 놓을 미니어처를 얻어요.
              <br />
              3번 연속 딱 맞추면 발판이 넓어져요!
            </p>
            <div className="arc-choices">
              {BUILDINGS.map((b, i) => (
                <button
                  type="button"
                  key={b.id}
                  aria-pressed={i === themeIndex}
                  onClick={() => setThemeIndex(i)}
                >
                  {b.name}
                </button>
              ))}
            </div>
            <button type="button" className="primary-btn" onClick={startGame}>
              건축 시작!
            </button>
          </div>
        )}
      </div>
      {phase === 'playing' && (
        <button type="button" className="arc-btn cash-out" disabled={floors < 5} onClick={finishBuilding}>
          {floors < 5 ? '기념품까지 ' + (5 - floors) + '층' : '여기서 완성하고 기념품 받기'}
        </button>
      )}
    </div>
  );
};
