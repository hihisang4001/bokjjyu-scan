import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { SYMPTOMS_DATA } from '../data/symptoms';
import type { Trimester } from '../types';

interface AllSymptomsModalProps {
  open: boolean;
  defaultTrimester: Trimester;
  activeSymptomId: string | null;
  onSelectSymptom: (symptomId: string) => void;
  onClose: () => void;
}

const TABS: { id: Trimester; label: string }[] = [
  { id: 'early', label: '초기 (4~12주)' },
  { id: 'mid', label: '중기 (13~27주)' },
  { id: 'late', label: '후기 (28~40주)' },
];

export const AllSymptomsModal: React.FC<AllSymptomsModalProps> = ({
  open,
  defaultTrimester,
  activeSymptomId,
  onSelectSymptom,
  onClose,
}) => {
  const [tab, setTab] = useState<Trimester>(defaultTrimester);

  useEffect(() => {
    if (open) setTab(defaultTrimester);
  }, [open, defaultTrimester]);

  if (!open) return null;

  const list = SYMPTOMS_DATA.filter((s) => s.trimester === tab);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="전체 신호 보기">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>전체 신체 신호 보기 (24종)</h3>
            <p className="modal-sub">다른 시기에 흔한 신호도 지금 바로 눌러 볼 수 있어요.</p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="segmented-tabs modal-pad-x">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={tab === t.id ? 'active' : ''}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="modal-scroll">
          <div className="all-symptoms-list">
            {list.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`all-symptom-row ${activeSymptomId === item.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectSymptom(item.id);
                  onClose();
                }}
              >
                <span className="all-symptom-emoji">{item.emoji}</span>
                <div className="all-symptom-info">
                  <strong>{item.shortLabel}</strong>
                  <span>{item.fullLabel}</span>
                </div>
                <span className="all-symptom-tag">{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
