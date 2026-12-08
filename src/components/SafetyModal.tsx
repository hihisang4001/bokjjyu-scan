import React from 'react';
import { X, ShieldAlert } from 'lucide-react';
import { SAFETY_CHECKLIST } from '../data/symptoms';

interface SafetyModalProps {
  open: boolean;
  onClose: () => void;
}

export const SafetyModal: React.FC<SafetyModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="병원 체크 안전 가이드">
      <div className="modal-sheet modal-compact" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="safety-modal-title-wrap">
            <ShieldAlert size={20} className="safety-icon-red" />
            <div>
              <h3>이럴 땐 바로 병원에 확인해요</h3>
              <p className="modal-sub">
                복쮸 하우스는 따뜻한 공감·위로 게임이에요. 아래 신호는 꼭 진료를 받아 주세요.
              </p>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll">
          <div className="safety-list">
            {SAFETY_CHECKLIST.map((item) => (
              <div key={item.title} className="safety-list-item">
                <div className="safety-item-top">
                  <strong>{item.title}</strong>
                  <span className="safety-when">{item.when}</span>
                </div>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="safety-closing">
            조금이라도 불안한 느낌이 들면 &ldquo;괜히 갔나?&rdquo; 망설이지 마시고 다니시는
            산부인과에 편하게 전화해 보시는 게 가장 안전해요.
          </p>
        </div>
      </div>
    </div>
  );
};
