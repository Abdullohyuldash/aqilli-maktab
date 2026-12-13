import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowUpDown, Sparkles, Target } from 'lucide-react';
import {
  ActiveFoodBuff,
  AvatarEmote,
  AwardDefinition,
  BookHuntHudState,
  CourtyardTrafficState,
  DailyQuestId,
  EmoteRequest,
  EquippedAccessories,
  EthicsFeedbackToast,
  FloorNumber,
  GymGameSnapshot,
  LibraryPromptState,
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
  evaluateShopUnlock,
  filterEquippedForGender,
  getSubjectOrderForGrade,
  loadProfile,
  recordDailyHistory,
  saveProfile,
} from './utils/storage';
import { getFloorSummaryForGrade, getLessonForPlayer, SUBJECT_META } from './data/curriculum';
import { ALL_AWARDS, evaluateNewlyUnlockedAwards } from './data/awards';
import {
  formatCooldownMmSs,
  getBreakGameStatus,
  hasAnyReadyBreakGame,
  recordBreakGameRewardClaim,
  syncBreakGameStateDaily,
} from './data/breakGames';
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
import type { BreakRewardResult } from './components/BreakGamesModal';
import type { DayStatsSummary } from './components/EndOfDayModal';
import type { LibraryStory } from './data/libraryStories';
import type { CafeteriaSnackOption } from './components/CafeteriaModal';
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
const BreakGamesModal = lazy(() =>
  import('./components/BreakGamesModal').then((m) => ({ default: m.BreakGamesModal }))
);
const WallPosterModal = lazy(() =>
  import('./components/WallPosterModal').then((m) => ({ default: m.WallPosterModal }))
);
const EndOfDayModal = lazy(() =>
  import('./components/EndOfDayModal').then((m) => ({ default: m.EndOfDayModal }))
);
const LibraryBookModal = lazy(() =>
  import('./components/LibraryBookModal').then((m) => ({ default: m.LibraryBookModal }))
);
const CafeteriaModal = lazy(() =>
  import('./components/CafeteriaModal').then((m) => ({ default: m.CafeteriaModal }))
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
    | { type: 'break_games' }
    | { type: 'end_of_day' }
    | { type: 'library_books' }
    | { type: 'cafeteria' }
  >({ type: 'none' });
  const [startInspectorOpen, setStartInspectorOpen] = useState(false);

  const [muted, setMuted] = useState(false);
  const [inGym, setInGym] = useState(false);
  const [inCourtyard, setInCourtyard] = useState(false);
  const [inLibrary, setInLibrary] = useState(false);
  const [libraryActionToken, setLibraryActionToken] = useState(0);
  const [libraryPrompt, setLibraryPrompt] = useState<LibraryPromptState | null>(null);
  const [courtyardStreetSpawn, setCourtyardStreetSpawn] = useState(false);
  const [courtyardSpawnToken, setCourtyardSpawnToken] = useState(0);
  const [courtyardTraffic, setCourtyardTraffic] = useState<CourtyardTrafficState | null>(null);
  const [courtyardActionToken, setCourtyardActionToken] = useState(0);
  const [dayStats, setDayStats] = useState<DayStatsSummary>({ lessons: 0, coins: 0, xp: 0 });
  const [activeBuff, setActiveBuff] = useState<ActiveFoodBuff | null>(null);
  const [nearHandwashingSink, setNearHandwashingSink] = useState(false);
  const [sinkTriggerToken, setSinkTriggerToken] = useState(0);
  const lastHandWashAtRef = useRef<number>(0);
  const lastCrosswalkRewardAtRef = useRef<number>(0);
  const lastLibraryQuestRewardAtRef = useRef<number>(0);
  const [gymFreeMode, setGymFreeMode] = useState(false);
  const [gymLockerOpen, setGymLockerOpen] = useState(false);
  const [gymWearEquipped, setGymWearEquipped] = useState(false);
  const [gymSnapshot, setGymSnapshot] = useState<GymGameSnapshot | null>(null);
  const [gymActionToken, setGymActionToken] = useState(0);
  const [gymSpaceToken, setGymSpaceToken] = useState(0);
  const [gymConfettiActive, setGymConfettiActive] = useState(false);
  const [gymTransition, setGymTransition] = useState<string | null>(null);
  const [bookHuntActive, setBookHuntActive] = useState(false);
  const [bookHuntStartToken, setBookHuntStartToken] = useState(0);
  const [bookCollectToken, setBookCollectToken] = useState(0);
  const [bookHuntState, setBookHuntState] = useState<BookHuntHudState>({
    active: false,
    collected: 0,
    total: 5,
    timeRemainingSec: 60,
    nearbyBookId: null,
  });
  const [breakNowTick, setBreakNowTick] = useState(() => Date.now());
  const [nudgeToken, setNudgeToken] = useState(0);
  const [emoteRequest, setEmoteRequest] = useState<EmoteRequest | null>(null);
  const [activeEmote, setActiveEmote] = useState<AvatarEmote | null>(null);
  const [nearbyInactiveZone, setNearbyInactiveZone] = useState<ZoneId | null>(null);
  const [nearbyComingSoon, setNearbyComingSoon] = useState<WorldZone | null>(null);
  const [nearbyPosterSubject, setNearbyPosterSubject] = useState<SubjectId | null>(null);
  const [activeInspectPoster, setActiveInspectPoster] = useState<SubjectId | null>(null);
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
  const handledGymFreeSeqRef = useRef<number>(0);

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

  // Automatically clear timed healthy food buff once it expires
  useEffect(() => {
    if (!activeBuff) return;
    const remaining = activeBuff.expiresAt - Date.now();
    if (remaining <= 0) {
      setActiveBuff(null);
      return;
    }
    const timerId = window.setTimeout(() => {
      setActiveBuff(null);
    }, remaining + 50);
    return () => window.clearTimeout(timerId);
  }, [activeBuff]);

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
  const breakGamesReady = useMemo(
    () => hasAnyReadyBreakGame(profile.breakGameState, breakNowTick),
    [profile.breakGameState, breakNowTick]
  );

  // Refresh break-game readiness indicator automatically as cooldowns expire
  useEffect(() => {
    if (screen !== 'school' || breakGamesReady) return;
    const id = window.setInterval(() => setBreakNowTick(Date.now()), 5000);
    return () => window.clearInterval(id);
  }, [screen, breakGamesReady]);

  const gradeSubjectOrder = getSubjectOrderForGrade(profile.grade);
  const activeSubject: SubjectId =
    gradeSubjectOrder[profile.activeSubjectIndex % gradeSubjectOrder.length];

  const isPaused =
    activeModal.type !== 'none' ||
    elevatorTransition !== null ||
    gymTransition !== null ||
    gymLockerOpen ||
    awardCelebrationQueue.length > 0;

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

  const addDayStats = useCallback((delta: Partial<DayStatsSummary>) => {
    const lessons = Math.max(0, Math.floor(delta.lessons ?? 0));
    const coins = Math.max(0, Math.floor(delta.coins ?? 0));
    const xp = Math.max(0, Math.floor(delta.xp ?? 0));
    if (lessons === 0 && coins === 0 && xp === 0) return;
    setDayStats((prev) => ({
      lessons: prev.lessons + lessons,
      coins: prev.coins + coins,
      xp: prev.xp + xp,
    }));
  }, []);

  const handleAuthSuccess = useCallback(
    (authenticatedProfile: PlayerProfile) => {
      const next = syncProfileDailyState(authenticatedProfile);
      const needsEntry = next.needsCrosswalkEntry === true;
      const gameDay = Math.max(1, next.gameDay ?? 1);
      seenUnlockedAwardsRef.current = new Set(next.unlockedAwards);
      seenLevelRef.current = getLevelProgress(next.xp).level;
      setDayStats({ lessons: 0, coins: 0, xp: 0 });
      setCurrentFloor(1);
      setInGym(false);
      setInLibrary(false);
      setLibraryPrompt(null);
      setCourtyardStreetSpawn(needsEntry);
      setInCourtyard(needsEntry);
      if (needsEntry) {
        setCourtyardSpawnToken((t) => t + 1);
      }
      setCourtyardTraffic(null);
      setGymFreeMode(false);
      setGymLockerOpen(false);
      setGymWearEquipped(false);
      setGymSnapshot(null);
      setBookHuntActive(false);
      setBookHuntState({
        active: false,
        collected: 0,
        total: 5,
        timeRemainingSec: 60,
        nearbyBookId: null,
      });
      handledGymFreeSeqRef.current = 0;
      setActiveModal({ type: 'none' });
      setAwardCelebrationQueue([]);
      setEthicsFeedback(null);
      setNearbyPosterSubject(null);
      setActiveInspectPoster(null);
      setTeacherGreetingPrompt(null);
      setTrashPrompt(null);
      setProfile(next);
      saveProfile(next);
      soundEngine.playEquip();
      setScreen('school');
      if (needsEntry) {
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 0,
          title: `🌅 Xayrli tong! ${gameDay}-o'quv kuni boshlandi.`,
          subtitle: "Yashil chiroqda o'tib maktabga kiring!",
        });
      }
    },
    [showEthicsToast]
  );

  const handleRestoreProfile = useCallback((restored: PlayerProfile) => {
    const next = syncProfileDailyState(restored);
    seenUnlockedAwardsRef.current = new Set(next.unlockedAwards);
    seenLevelRef.current = getLevelProgress(next.xp).level;
    setAwardCelebrationQueue([]);
    setProfile(next);
    saveProfile(next);
    soundEngine.playEquip();
  }, []);

  const enterGym = useCallback((startFreeMode = false) => {
    soundEngine.playEquip();
    stopSpeaking();
    setNearbyInactiveZone(null);
    setNearbyComingSoon(null);
    setNearbyPosterSubject(null);
    setActiveInspectPoster(null);
    setTeacherGreetingPrompt(null);
    setTrashPrompt(null);
    setBookHuntActive(false);
    setGymFreeMode(startFreeMode);
    setGymTransition('Sport zaliga kirilmoqda...');
    window.setTimeout(() => {
      setCurrentFloor(2);
      setInCourtyard(false);
      setInLibrary(false);
      setLibraryPrompt(null);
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
    setGymFreeMode(false);
    setGymTransition('Maktab koridoriga chiqilmoqda...');
    window.setTimeout(() => {
      setInGym(false);
      setGymWearEquipped(false);
      setGymSnapshot(null);
      gymPrevCompletedRef.current = false;
      setGymTransition(null);
    }, 500);
  }, []);

  const enterCourtyard = useCallback(() => {
    soundEngine.playEquip();
    stopSpeaking();
    setActiveModal({ type: 'none' });
    setNearbyInactiveZone(null);
    setNearbyComingSoon(null);
    setNearbyPosterSubject(null);
    setActiveInspectPoster(null);
    setTeacherGreetingPrompt(null);
    setTrashPrompt(null);
    setBookHuntActive(false);
    setCourtyardStreetSpawn(false);
    setGymTransition('Maktab hovlisiga chiqilmoqda...');
    window.setTimeout(() => {
      setInGym(false);
      setGymLockerOpen(false);
      setInLibrary(false);
      setLibraryPrompt(null);
      setCurrentFloor(1);
      setInCourtyard(true);
      setGymTransition(null);
    }, 450);
  }, []);

  const exitCourtyard = useCallback(() => {
    soundEngine.playEquip();
    stopSpeaking();
    setCourtyardStreetSpawn(false);
    setProfile((prev) => {
      if (!prev.needsCrosswalkEntry) return prev;
      const updated: PlayerProfile = { ...prev, needsCrosswalkEntry: false };
      saveProfile(updated);
      return updated;
    });
    setGymTransition('Maktab ichiga kirilmoqda...');
    window.setTimeout(() => {
      setInCourtyard(false);
      setCourtyardTraffic(null);
      setCurrentFloor(1);
      setGymTransition(null);
    }, 450);
  }, []);

  const enterLibrary = useCallback(() => {
    soundEngine.playEquip();
    stopSpeaking();
    setActiveModal({ type: 'none' });
    setNearbyInactiveZone(null);
    setNearbyComingSoon(null);
    setNearbyPosterSubject(null);
    setActiveInspectPoster(null);
    setTeacherGreetingPrompt(null);
    setTrashPrompt(null);
    setBookHuntActive(false);
    setGymTransition('Kutubxonaga kirilmoqda...');
    window.setTimeout(() => {
      setInGym(false);
      setGymLockerOpen(false);
      setInCourtyard(false);
      setCourtyardTraffic(null);
      setCurrentFloor(1);
      setInLibrary(true);
      setGymTransition(null);
    }, 450);
  }, []);

  const exitLibrary = useCallback(() => {
    soundEngine.playEquip();
    stopSpeaking();
    setActiveModal({ type: 'none' });
    setGymTransition('Maktab koridoriga chiqilmoqda...');
    window.setTimeout(() => {
      setInLibrary(false);
      setLibraryPrompt(null);
      setCurrentFloor(1);
      setGymTransition(null);
    }, 450);
  }, []);

  const handleStartNextDay = useCallback(() => {
    const nextDay = Math.max(1, profile.gameDay ?? 1) + 1;
    soundEngine.playEquip();
    stopSpeaking();
    setActiveModal({ type: 'none' });
    setDayStats({ lessons: 0, coins: 0, xp: 0 });
    setProfile((prev) => {
      const updated: PlayerProfile = {
        ...prev,
        gameDay: Math.max(1, prev.gameDay ?? 1) + 1,
        needsCrosswalkEntry: true,
      };
      saveProfile(updated);
      return updated;
    });
    setNearbyInactiveZone(null);
    setNearbyComingSoon(null);
    setNearbyPosterSubject(null);
    setActiveInspectPoster(null);
    setTeacherGreetingPrompt(null);
    setTrashPrompt(null);
    setBookHuntActive(false);
    setGymTransition(`🌅 ${nextDay}-o'quv kuni boshlanmoqda...`);
    window.setTimeout(() => {
      setInGym(false);
      setGymLockerOpen(false);
      setGymFreeMode(false);
      setInLibrary(false);
      setLibraryPrompt(null);
      setCurrentFloor(1);
      setCourtyardStreetSpawn(true);
      setInCourtyard(true);
      setCourtyardSpawnToken((t) => t + 1);
      setGymTransition(null);
      showEthicsToast({
        kind: 'reward',
        deltaCoins: 0,
        title: `🌅 Xayrli tong! ${nextDay}-o'quv kuni boshlandi.`,
        subtitle: "Yashil chiroqda o'tib maktabga kiring!",
      });
    }, 450);
  }, [profile.gameDay, showEthicsToast]);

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
        enterGym(false);
      } else if (zone === 'exit_gym') {
        exitGym();
      } else if (zone === 'courtyard') {
        enterCourtyard();
      } else if (zone === 'exit_courtyard') {
        exitCourtyard();
      } else if (zone === 'library') {
        enterLibrary();
      } else if (zone === 'exit_library') {
        exitLibrary();
      } else if (zone === 'cafeteria') {
        soundEngine.playEquip();
        setActiveModal({ type: 'cafeteria' });
      } else if (zone in SUBJECT_META) {
        soundEngine.playEquip();
        setActiveModal({ type: 'lesson', subject: zone as SubjectId });
      }
    },
    [enterGym, exitGym, enterCourtyard, exitCourtyard, enterLibrary, exitLibrary]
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
      stopSpeaking();
      setActiveModal({ type: 'none' });
      setNearbyInactiveZone(null);
      setNearbyComingSoon(null);
      setNearbyPosterSubject(null);
      setActiveInspectPoster(null);
      setBookHuntActive(false);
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

  const handleGreetTeacher = useCallback(() => {
    if (isPaused || !teacherGreetingPrompt) return;
    setGreetTriggerToken((t) => t + 1);
  }, [isPaused, teacherGreetingPrompt]);

  const canTriggerTrashAction =
    trashPrompt !== null && (trashPrompt.mode === 'pickup' || trashPrompt.mode === 'dropoff');
  const canCollectBook = Boolean(!inGym && bookHuntState.active && bookHuntState.nearbyBookId);

  const handlePickupTrash = useCallback(() => {
    if (isPaused || !canTriggerTrashAction) return;
    setTrashPickupToken((t) => t + 1);
  }, [isPaused, canTriggerTrashAction]);

  const handleCollectBook = useCallback(() => {
    if (isPaused || !canCollectBook) return;
    setBookCollectToken((t) => t + 1);
  }, [isPaused, canCollectBook]);

  const handleOpenInspectPoster = useCallback(
    (subject: SubjectId) => {
      if (isPaused || inGym) return;
      soundEngine.playEquip();
      setActiveInspectPoster(subject);
    },
    [isPaused, inGym]
  );

  const handleCloseInspectPoster = useCallback(() => {
    stopSpeaking();
    setActiveInspectPoster(null);
  }, []);

  // Automatically close poster inspection if a modal or pause state opens
  useEffect(() => {
    if (isPaused && activeInspectPoster !== null) {
      stopSpeaking();
      setActiveInspectPoster(null);
    }
  }, [isPaused, activeInspectPoster]);

  const handleRequestCourtyardGreen = useCallback(() => {
    if (isPaused || !inCourtyard) return;
    setCourtyardActionToken((t) => t + 1);
  }, [isPaused, inCourtyard]);

  const handleTriggerLibraryAction = useCallback(() => {
    if (isPaused || !inLibrary) return;
    setLibraryActionToken((t) => t + 1);
  }, [isPaused, inLibrary]);

  const handleTriggerWashHands = useCallback(() => {
    if (isPaused || inGym || inCourtyard || inLibrary || !nearHandwashingSink) return;
    setSinkTriggerToken((t) => t + 1);
  }, [isPaused, inGym, inCourtyard, inLibrary, nearHandwashingSink]);

  // Press 'E' keyboard shortcut for 3D Gym, courtyard svetofor, Kutubxona actions, Ustoz salom, trash, book pickup, sink, or Wall Poster
  useEffect(() => {
    const canRequestTraffic = Boolean(
      inCourtyard && courtyardTraffic?.nearRequestPost && courtyardTraffic?.canRequestGreen
    );
    const canLibraryAction = Boolean(inLibrary && libraryPrompt?.kind);
    if (
      screen !== 'school' ||
      isPaused ||
      (!inGym &&
        !canRequestTraffic &&
        !canLibraryAction &&
        !activeInspectPoster &&
        !teacherGreetingPrompt &&
        !canTriggerTrashAction &&
        !canCollectBook &&
        !nearHandwashingSink &&
        !nearbyPosterSubject)
    ) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Escape' && activeInspectPoster) {
        e.preventDefault();
        soundEngine.playEquip();
        handleCloseInspectPoster();
        return;
      }

      if (e.code !== 'KeyE') return;
      e.preventDefault();
      if (activeInspectPoster) {
        soundEngine.playEquip();
        handleCloseInspectPoster();
      } else if (inGym) {
        setGymActionToken((t) => t + 1);
      } else if (canLibraryAction) {
        handleTriggerLibraryAction();
      } else if (canRequestTraffic) {
        handleRequestCourtyardGreen();
      } else if (teacherGreetingPrompt) {
        handleGreetTeacher();
      } else if (canTriggerTrashAction) {
        handlePickupTrash();
      } else if (canCollectBook) {
        handleCollectBook();
      } else if (nearHandwashingSink) {
        handleTriggerWashHands();
      } else if (nearbyPosterSubject) {
        handleOpenInspectPoster(nearbyPosterSubject);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    isPaused,
    inGym,
    inCourtyard,
    inLibrary,
    libraryPrompt,
    courtyardTraffic,
    activeInspectPoster,
    teacherGreetingPrompt,
    canTriggerTrashAction,
    canCollectBook,
    nearHandwashingSink,
    nearbyPosterSubject,
    handleTriggerLibraryAction,
    handleRequestCourtyardGreen,
    handleGreetTeacher,
    handlePickupTrash,
    handleCollectBook,
    handleTriggerWashHands,
    handleOpenInspectPoster,
    handleCloseInspectPoster,
  ]);

  const handleCompleteLibraryStory = useCallback(
    (story: LibraryStory): { firstTime: boolean } => {
      const alreadyRead = profile.readStoryIds?.includes(story.id) ?? false;
      if (alreadyRead) {
        return { firstTime: false };
      }
      addDayStats({ coins: 20, xp: 20 });
      setProfile((prev) => {
        const synced = syncProfileDailyState(prev);
        const existing = synced.readStoryIds ?? [];
        if (existing.includes(story.id)) return synced;
        const updated: PlayerProfile = {
          ...synced,
          coins: synced.coins + 20,
          xp: synced.xp + 20,
          readStoryIds: [...existing, story.id],
          dailyHistory: recordDailyHistory(synced.dailyHistory, { coinsEarned: 20 }),
        };
        saveProfile(updated);
        return updated;
      });
      showEthicsToast({
        kind: 'reward',
        deltaCoins: 20,
        title: `+20 tanga · +20 XP · "${story.title}" o‘qildi!`,
        subtitle: 'Kitobxonlik va bilimingiz uchun mukofot!',
      });
      return { firstTime: true };
    },
    [profile.readStoryIds, addDayStats, showEthicsToast]
  );

  const handleLibraryShelveComplete = useCallback(() => {
    const now = Date.now();
    if (now - lastLibraryQuestRewardAtRef.current < 180_000) {
      soundEngine.playEquip();
      showEthicsToast({
        kind: 'reward',
        deltaCoins: 0,
        title: 'Barakalla! Kitoblar tartibga solindi!',
        subtitle: 'Kutubxona javonlarini toza va chiroyli saqladingiz.',
      });
      return;
    }
    lastLibraryQuestRewardAtRef.current = now;
    soundEngine.playGreetingReward();
    addDayStats({ coins: 15, xp: 15 });
    setProfile((prev) => {
      const synced = syncProfileDailyState(prev);
      const updated: PlayerProfile = {
        ...synced,
        coins: synced.coins + 15,
        xp: synced.xp + 15,
        dailyHistory: recordDailyHistory(synced.dailyHistory, { coinsEarned: 15 }),
      };
      saveProfile(updated);
      return updated;
    });
    showEthicsToast({
      kind: 'reward',
      deltaCoins: 15,
      title: '+15 tanga · +15 XP · Barcha kitoblar javonga joylandi!',
      subtitle: 'Tartibli va mas’uliyatli kitobxon!',
    });
  }, [addDayStats, showEthicsToast]);

  const handleLibraryQuietViolation = useCallback(
    (isPenalty: boolean) => {
      if (!isPenalty) {
        soundEngine.playEquip();
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: 0,
          title: '🤫 Kutubxonada tinchlik saqlang!',
          subtitle: 'Kitob o‘qiyotgan do‘stlaringizga xalaqit bermang.',
        });
        return;
      }
      soundEngine.playWrong();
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
        title: '-3 tanga · Kutubxonada sakramang!',
        subtitle: 'Tinchlik saqlash — kutubxona odobining asosiy qoidasi.',
      });
    },
    [showEthicsToast]
  );

  const handleCrosswalkReward = useCallback(() => {
    const now = Date.now();
    if (now - lastCrosswalkRewardAtRef.current < 120_000) {
      soundEngine.playEquip();
      showEthicsToast({
        kind: 'reward',
        deltaCoins: 0,
        title: "Barakalla! Yo'ldan xavfsiz o'tdingiz!",
        subtitle: "Yashil chiroq qoidasiga rioya qilganingiz uchun rahmat!",
      });
      return;
    }
    lastCrosswalkRewardAtRef.current = now;
    soundEngine.playGreetingReward();
    addDayStats({ coins: 10, xp: 10 });
    setProfile((prev) => {
      const synced = syncProfileDailyState(prev);
      const updated: PlayerProfile = {
        ...synced,
        coins: synced.coins + 10,
        xp: synced.xp + 10,
        dailyHistory: recordDailyHistory(synced.dailyHistory, { coinsEarned: 10 }),
      };
      saveProfile(updated);
      return updated;
    });
    showEthicsToast({
      kind: 'reward',
      deltaCoins: 10,
      title: "+10 tanga · +10 XP · Yo'l qoidasi bilimdoni!",
      subtitle: "Yashil chiroqda zebra chizig'idan to'g'ri o'tdingiz!",
    });
  }, [addDayStats, showEthicsToast]);

  const handleCrosswalkPenalty = useCallback(
    (reason: 'red_light' | 'jaywalking' = 'red_light') => {
      setProfile((prev) => {
        const updated: PlayerProfile = {
          ...prev,
          coins: Math.max(0, prev.coins - 5),
          etiquettePenalties: (prev.etiquettePenalties || 0) + 1,
        };
        saveProfile(updated);
        return updated;
      });
      if (reason === 'jaywalking') {
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: -5,
          title: "-5 tanga · Faqat piyodalar o'tish yo'lagidan (zebradan) o'ting!",
          subtitle: "Yo'lning boshqa qismidan kesib o'tish xavfli.",
        });
      } else {
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: -5,
          title: "-5 tanga · Qizil chiroqda yo'ldan o'tish mumkin emas!",
          subtitle: 'Svetofor yashil chirog‘ini kuting va zebra chizig‘idan o‘ting.',
        });
      }
    },
    [showEthicsToast]
  );

  const handleTeacherGreetingOutcome = useCallback(
    (outcome: TeacherGreetingOutcome) => {
      if (outcome.kind === 'reward') {
        handleTriggerEmote('salom', 2.8, false, true);
        soundEngine.playGreetingReward();
        addDayStats({ coins: 10, xp: 10 });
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
    [addDayStats, handleTriggerEmote, showEthicsToast, showGamificationToast]
  );

  const handleCompleteLesson = useCallback(
    (subject: SubjectId, earnedCoins: number, correctSteps = 1, totalSteps = 1) => {
      let completedQuestTitle: string | null = null;
      const baseXp = subject === 'pe' ? 40 : 35;
      const liveBuff = activeBuff && Date.now() < activeBuff.expiresAt ? activeBuff : null;
      const finalCoins = liveBuff ? Math.round(earnedCoins * liveBuff.coinMultiplier) : earnedCoins;
      const gainedXp = liveBuff ? Math.round(baseXp * liveBuff.xpMultiplier) : baseXp;
      addDayStats({ lessons: 1, coins: finalCoins, xp: gainedXp });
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
          coins: synced.coins + finalCoins + bonusCoins,
          xp: synced.xp + gainedXp,
          dailyQuests: nextQuests,
          completedLessons: synced.completedLessons + 1,
          subjectCompletions: nextSubjectCompletions,
          subjectStats: nextSubjectStats,
          dailyHistory: recordDailyHistory(synced.dailyHistory, {
            lessons: 1,
            correct: safeCorrect,
            wrong: Math.max(0, safeTotal - safeCorrect),
            coinsEarned: finalCoins + bonusCoins,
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
    [activeBuff, addDayStats, showGamificationToast]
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
    addDayStats({ coins: 10 });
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
  }, [addDayStats, showEthicsToast]);

  const handleClaimBlitzReward = useCallback(
    (correctCount: number, totalCount: number): BreakRewardResult => {
      const nowMs = Date.now();
      const status = getBreakGameStatus(profile.breakGameState, 'blitz', nowMs);
      if (!status.canEarnReward) {
        return {
          awarded: false,
          coins: 0,
          xp: 0,
          reason: status.isDailyCapped
            ? "Bugungi mukofot limiti to'ldi (mashq rejimi)"
            : `Mashq rejimi · Mukofotga ${formatCooldownMmSs(status.cooldownRemainingMs)} qoldi`,
        };
      }
      if (correctCount <= 0) {
        return {
          awarded: false,
          coins: 0,
          xp: 0,
          reason: "Mukofot olish uchun kamida 1 ta to'g'ri javob bering",
        };
      }

      const perfectBonus = correctCount >= totalCount && totalCount >= 5 ? 15 : 0;
      const earnedCoins = correctCount * 5 + perfectBonus;
      const earnedXp = correctCount * 5;

      soundEngine.playLessonComplete();
      addDayStats({ coins: earnedCoins, xp: earnedXp });
      setBreakNowTick(nowMs);
      setProfile((prev) => {
        const synced = syncProfileDailyState(prev);
        const latestStatus = getBreakGameStatus(synced.breakGameState, 'blitz', nowMs);
        if (!latestStatus.canEarnReward) return synced;
        const updated: PlayerProfile = {
          ...synced,
          coins: synced.coins + earnedCoins,
          xp: synced.xp + earnedXp,
          breakGameState: recordBreakGameRewardClaim(synced.breakGameState, 'blitz', nowMs),
          dailyHistory: recordDailyHistory(synced.dailyHistory, { coinsEarned: earnedCoins }),
        };
        saveProfile(updated);
        return updated;
      });

      return { awarded: true, coins: earnedCoins, xp: earnedXp };
    },
    [addDayStats, profile.breakGameState]
  );

  const handleClaimMemoryReward = useCallback(
    (mismatches: number): BreakRewardResult => {
      const nowMs = Date.now();
      const status = getBreakGameStatus(profile.breakGameState, 'memory', nowMs);
      if (!status.canEarnReward) {
        return {
          awarded: false,
          coins: 0,
          xp: 0,
          reason: status.isDailyCapped
            ? "Bugungi mukofot limiti to'ldi (mashq rejimi)"
            : `Mashq rejimi · Mukofotga ${formatCooldownMmSs(status.cooldownRemainingMs)} qoldi`,
        };
      }

      const accuracyBonus = mismatches <= 3 ? 5 : 0;
      const earnedCoins = 25 + accuracyBonus;
      const earnedXp = 15;

      soundEngine.playLessonComplete();
      addDayStats({ coins: earnedCoins, xp: earnedXp });
      setBreakNowTick(nowMs);
      setProfile((prev) => {
        const synced = syncProfileDailyState(prev);
        const latestStatus = getBreakGameStatus(synced.breakGameState, 'memory', nowMs);
        if (!latestStatus.canEarnReward) return synced;
        const updated: PlayerProfile = {
          ...synced,
          coins: synced.coins + earnedCoins,
          xp: synced.xp + earnedXp,
          breakGameState: recordBreakGameRewardClaim(synced.breakGameState, 'memory', nowMs),
          dailyHistory: recordDailyHistory(synced.dailyHistory, { coinsEarned: earnedCoins }),
        };
        saveProfile(updated);
        return updated;
      });

      return { awarded: true, coins: earnedCoins, xp: earnedXp };
    },
    [addDayStats, profile.breakGameState]
  );

  const handleStartBookHunt = useCallback(() => {
    setActiveModal({ type: 'none' });
    setBookHuntState({
      active: true,
      collected: 0,
      total: 5,
      timeRemainingSec: 60,
      nearbyBookId: null,
    });
    setBookHuntActive(true);
    setBookHuntStartToken((t) => t + 1);
  }, []);

  const handleBookHuntOutcome = useCallback(
    (outcome: { collected: number; total: number; reason: 'completed' | 'expired' }) => {
      setBookHuntActive(false);
      setBookHuntState({
        active: false,
        collected: 0,
        total: outcome.total,
        timeRemainingSec: 0,
        nearbyBookId: null,
      });

      const nowMs = Date.now();
      const earnedCoins =
        outcome.reason === 'completed' ? 30 : Math.max(0, outcome.collected) * 4;
      const earnedXp = outcome.reason === 'completed' ? 15 : 0;

      if (earnedCoins <= 0) {
        soundEngine.playGreetingWarning();
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: 0,
          title: 'Vaqt tugadi! Kitoblar topilmadi',
          subtitle: "Keyingi tanaffusda yana urinib ko'ring!",
        });
        return;
      }

      const status = getBreakGameStatus(profile.breakGameState, 'bookHunt', nowMs);
      if (!status.canEarnReward) {
        soundEngine.playEquip();
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 0,
          title: `Mashq yakunlandi (${outcome.collected}/${outcome.total} kitob)`,
          subtitle: 'Mukofot keyingi tanaffusda beriladi',
        });
        return;
      }

      soundEngine.playLessonComplete();
      addDayStats({ coins: earnedCoins, xp: earnedXp });
      setBreakNowTick(nowMs);
      setProfile((prev) => {
        const synced = syncProfileDailyState(prev);
        const latestStatus = getBreakGameStatus(synced.breakGameState, 'bookHunt', nowMs);
        if (!latestStatus.canEarnReward) return synced;
        const updated: PlayerProfile = {
          ...synced,
          coins: synced.coins + earnedCoins,
          xp: synced.xp + earnedXp,
          breakGameState: recordBreakGameRewardClaim(synced.breakGameState, 'bookHunt', nowMs),
          dailyHistory: recordDailyHistory(synced.dailyHistory, { coinsEarned: earnedCoins }),
        };
        saveProfile(updated);
        return updated;
      });

      showEthicsToast({
        kind: 'reward',
        deltaCoins: earnedCoins,
        title:
          earnedXp > 0
            ? `+${earnedCoins} tanga · +${earnedXp} XP · Barcha kitoblar topildi!`
            : `+${earnedCoins} tanga · ${outcome.collected}/${outcome.total} kitob yig'ildi!`,
        subtitle:
          outcome.reason === 'completed'
            ? "Maktab kutubxonasiga katta yordam berdingiz!"
            : "Vaqt tugadi, yig'ilgan kitoblar uchun mukofot berildi.",
      });
    },
    [addDayStats, profile.breakGameState, showEthicsToast]
  );

  const handleGymSnapshot = useCallback(
    (snap: GymGameSnapshot) => {
      setGymSnapshot(snap);

      // Free Mode round rewards & personal best tracking
      if (
        snap.freeMode &&
        snap.freeRoundEvent &&
        snap.freeRoundEvent.seq !== handledGymFreeSeqRef.current
      ) {
        handledGymFreeSeqRef.current = snap.freeRoundEvent.seq;
        const roundEvt = snap.freeRoundEvent;
        const nowMs = Date.now();
        const status = getBreakGameStatus(profile.breakGameState, 'gymFree', nowMs);

        setProfile((prev) => {
          const synced = syncProfileDailyState(prev);
          const curBreak = syncBreakGameStateDaily(synced.breakGameState);
          const nextBestBall =
            roundEvt.station === 'ball'
              ? Math.max(curBreak.gymBestBallScore ?? 0, roundEvt.score)
              : curBreak.gymBestBallScore ?? 0;
          const nextShashkaWins =
            roundEvt.station === 'shashka'
              ? (curBreak.gymShashkaWins ?? 0) + 1
              : curBreak.gymShashkaWins ?? 0;

          const latestStatus = getBreakGameStatus(curBreak, 'gymFree', nowMs);
          if (latestStatus.canEarnReward) {
            const claimed = recordBreakGameRewardClaim(
              {
                ...curBreak,
                gymBestBallScore: nextBestBall,
                gymShashkaWins: nextShashkaWins,
              },
              'gymFree',
              nowMs
            );
            const updated: PlayerProfile = {
              ...synced,
              coins: synced.coins + 20,
              xp: synced.xp + 15,
              breakGameState: claimed,
              dailyHistory: recordDailyHistory(synced.dailyHistory, { coinsEarned: 20 }),
            };
            saveProfile(updated);
            return updated;
          }

          const updated: PlayerProfile = {
            ...synced,
            breakGameState: {
              ...curBreak,
              gymBestBallScore: nextBestBall,
              gymShashkaWins: nextShashkaWins,
            },
          };
          saveProfile(updated);
          return updated;
        });

        setBreakNowTick(nowMs);
        if (status.canEarnReward) {
          addDayStats({ coins: 20, xp: 15 });
          soundEngine.playLessonComplete();
          showEthicsToast({
            kind: 'reward',
            deltaCoins: 20,
            title:
              roundEvt.station === 'ball'
                ? `+20 tanga · +15 XP · 3 ta savat goli!`
                : `+20 tanga · +15 XP · 3D Shashka g'alabasi!`,
            subtitle:
              roundEvt.station === 'ball'
                ? `Jami savatlar: ${roundEvt.score}`
                : "Ajoyib mantiqiy g'alaba!",
          });
        } else {
          soundEngine.playEquip();
          showEthicsToast({
            kind: 'reward',
            deltaCoins: 0,
            title:
              roundEvt.station === 'ball'
                ? `Basketbol rekordi yangilandi! (${roundEvt.score})`
                : `Shashka g'alabasi qayd etildi!`,
            subtitle: 'Mashq rejimi (mukofot keyingi tanaffusda)',
          });
        }
        return;
      }

      if (!snap.freeMode && snap.completed && !gymPrevCompletedRef.current) {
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
    [addDayStats, handleCompleteLesson, profile.breakGameState, showEthicsToast]
  );

  const handleTrashOutcome = useCallback(
    (outcome: TrashOutcome) => {
      if (outcome.kind === 'deposited') {
        soundEngine.playTrashCollect();
        addDayStats({ coins: 10, xp: 10 });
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
    [addDayStats, showEthicsToast]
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
    const baseXp = 35 + (isPerfect ? 15 : 0);
    const liveBuff = activeBuff && Date.now() < activeBuff.expiresAt ? activeBuff : null;
    const finalCoins = liveBuff ? Math.round(earnedCoins * liveBuff.coinMultiplier) : earnedCoins;
    const gainedXp = liveBuff ? Math.round(baseXp * liveBuff.xpMultiplier) : baseXp;
    addDayStats({ lessons: 1, coins: finalCoins, xp: gainedXp });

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
        coins: synced.coins + finalCoins + bonusCoins,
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
          coinsEarned: finalCoins + bonusCoins,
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

  const handleClaimDailyQuest = useCallback(
    (questId: DailyQuestId) => {
      const pendingQuest = profile.dailyQuests.find((q) => q.id === questId);
      if (!pendingQuest || pendingQuest.claimed || pendingQuest.progress < pendingQuest.target) {
        return;
      }
      addDayStats({ coins: pendingQuest.rewardCoins, xp: pendingQuest.rewardXp });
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
    },
    [addDayStats, profile.dailyQuests]
  );

  const handleClaimStreakBonus = useCallback(() => {
    const todayStr = getLocalDateKey();
    if (profile.streakBonusClaimedDate === todayStr) return;
    const previewGift = getStreakGiftReward(Math.max(1, profile.streakDays || 1));
    addDayStats({ coins: previewGift.coins, xp: previewGift.xp });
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
  }, [addDayStats, profile.streakBonusClaimedDate, profile.streakDays]);

  const handleBuyItem = (item: ShopItem) => {
    const genderAllowed =
      item.genderRestriction === 'both' || item.genderRestriction === profile.gender;
    const unlockStatus = evaluateShopUnlock(item, profile);
    if (
      !genderAllowed ||
      !unlockStatus.unlocked ||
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

  const handleWashHands = useCallback(() => {
    const now = Date.now();
    if (now - lastHandWashAtRef.current < 120_000) {
      soundEngine.playEquip();
      showEthicsToast({
        kind: 'reward',
        deltaCoins: 0,
        title: "🧼 Qo'llaringiz allaqachon toza!",
        subtitle: "Birozdan so'ng yana yuvib tozalik bonusi olishingiz mumkin.",
      });
      return;
    }
    lastHandWashAtRef.current = now;
    soundEngine.playTrashCollect();
    addDayStats({ coins: 5, xp: 5 });
    setProfile((prev) => {
      const synced = syncProfileDailyState(prev);
      const updated: PlayerProfile = {
        ...synced,
        coins: synced.coins + 5,
        xp: synced.xp + 5,
        dailyHistory: recordDailyHistory(synced.dailyHistory, { coinsEarned: 5 }),
      };
      saveProfile(updated);
      return updated;
    });
    showEthicsToast({
      kind: 'reward',
      deltaCoins: 5,
      title: "+5 tanga · +5 XP · Qo'llar yuvildi!",
      subtitle: "🧼 Barakalla! Toza qo'llar — sog'liq garovi!",
    });
  }, [addDayStats, showEthicsToast]);

  const handlePurchaseSnack = useCallback(
    (snack: CafeteriaSnackOption) => {
      if (!DEV_UNLIMITED_COINS && profile.coins < snack.price) {
        soundEngine.playGreetingWarning();
        return;
      }
      soundEngine.playPurchase();
      setProfile((prev) => {
        const updated: PlayerProfile = {
          ...prev,
          coins: DEV_UNLIMITED_COINS ? Math.max(999999, prev.coins) : prev.coins - snack.price,
        };
        saveProfile(updated);
        return updated;
      });
      setActiveBuff({
        id: snack.id,
        label: snack.shortHudLabel,
        emoji: snack.emoji,
        speedMultiplier: snack.speedMultiplier,
        xpMultiplier: snack.xpMultiplier,
        coinMultiplier: snack.coinMultiplier,
        expiresAt: Date.now() + snack.durationMinutes * 60_000,
      });
      closeModalAndNudge();
      showEthicsToast({
        kind: 'reward',
        deltaCoins: 0,
        title: `😋 Yoqimli ishtaha! ${snack.emoji} ${snack.name}`,
        subtitle: `${snack.buffLabel} (${snack.durationMinutes} daqiqa faol)`,
      });
    },
    [profile.coins, closeModalAndNudge, showEthicsToast]
  );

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
          inCourtyard={inCourtyard}
          inLibrary={inLibrary}
          courtyardSpawnAtStreetSide={courtyardStreetSpawn}
          courtyardSpawnToken={courtyardSpawnToken}
          courtyardActionToken={courtyardActionToken}
          libraryActionToken={libraryActionToken}
          gymWearEquipped={gymWearEquipped}
          gymFreeMode={gymFreeMode}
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
          bookHuntActive={bookHuntActive}
          bookHuntStartToken={bookHuntStartToken}
          bookCollectToken={bookCollectToken}
          activeInspectPoster={activeInspectPoster}
          virtualControlsRef={virtualControlsRef}
          onEnterZone={handleEnterZone}
          onNearbyInactiveZone={setNearbyInactiveZone}
          onNearbyComingSoon={setNearbyComingSoon}
          onTeacherGreetingPromptChange={setTeacherGreetingPrompt}
          onTeacherGreetingOutcome={handleTeacherGreetingOutcome}
          onTrashPromptChange={setTrashPrompt}
          onTrashOutcome={handleTrashOutcome}
          onBookHuntStateChange={setBookHuntState}
          onBookHuntOutcome={handleBookHuntOutcome}
          onPosterPromptChange={setNearbyPosterSubject}
          onCourtyardTrafficChange={setCourtyardTraffic}
          onCrosswalkReward={handleCrosswalkReward}
          onCrosswalkPenalty={handleCrosswalkPenalty}
          onLibraryPromptChange={setLibraryPrompt}
          onLibraryOpenBookReader={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'library_books' });
          }}
          onLibraryShelveComplete={handleLibraryShelveComplete}
          onLibraryQuietViolation={handleLibraryQuietViolation}
          speedMultiplier={activeBuff && activeBuff.expiresAt > Date.now() ? activeBuff.speedMultiplier : 1}
          sinkTriggerToken={sinkTriggerToken}
          onSinkPromptChange={setNearHandwashingSink}
          onWashHands={handleWashHands}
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
            isFreeMode={gymFreeMode}
            snapshot={gymSnapshot}
            muted={muted}
            ethicsFeedback={ethicsFeedback}
            virtualControlsRef={virtualControlsRef}
            onToggleMute={handleToggleMute}
            onSelectLesson={(idx) => {
              gymPrevCompletedRef.current = false;
              setGymConfettiActive(false);
              setGymFreeMode(false);
              setActivePeLessonIndex(idx);
            }}
            onToggleFreeMode={(enabled) => {
              gymPrevCompletedRef.current = false;
              setGymConfettiActive(false);
              setGymFreeMode(enabled);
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
          breakGamesReady={breakGamesReady}
          bookHuntState={bookHuntState}
          nearbyPosterSubject={isPaused ? null : nearbyPosterSubject}
          isInspectingPoster={activeInspectPoster !== null}
          inCourtyard={inCourtyard}
          courtyardTraffic={courtyardTraffic}
          inLibrary={inLibrary}
          libraryPrompt={isPaused ? null : libraryPrompt}
          gameDay={Math.max(1, profile.gameDay ?? 1)}
          activeBuff={activeBuff}
          nearHandwashingSink={isPaused ? false : nearHandwashingSink}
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
          onOpenBreakGames={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'break_games' });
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
          onOpenEndOfDay={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'end_of_day' });
          }}
          onEnterSpecificSubject={(subject) => {
            soundEngine.playEquip();
            if (subject === 'pe') {
              enterGym(false);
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
          onCollectBook={handleCollectBook}
          onInspectPoster={handleOpenInspectPoster}
          onEnterCourtyard={enterCourtyard}
          onExitCourtyard={exitCourtyard}
          onRequestCourtyardGreen={handleRequestCourtyardGreen}
          onEnterLibrary={enterLibrary}
          onExitLibrary={exitLibrary}
          onLibraryAction={handleTriggerLibraryAction}
          onOpenLibraryBooks={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'library_books' });
          }}
          onWashHands={handleTriggerWashHands}
        />
      )}

      {/* Non-blocking Uzbek School Wall Poster Audio & Close pills during close-up 3D zoom */}
      {!inGym && !isPaused && activeInspectPoster !== null && (
        <Suspense fallback={null}>
          <WallPosterModal
            subject={activeInspectPoster}
            onClose={handleCloseInspectPoster}
          />
        </Suspense>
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

      {/* Break-Time Mini-Games Hub & Modals */}
      {activeModal.type === 'break_games' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <BreakGamesModal
            profile={profile}
            onClaimBlitzReward={handleClaimBlitzReward}
            onClaimMemoryReward={handleClaimMemoryReward}
            onStartBookHunt={handleStartBookHunt}
            onEnterGymFreeMode={() => {
              setActiveModal({ type: 'none' });
              enterGym(true);
            }}
            onClose={() => setActiveModal({ type: 'none' })}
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
              stopSpeaking();
              setInGym(false);
              setInCourtyard(false);
              setInLibrary(false);
              setLibraryPrompt(null);
              setNearHandwashingSink(false);
              setActiveBuff(null);
              setCourtyardStreetSpawn(false);
              setCourtyardTraffic(null);
              setGymFreeMode(false);
              setBookHuntActive(false);
              setGymLockerOpen(false);
              setGymWearEquipped(false);
              setNearbyPosterSubject(null);
              setActiveInspectPoster(null);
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

      {/* Maktab Bufeti (Healthy Cafeteria Menu) Modal */}
      {activeModal.type === 'cafeteria' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <CafeteriaModal
            coins={profile.coins}
            activeBuff={activeBuff}
            onPurchase={handlePurchaseSnack}
            onClose={closeModalAndNudge}
          />
        </Suspense>
      )}

      {/* Interactive Library Open-Book Reader & Comprehension Quiz Modal */}
      {activeModal.type === 'library_books' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <LibraryBookModal
            grade={profile.grade}
            readStoryIds={profile.readStoryIds ?? []}
            onCompleteStory={handleCompleteLibraryStory}
            onClose={() => setActiveModal({ type: 'none' })}
          />
        </Suspense>
      )}

      {/* End-of-Day Summary & Next Morning Transition Modal */}
      {activeModal.type === 'end_of_day' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <EndOfDayModal
            studentName={profile.name}
            grade={profile.grade}
            gameDay={Math.max(1, profile.gameDay ?? 1)}
            dayStats={dayStats}
            onStartNextDay={handleStartNextDay}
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
