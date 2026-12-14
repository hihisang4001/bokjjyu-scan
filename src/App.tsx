import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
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
import { TalkModal } from './components/TalkModal';
import { FamilyPhotoModal } from './components/FamilyPhotoModal';
import type { MiniGameBestScores, MiniGameResult } from './components/games/types';
import {
  DEFAULT_EDD_ISO,
  calculatePregnancyStatus,
} from './utils/pregnancy';
import { ROOMS } from './data/playroom';
import { COLLECTION_KEY, dreamCave, dreamWeek, receiveDreamCave, equip, findItem, readCollection, settleGame, type Collection } from './data/collection';
import { getWeekData } from './data/weeks';
import {
  SYMPTOMS_DATA,
  getFeaturedSymptoms,
  resolveSymptomForTrimester,
} from './data/symptoms';
import {
  MILESTONE_SPEECHES,
  PEEKABOO_SPEECHES,
  PET_SPEECHES,
  SNACKS_LIST,
  generateBokjjyuReply,
  pickVariedSpeech,
} from './data/interactions';
import { scannerSound } from './utils/sound';
import { getWeeklyPhoto } from './data/weeklyPhotos';
import { requestBokjjyuAiReply, type ChatTurn } from './utils/aiChat';
import type { ActiveInteraction, SnackId } from './types';

const DreamCaveModal = lazy(() => import('./components/DreamCaveModal'));
const WeeklyGiftModal = lazy(() => import('./components/WeeklyGiftModal').then(module => ({ default: module.WeeklyGiftModal })));
const CollectionModal = lazy(() => import('./components/CollectionModal').then(module => ({ default: module.CollectionModal })));
const MiniGameHubModal = lazy(() => import('./components/games/MiniGameHubModal').then(module => ({ default: module.MiniGameHubModal })));

import { LS_EDD_KEY, LS_SOUND_KEY, LS_LAST_WEEK_KEY, LS_HEARTS_KEY, LS_NUTRITION_KEY, LS_GAME_BEST_KEY, LS_TALK_HISTORY_KEY, LS_TALK_MEMORY_KEY, UNDO_KEY } from './data/backup';

