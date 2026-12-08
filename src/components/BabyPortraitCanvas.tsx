import React, { useEffect, useRef } from 'react';
import type { DoodleScene, StageId } from '../types';
import { BabyMood, drawBabyPortrait48 } from '../pixel/babyHiRes';

interface BabyPortraitCanvasProps {
  stage: StageId;
  scene: DoodleScene;
  mood: BabyMood;
  speechKey: string;
}

export const BabyPortraitCanvas: React.FC<BabyPortraitCanvasProps> = ({
  stage,
  scene,
  mood,
  speechKey,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const started = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const elapsed = (now - started) / 1000;
      const blink = elapsed % 3.4 > 3.22;
      // 대사가 바뀐 직후 1.4초 동안 아기가 쫑알쫑알 말하는 입 모션!
      const talkOpen = elapsed < 1.4 && Math.floor(elapsed * 8) % 2 === 0;
      drawBabyPortrait48(ctx, stage, scene, mood, blink, talkOpen);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [stage, scene, mood, speechKey]);

  return (
    <div className="rpg-portrait-frame" aria-hidden="true">
      <canvas ref={canvasRef} width={48} height={48} className="rpg-portrait-canvas" />
    </div>
  );
};
