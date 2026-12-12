import React, { useEffect, useState } from 'react';
import { Lock, CheckCircle2, X, Unlock, Sparkles } from 'lucide-react';
import { WEEKS_DATA } from '../data/weeks';
import { ROOMS } from '../data/playroom';
import type { PregnancyStatus } from '../types';

interface WeekDrawerModalProps {
  open: boolean;
  status: PregnancyStatus;
  viewingWeek: number;
  dadPreview: boolean;
  onSelectWeek: (week: number) => void;
  onReturnToday: () => void;
  onToggleDadPreview: () => void;
  onClose: () => void;
}

const STAGE_TITLES = [
  { stage: 1, label: '1단계 · 기초 토목공사기 (4~7주)' },
  { stage: 2, label: '2단계 · 벽돌방 골조공사기 (8~12주)' },
  { stage: 3, label: '3단계 · 평수 확장·인테리어기 (13~19주)' },
  { stage: 4, label: '4단계 · 뱃속 수영장 개장기 (20~27주)' },
  { stage: 5, label: '5단계 · 트레이닝·짐 싸기기 (28~35주)' },
  { stage: 6, label: '6단계 · 출발 카운트다운! (36~40주)' },
];

export const WeekDrawerModal: React.FC<WeekDrawerModalProps> = ({
  open,
  status,
  viewingWeek,
  dadPreview,
  onSelectWeek,
  onReturnToday,
  onToggleDadPreview,
  onClose,
}) => {
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) setLockedMessage(null);
  }, [open]);

  if (!open) return null;

  const handleCardClick = (week: number, isUnlocked: boolean) => {
    if (!isUnlocked) {
      const weeksAhead = week - status.unlockedMaxWeek;
      const daysLeft = (weeksAhead - 1) * 7 + status.daysToNextWeek;
      setLockedMessage(`🔒 ${week}주차 리포트는 D-${daysLeft} 뒤에 서프라이즈로 열려요!`);
      return;
    }
    setLockedMessage(null);
    onSelectWeek(week);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="40주 뱃속 프로젝트 로드맵">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>40주 복쮸 프로젝트 로드맵</h3>
            <p className="modal-sub">
              매주 새로운 공사 단계가 하나씩 열려요 · 다음 오픈{' '}
              <strong>
                {status.unlockedMaxWeek < 40
                  ? `${status.unlockedMaxWeek + 1}주차 (D-${status.daysToNextWeek})`
                  : '전 주수 완공!'}
              </strong>
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="modal-toolbar">
          {viewingWeek !== status.unlockedMaxWeek && (
            <button
              type="button"
              className="primary-mini-btn"
              onClick={() => {
                onReturnToday();
                onClose();
              }}
            >
              <Sparkles size={13} /> 오늘({status.weeks}주 {status.days}일)로 돌아가기
            </button>
          )}
          {dadPreview && (
            <button type="button" className="dad-preview-pill" onClick={onToggleDadPreview}>
              <Unlock size={13} /> 아빠 미리보기 ON (탭해서 끄기)
            </button>
          )}
        </div>

        {lockedMessage && <div className="locked-toast">{lockedMessage}</div>}

        <div className="modal-scroll">
          {STAGE_TITLES.map(({ stage, label }) => {
            const stageWeeks = WEEKS_DATA.filter((w) => w.stage === stage);
            return (
              <div key={stage} className="stage-group">
                <h4 className="stage-group-title">{label}</h4>
                <div className="week-grid">
                  {stageWeeks.map((w) => {
                    const isUnlocked = dadPreview || w.week <= status.unlockedMaxWeek;
                    const isCurrent = w.week === viewingWeek;
                    const isToday = w.week === status.unlockedMaxWeek;

                    return (
                      <button
                        key={w.week}
                        type="button"
                        className={`week-tile ${isUnlocked ? 'unlocked' : 'locked'} ${isCurrent ? 'selected' : ''}`}
                        onClick={() => handleCardClick(w.week, isUnlocked)}
                      >
                        <div className="week-tile-top">
                          <span className="week-num">{w.week}주</span>
                          {isUnlocked ? (
                            isToday ? (
                              <span className="today-dot">NOW</span>
                            ) : (
                              <CheckCircle2 size={13} className="unlocked-icon" />
                            )
                          ) : (
                            <Lock size={12} className="locked-icon" />
                          )}
                        </div>
                        <div className="week-tile-body">
                          {isUnlocked ? (
                            <>
                              <span className="week-fruit">
                                {w.newItemEmoji} {w.newItemName}
                              </span>
                              <span className="week-proj">
                                {ROOMS[w.week].title} · {w.sizeFruit}
                              </span>
                            </>
                          ) : (
                            <span className="week-sealed">🎁 봉인된 선물</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
