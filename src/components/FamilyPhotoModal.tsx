import React, { useMemo } from 'react';
import { Heart, X } from 'lucide-react';
import { FAMILY_PHOTO_SPEECHES, pickVariedSpeech } from '../data/interactions';
import { getWeeklyPhoto } from '../data/weeklyPhotos';

interface FamilyPhotoModalProps {
  open: boolean;
  week: number;
  onClose: () => void;
}

export const FamilyPhotoModal: React.FC<FamilyPhotoModalProps> = ({ open, week, onClose }) => {
  const photo = useMemo(() => getWeeklyPhoto(week), [week]);

  // 해당 사진 전용 복쮸 코멘트를 우선 보여주고, 여러 번 열면 공통 따뜻한 코멘트까지 중복 없이 순환!
  const photoSpeech = useMemo(() => {
    if (!open) return photo.speeches[0];
    const combined = [...photo.speeches, ...FAMILY_PHOTO_SPEECHES.slice(0, 6)];
    return pickVariedSpeech(`family_photo_${photo.id}`, combined);
  }, [open, photo]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${week}주차 복쮸 방의 가족사진 액자: ${photo.title}`}
    >
      <div
        className="modal-sheet modal-compact photo-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>🖼️ {week}주차 액자 · {photo.title}</h3>
            <p className="modal-sub">{photo.subtitle}</p>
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
                src={photo.src}
                alt={`${photo.title} 16비트 도트 가족사진`}
                className="photo-modal-pixel-img"
              />
            </div>
            <div className="photo-modal-plaque">
              <Heart size={12} fill="#ff7e72" color="#ff7e72" />
              <span>{photo.plaque}</span>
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
