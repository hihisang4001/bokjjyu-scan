import React, { useState, useEffect } from 'react';
import { X, Calendar, RotateCcw, Smartphone, Brain, Trash2 } from 'lucide-react';
import {
  DEFAULT_EDD_ISO,
  computeEddFromCurrentGA,
  formatDisplayDate,
} from '../utils/pregnancy';
import type { PregnancyStatus } from '../types';

import type { Progress } from '../data/backup';
import { SaveTransfer } from './SaveTransfer';
interface SettingsModalProps {
  progress:Progress;
  open: boolean;
  status: PregnancyStatus;
  talkTurnCount: number;
  talkMemories: string[];
  onClearTalkMemory: () => void;
  onSaveEdd: (newEddIso: string) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  status,
  progress,
  talkTurnCount,
  talkMemories,
  onClearTalkMemory,
  onSaveEdd,
  onClose,
}) => {
  const [transfer,setTransfer]=useState(false);
  const [eddInput, setEddInput] = useState(status.eddIso);
  const [gaWeeks, setGaWeeks] = useState(status.weeks);
  const [gaDays, setGaDays] = useState(status.days);
  const [mode, setMode] = useState<'ga' | 'edd'>('ga');

  useEffect(() => {
    if (!open) setTransfer(false);
    if (open) {
      setEddInput(status.eddIso);
      setGaWeeks(status.weeks);
      setGaDays(status.days);
    }
  }, [open, status]);

  if (!open) return null;

  const minEdd = computeEddFromCurrentGA(40, 0);
  const maxEdd = computeEddFromCurrentGA(4, 0);

  const handleApply = () => {
    if (mode === 'ga') {
      const computed = computeEddFromCurrentGA(gaWeeks, gaDays);
      onSaveEdd(computed);
    } else if (eddInput) {
      const clamped = eddInput < minEdd ? minEdd : eddInput > maxEdd ? maxEdd : eddInput;
      onSaveEdd(clamped);
    }
    onClose();
  };

  const handleResetDefault = () => {
    onSaveEdd(DEFAULT_EDD_ISO);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="복쮸 하우스 설정">
      <div className="modal-sheet modal-compact" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>복쮸 하우스 설정</h3>
            <p className="modal-sub">
              {transfer?'새 휴대폰으로 진행 기록을 옮겨요.':'기준일을 바꾸거나 기록을 백업할 수 있어요.'}
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="settings-body">
          <button type="button" className="secondary-btn transfer-toggle" onClick={()=>setTransfer(!transfer)}>{transfer?'기준일 설정으로':'백업 · 복원 / 휴대폰 이전'}</button>
          {transfer ? <SaveTransfer progress={progress}/> : <>
          <div className="segmented-tabs">
            <button
              type="button"
              className={mode === 'ga' ? 'active' : ''}
              onClick={() => setMode('ga')}
            >
              오늘 주수로 맞추기
            </button>
            <button
              type="button"
              className={mode === 'edd' ? 'active' : ''}
              onClick={() => setMode('edd')}
            >
              출산 예정일 입력
            </button>
          </div>

          {mode === 'ga' ? (
            <div className="setting-box">
              <label className="setting-label">오늘 기준 임신 주수</label>
              <div className="ga-picker-row">
                <div className="ga-select-wrap">
                  <select
                    value={gaWeeks}
                    onChange={(e) => setGaWeeks(Number(e.target.value))}
                    aria-label="임신 주차"
                  >
                    {Array.from({ length: 37 }, (_, i) => i + 4).map((w) => (
                      <option key={w} value={w}>
                        {w}주
                      </option>
                    ))}
                  </select>
                </div>
                <div className="ga-select-wrap">
                  <select
                    value={gaDays}
                    onChange={(e) => setGaDays(Number(e.target.value))}
                    aria-label="임신 일수"
                  >
                    {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                      <option key={d} value={d}>
                        {d}일차
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="setting-preview">
                계산된 예정일:{' '}
                <strong>{formatDisplayDate(computeEddFromCurrentGA(gaWeeks, gaDays))}</strong>
              </p>
            </div>
          ) : (
            <div className="setting-box">
              <label className="setting-label" htmlFor="edd-date-input">
                <Calendar size={14} /> 출산 예정일 (40주 0일)
              </label>
              <input
                id="edd-date-input"
                type="date"
                className="date-input"
                min={minEdd}
                max={maxEdd}
                value={eddInput}
                onChange={(e) => setEddInput(e.target.value)}
              />
            </div>
          )}

          <div className="settings-actions">
            <button type="button" className="secondary-btn" onClick={handleResetDefault}>
              <RotateCcw size={14} /> 기본값 복원
            </button>
            <button type="button" className="primary-btn" onClick={handleApply}>
              저장하기
            </button>
          </div>

          <div className="memory-setting-box">
            <div className="memory-setting-head">
              <span className="memory-setting-title">
                <Brain size={14} /> 복쮸의 대화 기억 (이 기기에 저장)
              </span>
              {(talkTurnCount > 0 || talkMemories.length > 0) && (
                <button
                  type="button"
                  className="memory-clear-btn"
                  onClick={onClearTalkMemory}
                >
                  <Trash2 size={11} /> 비우기
                </button>
              )}
            </div>
            <p className="memory-setting-sub">
              최근 대화 <strong>{talkTurnCount}번</strong> · 소중한 기억{' '}
              <strong>{talkMemories.length}개</strong>를 이 기기에만 안전하게 기억 중이에요.
            </p>
            {talkMemories.length > 0 && (
              <div className="memory-chip-list">
                {talkMemories.map((m, idx) => (
                  <span key={`${m}-${idx}`} className="memory-chip">
                    💛 {m}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pwa-tip-box">
            <div className="pwa-tip-title">
              <Smartphone size={14} /> 스마트폰 홈 화면에 앱처럼 추가하기
            </div>
            <ul>
              <li>
                <strong>아이폰(Safari)</strong>: 하단 공유 버튼 → <em>홈 화면에 추가</em>
              </li>
              <li>
                <strong>갤럭시(Chrome)</strong>: 우측 상단 메뉴(⋮) → <em>홈 화면에 추가</em>
              </li>
            </ul>
          </div>
          </>}
        </div>
      </div>
    </div>
  );
};