function getNowStamp(): string {
  const d = new Date();
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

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

  const [bgmEnabled, setBgmEnabled] = useState<boolean>(false);

  const [bondHearts, setBondHearts] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(LS_HEARTS_KEY)) || 0;
    } catch {
      return 0;
    }
  });

  // 오늘의 복쮸 영양 게이지 (0~100%, 매일 자정 자동 초기화)
  const [nutrition, setNutrition] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(LS_NUTRITION_KEY);
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as { date?: string; value?: number };
      if (parsed.date === getTodayDateKey() && typeof parsed.value === 'number') {
        return Math.max(0, Math.min(100, Math.round(parsed.value)));
      }
      return 0;
    } catch {
      return 0;
    }
  });
  const [nutritionPop, setNutritionPop] = useState<{
    id: number;
    label: string;
    isFull: boolean;
  } | null>(null);
  const [nutritionPulsing, setNutritionPulsing] = useState(false);
  const nutritionGainTimerRef = useRef<number | null>(null);
  const nutritionPopTimerRef = useRef<number | null>(null);

  const [today, setToday] = useState(getTodayDateKey);
  const status = useMemo(() => calculatePregnancyStatus(eddIso, new Date(today + 'T12:00:00')), [eddIso, today]);
  const lastUnlocked = useRef(status.unlockedMaxWeek);

  useEffect(() => {
    let timer = 0;
    const refresh = () => {
      window.clearTimeout(timer);
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      setToday(getTodayDateKey());
      timer = window.setTimeout(refresh, tomorrow.getTime() - now.getTime() + 150);
    };
    refresh();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(LS_NUTRITION_KEY) || 'null');
      if (stored?.date !== today) setNutrition(0);
    } catch { setNutrition(0); }
  }, [today]);

  const [viewingWeek, setViewingWeek] = useState<number>(status.unlockedMaxWeek);
  const [activeSymptomId, setActiveSymptomId] = useState<string | null>(null);
  const [sceneKey, setSceneKey] = useState<number>(0);

  // 엄마 ↔ 복쮸 쌍방향 교감 상태
  const [interaction, setInteraction] = useState<ActiveInteraction | null>(null);
  const [interactionTag, setInteractionTag] = useState<string | null>(null);
  const [snackTrayOpen, setSnackTrayOpen] = useState<boolean>(false);
  const interactionTimerRef = useRef<number | null>(null);
  const [talkHistory, setTalkHistory] = useState<ChatTurn[]>(() => {
    try {
      const raw = localStorage.getItem(LS_TALK_HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as ChatTurn[]).slice(-16) : [];
    } catch {
      return [];
    }
  });
  const [talkMemories, setTalkMemories] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LS_TALK_MEMORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as string[]).slice(-15) : [];
    } catch {
      return [];
    }
  });
  const talkHistoryRef = useRef<ChatTurn[]>(talkHistory);
  const talkMemoriesRef = useRef<string[]>(talkMemories);
  talkHistoryRef.current = talkHistory;
  talkMemoriesRef.current = talkMemories;
  const talkSeqRef = useRef<number>(0);

  const [weekDrawerOpen, setWeekDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [allSymptomsOpen, setAllSymptomsOpen] = useState(false);
  const [talkOpen, setTalkOpen] = useState(false);
  const [giftModalWeek, setGiftModalWeek] = useState<number | null>(null);
  const [familyPhotoOpen, setFamilyPhotoOpen] = useState(false);
  const [dreamOpen, setDreamOpen] = useState(false);
  const [dreamArrival, setDreamArrival] = useState<number | null>(null);
  const dreamRelease = dreamWeek(eddIso);
  const [closetOpen, setClosetOpen] = useState(false);
  const [pendingReaction, setPendingReaction] = useState<MiniGameResult | null>(null);
  const [saveIssue, setSaveIssue] = useState(false);
  const [miniGameOpen, setMiniGameOpen] = useState(false);
  const [gameBestScores, setGameBestScores] = useState<MiniGameBestScores>(() => {
    try {
      const raw = localStorage.getItem(LS_GAME_BEST_KEY);
      const scores = raw && JSON.parse(raw);
      return scores && typeof scores === 'object' ? Object.fromEntries(
        Object.entries(scores).filter(([,value]) => typeof value === 'number' && Number.isFinite(value) && value > 0)
      ) as MiniGameBestScores : {};
    } catch {
      return {};
    }
  });

  const [collection, setCollection] = useState(() => {
    try { return readCollection(localStorage.getItem(COLLECTION_KEY), gameBestScores); }
    catch { return readCollection(null, gameBestScores); }
  });
  const inArcade = miniGameOpen || closetOpen;
  const otherModalOpen = dreamOpen || inArcade || talkOpen || weekDrawerOpen || familyPhotoOpen || settingsOpen || safetyOpen || allSymptomsOpen;
  const overlayOpen = otherModalOpen || giftModalWeek !== null;
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!overlayOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [overlayOpen]);

  useEffect(() => {
    if (miniGameOpen && bgmEnabled) scannerSound.setBgmEnabled(false);
    else if (bgmEnabled && !scannerSound.isBgmEnabled()) scannerSound.setBgmEnabled(true);
  }, [miniGameOpen, bgmEnabled]);

  // 아빠용 숨은 미리보기 모드 (타이틀 5회 연속 탭)
  const [dadPreview, setDadPreview] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const logoTapCount = useRef(0);
  const logoTapTimer = useRef<number | null>(null);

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
    return () => {
      scannerSound.setBgmEnabled(false);
      if (interactionTimerRef.current) window.clearTimeout(interactionTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (nutritionGainTimerRef.current) window.clearTimeout(nutritionGainTimerRef.current);
      if (nutritionPopTimerRef.current) window.clearTimeout(nutritionPopTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const last = lastUnlocked.current;
    lastUnlocked.current = status.unlockedMaxWeek;
    setViewingWeek((prev) => {
      if (prev === last || (!dadPreview && prev > status.unlockedMaxWeek)) {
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
        setGiftModalWeek(status.unlockedMaxWeek);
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

  const clearInteraction = () => {
    talkSeqRef.current += 1;
    if (interactionTimerRef.current) {
      window.clearTimeout(interactionTimerRef.current);
      interactionTimerRef.current = null;
    }
    setInteraction(null);
    setInteractionTag(null);
  };

  const addBondHeart = (overrideSpeech?: string): string | null => {
    const next = bondHearts + 1;
    setBondHearts(next);
    try {
      localStorage.setItem(LS_HEARTS_KEY, String(next));
    } catch {
      // ignore
    }
    if (next % 10 === 0) {
      scannerSound.play('milestone');
      showToast(`❤️ 교감 하트 ${next}개 달성! 복쮸가 너무 행복해해요!`);
      return pickVariedSpeech('milestone', MILESTONE_SPEECHES);
    }
    return overrideSpeech ?? null;
  };

  const startInteraction = (
    nextInter: ActiveInteraction,
    tag: string,
    durationMs: number
  ) => {
    if (interactionTimerRef.current) {
      window.clearTimeout(interactionTimerRef.current);
    }
    setInteraction(nextInter);
    setInteractionTag(tag);
    interactionTimerRef.current = window.setTimeout(() => {
      setInteraction(null);
      setInteractionTag(null);
      interactionTimerRef.current = null;
    }, durationMs);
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

  const activeSymptomSpeech = useMemo(() => {
    if (!activeSymptom) return null;
    return pickVariedSpeech(
      `symptom_${activeSymptom.id}_${weekData.trimester}`,
      activeSymptom.speeches
    );
    // sceneKey가 바뀔 때마다(신호를 새로 선택할 때마다) 중복 없는 새 대사 선택!
  }, [activeSymptom, weekData.trimester, sceneKey]);

  const ownsDream = collection.owned.includes(dreamCave.id);
  const showDreamPreview = dadPreview && viewingWeek === dreamRelease && !ownsDream;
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
    clearInteraction();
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

  const handleToggleBgm = () => {
    const next = !bgmEnabled;
    setBgmEnabled(next);
    scannerSound.setBgmEnabled(next);
    if (next) {
      showToast('🎵 따뜻한 오르골 BGM이 켜졌어요');
    } else {
      showToast('🎵 오르골 BGM이 꺼졌어요');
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
        handleSelectWeek(status.unlockedMaxWeek);
        showToast('🔒 아빠 미리보기 OFF · 오늘 주수로 복귀');
      }
      return;
    }

    logoTapTimer.current = window.setTimeout(() => {
      logoTapCount.current = 0;
    }, 1200);
  };

  const handleSelectSymptom = (id: string) => {
    clearInteraction();
    setSnackTrayOpen(false);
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
    clearInteraction();
    setViewingWeek(week);
    setActiveSymptomId(null);
    setSceneKey((k) => k + 1);
    scannerSound.play('scan');
  };

  const visitDream = () => {
    clearInteraction();
    setSnackTrayOpen(false);
    setActiveSymptomId(null);
    setGiftModalWeek(null);
    setUnlockBannerWeek(null);
    setDreamOpen(true);
    scannerSound.play('warmth');
  };

  const handlePlay = (id: string | number) => {
    if (id === dreamCave.id) return visitDream();
    const item = typeof id === 'string' ? findItem(id) : undefined;
    const room = typeof id === 'number' ? ROOMS[id] : undefined;
    if (!item && !room) return;
    clearInteraction();
    setActiveSymptomId(null);
    setSnackTrayOpen(false);
    scannerSound.play(room?.sound ?? 'pet');
    addBondHeart();
    startInteraction({
      kind: 'play', playWith: id, startedAt: performance.now(),
      speech: room?.line ?? item?.line ?? '같이 놀아요!', mood: 'happy',
    }, room?.action ?? item!.name, 4400);
  };

  useEffect(() => {
    if (interaction?.kind !== 'play' || !['piano', 16, 23].includes(interaction.playWith ?? '')) return;
    const notes = [523, 659, 784, 1046, 880, 784, 659, 523];
    const ids = notes.map((hz, i) => window.setTimeout(() => scannerSound.playNote(hz), i * 280));
    return () => ids.forEach(id => window.clearTimeout(id));
  }, [interaction]);

  const handleTapBokjjyu = () => {
    scannerSound.play('heartbeat');
  };

  // ===== 엄마 ↔ 복쮸 4대 쌍방향 교감 핸들러 =====
  const handlePetBokjjyu = () => {
    talkSeqRef.current += 1;
    setSnackTrayOpen(false);
    scannerSound.play('pet');
    const baseSpeech = pickVariedSpeech('pet', PET_SPEECHES);
    const finalSpeech = addBondHeart(baseSpeech) ?? baseSpeech;
    startInteraction(
      {
        kind: 'pet',
        startedAt: performance.now(),
        speech: finalSpeech,
        mood: 'happy',
      },
      '✋ 쓰담쓰담 ♥',
      3200
    );
  };

  const handleGiveSnack = (snackId: SnackId) => {
    talkSeqRef.current += 1;
    const snack = SNACKS_LIST.find((s) => s.id === snackId) ?? SNACKS_LIST[0];
    setSnackTrayOpen(false);
    scannerSound.play('click');

    if (nutritionGainTimerRef.current) {
      window.clearTimeout(nutritionGainTimerRef.current);
    }

    // 복쮸가 간식/물에 달려가 냠냠 먹는 순간(1.05초)에 맞춰 영양 게이지 상승 + 반짝 효과!
    nutritionGainTimerRef.current = window.setTimeout(() => {
      scannerSound.play('munch');
      setNutrition((prev) => {
        const next = Math.min(100, prev + snack.nutritionGain);
        try {
          localStorage.setItem(
            LS_NUTRITION_KEY,
            JSON.stringify({ date: getTodayDateKey(), value: next })
          );
        } catch {
          // ignore
        }
        const justCompleted = prev < 100 && next >= 100;
        const alreadyFull = prev >= 100;

        setNutritionPulsing(true);
        setNutritionPop({
          id: Date.now(),
          label: alreadyFull
            ? `${snack.emoji} FULL ★`
            : `${snack.emoji} +${snack.nutritionGain}%`,
          isFull: next >= 100,
        });

        if (justCompleted) {
          window.setTimeout(() => {
            scannerSound.play('milestone');
            showToast('🌟 오늘 복쮸 영양 100% 완충! 엄마 정말 최고예요!');
          }, 420);
        }

        if (nutritionPopTimerRef.current) {
          window.clearTimeout(nutritionPopTimerRef.current);
        }
        nutritionPopTimerRef.current = window.setTimeout(() => {
          setNutritionPulsing(false);
          setNutritionPop(null);
          nutritionPopTimerRef.current = null;
        }, 1400);

        return next;
      });
      nutritionGainTimerRef.current = null;
    }, 1050);

    const baseSpeech = pickVariedSpeech(`snack_${snack.id}`, snack.speeches);
    const finalSpeech = addBondHeart(baseSpeech) ?? baseSpeech;
    startInteraction(
      {
        kind: 'snack',
        snackId,
        startedAt: performance.now(),
        speech: finalSpeech,
        mood: 'happy',
      },
      snack.annotation,
      3900
    );
  };

  const handlePeekaboo = () => {
    talkSeqRef.current += 1;
    setSnackTrayOpen(false);
    scannerSound.play('peekaboo');
    const baseSpeech = pickVariedSpeech('peekaboo', PEEKABOO_SPEECHES);
    const finalSpeech = addBondHeart(baseSpeech) ?? baseSpeech;
    startInteraction(
      {
        kind: 'peekaboo',
        startedAt: performance.now(),
        speech: finalSpeech,
        mood: 'happy',
      },
      '🙈 까꿍 놀이!',
      3400
    );
  };

  const handleSendTalk = async (message: string) => {
    const reqId = ++talkSeqRef.current;
    setSnackTrayOpen(false);
    scannerSound.play('click');

    // AI가 엄마 말씀에 맞춰 답장하는 0.5~1초 동안 귀여운 생각 중 말풍선 표시
    startInteraction(
      {
        kind: 'talk',
        startedAt: performance.now(),
        speech: '음… 엄마 말씀 귀 쫑긋 듣고 답장 생각 중이에요! 💭',
        mood: 'normal',
      },
      '💭 생각 중…',
      9500
    );

    const photo = getWeeklyPhoto(weekData.week);
    const stamp = getNowStamp();
    const aiReply = await requestBokjjyuAiReply({
      message,
      context: {
        gaLabel: isViewingToday ? `${status.weeks}주 ${status.days}일차` : `${weekData.week}주차`,
        stageName: weekData.stageName,
        sizeFruit: `${weekData.sizeFruit} (${weekData.sizeMeasure})`,
        photoTitle: photo.title,
        nowLabel: `${getTodayDateKey()} ${stamp.split(' ')[1] ?? ''}`.trim(),
      },
      history: talkHistoryRef.current,
      memories: talkMemoriesRef.current,
    });

    // 응답 대기 중 다른 버튼(쓰다듬기/증상/새 말걸기)을 눌렀다면 이전 응답 무시
    if (reqId !== talkSeqRef.current) return;

    const reply = aiReply ?? generateBokjjyuReply(message);
    const nextHistory: ChatTurn[] = [
      ...talkHistoryRef.current,
      { role: 'user' as const, text: message, at: stamp },
      { role: 'model' as const, text: reply.speech, at: stamp },
    ].slice(-16);
    talkHistoryRef.current = nextHistory;
    setTalkHistory(nextHistory);
    try {
      localStorage.setItem(LS_TALK_HISTORY_KEY, JSON.stringify(nextHistory));
    } catch {
      // ignore
    }

    if (aiReply?.memory) {
      const mem = aiReply.memory;
      setTalkMemories((prev) => {
        if (prev.includes(mem)) return prev;
        const next = [...prev, mem].slice(-15);
        talkMemoriesRef.current = next;
        try {
          localStorage.setItem(LS_TALK_MEMORY_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }

    scannerSound.play(reply.mood === 'pout' ? 'warmth' : 'sparkle');
    const finalSpeech = addBondHeart(reply.speech) ?? reply.speech;
    startInteraction(
      {
        kind: 'talk',
        startedAt: performance.now(),
        speech: finalSpeech,
        mood: reply.mood,
      },
      reply.annotation,
      7000
    );
  };

  const saveCollection = (next: Collection) => {
    setCollection(next);
    try {
      localStorage.setItem(COLLECTION_KEY, JSON.stringify(next));
      setSaveIssue(false);
    } catch { setSaveIssue(true); }
  };

  useEffect(() => {
    const next = receiveDreamCave(collection, status.unlockedMaxWeek, dreamRelease);
    if (next !== collection) {
      setDreamArrival(status.unlockedMaxWeek);
      saveCollection(next);
    }
  }, [collection, status.unlockedMaxWeek, dreamRelease]);

  const handleCompleteMiniGame = (res: MiniGameResult) => {
    scannerSound.play('milestone');
    const next = settleGame(collection, gameBestScores, res);
    saveCollection(next.collection);
    setGameBestScores(next.scores);
    try { localStorage.setItem(LS_GAME_BEST_KEY, JSON.stringify(next.scores)); }
    catch { setSaveIssue(true); }

    // 교감 하트 적립
    setBondHearts((prev) => {
      const next = prev + res.heartsEarned;
      try {
        localStorage.setItem(LS_HEARTS_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });

    // 오늘의 영양 게이지 충전
    if (res.nutritionEarned > 0) {
      setNutrition((prev) => {
        const next = Math.min(100, prev + res.nutritionEarned);
        try {
          localStorage.setItem(
            LS_NUTRITION_KEY,
            JSON.stringify({ date: getTodayDateKey(), value: next })
          );
        } catch {
          // ignore
        }
        return next;
      });
    }

    setPendingReaction(res);
    return next.reward;
  };

  useEffect(() => {
    if (overlayOpen || !pendingReaction) return;
    setPendingReaction(null);
    setActiveSymptomId(null);
    stageRef.current?.scrollIntoView({ block: 'nearest' });
    startInteraction({
      kind: 'pet', startedAt: performance.now(),
      speech: pendingReaction.bokjjyuReaction, mood: 'happy',
    }, '미니게임 완료!', 5200);
  }, [pendingReaction, overlayOpen]);

  const openGames = () => {
    clearInteraction();
    setClosetOpen(false);
    setSnackTrayOpen(false);
    setMiniGameOpen(true);
    scannerSound.play('click');
  };
  const openCloset = () => {
    clearInteraction();
    setMiniGameOpen(false);
    setSnackTrayOpen(false);
    setClosetOpen(true);
    scannerSound.play('click');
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
              className={`pixel-icon-btn ${bgmEnabled ? 'active-mint' : ''}`}
              onClick={handleToggleBgm}
              aria-label={bgmEnabled ? '오르골 BGM 끄기' : '오르골 BGM 켜기'}
              title={bgmEnabled ? '오르골 BGM ON' : '오르골 BGM OFF'}
            >
              <Music size={15} />
            </button>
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
              <strong>LV UP! {unlockBannerWeek}주차 선물 도착!</strong>{' '}
              {getWeekData(unlockBannerWeek).newItemEmoji}{' '}
              {getWeekData(unlockBannerWeek).newItemName}
            </span>
            <button
              type="button"
              onClick={() => {
                setGiftModalWeek(unlockBannerWeek);
                setUnlockBannerWeek(null);
              }}
            >
              선물 열기
            </button>
          </div>
        )}

        {/* 토스트 메시지 */}
        {toastMsg && <div className="game-toast">{toastMsg}</div>}

        {/* 16비트 픽셀 하우스 스테이지 + RPG 대화창 */}
        {showDreamPreview && (
          <button type="button" className="dream-invite dream-preview" onClick={visitDream}>
            <strong>🐷 외할머니의 복쮸 태몽 이야기 보기 ›</strong>
            <small>실제 {dreamRelease}주차에 선물로 받아요.</small>
          </button>
        )}
        {saveIssue && <p role="alert" className="locked-toast">이 기기에 저장하지 못했어요. 창을 닫기 전에 저장 공간을 확인해 주세요.</p>}
        <div ref={stageRef}>
        <PixelHouseStage
          weekData={weekData}
          displayBadge={displayBadge}
          collection={collection}
          onPlay={handlePlay}
          covered={overlayOpen}
          scene={activeSymptom?.scene ?? 'idle'}
          annotation={
            interactionTag ?? activeSymptom?.annotation ?? weekData.idleAnnotation
          }
          speech={activeSymptomSpeech ?? weekData.idleSpeech}
          sceneKey={sceneKey}
          interaction={interaction}
          bgmPlaying={bgmEnabled}
          onTapBokjjyu={handleTapBokjjyu}
          onRubPet={handlePetBokjjyu}
          onOpenFamilyPhoto={() => {
            scannerSound.play('sparkle');
            setFamilyPhotoOpen(true);
          }}
        />

        </div>
        <div className="room-tools">
          <button type="button" onClick={openGames}>🎮 오락실 <small>10종</small></button>
          <button type="button" onClick={openCloset}>👕 꾸미기 <small>{collection.coins}코인</small></button>
        </div>

        {/* 엄마 ↔ 복쮸 교감 도크 ('복쮸랑 놀기') */}
        <section className="bond-dock-section" aria-label="복쮸와 교감하기">
          <div className="pad-header-row">
            <span className="pad-title">♥ 복쮸랑 놀기 (문지르기도 OK!)</span>
            <span className="bond-heart-pill" title="복쮸와 나눈 교감 하트">
              ❤️ {bondHearts}
            </span>
          </div>

          {/* 16비트 픽셀 복쮸 오늘의 영양 게이지 */}
          <div
            className={`nutrition-meter-box ${nutrition >= 100 ? 'is-full' : ''} ${
              nutritionPulsing ? 'is-pulsing' : ''
            }`}
            aria-label={`오늘의 복쮸 영양 상태 ${nutrition}%`}
          >
            <div className="nutrition-meter-head">
              <span className="nutrition-label">
                {nutrition >= 100 ? '🌟 오늘의 영양 완충!' : '🍼 오늘의 영양'}
              </span>
              <span className="nutrition-status-text">
                {nutrition === 0
                  ? '간식·물을 주세요!'
                  : nutrition < 40
                    ? '조금씩 충전 중'
                    : nutrition < 80
                      ? '든든해지는 중!'
                      : nutrition < 100
                        ? '거의 다 찼어요!'
                        : 'FULL ★'}
                <strong> {nutrition}%</strong>
              </span>
            </div>

            <div className="nutrition-bar-track" role="progressbar" aria-valuenow={nutrition} aria-valuemin={0} aria-valuemax={100}>
              <div
                className={`nutrition-bar-fill ${
                  nutrition >= 100
                    ? 'tier-full'
                    : nutrition >= 80
                      ? 'tier-high'
                      : nutrition >= 40
                        ? 'tier-mid'
                        : 'tier-low'
                }`}
                style={{ width: `${nutrition}%` }}
              />
              <div className="nutrition-bar-segments" aria-hidden="true">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <span key={idx} />
                ))}
              </div>
            </div>

            {nutritionPop && (
              <span
                key={nutritionPop.id}
                className={`nutrition-gain-pop ${nutritionPop.isFull ? 'is-full' : ''}`}
                aria-hidden="true"
              >
                {nutritionPop.label}
              </span>
            )}
          </div>

          <div className="bond-dock-grid">
            <button
              type="button"
              className={`bond-btn ${interaction?.kind === 'pet' ? 'active' : ''}`}
              onClick={handlePetBokjjyu}
            >
              <span>✋</span>
              <strong>쓰다듬기</strong>
            </button>
            <button
              type="button"
              className={`bond-btn ${
                snackTrayOpen || interaction?.kind === 'snack' ? 'active' : ''
              }`}
              onClick={() => {
                scannerSound.play('click');
                setSnackTrayOpen((v) => !v);
              }}
            >
              <span>🍓</span>
              <strong>간식 주기</strong>
            </button>
            <button
              type="button"
              className={`bond-btn ${interaction?.kind === 'talk' ? 'active' : ''}`}
              onClick={() => {
                scannerSound.play('click');
                setSnackTrayOpen(false);
                setTalkOpen(true);
              }}
            >
              <span>💬</span>
              <strong>말 걸기</strong>
            </button>
            <button
              type="button"
              className={`bond-btn ${interaction?.kind === 'peekaboo' ? 'active' : ''}`}
              onClick={handlePeekaboo}
            >
              <span>🙈</span>
              <strong>까꿍 놀이</strong>
            </button>
          </div>

          {/* 6종 도트 간식 트레이 (간식 주기 클릭 시 스르륵 열림) */}
          {snackTrayOpen && (
            <div className="snack-tray" role="group" aria-label="복쮸에게 줄 간식 선택">
              {SNACKS_LIST.map((snack) => (
                <button
                  key={snack.id}
                  type="button"
                  className="snack-chip"
                  onClick={() => handleGiveSnack(snack.id)}
                >
                  <span>{snack.emoji}</span>
                  <span>{snack.label}</span>
                  <small className="snack-gain-tag">+{snack.nutritionGain}</small>
                </button>
              ))}
            </div>
          )}

        </section>

        {/* 하단 도트 게임 액션 패드 ('오늘의 신호') */}
        <section className="action-pad-section" aria-label="오늘 엄마 몸의 신호 선택">
          <div className="pad-header-row">
            <span className="pad-title">★ 오늘의 신호</span>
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
          onOpenWeeklyGift={() => {
            scannerSound.play('click');
            setGiftModalWeek(weekData.week);
          }}
          onResetSymptom={() => {
            clearInteraction();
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

      {/* 모달 */}
      {giftModalWeek !== null && !otherModalOpen && <Suspense fallback={null}>
        <WeeklyGiftModal
          weekData={getWeekData(giftModalWeek)}
          previewDream={showDreamPreview}
          onDream={((ownsDream || showDreamPreview) && giftModalWeek === dreamRelease) ||
            (ownsDream && giftModalWeek === dreamArrival) ? visitDream : undefined}
          onClose={() => { setGiftModalWeek(null); setUnlockBannerWeek(null); }}
        />
      </Suspense>}

      {dreamOpen && <Suspense fallback={<div className="modal-backdrop" role="status">숲길을 걷고 있어요…</div>}>
        <DreamCaveModal
          placed={collection.equipped.decor === dreamCave.id}
          onPlace={!ownsDream ? undefined : () => {
            if (collection.equipped.decor !== dreamCave.id) {
              saveCollection(equip(collection, viewingWeek, dreamCave, status.unlockedMaxWeek));
            }
            setDreamOpen(false);
          }}
          onClose={() => setDreamOpen(false)}
        />
      </Suspense>}

      <TalkModal
        open={talkOpen}
        onSendTalk={handleSendTalk}
        onClose={() => setTalkOpen(false)}
      />

      <WeekDrawerModal
        open={weekDrawerOpen}
        status={status}
        viewingWeek={viewingWeek}
        dadPreview={dadPreview}
        onSelectWeek={handleSelectWeek}
        onReturnToday={() => handleSelectWeek(status.unlockedMaxWeek)}
        onToggleDadPreview={() => {
          setDadPreview(false);
          handleSelectWeek(status.unlockedMaxWeek);
          showToast('🔒 아빠 미리보기 OFF · 오늘 주수로 복귀');
        }}
        onClose={() => setWeekDrawerOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        status={status}
        progress={{ edd:eddIso, sound:soundEnabled, lastWeek:status.unlockedMaxWeek, hearts:bondHearts, nutrition:{date:today,value:nutrition}, collection, scores:gameBestScores, talk:{history:talkHistory,memories:talkMemories} }}
        talkTurnCount={Math.floor(talkHistory.length / 2)}
        talkMemories={talkMemories}
        onClearTalkMemory={() => {
          talkHistoryRef.current = [];
          talkMemoriesRef.current = [];
          setTalkHistory([]);
          setTalkMemories([]);
          try {
            localStorage.removeItem(LS_TALK_HISTORY_KEY);
            localStorage.removeItem(LS_TALK_MEMORY_KEY);
            const undo = localStorage.getItem(UNDO_KEY);
            if(undo && JSON.parse(undo).data?.talk) localStorage.removeItem(UNDO_KEY);
          } catch {
            // ignore
          }
          scannerSound.play('click');
          showToast('🧠 복쮸의 이전 대화 기억을 깔끔하게 비웠어요');
        }}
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

      <FamilyPhotoModal
        open={familyPhotoOpen}
        week={weekData.week}
        onClose={() => setFamilyPhotoOpen(false)}
      />

      {miniGameOpen && <Suspense fallback={<div className="modal-backdrop" role="status"><button className="primary-btn" onClick={() => setMiniGameOpen(false)}>오락실 준비 중 · 닫기</button></div>}>
        <MiniGameHubModal
          stage={weekData.stage}
          week={status.unlockedMaxWeek}
          outfit={findItem(collection.wear[weekData.week])?.outfit ?? ROOMS[weekData.week].outfit}
          collection={collection}
          bestScores={gameBestScores}
          onCompleteGame={handleCompleteMiniGame}
          onClose={() => setMiniGameOpen(false)}
          onShop={openCloset}
        />
      </Suspense>}
      {closetOpen && <Suspense fallback={<div className="modal-backdrop" role="status"><button className="primary-btn" onClick={() => setClosetOpen(false)}>옷장 준비 중 · 닫기</button></div>}><CollectionModal collection={collection} scores={gameBestScores} week={weekData} unlockedWeek={status.unlockedMaxWeek} onChange={saveCollection}
        dreamPreviewWeek={dadPreview && !ownsDream && viewingWeek >= dreamRelease ? dreamRelease : undefined}
        onClose={() => setClosetOpen(false)} onGame={openGames}
        onPlay={id => {
          setPendingReaction(null);
          setClosetOpen(false);
          handlePlay(id);
        }} /></Suspense>}
    </div>
  );
};

export default App;
