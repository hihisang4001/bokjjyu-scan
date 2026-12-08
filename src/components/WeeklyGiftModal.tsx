import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { WeekData } from '../types';
import { scannerSound } from '../utils/sound';
import { getWeeklyPhoto } from '../data/weeklyPhotos';

interface WeeklyGiftModalProps {
  weekData: WeekData | null;
  onClose: () => void;
}

export const WeeklyGiftModal: React.FC<WeeklyGiftModalProps> = ({
  weekData,
  onClose,
}) => {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (weekData) setOpened(false);
  }, [weekData]);

  if (!weekData) return null;

  const weeklyPhoto = getWeeklyPhoto(weekData.week);

  const handleUnbox = () => {
    setOpened(true);
    scannerSound.play('unlock');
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
            <p className="modal-sub">
              {weekData.week}주차가 열리며 복쮸 방에 새 아이템이 도착했어요!
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="gift-body">
          {!opened ? (
            <button type="button" className="gift-box-stage" onClick={handleUnbox}>
              <div className="gift-box-pixel" aria-hidden="true">
                <div className="gift-ribbon-top" />
                <div className="gift-lid" />
                <div className="gift-base">
                  <div className="gift-ribbon-v" />
                </div>
              </div>
              <strong className="gift-tap-title">
                {weekData.week}주차 선물 상자를 톡 눌러 열어 보세요!
              </strong>
              <span className="gift-tap-sub">
                새 방 아이템 + 이번 주 추억 도트 액자 + 아빠 응원 쪽지
              </span>
            </button>
          ) : (
            <div className="gift-unboxed">
              <div className="gift-item-reveal">
                <span className="gift-item-emoji">{weekData.newItemEmoji}</span>
                <div className="gift-item-info">
                  <span className="gift-new-badge">NEW ROOM ITEM</span>
                  <strong>{weekData.newItemName}</strong>
                  <span className="gift-item-size">
                    이번 주 복쮸 크기: {weekData.sizeFruit} ({weekData.sizeMeasure})
                  </span>
                </div>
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
                새로 꾸며진 {weekData.week}주차 방 구경하기!
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
