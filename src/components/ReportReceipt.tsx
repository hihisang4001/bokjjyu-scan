import React from 'react';
import {
  HeartHandshake,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  RotateCcw,
  BookOpen,
  Check,
  Gift,
} from 'lucide-react';
import type { ResolvedSymptom } from '../data/symptoms';
import type { WeekData } from '../types';

interface ReportReceiptProps {
  weekData: WeekData;
  activeSymptom: ResolvedSymptom | null;
  symptomSaved?: boolean;
  onSaveSymptomLog?: () => void;
  onOpenWeeklyGift?: () => void;
  onResetSymptom: () => void;
  onOpenSafety: () => void;
}

export const ReportReceipt: React.FC<ReportReceiptProps> = ({
  weekData,
  activeSymptom,
  symptomSaved = false,
  onSaveSymptomLog,
  onOpenWeeklyGift,
  onResetSymptom,
  onOpenSafety,
}) => {
  if (!activeSymptom) {
    return (
      <section className="receipt-card" aria-label="이번 주 복쮸 기본 리포트">
        <div className="receipt-perforation" aria-hidden="true" />
        <div className="receipt-header">
          <span className="receipt-code">WEEKLY LOG #{String(weekData.week).padStart(2, '0')}</span>
          <span className="receipt-badge">{weekData.stageName}</span>
        </div>

        <h2 className="receipt-title">
          <Sparkles size={16} className="inline-icon accent-yellow" />
          {weekData.projectTitle}
        </h2>

        <div className="weekly-new-item-bar">
          <span className="weekly-new-item-text">
            <strong>🎁 {weekData.week}주 신규:</strong> {weekData.newItemEmoji}{' '}
            {weekData.newItemName}
          </span>
          {onOpenWeeklyGift && (
            <button type="button" className="gift-reopen-btn" onClick={onOpenWeeklyGift}>
              <Gift size={12} /> 선물 열기
            </button>
          )}
        </div>

        <div className="receipt-rows">
          <div className="receipt-row dad-letter-row">
            <span className="row-label">💌 아빠의 {weekData.week}주차 응원 쪽지</span>
            <p className="row-text">“{weekData.dadNote}”</p>
          </div>

          <div className="receipt-row">
            <span className="row-label">
              <Stethoscope size={14} /> 실제 발달
            </span>
            <p className="row-text">{weekData.devFact}</p>
          </div>

          <div className="receipt-row">
            <span className="row-label">🌿 엄마 케어</span>
            <p className="row-text">{weekData.momTip}</p>
          </div>

          <div className="receipt-row dad-row">
            <span className="row-label">
              <HeartHandshake size={14} /> 아빠 찬스
            </span>
            <p className="row-text">{weekData.dadChance}</p>
          </div>
        </div>

        <div className="receipt-footer-hint">
          <span>위에서 지금 느껴지는 신체 신호 버튼을 톡 눌러 보세요!</span>
          <button type="button" className="safety-link-btn" onClick={onOpenSafety}>
            <ShieldAlert size={13} /> 병원 체크
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="receipt-card receipt-active" aria-label="복쮸 신호 해석 리포트">
      <div className="receipt-perforation" aria-hidden="true" />
      <div className="receipt-header">
        <span className="receipt-code">
          SIGNAL REPORT · {activeSymptom.emoji} {activeSymptom.shortLabel}
        </span>
        <div className="receipt-header-actions">
          {onSaveSymptomLog && (
            <button
              type="button"
              className={`save-log-btn ${symptomSaved ? 'saved' : ''}`}
              onClick={onSaveSymptomLog}
              disabled={symptomSaved}
            >
              {symptomSaved ? <Check size={12} /> : <BookOpen size={12} />}
              {symptomSaved ? '일지 저장됨' : '일지에 남기기'}
            </button>
          )}
          <button type="button" className="reset-pill-btn" onClick={onResetSymptom}>
            <RotateCcw size={12} /> 방으로
          </button>
        </div>
      </div>

      <h2 className="receipt-title">{activeSymptom.title}</h2>

      <div className="receipt-rows">
        <div className="receipt-row">
          <span className="row-label">
            <Stethoscope size={14} /> 실제 원인
          </span>
          <p className="row-text">{activeSymptom.fact}</p>
        </div>

        <div className="receipt-row">
          <span className="row-label">🌿 엄마 케어</span>
          <p className="row-text">{activeSymptom.momCareTip}</p>
        </div>

        <div className="receipt-row dad-row">
          <span className="row-label">
            <HeartHandshake size={14} /> 아빠 찬스
          </span>
          <p className="row-text">{activeSymptom.dadChance}</p>
        </div>

        <div className="safety-box">
          <div className="safety-box-head">
            <ShieldAlert size={14} />
            <span>이럴 땐 병원 확인!</span>
            <button type="button" className="safety-more-btn" onClick={onOpenSafety}>
              전체 기준 보기
            </button>
          </div>
          <p>{activeSymptom.safetyNote}</p>
        </div>
      </div>
    </section>
  );
};
