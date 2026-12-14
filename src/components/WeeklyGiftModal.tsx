import { DreamGifts } from './DreamGifts';
import { dreamCave } from '../data/collection';
import { ROOMS } from '../data/playroom';
import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { WeekData } from '../types';
import { scannerSound } from '../utils/sound';
import { getWeeklyPhoto } from '../data/weeklyPhotos';
import { PREVIEW_SIZE, drawWeeklyItemPreview, getWeeklyItemMeaning } from '../pixel/weeklyItemPreview';

interface WeeklyGiftModalProps {
  weekData: WeekData | null;
  onClose: () => void;
  previewDream?: boolean;
  onDream?: () => void;
}

type UnboxPhase = 'sealed' | 'rolling' | 'opened';

const WeeklyItemCanvas: React.FC<{ week: number }> = ({ week }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      drawWeeklyItemPreview(ctx, week, (now - start) / 1000);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [week]);

  return (
    <div className="gift-pixel-showcase" aria-hidden="true">
      <canvas ref={canvasRef} width={PREVIEW_SIZE} height={PREVIEW_SIZE} className="gift-pixel-canvas" />
    </div>
  );
};

export const WeeklyGiftModal: React.FC<WeeklyGiftModalProps> = ({
  weekData,
  onDream,
  previewDream,
  onClose,
}) => {
  const [phase, setPhase] = useState<UnboxPhase>('sealed');
  const [drumText, setDrumText] = useState('🥁 두구…');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    if (weekData) {
      setPhase('sealed');
      setDrumText('🥁 두구…');
    }
    return () => clearTimers();
  }, [weekData]);

  if (!weekData) return null;

  const weeklyPhoto = getWeeklyPhoto(weekData.week);
  const itemMeaning = getWeeklyItemMeaning(weekData.week);

  const handleUnbox = () => {
    if (phase !== 'sealed') return;
    clearTimers();
    setPhase('rolling');
    setDrumText('🥁 두구…');
    scannerSound.playDrumroll();

    timersRef.current.push(
      window.setTimeout(() => setDrumText('🥁 두구두구…'), 320),
      window.setTimeout(() => setDrumText('🥁 두구두구두구!!'), 680),
      window.setTimeout(() => {
        setPhase('opened');
        scannerSound.play('milestone');
      }, 1150)
    );
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${weekData.week}주차 서프라이즈 선물`}
    >
      <div className="modal-sheet modal-compact gift-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>🎁 {weekData.week}주차 서프라이즈 선물</h3>
            <p className="modal-sub">{weekData.week}주차가 열리며 복쮸 방에 새 선물이 도착했어요!</p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll gift-body">
          {phase !== 'opened' ? (
            <button
              type="button"
              className={`gift-box-stage ${phase === 'rolling' ? 'is-rolling' : ''}`}
              onClick={handleUnbox}
              disabled={phase === 'rolling'}
            >
              {phase === 'rolling' && <div className="gift-drum-glow" aria-hidden="true" />}

              <div
                className={`gift-box-pixel ${phase === 'rolling' ? 'is-rolling' : ''}`}
                aria-hidden="true"
              >
                <div className="gift-ribbon-top" />
                <div className="gift-lid" />
                <div className="gift-base">
                  <div className="gift-ribbon-v" />
                </div>
              </div>

              {phase === 'rolling' ? (
                <>
                  <strong className="gift-drum-text">{drumText}</strong>
                  <span className="gift-tap-sub">복쮸 방에 어떤 도트 선물이 생길까요?! ✨</span>
                </>
              ) : (
                <>
                  <strong className="gift-tap-title">
                    {weekData.week}주차 선물 상자를 톡 눌러 열어 보세요!
                  </strong>
                  <span className="gift-tap-sub">
                    복쮸 방 새 도트 선물 + 이번 주 추억 액자 + 아빠 응원 쪽지
                  </span>
                </>
              )}
            </button>
          ) : (
            <div className="gift-unboxed">
              {/* 축하 콘페티 띠 */}
              <div className="gift-confetti-bar" aria-hidden="true">
                <span>✨</span>
                <span>🎉</span>
                <span>💛</span>
                <span>✨</span>
                <span>🎉</span>
              </div>

              {onDream && (
                <button type="button" className="dream-invite" onClick={onDream}>
                  <span>외할머니의 태몽 선물</span>
                  <strong>
                    {dreamCave.name} {previewDream ? '미리보기' : '열어 보기'} ›
                  </strong>
                  <DreamGifts />
                  <small>
                    {previewDream
                      ? '실제 주차에 네 가지 선물을 함께 받아요.'
                      : '꾸미기에 네 가지 태몽 선물이 도착했어요.'}
                  </small>
                </button>
              )}

              {/* 실제 복쮸 방에 추가되는 도트 아이템 쇼케이스! */}
              <div className="gift-item-reveal gift-item-showcase-card">
                <WeeklyItemCanvas week={weekData.week} />
                <div className="gift-item-info">
                  <span className="gift-new-badge">NEW ROOM ITEM</span>
                  <strong>
                    {weekData.newItemEmoji} {weekData.newItemName}
                  </strong>
                  <span className="gift-item-size">
                    {ROOMS[weekData.week].title} · {ROOMS[weekData.week].outfit.name}
                  </span>
                  <span className="gift-item-size">
                    반짝이는 소품을 눌러 {ROOMS[weekData.week].action}
                  </span>
                  <span className="gift-item-size">
                    이번 주 크기: {weekData.sizeFruit} ({weekData.sizeMeasure})
                  </span>
                </div>
              </div>

              {/* 이 선물이 담고 있는 의미 설명 */}
              <div className="gift-meaning-box">
                <span className="gift-meaning-label">💡 이 선물이 담긴 의미</span>
                <p>{itemMeaning}</p>
              </div>

              <div className="gift-photo-reveal">
                <div className="gift-photo-thumb-frame">
                  <img
                    src={weeklyPhoto.src}
                    alt={`${weekData.week}주차 추억 도트 액자: ${weeklyPhoto.title}`}
                    className="gift-photo-thumb"
                  />
                </div>
                <div className="gift-item-info">
                  <span className="gift-new-badge">NEW PHOTO FRAME</span>
                  <strong>🖼️ {weeklyPhoto.title}</strong>
                  <span className="gift-item-size">{weeklyPhoto.subtitle}</span>
                </div>
              </div>

              <p className="gift-headline">
                <Sparkles size={14} className="accent-yellow" /> {weekData.unlockHeadline}
              </p>

              <div className="gift-dad-letter">
                <span className="gift-letter-label">💌 아빠의 {weekData.week}주차 응원 쪽지</span>
                <p>“{weekData.dadNote}”</p>
              </div>

              <button type="button" className="primary-btn gift-confirm-btn" onClick={onClose}>
                새 선물이 놓인 {weekData.week}주차 방 구경하기!
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
