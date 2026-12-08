import React, { useMemo } from 'react';
import { Heart, X } from 'lucide-react';
import { FAMILY_PHOTO_SPEECHES, pickVariedSpeech } from '../data/interactions';

interface FamilyPhotoModalProps {
  open: boolean;
  onClose: () => void;
}

export const FamilyPhotoModal: React.FC<FamilyPhotoModalProps> = ({ open, onClose }) => {
  // 액자를 열 때마다 10가지 따뜻한 한마디 중 중복 없이 하나를 새로 표시!
  const photoSpeech = useMemo(() => {
    if (!open) return FAMILY_PHOTO_SPEECHES[0];
    return pickVariedSpeech('family_photo', FAMILY_PHOTO_SPEECHES);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="복쮸 방의 엄마 아빠 가족사진 액자"
    >
      <div
        className="modal-sheet modal-compact photo-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>🖼️ 복쮸 방의 가족사진 액자</h3>
            <p className="modal-sub">엄마와 아빠가 복쮸를 처음 만난 소중한 날</p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="닫기"
          >
            <X size={18} />
          </button>
        </div>

        <div className="photo-modal-body">
          <div className="photo-modal-wood-frame">
            <div className="photo-modal-mat">
              <img
                src="./couple-frame-pixel.png"
                alt="엄마와 아빠가 임신테스트기 두 줄을 들고 웃는 16비트 도트 가족사진"
                className="photo-modal-pixel-img"
              />
            </div>
            <div className="photo-modal-plaque">
              <Heart size={12} fill="#ff7e72" color="#ff7e72" />
              <span>OUR FIRST HELLO · 복쮸와 함께 시작된 날</span>
            </div>
          </div>

          <div className="photo-modal-note">
            <strong>복쮸의 한마디</strong>
            <p>“{photoSpeech}”</p>
          </div>

          <button type="button" className="primary-btn" onClick={onClose}>
            방으로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};
