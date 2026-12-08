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
import { PixelHouseStage } from './components/PixelHouseStage';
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
  const [sceneKey, setSceneKey] = useState<number>(0);

  const [weekDrawerOpen, setWeekDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [allSymptomsOpen, setAllSymptomsOpen] = useState(false);

  // 아빠용 숨은 미리보기 모드 (타이틀 5회 연속 탭)
  const [dadPreview, setDadPreview] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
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
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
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
  const displayBadge = isViewingToday
    ? `♥ ${status.weeks}주 ${status.days}일차`
    : `♥ ${viewingWeek}주차 (${
        viewingWeek < status.unlockedMaxWeek ? '복습' : '미리보기'
      })`;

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
    setSceneKey((k) => k + 1);
    scannerSound.play('scan');
    showToast(`기준 주수가 ${nextStatus.weeks}주 ${nextStatus.days}일차로 설정됐어요!`);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    scannerSound.setEnabled(next);
    if (next) {
      scannerSound.play('click');
      showToast('🔊 8비트 효과음이 켜졌어요');
    } else {
      showToast('🔇 8비트 효과음이 꺼졌어요');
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
        showToast('🔧 아빠 미리보기 ON! 4~40주 전체 방 구경 가능');
      } else {
        setViewingWeek(status.unlockedMaxWeek);
        showToast('🔒 아빠 미리보기 OFF · 오늘 주수로 복귀');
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
      setSceneKey((k) => k + 1);
      scannerSound.play('click');
      return;
    }
    const sym = SYMPTOMS_DATA.find((s) => s.id === id);
    setActiveSymptomId(id);
    setSceneKey((k) => k + 1);
    scannerSound.play(sym?.soundKind ?? 'scan');
  };

  const handleSelectWeek = (week: number) => {
    setViewingWeek(week);
    setActiveSymptomId(null);
    setSceneKey((k) => k + 1);
    scannerSound.play('scan');
  };

  const handleTapBokjjyu = () => {
    scannerSound.play('heartbeat');
  };

  return (
    <div className="app-viewport">
      <main className="game-shell">
        {/* 상단 도트 게임 타이틀 바 */}
        <header className="game-header">
          <button
            type="button"
            className="brand-block"
            onClick={handleLogoTap}
            aria-label="복쮸의 뱃속 하우스"
          >
            <span className="pixel-house-dot" aria-hidden="true">
              🏠
            </span>
            <span className="brand-title">복쮸의 뱃속 하우스</span>
            {dadPreview && (
              <span className="mini-dad-badge" title="아빠 미리보기 모드">
                <Unlock size={10} />
              </span>
            )}
          </button>

          <div className="header-controls">
            <button
              type="button"
              className={`pixel-icon-btn ${soundEnabled ? 'active' : ''}`}
              onClick={handleToggleSound}
              aria-label={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
              title={soundEnabled ? '8비트 효과음 ON' : '효과음 OFF'}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button
              type="button"
              className="pixel-icon-btn"
              onClick={() => {
                scannerSound.play('click');
                setSettingsOpen(true);
              }}
              aria-label="기준일 설정"
              title="기준일 설정"
            >
              <Settings size={15} />
            </button>
          </div>
        </header>

        {/* 주수 & 6단계 하우스 업그레이드 진행 바 */}
        <button
          type="button"
          className="status-strip"
          onClick={() => {
            scannerSound.play('click');
            setWeekDrawerOpen(true);
          }}
        >
          <div className="status-left">
            <span className="status-week-tag">
              {isViewingToday
                ? `${status.weeks}주 ${status.days}일차`
                : `${viewingWeek}주차 (${
                    viewingWeek < status.unlockedMaxWeek ? '복습' : '미리보기'
                  })`}
            </span>
            <span className="status-dday">
              {status.dDay >= 0 ? `D-${status.dDay}` : `D+${Math.abs(status.dDay)}`}
            </span>
          </div>

          <div className="status-right">
            <div className="stage-hearts" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map((s) => (
                <span
                  key={s}
                  className={`stage-pip ${s <= weekData.stage ? 'filled' : ''}`}
                />
              ))}
            </div>
            <span className="status-unlock-chip">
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
              <strong>LV UP! {unlockBannerWeek}주차 해금!</strong>{' '}
              {getWeekData(unlockBannerWeek).unlockHeadline}
            </span>
            <button type="button" onClick={() => setUnlockBannerWeek(null)}>
              확인
            </button>
          </div>
        )}

        {/* 토스트 메시지 */}
        {toastMsg && <div className="game-toast">{toastMsg}</div>}

        {/* 16비트 픽셀 하우스 스테이지 + RPG 대화창 */}
        <PixelHouseStage
          weekData={weekData}
          displayBadge={displayBadge}
          scene={activeSymptom?.scene ?? 'idle'}
          annotation={activeSymptom?.annotation ?? weekData.idleAnnotation}
          speech={activeSymptom?.speech ?? weekData.idleSpeech}
          sceneKey={sceneKey}
          onTapBokjjyu={handleTapBokjjyu}
        />

        {/* 하단 도트 게임 액션 패드 ('오늘의 신호') */}
        <section className="action-pad-section" aria-label="오늘 엄마 몸의 신호 선택">
          <div className="pad-header-row">
            <span className="pad-title">
              ★ 오늘의 신호 ({getTrimesterLabel(weekData.trimester)} 맞춤)
            </span>
            <span className="pad-hint">누르면 복쮸가 반응해요!</span>
          </div>

          <div className="pad-grid">
            {featuredSymptoms.slice(0, 8).map((sym) => {
              const isSelected = activeSymptomId === sym.id;
              return (
                <button
                  key={sym.id}
                  type="button"
                  className={`pixel-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectSymptom(sym.id)}
                >
                  <span className="pixel-btn-emoji" aria-hidden="true">
                    {sym.emoji}
                  </span>
                  <span className="pixel-btn-text">{sym.shortLabel}</span>
                </button>
              );
            })}

            <button
              type="button"
              className="pixel-btn pixel-btn-more"
              onClick={() => {
                scannerSound.play('click');
                setAllSymptomsOpen(true);
              }}
            >
              <Plus size={17} />
              <span className="pixel-btn-text">다른 신호</span>
            </button>
          </div>
        </section>

        {/* 최하단 복쮸 현장 리포트 카드 */}
        <ReportReceipt
          weekData={weekData}
          activeSymptom={activeSymptom}
          onResetSymptom={() => {
            setActiveSymptomId(null);
            setSceneKey((k) => k + 1);
            scannerSound.play('click');
          }}
          onOpenSafety={() => {
            scannerSound.play('click');
            setSafetyOpen(true);
          }}
        />

        {/* 하단 각인 */}
        <footer className="game-footer">
          <span>BOKJJYU HOUSE · 40W PIXEL PROJECT</span>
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
          showToast('🔒 아빠 미리보기 OFF · 오늘 주수로 복귀');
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
