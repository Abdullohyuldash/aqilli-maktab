import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowUpDown, Sparkles, Target } from 'lucide-react';
import {
  AvatarEmote,
  AwardDefinition,
  DailyQuestId,
  EmoteRequest,
  EquippedAccessories,
  EthicsFeedbackToast,
  FloorNumber,
  GymGameSnapshot,
  PlayerGender,
  PlayerProfile,
  ShopItem,
  SubjectId,
  TeacherGreetingPrompt,
  TrashPickupPrompt,
  VirtualControlsState,
  WorldZone,
  ZoneId,
} from './types';
import {
  DEFAULT_PROFILE,
  DEV_UNLIMITED_COINS,
  filterEquippedForGender,
  getSubjectOrderForGrade,
  loadProfile,
  recordDailyHistory,
  saveProfile,
} from './utils/storage';
import { getFloorSummaryForGrade, getLessonForPlayer, SUBJECT_META } from './data/curriculum';
import { ALL_AWARDS, evaluateNewlyUnlockedAwards } from './data/awards';
import {
  getClaimableRewardsCount,
  getLevelProgress,
  getLocalDateKey,
  getSchoolLeaderboard,
  getStreakGiftReward,
  incrementDailyQuest,
  syncProfileDailyState,
} from './data/gamification';
import { soundEngine, stopSpeaking } from './utils/sound';
import { StartScreen } from './components/StartScreen';
import type { TrashOutcome } from './components/SchoolCanvas3D';
import type { TeacherGreetingOutcome } from './components/SchoolNPCs';
import { HudOverlay } from './components/HudOverlay';
import { ConfettiCanvas } from './components/ConfettiCanvas';

