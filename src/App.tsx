import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Settings,
  Lock,
  Plus,
  Sparkles,
  ChevronRight,
  Unlock,
} from 'lucide-react';
import { UltrasoundMonitor } from './components/UltrasoundMonitor';
import { ReportReceipt } from './components/ReportReceipt';
import { WeekDrawerModal } from './components/WeekDrawerModal';
import { SettingsModal } from './components/SettingsModal';
import { SafetyModal } from './components/SafetyModal';
import { AllSymptomsModal } from './components/AllSymptomsModal';
import {
  DEFAULT_EDD_ISO,
  calculatePregnancyStatus,
  getTrimesterLabel,
} from './utils/pregnancy';
import { getWeekData } from './data/weeks';
import {
  SYMPTOMS_DATA,
  getFeaturedSymptoms,
  resolveSymptomForTrimester,
} from './data/symptoms';
import { scannerSound } from './utils/sound';

const LS_EDD_KEY = 'bokjjyu_edd_iso_v1';
const LS_SOUND_KEY = 'bokjjyu_sound_enabled_v1';
const LS_LAST_WEEK_KEY = 'bokjjyu_last_seen_week_v1';

export const App: React.FC = () => {
  const [eddIso, setEddIso] = useState<string>(() => {
    try {
      return localStorage.getItem(LS_EDD_KEY) || DEFAULT_EDD_ISO;
    } catch {
      return DEFAULT_EDD_ISO;
    }
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(LS_SOUND_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const status = useMemo(() => calculatePregnancyStatus(eddIso), [eddIso]);

  const [viewingWeek, setViewingWeek] = useState<number>(status.unlockedMaxWeek);
  const [activeSymptomId, setActiveSymptomId] = useState<string | null>(null);
  const [scanPulseKey, setScanPulseKey] = useState<number>(0);

  const [weekDrawerOpen, setWeekDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [allSymptomsOpen, setAllSymptomsOpen] = useState(false);

  // 아빠용 숨은 미리보기 모드 (로고 5회 연속 탭)
  const [dadPreview, setDadPreview] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const logoTapCount = useRef(0);
  const logoTapTimer = useRef<number | null>(null);

  // 매주 새 주수 진입 축하 배너
  const [unlockBannerWeek, setUnlockBannerWeek] = useState<number | null>(null);

  useEffect(() => {
    scannerSound.setEnabled(soundEnabled);
    try {
      localStorage.setItem(LS_SOUND_KEY, String(soundEnabled));
    } catch {
      // ignore storage errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    setViewingWeek((prev) => {
      if (!dadPreview && prev > status.unlockedMaxWeek) {
        return status.unlockedMaxWeek;
      }
      return prev;
    });
  }, [status.unlockedMaxWeek, dadPreview]);

  // 주수 진입 체크 (이전에 본 주수보다 현재 주수가 올라갔을 때 축하 배너 표시)
  useEffect(() => {
    try {
      const prevSeen = Number(localStorage.getItem(LS_LAST_WEEK_KEY));
      if (prevSeen && status.unlockedMaxWeek > prevSeen) {
        setUnlockBannerWeek(status.unlockedMaxWeek);
        scannerSound.play('unlock');
      }
      localStorage.setItem(LS_LAST_WEEK_KEY, String(status.unlockedMaxWeek));
    } catch {
      // ignore
    }
  }, [status.unlockedMaxWeek]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2600);
  };

  const weekData = useMemo(() => getWeekData(viewingWeek), [viewingWeek]);

  const featuredSymptoms = useMemo(
    () => getFeaturedSymptoms(weekData.trimester),
    [weekData.trimester]
  );

  const activeSymptom = useMemo(() => {
    if (!activeSymptomId) return null;
    const raw = SYMPTOMS_DATA.find((s) => s.id === activeSymptomId);
    if (!raw) return null;
    return resolveSymptomForTrimester(raw, weekData.trimester);
  }, [activeSymptomId, weekData.trimester]);

  const isViewingToday = viewingWeek === status.unlockedMaxWeek;
  const displayGA = isViewingToday
    ? `GA ${String(status.weeks).padStart(2, '0')}w${status.days}d`
    : `GA ${String(viewingWeek).padStart(2, '0')}w · ${
        viewingWeek < status.unlockedMaxWeek ? '복습' : '미리보기'
      }`;

  const handleSaveEdd = (newEdd: string) => {
    setEddIso(newEdd);
    try {
      localStorage.setItem(LS_EDD_KEY, newEdd);
    } catch {
      // ignore
    }
    const nextStatus = calculatePregnancyStatus(newEdd);
    setViewingWeek(nextStatus.unlockedMaxWeek);
    setActiveSymptomId(null);
    setScanPulseKey((k) => k + 1);
    scannerSound.play('scan');
    showToast(`기준 주수가 ${nextStatus.weeks}주 ${nextStatus.days}일차로 설정됐어요!`);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    scannerSound.setEnabled(next);
    if (next) {
      scannerSound.play('click');
      showToast('🔊 스캐너 사운드가 켜졌어요');
    } else {
      showToast('🔇 스캐너 사운드가 꺼졌어요');
    }
  };

  const handleLogoTap = () => {
    logoTapCount.current += 1;
    if (logoTapTimer.current) window.clearTimeout(logoTapTimer.current);

    if (logoTapCount.current >= 5) {
      logoTapCount.current = 0;
      const next = !dadPreview;
      setDadPreview(next);
      scannerSound.play(next ? 'unlock' : 'click');
      if (next) {
        showToast('🔧 아빠 미리보기 ON! 4~40주 전체 탐색 가능');
      } else {
        setViewingWeek(status.unlockedMaxWeek);
        showToast('🔒 아빠 미리보기 OFF · 실제 주수로 복귀');
      }
      return;
    }

    logoTapTimer.current = window.setTimeout(() => {
      logoTapCount.current = 0;
    }, 1200);
  };

  const handleSelectSymptom = (id: string) => {
    if (activeSymptomId === id) {
      setActiveSymptomId(null);
      setScanPulseKey((k) => k + 1);
      scannerSound.play('click');
      return;
    }
    const sym = SYMPTOMS_DATA.find((s) => s.id === id);
    setActiveSymptomId(id);
    setScanPulseKey((k) => k + 1);
    scannerSound.play(sym?.soundKind ?? 'scan');
  };

  const handleSelectWeek = (week: number) => {
    setViewingWeek(week);
    setActiveSymptomId(null);
    setScanPulseKey((k) => k + 1);
    scannerSound.play('scan');
  };

  const handleTapBokjjyu = () => {
    scannerSound.play(weekData.week >= 6 ? 'heartbeat' : 'sparkle');
  };

  return (
    <div className="app-viewport">
      <main className="scanner-chassis">
        {/* 상단 기기 헤더 (LED + 모델명 + 사운드/설정 스위치) */}
        <header className="chassis-header">
          <button
            type="button"
            className="brand-block"
            onClick={handleLogoTap}
            aria-label="BOKJJYU-SCAN 40W"
          >
            <span className="live-led" aria-hidden="true" />
            <span className="brand-model">BOKJJYU-SCAN</span>
            <span className="brand-tag">40W</span>
            {dadPreview && (
              <span className="mini-dad-badge" title="아빠 미리보기 모드">
                <Unlock size={10} />
              </span>
            )}
          </button>

          <div className="header-controls">
            <button
              type="button"
              className={`hw-icon-btn ${soundEnabled ? 'active' : ''}`}
              onClick={handleToggleSound}
              aria-label={soundEnabled ? '사운드 끄기' : '사운드 켜기'}
              title={soundEnabled ? '사운드 ON' : '사운드 OFF'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <button
              type="button"
              className="hw-icon-btn"
              onClick={() => {
                scannerSound.play('click');
                setSettingsOpen(true);
              }}
              aria-label="기준일 설정"
              title="기준일 설정"
            >
              <Settings size={16} />
            </button>
          </div>
        </header>

        {/* 미니 LCD 주수 & 해금 상태바 */}
        <button
          type="button"
          className="lcd-strip"
          onClick={() => {
            scannerSound.play('click');
            setWeekDrawerOpen(true);
          }}
        >
          <div className="lcd-left">
            <span className="lcd-week-pill">
              {isViewingToday
                ? `${status.weeks}주 ${status.days}일차`
                : `${viewingWeek}주차 (${
                    viewingWeek < status.unlockedMaxWeek ? '복습' : '미리보기'
                  })`}
            </span>
            <span className="lcd-dday">
              {status.dDay >= 0 ? `D-${status.dDay}` : `D+${Math.abs(status.dDay)}`}
            </span>
          </div>

          <div className="lcd-right">
            <div className="stage-dots" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map((s) => (
                <span
                  key={s}
                  className={`stage-dot ${s <= weekData.stage ? 'filled' : ''}`}
                />
              ))}
            </div>
            <span className="lcd-unlock-chip">
              {status.unlockedMaxWeek < 40 ? (
                <>
                  <Lock size={10} /> {status.unlockedMaxWeek + 1}주 D-{status.daysToNextWeek}
                </>
              ) : (
                '완공!'
              )}
              <ChevronRight size={12} />
            </span>
          </div>
        </button>

        {/* 주수 해금 축하 배너 */}
        {unlockBannerWeek !== null && (
          <div className="unlock-banner">
            <Sparkles size={15} />
            <span>
              <strong>{unlockBannerWeek}주차 해금!</strong> {getWeekData(unlockBannerWeek).unlockHeadline}
            </span>
            <button type="button" onClick={() => setUnlockBannerWeek(null)}>
              확인
            </button>
          </div>
        )}

        {/* 토스트 메시지 */}
        {toastMsg && <div className="scanner-toast">{toastMsg}</div>}

        {/* 중앙 초음파 액정 모니터 */}
        <UltrasoundMonitor
          weekData={weekData}
          displayGA={displayGA}
          scene={activeSymptom?.scene ?? 'idle'}
          annotation={activeSymptom?.annotation ?? weekData.idleAnnotation}
          speech={activeSymptom?.speech ?? weekData.idleSpeech}
          scanPulseKey={scanPulseKey}
          onTapBokjjyu={handleTapBokjjyu}
        />

        {/* 하단 물리 버튼형 '오늘의 신호' 패드 */}
        <section className="keypad-section" aria-label="오늘의 신체 신호 선택">
          <div className="keypad-label-row">
            <span className="keypad-label">
              SIGNAL PAD · {getTrimesterLabel(weekData.trimester)} 맞춤 신호
            </span>
            <span className="keypad-hint">버튼을 눌러 복쮸 현장 확인</span>
          </div>

          <div className="keypad-grid">
            {featuredSymptoms.slice(0, 8).map((sym) => {
              const isSelected = activeSymptomId === sym.id;
              return (
                <button
                  key={sym.id}
                  type="button"
                  className={`hw-keycap ${isSelected ? 'pressed' : ''}`}
                  onClick={() => handleSelectSymptom(sym.id)}
                >
                  <span className={`key-led ${isSelected ? 'on' : ''}`} aria-hidden="true" />
                  <span className="key-emoji" aria-hidden="true">
                    {sym.emoji}
                  </span>
                  <span className="key-text">{sym.shortLabel}</span>
                </button>
              );
            })}

            <button
              type="button"
              className="hw-keycap hw-keycap-more"
              onClick={() => {
                scannerSound.play('click');
                setAllSymptomsOpen(true);
              }}
            >
              <Plus size={18} />
              <span className="key-text">다른 신호</span>
            </button>
          </div>
        </section>

        {/* 최하단 복쮸 현장 리포트 영수증 카드 */}
        <ReportReceipt
          weekData={weekData}
          activeSymptom={activeSymptom}
          onResetSymptom={() => {
            setActiveSymptomId(null);
            setScanPulseKey((k) => k + 1);
            scannerSound.play('click');
          }}
          onOpenSafety={() => {
            scannerSound.play('click');
            setSafetyOpen(true);
          }}
        />

        {/* 하단 기기 각인 */}
        <footer className="chassis-footer">
          <span>FOR MOM &amp; BOKJJYU · 40W PROJECT</span>
          <span>정서적 공감용 시뮬레이터 (의료 진단 대체 불가)</span>
        </footer>
      </main>

      {/* 모달 4종 */}
      <WeekDrawerModal
        open={weekDrawerOpen}
        status={status}
        viewingWeek={viewingWeek}
        dadPreview={dadPreview}
        onSelectWeek={handleSelectWeek}
        onReturnToday={() => handleSelectWeek(status.unlockedMaxWeek)}
        onToggleDadPreview={() => {
          setDadPreview(false);
          setViewingWeek(status.unlockedMaxWeek);
          showToast('🔒 아빠 미리보기 OFF · 실제 주수로 복귀');
        }}
        onClose={() => setWeekDrawerOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        status={status}
        onSaveEdd={handleSaveEdd}
        onClose={() => setSettingsOpen(false)}
      />

      <SafetyModal open={safetyOpen} onClose={() => setSafetyOpen(false)} />

      <AllSymptomsModal
        open={allSymptomsOpen}
        defaultTrimester={weekData.trimester}
        activeSymptomId={activeSymptomId}
        onSelectSymptom={handleSelectSymptom}
        onClose={() => setAllSymptomsOpen(false)}
      />
    </div>
  );
};

export default App;