const SchoolCanvas3D = lazy(() =>
  import('./components/SchoolCanvas3D').then((m) => ({ default: m.SchoolCanvas3D }))
);
const LessonModal = lazy(() =>
  import('./components/LessonModal').then((m) => ({ default: m.LessonModal }))
);
const ShopModal = lazy(() =>
  import('./components/ShopModal').then((m) => ({ default: m.ShopModal }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const CurriculumInspectorModal = lazy(() =>
  import('./components/CurriculumInspectorModal').then((m) => ({
    default: m.CurriculumInspectorModal,
  }))
);
const ScheduleModal = lazy(() =>
  import('./components/ScheduleModal').then((m) => ({ default: m.ScheduleModal }))
);
const LiftModal = lazy(() =>
  import('./components/LiftModal').then((m) => ({ default: m.LiftModal }))
);
const AwardsModal = lazy(() =>
  import('./components/AwardsModal').then((m) => ({ default: m.AwardsModal }))
);
const AwardCelebrationPopup = lazy(() =>
  import('./components/AwardsModal').then((m) => ({ default: m.AwardCelebrationPopup }))
);
const QuestsModal = lazy(() =>
  import('./components/QuestsModal').then((m) => ({ default: m.QuestsModal }))
);
const LeaderboardModal = lazy(() =>
  import('./components/LeaderboardModal').then((m) => ({ default: m.LeaderboardModal }))
);
const GymHudOverlay = lazy(() =>
  import('./components/GymHudOverlay').then((m) => ({ default: m.GymHudOverlay }))
);
const GymLockerModal = lazy(() =>
  import('./components/GymLockerModal').then((m) => ({ default: m.GymLockerModal }))
);
const ParentReportModal = lazy(() =>
  import('./components/ParentReportModal').then((m) => ({ default: m.ParentReportModal }))
);

function SchoolLoadingFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-sky-100 p-6">
      <div className="bg-white rounded-2xl px-6 py-4 shadow-lg border border-sky-200 flex items-center gap-3 text-slate-800">
        <div className="w-5 h-5 rounded-full border-2 border-sky-500 border-t-transparent animate-spin shrink-0" />
        <span className="font-display font-bold text-sm sm:text-base">Yuklanmoqda...</span>
      </div>
    </div>
  );
}

function ModalLoadingFallback() {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-xs flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl px-6 py-4 shadow-xl border border-slate-200 flex items-center gap-3 text-slate-800">
        <div className="w-5 h-5 rounded-full border-2 border-sky-500 border-t-transparent animate-spin shrink-0" />
        <span className="font-display font-bold text-sm sm:text-base">Yuklanmoqda...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile() || DEFAULT_PROFILE);
  const [screen, setScreen] = useState<'start' | 'school'>('start');
  const [activePeLessonIndex, setActivePeLessonIndex] = useState<number>(0);

  // 3-Floor Architecture state (default Floor 1)
  const [currentFloor, setCurrentFloor] = useState<FloorNumber>(1);
  const [elevatorTeleportToken, setElevatorTeleportToken] = useState(0);
  const [elevatorTransition, setElevatorTransition] = useState<{ targetFloor: FloorNumber } | null>(
    null
  );
  const transitionTimersRef = useRef<number[]>([]);

  const [activeModal, setActiveModal] = useState<
    | { type: 'none' }
    | { type: 'lesson'; subject: SubjectId }
    | { type: 'shop' }
    | { type: 'schedule' }
    | { type: 'awards' }
    | { type: 'quests' }
    | { type: 'leaderboard' }
    | { type: 'lift' }
    | { type: 'settings' }
    | { type: 'parent_report' }
    | { type: 'inspector' }
  >({ type: 'none' });
  const [startInspectorOpen, setStartInspectorOpen] = useState(false);

  const [muted, setMuted] = useState(false);
  const [inGym, setInGym] = useState(false);
  const [gymLockerOpen, setGymLockerOpen] = useState(false);
  const [gymWearEquipped, setGymWearEquipped] = useState(false);
  const [gymSnapshot, setGymSnapshot] = useState<GymGameSnapshot | null>(null);
  const [gymActionToken, setGymActionToken] = useState(0);
  const [gymSpaceToken, setGymSpaceToken] = useState(0);
  const [gymConfettiActive, setGymConfettiActive] = useState(false);
  const [gymTransition, setGymTransition] = useState<string | null>(null);
  const [nudgeToken, setNudgeToken] = useState(0);
  const [emoteRequest, setEmoteRequest] = useState<EmoteRequest | null>(null);
  const [activeEmote, setActiveEmote] = useState<AvatarEmote | null>(null);
  const [nearbyInactiveZone, setNearbyInactiveZone] = useState<ZoneId | null>(null);
  const [nearbyComingSoon, setNearbyComingSoon] = useState<WorldZone | null>(null);
  const [teacherGreetingPrompt, setTeacherGreetingPrompt] =
    useState<TeacherGreetingPrompt | null>(null);
  const [greetTriggerToken, setGreetTriggerToken] = useState(0);
  const [trashPrompt, setTrashPrompt] = useState<TrashPickupPrompt | null>(null);
  const [trashPickupToken, setTrashPickupToken] = useState(0);
  const [ethicsFeedback, setEthicsFeedback] = useState<EthicsFeedbackToast | null>(null);
  const [gamificationToast, setGamificationToast] = useState<{
    id: number;
    title: string;
    subtitle: string;
    tone: 'level' | 'quest';
  } | null>(null);
  const [awardCelebrationQueue, setAwardCelebrationQueue] = useState<AwardDefinition[]>([]);
  const seenUnlockedAwardsRef = useRef<Set<string>>(new Set(profile.unlockedAwards));
  const seenLevelRef = useRef<number>(getLevelProgress(profile.xp).level);
  const emoteClearTimerRef = useRef<number | null>(null);
  const victoryEmoteTimerRef = useRef<number | null>(null);
  const ethicsToastTimerRef = useRef<number | null>(null);
  const gamificationToastTimerRef = useRef<number | null>(null);
  const gymConfettiTimerRef = useRef<number | null>(null);
  const gymPrevCompletedRef = useRef<boolean>(false);

  const virtualControlsRef = useRef<VirtualControlsState>({
    up: false,
    down: false,
    left: false,
    right: false,
    jump: false,
  });

  // Clean up elevator, emote, confetti & ethics toast timers on unmount
  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (emoteClearTimerRef.current !== null) window.clearTimeout(emoteClearTimerRef.current);
      if (victoryEmoteTimerRef.current !== null) window.clearTimeout(victoryEmoteTimerRef.current);
      if (ethicsToastTimerRef.current !== null) window.clearTimeout(ethicsToastTimerRef.current);
      if (gamificationToastTimerRef.current !== null) {
        window.clearTimeout(gamificationToastTimerRef.current);
      }
      if (gymConfettiTimerRef.current !== null) window.clearTimeout(gymConfettiTimerRef.current);
    };
  }, []);

  const showGamificationToast = useCallback(
    (toast: { title: string; subtitle: string; tone: 'level' | 'quest' }) => {
      setGamificationToast({ ...toast, id: Date.now() + Math.random() });
      if (gamificationToastTimerRef.current !== null) {
        window.clearTimeout(gamificationToastTimerRef.current);
      }
      gamificationToastTimerRef.current = window.setTimeout(() => {
        setGamificationToast(null);
        gamificationToastTimerRef.current = null;
      }, 3800);
    },
    []
  );

  // Persist profile automatically to localStorage whenever state updates
  useEffect(() => {
    if (profile.name.trim().length >= 2) {
      saveProfile(profile);
    }
  }, [profile]);

  // Detect any newly unlocked medals cleanly (StrictMode-safe) and trigger celebration + fanfare
  useEffect(() => {
    const newlySeen: AwardDefinition[] = [];
    for (const awardId of profile.unlockedAwards) {
      if (!seenUnlockedAwardsRef.current.has(awardId)) {
        seenUnlockedAwardsRef.current.add(awardId);
        const def = ALL_AWARDS.find((a) => a.id === awardId);
        if (def) newlySeen.push(def);
      }
    }
    if (newlySeen.length > 0) {
      soundEngine.playAwardUnlocked();
      setAwardCelebrationQueue((prev) => [...prev, ...newlySeen]);
    }
  }, [profile.unlockedAwards]);

  // Detect XP level-up transitions cleanly
  useEffect(() => {
    const lvlInfo = getLevelProgress(profile.xp);
    if (lvlInfo.level > seenLevelRef.current) {
      seenLevelRef.current = lvlInfo.level;
      if (screen === 'school') {
        soundEngine.playLessonComplete();
        showGamificationToast({
          title: `Yangi daraja! ${lvlInfo.level}-daraja: ${lvlInfo.title}`,
          subtitle: `Jami tajriba: ${lvlInfo.currentXp} XP`,
          tone: 'level',
        });
      }
    } else if (lvlInfo.level < seenLevelRef.current) {
      seenLevelRef.current = lvlInfo.level;
    }
  }, [profile.xp, screen, showGamificationToast]);

  const leaderboardRows = useMemo(() => getSchoolLeaderboard(profile, 'xp'), [profile]);
  const claimableQuestsCount = useMemo(() => getClaimableRewardsCount(profile), [profile]);

  const gradeSubjectOrder = getSubjectOrderForGrade(profile.grade);
  const activeSubject: SubjectId =
    gradeSubjectOrder[profile.activeSubjectIndex % gradeSubjectOrder.length];

  const isPaused =
    activeModal.type !== 'none' ||
    elevatorTransition !== null ||
    gymTransition !== null ||
    gymLockerOpen ||
    awardCelebrationQueue.length > 0;

  const handleAuthSuccess = useCallback((authenticatedProfile: PlayerProfile) => {
    const next = syncProfileDailyState(authenticatedProfile);
    seenUnlockedAwardsRef.current = new Set(next.unlockedAwards);
    seenLevelRef.current = getLevelProgress(next.xp).level;
    setCurrentFloor(1);
    setInGym(false);
    setGymLockerOpen(false);
    setGymWearEquipped(false);
    setGymSnapshot(null);
    setActiveModal({ type: 'none' });
    setAwardCelebrationQueue([]);
    setEthicsFeedback(null);
    setTeacherGreetingPrompt(null);
    setTrashPrompt(null);
    setProfile(next);
    saveProfile(next);
    soundEngine.playEquip();
    setScreen('school');
  }, []);

  const handleRestoreProfile = useCallback((restored: PlayerProfile) => {
    const next = syncProfileDailyState(restored);
    seenUnlockedAwardsRef.current = new Set(next.unlockedAwards);
    seenLevelRef.current = getLevelProgress(next.xp).level;
    setAwardCelebrationQueue([]);
    setProfile(next);
    saveProfile(next);
    soundEngine.playEquip();
  }, []);

  const enterGym = useCallback(() => {
    soundEngine.playEquip();
    setNearbyInactiveZone(null);
    setNearbyComingSoon(null);
    setTeacherGreetingPrompt(null);
    setTrashPrompt(null);
    setGymTransition('Sport zaliga kirilmoqda...');
    window.setTimeout(() => {
      setCurrentFloor(2);
      setInGym(true);
      setGymLockerOpen(true);
      setGymWearEquipped(false);
      gymPrevCompletedRef.current = false;
      setGymTransition(null);
    }, 500);
  }, []);

  const exitGym = useCallback(() => {
    soundEngine.playEquip();
    setGymLockerOpen(false);
    setGymConfettiActive(false);
    setGymTransition('Maktab koridoriga chiqilmoqda...');
    window.setTimeout(() => {
      setInGym(false);
      setGymWearEquipped(false);
      setGymSnapshot(null);
      gymPrevCompletedRef.current = false;
      setGymTransition(null);
    }, 500);
  }, []);

  const handleEnterZone = useCallback(
    (zone: ZoneId) => {
      if (zone === 'elevator') {
        soundEngine.playEquip();
        setActiveModal({ type: 'lift' });
      } else if (zone === 'shop') {
        soundEngine.playEquip();
        setActiveModal({ type: 'shop' });
      } else if (zone === 'schedule') {
        soundEngine.playEquip();
        setActiveModal({ type: 'schedule' });
      } else if (zone === 'leaderboard') {
        soundEngine.playEquip();
        setActiveModal({ type: 'leaderboard' });
      } else if (zone === 'pe') {
        enterGym();
      } else if (zone === 'exit_gym') {
        exitGym();
      } else if (zone in SUBJECT_META) {
        soundEngine.playEquip();
        setActiveModal({ type: 'lesson', subject: zone as SubjectId });
      }
    },
    [enterGym, exitGym]
  );

  const closeModalAndNudge = useCallback(() => {
    setActiveModal({ type: 'none' });
    setNudgeToken((n) => n + 1);
  }, []);

  const handleSelectFloor = useCallback(
    (targetFloor: FloorNumber) => {
      if (targetFloor === currentFloor) {
        closeModalAndNudge();
        return;
      }

      soundEngine.playElevatorDing();
      setActiveModal({ type: 'none' });
      setNearbyInactiveZone(null);
      setNearbyComingSoon(null);
      setElevatorTransition({ targetFloor });

      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];

      // Swap 3D floor cleanly beneath the 0.5s transition overlay
      const swapTimer = window.setTimeout(() => {
        setCurrentFloor(targetFloor);
        setElevatorTeleportToken((t) => t + 1);
      }, 220);

      const doneTimer = window.setTimeout(() => {
        setElevatorTransition(null);
      }, 520);

      transitionTimersRef.current = [swapTimer, doneTimer];
    },
    [currentFloor, closeModalAndNudge]
  );

  const handleTriggerEmote = useCallback(
    (
      emote: AvatarEmote,
      durationSec = 2.8,
      playVictoryFanfare = false,
      silentSound = false
    ) => {
      setEmoteRequest((prev) => ({
        emote,
        durationSec,
        token: (prev?.token ?? 0) + 1,
      }));
      setActiveEmote(emote);

      if (!silentSound) {
        if (playVictoryFanfare) {
          soundEngine.playLessonComplete();
        } else {
          soundEngine.playEmote(emote);
        }
      }

      if (emoteClearTimerRef.current !== null) {
        window.clearTimeout(emoteClearTimerRef.current);
      }
      emoteClearTimerRef.current = window.setTimeout(() => {
        setActiveEmote(null);
        emoteClearTimerRef.current = null;
      }, Math.round(durationSec * 1000));
    },
    []
  );

  const showEthicsToast = useCallback((toast: Omit<EthicsFeedbackToast, 'id'>) => {
    setEthicsFeedback({ ...toast, id: Date.now() });
    if (ethicsToastTimerRef.current !== null) {
      window.clearTimeout(ethicsToastTimerRef.current);
    }
    ethicsToastTimerRef.current = window.setTimeout(() => {
      setEthicsFeedback(null);
      ethicsToastTimerRef.current = null;
    }, 3400);
  }, []);

  const handleGreetTeacher = useCallback(() => {
    if (isPaused || !teacherGreetingPrompt) return;
    setGreetTriggerToken((t) => t + 1);
  }, [isPaused, teacherGreetingPrompt]);

  const canTriggerTrashAction =
    trashPrompt !== null && (trashPrompt.mode === 'pickup' || trashPrompt.mode === 'dropoff');

  const handlePickupTrash = useCallback(() => {
    if (isPaused || !canTriggerTrashAction) return;
    setTrashPickupToken((t) => t + 1);
  }, [isPaused, canTriggerTrashAction]);

  // Press 'E' keyboard shortcut for 3D Gym interactions OR politely greet Ustoz OR pick up / throw trash
  useEffect(() => {
    if (
      screen !== 'school' ||
      isPaused ||
      (!inGym && !teacherGreetingPrompt && !canTriggerTrashAction)
    ) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'KeyE') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      if (inGym) {
        setGymActionToken((t) => t + 1);
      } else if (teacherGreetingPrompt) {
        handleGreetTeacher();
      } else if (canTriggerTrashAction) {
        handlePickupTrash();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    isPaused,
    inGym,
    teacherGreetingPrompt,
    canTriggerTrashAction,
    handleGreetTeacher,
    handlePickupTrash,
  ]);

  const handleTeacherGreetingOutcome = useCallback(
    (outcome: TeacherGreetingOutcome) => {
      if (outcome.kind === 'reward') {
        handleTriggerEmote('salom', 2.8, false, true);
        soundEngine.playGreetingReward();
        let completedQuestTitle: string | null = null;
        setProfile((prev) => {
          const synced = syncProfileDailyState(prev);
          const nextStats = {
            ...synced.stats,
            greetingsGiven: synced.stats.greetingsGiven + 1,
          };
          const { nextQuests, justCompletedQuest } = incrementDailyQuest(
            synced.dailyQuests,
            'daily_greet',
            1
          );
          if (justCompletedQuest) {
            completedQuestTitle = justCompletedQuest.title;
          }
          const newlyEarned = evaluateNewlyUnlockedAwards(nextStats, synced.unlockedAwards);
          const bonusCoins = newlyEarned.reduce((sum, a) => sum + a.rewardCoins, 0);
          const updated: PlayerProfile = {
            ...synced,
            coins: synced.coins + 10 + bonusCoins,
            xp: synced.xp + 10,
            dailyQuests: nextQuests,
            dailyHistory: recordDailyHistory(synced.dailyHistory, {
              coinsEarned: 10 + bonusCoins,
            }),
            stats: nextStats,
            unlockedAwards:
              newlyEarned.length > 0
                ? [...synced.unlockedAwards, ...newlyEarned.map((a) => a.id)]
                : synced.unlockedAwards,
          };
          saveProfile(updated);
          return updated;
        });
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 10,
          title: "+10 tanga · +10 XP · Odobli o'quvchi!",
          subtitle: 'Va alaykum assalom, barakalla!',
        });
        if (completedQuestTitle) {
          showGamificationToast({
            title: 'Kunlik vazifa bajarildi! Mukofotni oling',
            subtitle: completedQuestTitle,
            tone: 'quest',
          });
        }
      } else {
        soundEngine.playGreetingWarning();
        setProfile((prev) => {
          const updated: PlayerProfile = {
            ...prev,
            coins: Math.max(0, prev.coins - 5),
            etiquettePenalties: (prev.etiquettePenalties || 0) + 1,
          };
          saveProfile(updated);
          return updated;
        });
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: -5,
          title: '-5 tanga · Ustozga salom qani?',
          subtitle: "Ustoz yonidan salom bermay o'tdingiz",
        });
      }
    },
    [handleTriggerEmote, showEthicsToast, showGamificationToast]
  );

  const handleCompleteLesson = useCallback(
    (subject: SubjectId, earnedCoins: number, correctSteps = 1, totalSteps = 1) => {
      let completedQuestTitle: string | null = null;
      const gainedXp = subject === 'pe' ? 40 : 35;
      const safeTotal = Math.max(1, Math.floor(totalSteps));
      const safeCorrect = Math.max(0, Math.min(safeTotal, Math.floor(correctSteps)));

      setProfile((prev) => {
        const synced = syncProfileDailyState(prev);
        const nextSubjectCompletions = {
          ...synced.subjectCompletions,
          [subject]: (synced.subjectCompletions[subject] || 0) + 1,
        };
        const prevSubjStat = synced.subjectStats?.[subject] ?? {
          completed: synced.subjectCompletions[subject] || 0,
          correct: 0,
          totalQuestions: 0,
        };
        const nextSubjectStats = {
          ...synced.subjectStats,
          [subject]: {
            completed: prevSubjStat.completed + 1,
            correct: prevSubjStat.correct + safeCorrect,
            totalQuestions: prevSubjStat.totalQuestions + safeTotal,
          },
        };
        const nextStats = {
          ...synced.stats,
          sportCompleted: subject === 'pe' ? synced.stats.sportCompleted + 1 : synced.stats.sportCompleted,
        };

        let nextQuests = synced.dailyQuests;
        if (subject === 'pe') {
          const sportRes = incrementDailyQuest(nextQuests, 'daily_sport', 1);
          nextQuests = sportRes.nextQuests;
          if (sportRes.justCompletedQuest) {
            completedQuestTitle = sportRes.justCompletedQuest.title;
          }
        }
        const lessonRes = incrementDailyQuest(nextQuests, 'daily_lesson', 1);
        nextQuests = lessonRes.nextQuests;
        if (lessonRes.justCompletedQuest && !completedQuestTitle) {
          completedQuestTitle = lessonRes.justCompletedQuest.title;
        }

        const newlyEarned = evaluateNewlyUnlockedAwards(nextStats, synced.unlockedAwards);
        const bonusCoins = newlyEarned.reduce((sum, a) => sum + a.rewardCoins, 0);
        const updated: PlayerProfile = {
          ...synced,
          coins: synced.coins + earnedCoins + bonusCoins,
          xp: synced.xp + gainedXp,
          dailyQuests: nextQuests,
          completedLessons: synced.completedLessons + 1,
          subjectCompletions: nextSubjectCompletions,
          subjectStats: nextSubjectStats,
          dailyHistory: recordDailyHistory(synced.dailyHistory, {
            lessons: 1,
            correct: safeCorrect,
            wrong: Math.max(0, safeTotal - safeCorrect),
            coinsEarned: earnedCoins + bonusCoins,
          }),
          stats: nextStats,
          unlockedAwards:
            newlyEarned.length > 0
              ? [...synced.unlockedAwards, ...newlyEarned.map((a) => a.id)]
              : synced.unlockedAwards,
        };
        saveProfile(updated);
        return updated;
      });

      if (completedQuestTitle) {
        showGamificationToast({
          title: 'Kunlik vazifa bajarildi! Mukofotni oling',
          subtitle: completedQuestTitle,
          tone: 'quest',
        });
      }
    },
    [showGamificationToast]
  );

  const handleLockerAttemptSchoolUniform = useCallback(() => {
    soundEngine.playGreetingWarning();
    setProfile((prev) => {
      const updated: PlayerProfile = {
        ...prev,
        coins: Math.max(0, prev.coins - 5),
        etiquettePenalties: (prev.etiquettePenalties || 0) + 1,
      };
      saveProfile(updated);
      return updated;
    });
    showEthicsToast({
      kind: 'penalty',
      deltaCoins: -5,
      title: '-5 tanga · Sport zaliga maktab formasi va sumka bilan kirish mumkin emas!',
      subtitle: 'Iltimos, sport formasini kiying.',
    });
  }, [showEthicsToast]);

  const handleLockerEquipSportswear = useCallback(() => {
    soundEngine.playGreetingReward();
    setProfile((prev) => {
      const updated: PlayerProfile = {
        ...prev,
        coins: prev.coins + 10,
        dailyHistory: recordDailyHistory(prev.dailyHistory, { coinsEarned: 10 }),
      };
      saveProfile(updated);
      return updated;
    });
    setGymWearEquipped(true);
    setGymLockerOpen(false);
    showEthicsToast({
      kind: 'reward',
      deltaCoins: 10,
      title: '+10 tanga · Barakalla! Sport formasi tayyor!',
      subtitle: 'Endi 3D Sport zalida mashqlarni boshlashingiz mumkin.',
    });
  }, [showEthicsToast]);

  const handleGymSnapshot = useCallback(
    (snap: GymGameSnapshot) => {
      setGymSnapshot(snap);
      if (snap.completed && !gymPrevCompletedRef.current) {
        gymPrevCompletedRef.current = true;
        const totalSteps = Math.max(1, snap.totalSteps || 1);
        handleCompleteLesson('pe', 25, totalSteps, totalSteps);
        setGymConfettiActive(true);
        if (gymConfettiTimerRef.current !== null) {
          window.clearTimeout(gymConfettiTimerRef.current);
        }
        gymConfettiTimerRef.current = window.setTimeout(() => {
          setGymConfettiActive(false);
          gymConfettiTimerRef.current = null;
        }, 3600);
      } else if (!snap.completed) {
        gymPrevCompletedRef.current = false;
      }
    },
    [handleCompleteLesson]
  );

  const handleTrashOutcome = useCallback(
    (outcome: TrashOutcome) => {
      if (outcome.kind === 'deposited') {
        soundEngine.playTrashCollect();
        setProfile((prev) => {
          const nextStats = {
            ...prev.stats,
            trashCollected: prev.stats.trashCollected + 1,
          };
          const newlyEarned = evaluateNewlyUnlockedAwards(nextStats, prev.unlockedAwards);
          const bonusCoins = newlyEarned.reduce((sum, a) => sum + a.rewardCoins, 0);
          const updated: PlayerProfile = {
            ...prev,
            coins: prev.coins + 10 + bonusCoins,
            xp: prev.xp + 10,
            dailyHistory: recordDailyHistory(prev.dailyHistory, {
              coinsEarned: 10 + bonusCoins,
            }),
            stats: nextStats,
            unlockedAwards:
              newlyEarned.length > 0
                ? [...prev.unlockedAwards, ...newlyEarned.map((a) => a.id)]
                : prev.unlockedAwards,
          };
          saveProfile(updated);
          return updated;
        });
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 10,
          title: '+10 tanga · +10 XP · Ozodalik uchun!',
          subtitle: `${outcome.trashLabel} axlat qutisiga tashlandi!`,
        });
      } else {
        soundEngine.playGreetingWarning();
        setProfile((prev) => {
          const updated: PlayerProfile = {
            ...prev,
            coins: Math.max(0, prev.coins - 3),
            etiquettePenalties: (prev.etiquettePenalties || 0) + 1,
          };
          saveProfile(updated);
          return updated;
        });
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: -3,
          title: "-3 tanga · Chiqindiga befarq bo'ldingiz!",
          subtitle: "Chiqindiga befarq bo'ldingiz! Atrofni toza tuting.",
        });
      }
    },
    [showEthicsToast]
  );

  const handleLessonComplete = (earnedCoins: number, correctCount: number, totalRounds: number) => {
    if (activeModal.type !== 'lesson') return;
    const finishedSubject = activeModal.subject;
    const finishedWasActive = finishedSubject === activeSubject;

    const safeTotal = Math.max(1, Math.floor(totalRounds));
    const safeCorrect = Math.max(0, Math.min(safeTotal, Math.floor(correctCount)));
    const isPerfect = safeCorrect >= safeTotal;
    const isGreat = safeCorrect >= Math.max(1, Math.ceil(safeTotal * 0.75));
    const countsForMath =
      isGreat &&
      (finishedSubject === 'math' || finishedSubject === 'cs' || finishedSubject === 'fizika');
    const countsForLanguage =
      isGreat &&
      (finishedSubject === 'alifbe' ||
        finishedSubject === 'ona_tili' ||
        finishedSubject === 'oqish' ||
        finishedSubject === 'english' ||
        finishedSubject === 'rus_tili' ||
        finishedSubject === 'tarix');
    const countsForSport = isGreat && finishedSubject === 'pe';
    const gainedXp = 35 + (isPerfect ? 15 : 0);

    let completedQuestTitle: string | null = null;
    setProfile((prev) => {
      const synced = syncProfileDailyState(prev);
      const nextStats = {
        ...synced.stats,
        mathCompleted: synced.stats.mathCompleted + (countsForMath ? 1 : 0),
        languageCompleted: synced.stats.languageCompleted + (countsForLanguage ? 1 : 0),
        sportCompleted: synced.stats.sportCompleted + (countsForSport ? 1 : 0),
      };
      const { nextQuests, justCompletedQuest } = incrementDailyQuest(
        synced.dailyQuests,
        'daily_lesson',
        1
      );
      if (justCompletedQuest) {
        completedQuestTitle = justCompletedQuest.title;
      }

      const newlyEarned = evaluateNewlyUnlockedAwards(nextStats, synced.unlockedAwards);
      const bonusCoins = newlyEarned.reduce((sum, a) => sum + a.rewardCoins, 0);

      const prevSubjStat = synced.subjectStats?.[finishedSubject] ?? {
        completed: synced.subjectCompletions[finishedSubject] || 0,
        correct: 0,
        totalQuestions: 0,
      };

      const updated: PlayerProfile = {
        ...synced,
        coins: synced.coins + earnedCoins + bonusCoins,
        xp: synced.xp + gainedXp,
        dailyQuests: nextQuests,
        completedLessons: synced.completedLessons + 1,
        subjectCompletions: {
          ...synced.subjectCompletions,
          [finishedSubject]: (synced.subjectCompletions[finishedSubject] || 0) + 1,
        },
        subjectStats: {
          ...synced.subjectStats,
          [finishedSubject]: {
            completed: prevSubjStat.completed + 1,
            correct: prevSubjStat.correct + safeCorrect,
            totalQuestions: prevSubjStat.totalQuestions + safeTotal,
          },
        },
        dailyHistory: recordDailyHistory(synced.dailyHistory, {
          lessons: 1,
          correct: safeCorrect,
          wrong: Math.max(0, safeTotal - safeCorrect),
          coinsEarned: earnedCoins + bonusCoins,
        }),
        activeSubjectIndex: finishedWasActive
          ? (synced.activeSubjectIndex + 1) % getSubjectOrderForGrade(synced.grade).length
          : synced.activeSubjectIndex,
        stats: nextStats,
        unlockedAwards:
          newlyEarned.length > 0
            ? [...synced.unlockedAwards, ...newlyEarned.map((a) => a.id)]
            : synced.unlockedAwards,
      };
      saveProfile(updated);
      return updated;
    });

    if (completedQuestTitle) {
      showGamificationToast({
        title: 'Kunlik vazifa bajarildi! Mukofotni oling',
        subtitle: completedQuestTitle,
        tone: 'quest',
      });
    }

    closeModalAndNudge();

    // Celebrate in the 3D corridor after closing the modal on excellent / high scores
    if (isPerfect || isGreat) {
      if (victoryEmoteTimerRef.current !== null) {
        window.clearTimeout(victoryEmoteTimerRef.current);
      }
      victoryEmoteTimerRef.current = window.setTimeout(() => {
        handleTriggerEmote(isPerfect ? 'quvonch' : 'qarsak', isPerfect ? 3.0 : 2.8, true);
        victoryEmoteTimerRef.current = null;
      }, 140);
    }
  };

  const handleClaimDailyQuest = useCallback((questId: DailyQuestId) => {
    setProfile((prev) => {
      const synced = syncProfileDailyState(prev);
      const targetQuest = synced.dailyQuests.find((q) => q.id === questId);
      if (!targetQuest || targetQuest.claimed || targetQuest.progress < targetQuest.target) {
        return synced;
      }
      const nextQuests = synced.dailyQuests.map((q) =>
        q.id === questId ? { ...q, claimed: true } : q
      );
      const updated: PlayerProfile = {
        ...synced,
        coins: synced.coins + targetQuest.rewardCoins,
        xp: synced.xp + targetQuest.rewardXp,
        dailyQuests: nextQuests,
        dailyHistory: recordDailyHistory(synced.dailyHistory, {
          coinsEarned: targetQuest.rewardCoins,
        }),
      };
      saveProfile(updated);
      return updated;
    });
  }, []);

  const handleClaimStreakBonus = useCallback(() => {
    const todayStr = getLocalDateKey();
    setProfile((prev) => {
      const synced = syncProfileDailyState(prev);
      if (synced.streakBonusClaimedDate === todayStr) return synced;
      const gift = getStreakGiftReward(synced.streakDays);
      const updated: PlayerProfile = {
        ...synced,
        coins: synced.coins + gift.coins,
        xp: synced.xp + gift.xp,
        streakBonusClaimedDate: todayStr,
        dailyHistory: recordDailyHistory(synced.dailyHistory, {
          coinsEarned: gift.coins,
        }),
      };
      saveProfile(updated);
      return updated;
    });
  }, []);

  const handleBuyItem = (item: ShopItem) => {
    const genderAllowed =
      item.genderRestriction === 'both' || item.genderRestriction === profile.gender;
    if (
      !genderAllowed ||
      (!DEV_UNLIMITED_COINS && profile.coins < item.price) ||
      profile.ownedItems.includes(item.id)
    ) {
      return;
    }
    soundEngine.playPurchase();

    setProfile((prev) => {
      const nextEquipped: EquippedAccessories = {
        ...prev.equipped,
        [item.slot]: item.id,
      };
      return {
        ...prev,
        coins: DEV_UNLIMITED_COINS ? Math.max(999999, prev.coins) : prev.coins - item.price,
        ownedItems: [...prev.ownedItems, item.id],
        equipped: nextEquipped,
      };
    });
  };

  const handleToggleEquip = (item: ShopItem) => {
    const genderAllowed =
      item.genderRestriction === 'both' || item.genderRestriction === profile.gender;
    if (!genderAllowed || !profile.ownedItems.includes(item.id)) return;
    soundEngine.playEquip();

    setProfile((prev) => {
      const currentlyEquipped = prev.equipped[item.slot] === item.id;
      const nextEquipped: EquippedAccessories = { ...prev.equipped };
      if (currentlyEquipped) {
        delete nextEquipped[item.slot];
      } else {
        (nextEquipped as Record<string, string>)[item.slot] = item.id;
      }
      return {
        ...prev,
        equipped: nextEquipped,
      };
    });
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (next) {
      stopSpeaking();
    }
  };

  const handleSaveSettings = (
    name: string,
    lastName: string,
    gender: PlayerGender,
    grade: number,
    shirtColor: string
  ) => {
    const nextOrder = getSubjectOrderForGrade(grade);
    setProfile((prev) => ({
      ...prev,
      name,
      username: name,
      lastName,
      gender,
      grade,
      shirtColor,
      activeSubjectIndex: prev.activeSubjectIndex % nextOrder.length,
      equipped: filterEquippedForGender(prev.equipped, gender),
    }));
  };

  if (screen === 'start') {
    return (
      <div className="h-dvh w-screen overflow-hidden relative bg-slate-100">
        <StartScreen
          activeAccountId={profile.id || null}
          onAuthSuccess={handleAuthSuccess}
          onOpenInspector={() => {
            soundEngine.playEquip();
            setStartInspectorOpen(true);
          }}
        />
        {startInspectorOpen && (
          <Suspense fallback={<ModalLoadingFallback />}>
            <CurriculumInspectorModal onClose={() => setStartInspectorOpen(false)} />
          </Suspense>
        )}
      </div>
    );
  }

  const currentLesson =
    activeModal.type === 'lesson'
      ? getLessonForPlayer(
          activeModal.subject,
          profile.grade,
          profile.subjectCompletions[activeModal.subject] || 0
        )
      : null;

  return (
    <main className="h-dvh w-screen relative overflow-hidden bg-sky-100">
      {/* Dedicated isolated WebGL 3D School World (renders ONLY currentFloor for peak FPS) */}
      <Suspense fallback={<SchoolLoadingFallback />}>
        <SchoolCanvas3D
          currentFloor={currentFloor}
          grade={profile.grade}
          gender={profile.gender}
          shirtColor={profile.shirtColor}
          equipped={profile.equipped}
          activeSubject={activeSubject}
          inGym={inGym}
          gymWearEquipped={gymWearEquipped}
          activePeLessonIndex={activePeLessonIndex}
          gymActionToken={gymActionToken}
          gymSpaceToken={gymSpaceToken}
          leaderboardRows={leaderboardRows}
          isPaused={isPaused}
          nudgeToken={nudgeToken}
          elevatorTeleportToken={elevatorTeleportToken}
          emoteRequest={emoteRequest}
          greetTriggerToken={greetTriggerToken}
          trashPickupToken={trashPickupToken}
          virtualControlsRef={virtualControlsRef}
          onEnterZone={handleEnterZone}
          onNearbyInactiveZone={setNearbyInactiveZone}
          onNearbyComingSoon={setNearbyComingSoon}
          onTeacherGreetingPromptChange={setTeacherGreetingPrompt}
          onTeacherGreetingOutcome={handleTeacherGreetingOutcome}
          onTrashPromptChange={setTrashPrompt}
          onTrashOutcome={handleTrashOutcome}
          onGymSnapshot={handleGymSnapshot}
          onGymPlayerEmote={(emote, dur) => setActiveEmote(dur ? emote : null)}
          onEmoteEnded={() => {
            setActiveEmote(null);
            if (emoteClearTimerRef.current !== null) {
              window.clearTimeout(emoteClearTimerRef.current);
              emoteClearTimerRef.current = null;
            }
          }}
        />
      </Suspense>

      {/* Always-visible lightweight Game HUD or Pure 3D Gym HUD */}
      {inGym ? (
        <Suspense fallback={null}>
          <GymHudOverlay
            profile={profile}
            activePeLessonIndex={activePeLessonIndex}
            snapshot={gymSnapshot}
            muted={muted}
            ethicsFeedback={ethicsFeedback}
            virtualControlsRef={virtualControlsRef}
            onToggleMute={handleToggleMute}
            onSelectLesson={(idx) => {
              gymPrevCompletedRef.current = false;
              setGymConfettiActive(false);
              setActivePeLessonIndex(idx);
            }}
            onActionTrigger={() => setGymActionToken((t) => t + 1)}
            onSpaceTapTrigger={() => setGymSpaceToken((t) => t + 1)}
            onExitGym={exitGym}
          />
        </Suspense>
      ) : (
        <HudOverlay
          profile={profile}
          currentFloor={currentFloor}
          activeSubject={activeSubject}
          muted={muted}
          isPaused={isPaused}
          activeEmote={activeEmote}
          nearbyInactiveZone={isPaused ? null : nearbyInactiveZone}
          nearbyComingSoon={isPaused ? null : nearbyComingSoon}
          teacherGreetingPrompt={isPaused ? null : teacherGreetingPrompt}
          trashPrompt={isPaused ? null : trashPrompt}
          ethicsFeedback={ethicsFeedback}
          claimableQuestsCount={claimableQuestsCount}
          virtualControlsRef={virtualControlsRef}
          onToggleMute={handleToggleMute}
          onOpenSchedule={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'schedule' });
          }}
          onOpenAwards={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'awards' });
          }}
          onOpenQuests={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'quests' });
          }}
          onOpenLeaderboard={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'leaderboard' });
          }}
          onOpenShop={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'shop' });
          }}
          onOpenInspector={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'inspector' });
          }}
          onOpenParentReport={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'parent_report' });
          }}
          onOpenSettings={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'settings' });
          }}
          onEnterSpecificSubject={(subject) => {
            soundEngine.playEquip();
            if (subject === 'pe') {
              enterGym();
            } else {
              setActiveModal({ type: 'lesson', subject });
            }
          }}
          onTriggerEmote={(emote, durationSec) => {
            if (emote === 'salom' && teacherGreetingPrompt && !isPaused) {
              handleGreetTeacher();
            } else {
              handleTriggerEmote(emote, durationSec, false);
            }
          }}
          onGreetTeacher={handleGreetTeacher}
          onPickupTrash={handlePickupTrash}
        />
      )}

      {/* Pre-Gym Locker Room Outfit Check Modal */}
      {inGym && gymLockerOpen && !gymTransition && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <GymLockerModal
            profile={profile}
            onAttemptSchoolUniform={handleLockerAttemptSchoolUniform}
            onEquipSportswear={handleLockerEquipSportswear}
            onExitGym={exitGym}
          />
        </Suspense>
      )}

      {/* Confetti Celebration on completing a 3D PE lesson */}
      <ConfettiCanvas active={gymConfettiActive} zIndexClass="z-40" />

      {/* 0.5-Second Elevator Floor / Gym Transition Overlay */}
      {(elevatorTransition || gymTransition) && (
        <div className="fixed inset-0 z-[60] bg-slate-900/90 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl px-8 py-6 shadow-2xl border-2 border-sky-400 text-center max-w-md w-full">
            <div className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 flex items-center justify-center gap-2.5">
              {gymTransition ? (
                <Activity className="w-6 h-6 text-sky-600 shrink-0" />
              ) : (
                <ArrowUpDown className="w-6 h-6 text-sky-600 shrink-0" />
              )}
              <span>
                {gymTransition
                  ? gymTransition
                  : `${elevatorTransition?.targetFloor}-qavatga o'tilmoqda...`}
              </span>
            </div>
            {elevatorTransition && (
              <div className="text-sm font-medium text-slate-500 mt-1.5">
                {getFloorSummaryForGrade(elevatorTransition.targetFloor, profile.grade)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Interactive Elevator Modal (AutoFitModal, zero scroll) */}
      {activeModal.type === 'lift' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <LiftModal
            currentFloor={currentFloor}
            activeSubject={activeSubject}
            grade={profile.grade}
            onSelectFloor={handleSelectFloor}
            onClose={closeModalAndNudge}
          />
        </Suspense>
      )}

      {/* Interactive Lesson Modal */}
      {activeModal.type === 'lesson' && currentLesson && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <LessonModal
            lesson={currentLesson}
            grade={profile.grade}
            studentName={profile.name}
            onComplete={handleLessonComplete}
            onClose={closeModalAndNudge}
          />
        </Suspense>
      )}

      {/* 3D Accessories Shop Modal */}
      {activeModal.type === 'shop' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <ShopModal
            profile={profile}
            onBuy={handleBuyItem}
            onToggleEquip={handleToggleEquip}
            onClose={closeModalAndNudge}
          />
        </Suspense>
      )}

      {/* Interactive School Schedule Modal (AutoFitModal, zero scroll) */}
      {activeModal.type === 'schedule' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <ScheduleModal profile={profile} onClose={closeModalAndNudge} />
        </Suspense>
      )}

      {/* Multi-Category 3-Tier Awards Showcase Modal (AutoFitModal, zero scroll) */}
      {activeModal.type === 'awards' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <AwardsModal profile={profile} onClose={() => setActiveModal({ type: 'none' })} />
        </Suspense>
      )}

      {/* Daily Quests & Streak Modal */}
      {activeModal.type === 'quests' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <QuestsModal
            profile={profile}
            onClaimQuest={handleClaimDailyQuest}
            onClaimStreakBonus={handleClaimStreakBonus}
            onClose={() => setActiveModal({ type: 'none' })}
          />
        </Suspense>
      )}

      {/* School Leaderboard Modal */}
      {activeModal.type === 'leaderboard' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <LeaderboardModal profile={profile} onClose={closeModalAndNudge} />
        </Suspense>
      )}

      {/* Level-Up & Daily Quest Completion Floating Toast */}
      {gamificationToast && (
        <div
          key={gamificationToast.id}
          role="status"
          aria-live="polite"
          className={`pointer-events-none fixed left-1/2 -translate-x-1/2 z-[65] px-3 ${
            ethicsFeedback ? 'top-36 sm:top-40' : 'top-16 sm:top-20'
          }`}
        >
          <div
            className={`rounded-2xl px-5 py-3 shadow-xl border-2 flex items-center gap-3 ${
              gamificationToast.tone === 'level'
                ? 'bg-indigo-50 border-indigo-400 text-indigo-950'
                : 'bg-amber-50 border-amber-400 text-amber-950'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold shrink-0 ${
                gamificationToast.tone === 'level'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-amber-500 text-white'
              }`}
            >
              {gamificationToast.tone === 'level' ? (
                <Sparkles className="w-5 h-5" />
              ) : (
                <Target className="w-5 h-5" />
              )}
            </div>
            <div className="leading-tight">
              <div className="font-display font-extrabold text-sm sm:text-base whitespace-nowrap">
                {gamificationToast.title}
              </div>
              <div
                className={`text-xs font-semibold mt-0.5 ${
                  gamificationToast.tone === 'level' ? 'text-indigo-700' : 'text-amber-800'
                }`}
              >
                {gamificationToast.subtitle}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Curriculum Inspector & Play-Test Modal */}
      {activeModal.type === 'inspector' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <CurriculumInspectorModal onClose={() => setActiveModal({ type: 'none' })} />
        </Suspense>
      )}

      {/* Parent Report & Analytics Modal */}
      {activeModal.type === 'parent_report' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <ParentReportModal
            profile={profile}
            onRestoreProfile={handleRestoreProfile}
            onClose={closeModalAndNudge}
          />
        </Suspense>
      )}

      {/* Settings Modal (Change grade, name, gender, color, backup & switch account) */}
      {activeModal.type === 'settings' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <SettingsModal
            profile={profile}
            onSave={handleSaveSettings}
            onRestoreProfile={handleRestoreProfile}
            onOpenParentReport={() => {
              soundEngine.playEquip();
              setActiveModal({ type: 'parent_report' });
            }}
            onBackToStart={() => {
              setActiveModal({ type: 'none' });
              setInGym(false);
              setGymLockerOpen(false);
              setGymWearEquipped(false);
              setTeacherGreetingPrompt(null);
              setTrashPrompt(null);
              setEthicsFeedback(null);
              setAwardCelebrationQueue([]);
              setScreen('start');
            }}
            onClose={() => setActiveModal({ type: 'none' })}
          />
        </Suspense>
      )}

      {/* Celebratory Medal Unlock Popup with Confetti & Fanfare */}
      {awardCelebrationQueue.length > 0 && (
        <Suspense fallback={null}>
          <AwardCelebrationPopup
            key={awardCelebrationQueue[0].id}
            award={awardCelebrationQueue[0]}
            remainingInQueue={awardCelebrationQueue.length - 1}
            onClose={() => {
              soundEngine.playEquip();
              setAwardCelebrationQueue((prev) => prev.slice(1));
            }}
          />
        </Suspense>
      )}
    </main>
  );
}
