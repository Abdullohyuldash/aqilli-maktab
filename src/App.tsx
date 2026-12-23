import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowUpDown, Clock, Home, Moon, Sparkles, Target } from 'lucide-react';
import {
  ActiveFoodBuff,
  AvatarEmote,
  AwardDefinition,
  BookHuntHudState,
  CafeteriaPromptState,
  CampusBuildingId,
  CourtyardTrafficState,
  DAILY_PLAYTIME_LIMIT_SEC,
  DailyQuestId,
  EmoteRequest,
  EquippedAccessories,
  EthicsFeedbackToast,
  FloorNumber,
  GymGameSnapshot,
  LibraryPromptState,
  MANDATORY_LESSONS_PER_DAY,
  PhotoCaptureOptions,
  PhotoLocationId,
  PhotoPoseId,
  PlayerGender,
  PlayerProfile,
  SeatAnchor,
  ShopItem,
  SubjectId,
  TeacherGreetingPrompt,
  TrashPickupPrompt,
  VirtualControlsState,
  WorldZone,
  ZoneId,
} from './types';
import { loadAlbum } from './utils/photoAlbum';
import { GraphicsQuality, loadGraphicsQuality } from './utils/graphicsQuality';
import {
  DEFAULT_PROFILE,
  DEV_UNLIMITED_COINS,
  evaluateShopUnlock,
  filterEquippedForGender,
  getSubjectOrderForGrade,
  loadProfile,
  saveProfile,
} from './utils/storage';

function getSecondsUntilLocalMidnight(now = new Date()): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 1000));
}

function formatHhMmSs(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}
import { getFloorSummaryForGrade, getLessonForPlayer, SUBJECT_META } from './data/curriculum';
import { ALL_AWARDS } from './data/awards';
import {
  formatCooldownMmSs,
  getBreakGameStatus,
  hasAnyReadyBreakGame,
  syncBreakGameStateDaily,
} from './data/breakGames';
import {
  evaluateRobotCompanionStatus,
  getClaimableRewardsCount,
  getLevelProgress,
  getLocalDateKey,
  getSchoolLeaderboard,
  getStreakGiftReward,
  syncProfileDailyState,
} from './data/gamification';
import {
  applyEtiquettePenalty,
  applyFoodBuffMultipliers,
  evaluateLessonPerformance,
  getLiveFoodBuff,
  grantProfileReward,
} from './utils/gameRewards';
import { soundEngine, stopSpeaking } from './utils/sound';
import { getDayTimePhase } from './utils/dayTime';
import { StartScreen } from './components/StartScreen';
import type { TrashOutcome } from './components/SchoolCanvas3D';
import type { TeacherGreetingOutcome } from './components/SchoolNPCs';
import type { BreakRewardResult } from './components/BreakGamesModal';
import type { DayStatsSummary } from './components/EndOfDayModal';
import type { LibraryStory } from './data/libraryStories';
import type { CafeteriaSnackOption } from './components/CafeteriaModal';
import type { XaritaDestination } from './components/XaritaModal';
import { HudOverlay } from './components/HudOverlay';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import {
  RewardJuiceOverlay,
  type LevelUpCelebrationInfo,
} from './components/RewardJuiceOverlay';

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
const XaritaModal = lazy(() =>
  import('./components/XaritaModal').then((m) => ({ default: m.XaritaModal }))
);
const OnboardingGuideModal = lazy(() =>
  import('./components/OnboardingGuideModal').then((m) => ({ default: m.OnboardingGuideModal }))
);
const PhotoStudioModal = lazy(() =>
  import('./components/PhotoStudioModal').then((m) => ({ default: m.PhotoStudioModal }))
);
const CertificateModal = lazy(() =>
  import('./components/CertificateModal').then((m) => ({ default: m.CertificateModal }))
);
const AlbumModal = lazy(() =>
  import('./components/AlbumModal').then((m) => ({ default: m.AlbumModal }))
);
const PhotoModeOverlay = lazy(() =>
  import('./components/PhotoModeOverlay').then((m) => ({ default: m.PhotoModeOverlay }))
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
    | { type: 'xarita' }
    | { type: 'onboarding_guide'; isAuto?: boolean }
    | { type: 'photo_studio' }
    | { type: 'certificate' }
    | { type: 'album' }
  >({ type: 'none' });
  const [startInspectorOpen, setStartInspectorOpen] = useState(false);

  const [isPhotoMode, setIsPhotoMode] = useState(false);
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(() =>
    loadGraphicsQuality()
  );
  const [photoPose, setPhotoPose] = useState<PhotoPoseId>('idle');
  const [photoLocation, setPhotoLocation] = useState<PhotoLocationId>('current');
  const [photoSpot, setPhotoSpot] = useState<{
    x: number;
    z: number;
    yaw: number;
    token: number;
  } | null>(null);
  const [albumCount, setAlbumCount] = useState<number>(
    () => loadAlbum(profile.id || 'default').length
  );
  const photoCaptureRef = useRef<((opts: PhotoCaptureOptions) => string | null) | null>(null);

  const [muted, setMuted] = useState(false);
  const [inGym, setInGym] = useState(false);
  const [inCourtyard, setInCourtyard] = useState(false);
  const [inLibrary, setInLibrary] = useState(false);
  const [inCafeteria, setInCafeteria] = useState(false);
  const [libraryActionToken, setLibraryActionToken] = useState(0);
  const [libraryPrompt, setLibraryPrompt] = useState<LibraryPromptState | null>(null);
  const [cafeteriaActionToken, setCafeteriaActionToken] = useState(0);
  const [cafeteriaPrompt, setCafeteriaPrompt] = useState<CafeteriaPromptState | null>(null);
  const [courtyardOriginBuilding, setCourtyardOriginBuilding] = useState<CampusBuildingId>('school');
  const [courtyardStreetSpawn, setCourtyardStreetSpawn] = useState(false);
  const [courtyardSpawnToken, setCourtyardSpawnToken] = useState(0);
  const [courtyardTraffic, setCourtyardTraffic] = useState<CourtyardTrafficState | null>(null);
  const [courtyardActionToken, setCourtyardActionToken] = useState(0);
  const [nearbySeat, setNearbySeat] = useState<SeatAnchor | null>(null);
  const [activeSeat, setActiveSeat] = useState<SeatAnchor | null>(null);
  const [seatActionToken, setSeatActionToken] = useState(0);
  const [standUpToken, setStandUpToken] = useState(0);
  const [dayStats, setDayStats] = useState<DayStatsSummary>({ lessons: 0, coins: 0, xp: 0 });
  const [activeBuff, setActiveBuff] = useState<ActiveFoodBuff | null>(null);
  const lastHandWashAtRef = useRef<number>(0);
  const lastCrosswalkRewardAtRef = useRef<number>(0);
  const lastLibraryQuestRewardAtRef = useRef<number>(0);
  const gymReturnToCampusRef = useRef<boolean>(false);
  const libraryReturnToCampusRef = useRef<boolean>(false);
  const cafeteriaReturnToCampusRef = useRef<boolean>(false);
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
  const [nearbyZone, setNearbyZone] = useState<WorldZone | null>(null);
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
  const [levelUpBanner, setLevelUpBanner] = useState<LevelUpCelebrationInfo | null>(null);
  const [levelUpConfetti, setLevelUpConfetti] = useState(false);
  const [robotConfetti, setRobotConfetti] = useState(false);
  const seenUnlockedAwardsRef = useRef<Set<string>>(new Set(profile.unlockedAwards));
  const seenLevelRef = useRef<number>(getLevelProgress(profile.xp).level);
  const seenRobotUnlockedRef = useRef<boolean>(evaluateRobotCompanionStatus(profile).unlocked);
  const emoteClearTimerRef = useRef<number | null>(null);
  const victoryEmoteTimerRef = useRef<number | null>(null);
  const ethicsToastTimerRef = useRef<number | null>(null);
  const gamificationToastTimerRef = useRef<number | null>(null);
  const gymConfettiTimerRef = useRef<number | null>(null);
  const levelUpTimerRef = useRef<number | null>(null);
  const levelUpConfettiTimerRef = useRef<number | null>(null);
  const robotConfettiTimerRef = useRef<number | null>(null);
  const gymPrevCompletedRef = useRef<boolean>(false);
  const handledGymFreeSeqRef = useRef<number>(0);

  // Real-time 3-hour daily playtime tracking (independent of in-game gameDay)
  const [livePlaytimeSec, setLivePlaytimeSec] = useState<number>(() => {
    const todayKey = getLocalDateKey();
    return profile.playtimeDate === todayKey
      ? Math.min(DAILY_PLAYTIME_LIMIT_SEC, Math.max(0, profile.playtimeSecondsToday ?? 0))
      : 0;
  });
  const [midnightCountdownSec, setMidnightCountdownSec] = useState<number>(() =>
    getSecondsUntilLocalMidnight()
  );
  const livePlaytimeSecRef = useRef<number>(livePlaytimeSec);
  const livePlaytimeDateRef = useRef<string>(getLocalDateKey());
  const profileRef = useRef<PlayerProfile>(profile);
  const warned15MinDateRef = useRef<string | null>(null);
  livePlaytimeSecRef.current = livePlaytimeSec;
  profileRef.current = profile;

  const isPlaytimeLimitReached =
    screen === 'school' && livePlaytimeSec >= DAILY_PLAYTIME_LIMIT_SEC;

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
      if (levelUpTimerRef.current !== null) window.clearTimeout(levelUpTimerRef.current);
      if (levelUpConfettiTimerRef.current !== null) {
        window.clearTimeout(levelUpConfettiTimerRef.current);
      }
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

  // Detect XP level-up transitions cleanly -> 2.5s celebratory sunburst banner + confetti burst
  useEffect(() => {
    const lvlInfo = getLevelProgress(profile.xp);
    if (lvlInfo.level > seenLevelRef.current) {
      seenLevelRef.current = lvlInfo.level;
      if (screen === 'school') {
        soundEngine.playLessonComplete();
        setLevelUpBanner({
          id: Date.now() + Math.random(),
          level: lvlInfo.level,
          title: lvlInfo.title,
          xp: lvlInfo.currentXp,
        });
        setLevelUpConfetti(true);

        if (levelUpTimerRef.current !== null) window.clearTimeout(levelUpTimerRef.current);
        levelUpTimerRef.current = window.setTimeout(() => {
          setLevelUpBanner(null);
          levelUpTimerRef.current = null;
        }, 3500);

        if (levelUpConfettiTimerRef.current !== null) {
          window.clearTimeout(levelUpConfettiTimerRef.current);
        }
        levelUpConfettiTimerRef.current = window.setTimeout(() => {
          setLevelUpConfetti(false);
          levelUpConfettiTimerRef.current = null;
        }, 3500);
      }
    } else if (lvlInfo.level < seenLevelRef.current) {
      seenLevelRef.current = lvlInfo.level;
    }
  }, [profile.xp, screen]);

  const leaderboardRows = useMemo(() => getSchoolLeaderboard(profile, 'xp'), [profile]);
  const robotStatus = useMemo(() => evaluateRobotCompanionStatus(profile), [profile]);
  const hasRobotCompanion = robotStatus.unlocked && profile.showRobotCompanion !== false;
  const claimableQuestsCount = useMemo(() => getClaimableRewardsCount(profile), [profile]);

  // Celebrate when the student FIRST earns the exclusive #1 BILIM-1 Robot Companion
  useEffect(() => {
    const wasUnlocked = seenRobotUnlockedRef.current;
    seenRobotUnlockedRef.current = robotStatus.unlocked;
    if (!wasUnlocked && robotStatus.unlocked && screen === 'school') {
      soundEngine.playAwardUnlocked();
      setGamificationToast({
        id: Date.now() + Math.random(),
        title: '🤖 BILIM-1 Robot-Hamroh topshirildi!',
        subtitle:
          "Tabriklaymiz! Siz maktabning #1 eng yaxshi o'quvchisisiz — BILIM-1 Robot-Hamroh sizga topshirildi!",
        tone: 'level',
      });
      if (gamificationToastTimerRef.current !== null) {
        window.clearTimeout(gamificationToastTimerRef.current);
      }
      gamificationToastTimerRef.current = window.setTimeout(() => {
        setGamificationToast(null);
        gamificationToastTimerRef.current = null;
      }, 5200);
      setRobotConfetti(true);
      if (robotConfettiTimerRef.current !== null) {
        window.clearTimeout(robotConfettiTimerRef.current);
      }
      robotConfettiTimerRef.current = window.setTimeout(() => {
        setRobotConfetti(false);
        robotConfettiTimerRef.current = null;
      }, 4200);
    }
  }, [robotStatus.unlocked, screen]);

  useEffect(() => {
    return () => {
      if (robotConfettiTimerRef.current !== null) {
        window.clearTimeout(robotConfettiTimerRef.current);
      }
    };
  }, []);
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
  const dayTimePhase = getDayTimePhase(profile.dayLessonsCompleted || 0);

  const isPaused =
    activeModal.type !== 'none' ||
    elevatorTransition !== null ||
    gymTransition !== null ||
    gymLockerOpen ||
    awardCelebrationQueue.length > 0 ||
    isPlaytimeLimitReached;

  const suspendMainRender = activeModal.type !== 'none' || isPlaytimeLimitReached;

  const showEthicsToast = useCallback((toast: Omit<EthicsFeedbackToast, 'id'>) => {
    setEthicsFeedback({ ...toast, id: Date.now() + Math.random() });
    if (ethicsToastTimerRef.current !== null) {
      window.clearTimeout(ethicsToastTimerRef.current);
    }
    ethicsToastTimerRef.current = window.setTimeout(() => {
      setEthicsFeedback(null);
      ethicsToastTimerRef.current = null;
    }, 3500);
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
      const todayKey = getLocalDateKey();
      const nextPlaySec =
        next.playtimeDate === todayKey
          ? Math.min(DAILY_PLAYTIME_LIMIT_SEC, Math.max(0, next.playtimeSecondsToday ?? 0))
          : 0;
      livePlaytimeDateRef.current = todayKey;
      livePlaytimeSecRef.current = nextPlaySec;
      setLivePlaytimeSec(nextPlaySec);
      setMidnightCountdownSec(getSecondsUntilLocalMidnight());
      warned15MinDateRef.current = null;
      const needsEntry = next.needsCrosswalkEntry === true;
      const gameDay = Math.max(1, next.gameDay ?? 1);
      seenUnlockedAwardsRef.current = new Set(next.unlockedAwards);
      seenLevelRef.current = getLevelProgress(next.xp).level;
      seenRobotUnlockedRef.current = evaluateRobotCompanionStatus(next).unlocked;
      setDayStats({ lessons: 0, coins: 0, xp: 0 });
      setCurrentFloor(1);
      setInGym(false);
      setInLibrary(false);
      setLibraryPrompt(null);
      setInCafeteria(false);
      setCafeteriaPrompt(null);
      setCourtyardOriginBuilding('school');
      gymReturnToCampusRef.current = false;
      libraryReturnToCampusRef.current = false;
      cafeteriaReturnToCampusRef.current = false;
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
      setNearbyZone(null);
      setNearbyPosterSubject(null);
      setActiveInspectPoster(null);
      setTeacherGreetingPrompt(null);
      setTrashPrompt(null);
      setProfile(next);
      saveProfile(next);
      soundEngine.playEquip();
      setScreen('school');
      if (needsEntry && nextPlaySec < DAILY_PLAYTIME_LIMIT_SEC) {
        if (next.onboardingCompleted) {
          showEthicsToast({
            kind: 'reward',
            deltaCoins: 0,
            title: `🌅 ${gameDay}-kun boshlandi!`,
            subtitle: '',
          });
        } else {
          showEthicsToast({
            kind: 'reward',
            deltaCoins: 0,
            title: `🌅 Xayrli tong! ${gameDay}-o'quv kuni boshlandi.`,
            subtitle: "Yashil chiroqda o'tib maktabga kiring!",
          });
        }
      }
    },
    [showEthicsToast]
  );

  const handleCompleteOnboarding = useCallback(() => {
    soundEngine.playEquip();
    setProfile((prev) => {
      if (prev.onboardingCompleted) return prev;
      const updated: PlayerProfile = { ...prev, onboardingCompleted: true };
      saveProfile(updated);
      return updated;
    });
    setActiveModal((prev) => (prev.type === 'onboarding_guide' ? { type: 'none' } : prev));
    setNudgeToken((t) => t + 1);
  }, []);

  const handleOpenGuide = useCallback(() => {
    soundEngine.playEquip();
    setIsPhotoMode(false);
    setActiveModal({ type: 'onboarding_guide', isAuto: false });
  }, []);

  const handleOpenPhotoStudio = useCallback(() => {
    soundEngine.playEquip();
    setAlbumCount(loadAlbum(profile.id || 'default').length);
    setIsPhotoMode(false);
    setActiveModal({ type: 'photo_studio' });
  }, [profile.id]);

  const handleStartPhotoMode = useCallback(() => {
    soundEngine.playEquip();
    setActiveModal({ type: 'none' });
    setPhotoPose('idle');
    setPhotoLocation('current');
    setPhotoSpot(null);
    setIsPhotoMode(true);
  }, []);

  const handleExitPhotoMode = useCallback(() => {
    soundEngine.playEquip();
    setIsPhotoMode(false);
    setPhotoPose('idle');
    setPhotoSpot(null);
    setNudgeToken((t) => t + 1);
  }, []);

  const handleOpenCertificate = useCallback(() => {
    soundEngine.playEquip();
    setIsPhotoMode(false);
    setActiveModal({ type: 'certificate' });
  }, []);

  const handleOpenAlbum = useCallback(() => {
    soundEngine.playEquip();
    setAlbumCount(loadAlbum(profile.id || 'default').length);
    setIsPhotoMode(false);
    setActiveModal({ type: 'album' });
  }, [profile.id]);

  useEffect(() => {
    setAlbumCount(loadAlbum(profile.id || 'default').length);
  }, [profile.id]);

  // Auto-open the 3-step onboarding guide ONLY once for players who haven't completed it yet
  useEffect(() => {
    if (
      screen !== 'school' ||
      profile.onboardingCompleted ||
      activeModal.type !== 'none' ||
      isPhotoMode
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveModal((prev) =>
        prev.type === 'none' ? { type: 'onboarding_guide', isAuto: true } : prev
      );
    }, 550);
    return () => window.clearTimeout(timer);
  }, [screen, profile.onboardingCompleted, activeModal.type, isPhotoMode]);

  const handleRestoreProfile = useCallback((restored: PlayerProfile) => {
    const next = syncProfileDailyState(restored);
    const todayKey = getLocalDateKey();
    const nextPlaySec =
      next.playtimeDate === todayKey
        ? Math.min(DAILY_PLAYTIME_LIMIT_SEC, Math.max(0, next.playtimeSecondsToday ?? 0))
        : 0;
    livePlaytimeDateRef.current = todayKey;
    livePlaytimeSecRef.current = nextPlaySec;
    setLivePlaytimeSec(nextPlaySec);
    seenUnlockedAwardsRef.current = new Set(next.unlockedAwards);
    seenLevelRef.current = getLevelProgress(next.xp).level;
    seenRobotUnlockedRef.current = evaluateRobotCompanionStatus(next).unlocked;
    setAwardCelebrationQueue([]);
    setProfile(next);
    saveProfile(next);
    soundEngine.playEquip();
  }, []);

  const enterGym = useCallback((startFreeMode = false, fromCampus = false) => {
    soundEngine.playEquip();
    stopSpeaking();
    gymReturnToCampusRef.current = fromCampus;
    setActiveModal({ type: 'none' });
    setNearbyZone(null);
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
      setCourtyardTraffic(null);
      setInLibrary(false);
      setLibraryPrompt(null);
      setInCafeteria(false);
      setCafeteriaPrompt(null);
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
    const returnToCampus = gymReturnToCampusRef.current;
    gymReturnToCampusRef.current = false;
    setGymTransition(
      returnToCampus ? 'Maktab hovlisiga chiqilmoqda...' : 'Maktab koridoriga chiqilmoqda...'
    );
    window.setTimeout(() => {
      setInGym(false);
      setGymWearEquipped(false);
      setGymSnapshot(null);
      gymPrevCompletedRef.current = false;
      if (returnToCampus) {
        setCurrentFloor(1);
        setCourtyardStreetSpawn(false);
        setCourtyardOriginBuilding('gym');
        setInCourtyard(true);
      }
      setGymTransition(null);
    }, 500);
  }, []);

  const enterCourtyard = useCallback((origin: CampusBuildingId | 'street' = 'school') => {
    soundEngine.playEquip();
    stopSpeaking();
    setActiveModal({ type: 'none' });
    setNearbyZone(null);
    setNearbyInactiveZone(null);
    setNearbyComingSoon(null);
    setNearbyPosterSubject(null);
    setActiveInspectPoster(null);
    setTeacherGreetingPrompt(null);
    setTrashPrompt(null);
    setBookHuntActive(false);
    const isStreet = origin === 'street';
    setCourtyardStreetSpawn(isStreet);
    setCourtyardOriginBuilding(isStreet ? 'school' : origin);
    setGymTransition('Maktab hovlisiga chiqilmoqda...');
    window.setTimeout(() => {
      setInGym(false);
      setGymLockerOpen(false);
      setInLibrary(false);
      setLibraryPrompt(null);
      setInCafeteria(false);
      setCafeteriaPrompt(null);
      setCurrentFloor(1);
      setInCourtyard(true);
      setGymTransition(null);
    }, 450);
  }, []);

  const exitCourtyard = useCallback(() => {
    soundEngine.playEquip();
    stopSpeaking();
    setCourtyardStreetSpawn(false);
    setCourtyardOriginBuilding('school');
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

  const enterLibrary = useCallback((fromCampus = false) => {
    soundEngine.playEquip();
    stopSpeaking();
    libraryReturnToCampusRef.current = fromCampus;
    setActiveModal({ type: 'none' });
    setNearbyZone(null);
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
      setInCafeteria(false);
      setCafeteriaPrompt(null);
      setCurrentFloor(1);
      setInLibrary(true);
      setGymTransition(null);
    }, 450);
  }, []);

  const exitLibrary = useCallback(() => {
    soundEngine.playEquip();
    stopSpeaking();
    setActiveModal({ type: 'none' });
    const returnToCampus = libraryReturnToCampusRef.current;
    libraryReturnToCampusRef.current = false;
    setGymTransition(
      returnToCampus ? 'Maktab hovlisiga chiqilmoqda...' : 'Maktab koridoriga chiqilmoqda...'
    );
    window.setTimeout(() => {
      setInLibrary(false);
      setLibraryPrompt(null);
      setCurrentFloor(1);
      if (returnToCampus) {
        setCourtyardStreetSpawn(false);
        setCourtyardOriginBuilding('library');
        setInCourtyard(true);
      }
      setGymTransition(null);
    }, 450);
  }, []);

  const enterCafeteria = useCallback((fromCampus = false) => {
    soundEngine.playEquip();
    stopSpeaking();
    cafeteriaReturnToCampusRef.current = fromCampus;
    setActiveModal({ type: 'none' });
    setNearbyZone(null);
    setNearbyInactiveZone(null);
    setNearbyComingSoon(null);
    setNearbyPosterSubject(null);
    setActiveInspectPoster(null);
    setTeacherGreetingPrompt(null);
    setTrashPrompt(null);
    setBookHuntActive(false);
    setGymTransition('Maktab oshxonasiga kirilmoqda...');
    window.setTimeout(() => {
      setInGym(false);
      setGymLockerOpen(false);
      setInCourtyard(false);
      setCourtyardTraffic(null);
      setInLibrary(false);
      setLibraryPrompt(null);
      setCurrentFloor(1);
      setInCafeteria(true);
      setGymTransition(null);
    }, 450);
  }, []);

  const exitCafeteria = useCallback(() => {
    soundEngine.playEquip();
    stopSpeaking();
    setActiveModal({ type: 'none' });
    const returnToCampus = cafeteriaReturnToCampusRef.current;
    cafeteriaReturnToCampusRef.current = false;
    setGymTransition(
      returnToCampus ? 'Maktab hovlisiga chiqilmoqda...' : 'Maktab koridoriga chiqilmoqda...'
    );
    window.setTimeout(() => {
      setInCafeteria(false);
      setCafeteriaPrompt(null);
      setCurrentFloor(1);
      if (returnToCampus) {
        setCourtyardStreetSpawn(false);
        setCourtyardOriginBuilding('cafeteria');
        setInCourtyard(true);
      }
      setGymTransition(null);
    }, 450);
  }, []);

  const handleEnterCampusBuilding = useCallback(
    (building: CampusBuildingId) => {
      if (building === 'school') {
        exitCourtyard();
      } else if (building === 'gym') {
        enterGym(false, true);
      } else if (building === 'library') {
        enterLibrary(true);
      } else if (building === 'cafeteria') {
        enterCafeteria(true);
      }
    },
    [exitCourtyard, enterGym, enterLibrary, enterCafeteria]
  );

  const handleStartNextDay = useCallback(() => {
    const todayKey = getLocalDateKey();
    const nextDay = Math.max(1, profile.gameDay ?? 1) + 1;
    const mandatoryDone = (profile.dayLessonsCompleted || 0) >= MANDATORY_LESSONS_PER_DAY;
    const recommendedDone =
      Array.isArray(profile.dailyQuests) &&
      profile.dailyQuests.length > 0 &&
      profile.dailyQuests.every((q) => q.progress >= q.target);
    const perfectDayBonusAlreadyClaimed = profile.perfectDayBonusDate === todayKey;
    const penaltyApplied = !mandatoryDone;
    const perfectBonusAwarded = mandatoryDone && recommendedDone && !perfectDayBonusAlreadyClaimed;

    soundEngine.playEquip();
    stopSpeaking();
    setActiveModal({ type: 'none' });
    setDayStats({ lessons: 0, coins: 0, xp: 0 });
    setProfile((prev) => {
      const prevMandatoryDone = (prev.dayLessonsCompleted || 0) >= MANDATORY_LESSONS_PER_DAY;
      const prevRecommendedDone =
        Array.isArray(prev.dailyQuests) &&
        prev.dailyQuests.length > 0 &&
        prev.dailyQuests.every((q) => q.progress >= q.target);
      const canAwardPerfect =
        prevMandatoryDone && prevRecommendedDone && prev.perfectDayBonusDate !== todayKey;
      const deltaCoins = (!prevMandatoryDone ? -15 : 0) + (canAwardPerfect ? 25 : 0);
      const updated: PlayerProfile = {
        ...prev,
        coins: Math.max(0, prev.coins + deltaCoins),
        gameDay: Math.max(1, prev.gameDay ?? 1) + 1,
        dayLessonsCompleted: 0,
        needsCrosswalkEntry: true,
        ...(canAwardPerfect ? { perfectDayBonusDate: todayKey } : {}),
      };
      saveProfile(updated);
      return updated;
    });
    setNearbyZone(null);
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
      setInCafeteria(false);
      setCafeteriaPrompt(null);
      gymReturnToCampusRef.current = false;
      libraryReturnToCampusRef.current = false;
      cafeteriaReturnToCampusRef.current = false;
      setCourtyardOriginBuilding('school');
      setCurrentFloor(1);
      setCourtyardStreetSpawn(true);
      setInCourtyard(true);
      setCourtyardSpawnToken((t) => t + 1);
      setGymTransition(null);
      if (penaltyApplied) {
        soundEngine.playGreetingWarning();
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: -15,
          title: `-15 tanga · ${nextDay}-o'quv kuni boshlandi`,
          subtitle: "Kecha 3 ta majburiy dars bajarilmagani uchun jarima yozildi.",
        });
      } else if (perfectBonusAwarded) {
        soundEngine.playLessonComplete();
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 25,
          title: profile.onboardingCompleted
            ? `+25 tanga · 🌟 ${nextDay}-kun boshlandi!`
            : `+25 tanga · 🌟 Namunali Kun Bonusi! ${nextDay}-kun boshlandi`,
          subtitle: profile.onboardingCompleted ? '' : "Yashil chiroqda o'tib maktabga kiring!",
        });
      } else {
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 0,
          title: profile.onboardingCompleted
            ? `🌅 ${nextDay}-kun boshlandi!`
            : `🌅 Xayrli tong! ${nextDay}-o'quv kuni boshlandi.`,
          subtitle: profile.onboardingCompleted ? '' : "Yashil chiroqda o'tib maktabga kiring!",
        });
      }
    }, 450);
  }, [
    profile.dailyQuests,
    profile.dayLessonsCompleted,
    profile.gameDay,
    profile.onboardingCompleted,
    profile.perfectDayBonusDate,
    showEthicsToast,
  ]);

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
        enterCourtyard('school');
      } else if (zone === 'exit_courtyard') {
        exitCourtyard();
      } else if (zone === 'library') {
        enterLibrary(false);
      } else if (zone === 'exit_library') {
        exitLibrary();
      } else if (zone === 'exit_cafeteria') {
        exitCafeteria();
      } else if (zone in SUBJECT_META) {
        soundEngine.playEquip();
        setActiveModal({ type: 'lesson', subject: zone as SubjectId });
      }
    },
    [enterGym, exitGym, enterCourtyard, exitCourtyard, enterLibrary, exitLibrary, exitCafeteria]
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
      setNearbyZone(null);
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

  const clearCrosswalkEntryIfNeeded = useCallback(() => {
    setProfile((prev) => {
      if (!prev.needsCrosswalkEntry) return prev;
      const updated: PlayerProfile = { ...prev, needsCrosswalkEntry: false };
      saveProfile(updated);
      return updated;
    });
  }, []);

  const handleXaritaSelect = useCallback(
    (dest: XaritaDestination) => {
      if (dest.kind === 'courtyard') {
        if (inCourtyard) {
          closeModalAndNudge();
          return;
        }
        const origin: CampusBuildingId = inGym
          ? 'gym'
          : inLibrary
          ? 'library'
          : inCafeteria
          ? 'cafeteria'
          : 'school';
        enterCourtyard(origin);
        return;
      }

      if (dest.kind === 'gym') {
        if (inGym) {
          closeModalAndNudge();
          return;
        }
        clearCrosswalkEntryIfNeeded();
        enterGym(false, inCourtyard);
        return;
      }

      if (dest.kind === 'library') {
        if (inLibrary) {
          closeModalAndNudge();
          return;
        }
        clearCrosswalkEntryIfNeeded();
        enterLibrary(inCourtyard);
        return;
      }

      if (dest.kind === 'cafeteria') {
        if (inCafeteria) {
          closeModalAndNudge();
          return;
        }
        clearCrosswalkEntryIfNeeded();
        enterCafeteria(inCourtyard);
        return;
      }

      // Main School floor 1, 2, or 3
      const inMainSchool = !inGym && !inCourtyard && !inLibrary && !inCafeteria;
      if (inMainSchool) {
        handleSelectFloor(dest.floor);
        return;
      }

      soundEngine.playEquip();
      stopSpeaking();
      setActiveModal({ type: 'none' });
      setNearbyZone(null);
      setNearbyInactiveZone(null);
      setNearbyComingSoon(null);
      setNearbyPosterSubject(null);
      setActiveInspectPoster(null);
      setTeacherGreetingPrompt(null);
      setTrashPrompt(null);
      setBookHuntActive(false);
      clearCrosswalkEntryIfNeeded();
      setCourtyardStreetSpawn(false);
      setCourtyardOriginBuilding('school');
      gymReturnToCampusRef.current = false;
      libraryReturnToCampusRef.current = false;
      cafeteriaReturnToCampusRef.current = false;
      setGymLockerOpen(false);
      setGymConfettiActive(false);
      setGymFreeMode(false);

      const shouldTeleportToHub =
        (inGym && dest.floor !== 2) ||
        ((inCourtyard || inLibrary || inCafeteria) && dest.floor !== 1);

      setGymTransition(`Asosiy Maktab · ${dest.floor}-qavatga kirilmoqda...`);
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];

      const timer = window.setTimeout(() => {
        setInGym(false);
        setGymWearEquipped(false);
        setGymSnapshot(null);
        gymPrevCompletedRef.current = false;
        setInCourtyard(false);
        setCourtyardTraffic(null);
        setInLibrary(false);
        setLibraryPrompt(null);
        setInCafeteria(false);
        setCafeteriaPrompt(null);
        setCurrentFloor(dest.floor);
        if (shouldTeleportToHub) {
          setElevatorTeleportToken((t) => t + 1);
        }
        setGymTransition(null);
      }, 450);

      transitionTimersRef.current = [timer];
    },
    [
      inCourtyard,
      inGym,
      inLibrary,
      inCafeteria,
      closeModalAndNudge,
      enterCourtyard,
      enterGym,
      enterLibrary,
      enterCafeteria,
      clearCrosswalkEntryIfNeeded,
      handleSelectFloor,
    ]
  );

  const handleTriggerEmote = useCallback(
    (
      emote: AvatarEmote,
      durationSec = 2.8,
      playVictoryFanfare = false,
      silentSound = false
    ) => {
      setStandUpToken((t) => t + 1);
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

  const handleTriggerCafeteriaAction = useCallback(() => {
    if (isPaused || !inCafeteria) return;
    setCafeteriaActionToken((t) => t + 1);
  }, [isPaused, inCafeteria]);

  const handleSeatAction = useCallback(() => {
    if (isPaused) return;
    setSeatActionToken((t) => t + 1);
  }, [isPaused]);

  const handleStandUp = useCallback(() => {
    setStandUpToken((t) => t + 1);
  }, []);

  const handleSeatStateChange = useCallback(
    (state: { nearbySeat: SeatAnchor | null; activeSeat: SeatAnchor | null }) => {
      setNearbySeat(state.nearbySeat);
      setActiveSeat(state.activeSeat);
    },
    []
  );

  // Press 'E' keyboard shortcut for 3D Gym, seating, courtyard svetofor, Kutubxona, Oshxona, Ustoz salom, trash, book pickup, Wall Poster, or entering a nearby zone
  useEffect(() => {
    const canRequestTraffic = Boolean(
      inCourtyard && courtyardTraffic?.nearRequestPost && courtyardTraffic?.canRequestGreen
    );
    const canLibraryPriorityAction = Boolean(
      inLibrary && (libraryPrompt?.kind === 'return_shelf' || libraryPrompt?.kind === 'pickup_book')
    );
    const canLibraryAction = Boolean(inLibrary && libraryPrompt?.kind);
    const canCafeteriaAction = Boolean(inCafeteria && cafeteriaPrompt?.kind);
    if (
      screen !== 'school' ||
      isPaused ||
      (!inGym &&
        !activeSeat &&
        !nearbySeat &&
        !canRequestTraffic &&
        !canLibraryAction &&
        !canCafeteriaAction &&
        !activeInspectPoster &&
        !teacherGreetingPrompt &&
        !canTriggerTrashAction &&
        !canCollectBook &&
        !nearbyPosterSubject &&
        !nearbyZone &&
        !nearbyInactiveZone)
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

      if (e.code !== 'KeyE' || e.repeat) return;
      e.preventDefault();
      if (activeInspectPoster) {
        soundEngine.playEquip();
        handleCloseInspectPoster();
      } else if (inGym) {
        setGymActionToken((t) => t + 1);
      } else if (activeSeat) {
        handleSeatAction();
      } else if (canLibraryPriorityAction) {
        handleTriggerLibraryAction();
      } else if (canCafeteriaAction) {
        handleTriggerCafeteriaAction();
      } else if (canRequestTraffic) {
        handleRequestCourtyardGreen();
      } else if (teacherGreetingPrompt) {
        handleGreetTeacher();
      } else if (canTriggerTrashAction) {
        handlePickupTrash();
      } else if (canCollectBook) {
        handleCollectBook();
      } else if (nearbySeat) {
        handleSeatAction();
      } else if (canLibraryAction) {
        handleTriggerLibraryAction();
      } else if (nearbyPosterSubject) {
        handleOpenInspectPoster(nearbyPosterSubject);
      } else if (nearbyZone) {
        handleEnterZone(nearbyZone.id);
      } else if (nearbyInactiveZone) {
        handleEnterZone(nearbyInactiveZone);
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
    inCafeteria,
    activeSeat,
    nearbySeat,
    libraryPrompt,
    cafeteriaPrompt,
    courtyardTraffic,
    activeInspectPoster,
    teacherGreetingPrompt,
    canTriggerTrashAction,
    canCollectBook,
    nearbyPosterSubject,
    nearbyZone,
    nearbyInactiveZone,
    handleSeatAction,
    handleTriggerLibraryAction,
    handleTriggerCafeteriaAction,
    handleRequestCourtyardGreen,
    handleGreetTeacher,
    handlePickupTrash,
    handleCollectBook,
    handleOpenInspectPoster,
    handleCloseInspectPoster,
    handleEnterZone,
  ]);

  const handleCompleteLibraryStory = useCallback(
    (story: LibraryStory): { firstTime: boolean } => {
      const alreadyRead = profile.readStoryIds?.includes(story.id) ?? false;
      if (alreadyRead) {
        return { firstTime: false };
      }
      addDayStats({ coins: 20, xp: 20 });
      setProfile((prev) => {
        if (prev.readStoryIds?.includes(story.id)) return prev;
        const { updated } = grantProfileReward(prev, {
          coins: 20,
          xp: 20,
          readStoryId: story.id,
        });
        saveProfile(updated);
        return updated;
      });
      showEthicsToast({
        kind: 'reward',
        deltaCoins: 20,
        deltaXp: 20,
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
      const { updated } = grantProfileReward(prev, { coins: 15, xp: 15 });
      saveProfile(updated);
      return updated;
    });
    showEthicsToast({
      kind: 'reward',
      deltaCoins: 15,
      deltaXp: 15,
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
        const updated = applyEtiquettePenalty(prev, 3);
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
      const { updated } = grantProfileReward(prev, { coins: 10, xp: 10 });
      saveProfile(updated);
      return updated;
    });
    showEthicsToast({
      kind: 'reward',
      deltaCoins: 10,
      deltaXp: 10,
      title: "+10 tanga · +10 XP · Yo'l qoidasi bilimdoni!",
      subtitle: "Yashil chiroqda zebra chizig'idan to'g'ri o'tdingiz!",
    });
  }, [addDayStats, showEthicsToast]);

  const handleCrosswalkPenalty = useCallback(
    (
      reason: 'red_light' | 'jaywalking' = 'red_light',
      amount = 5,
      violationCount = 1
    ) => {
      const fine = Math.max(0, Math.round(amount));
      const todayKey = getLocalDateKey();
      const safeViolations = Math.max(0, Math.floor(violationCount));
      setProfile((prev) => {
        const penalized = applyEtiquettePenalty(prev, fine);
        const updated: PlayerProfile = {
          ...penalized,
          roadViolations: safeViolations,
          roadViolationsDate: todayKey,
        };
        saveProfile(updated);
        return updated;
      });
      if (violationCount > 5 || fine >= 10) {
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: -fine,
          title: `-${fine} tanga · Takroriy qoidabuzarlik! Darhol trotuarga chiqing!`,
          subtitle:
            reason === 'jaywalking'
              ? "Yo'lning belgilanmagan qismida qolish juda xavfli."
              : "Qizil chiroqda yo'lda qolish mumkin emas!",
        });
      } else {
        showEthicsToast({
          kind: 'penalty',
          deltaCoins: -fine,
          title: `-${fine} tanga · Yo'l harakati qoidasini buzdingiz!`,
          subtitle:
            reason === 'jaywalking'
              ? "Faqat piyodalar o'tish yo'lagidan (zebradan) o'ting."
              : "Svetofor yashil chirog'ini kuting va zebra chizig'idan o'ting.",
        });
      }
    },
    [showEthicsToast]
  );

  const handleLawnPenalty = useCallback(() => {
    setProfile((prev) => {
      const updated = applyEtiquettePenalty(prev, 3);
      saveProfile(updated);
      return updated;
    });
    showEthicsToast({
      kind: 'penalty',
      deltaCoins: -3,
      title: "🌿 -3 tanga · Maysa va gullarni bosmang! Yo'lakdan yuring.",
      subtitle: "Maktab hovlisidagi maysazor va gullarni asrang.",
    });
  }, [showEthicsToast]);

  const handleTeacherGreetingOutcome = useCallback(
    (outcome: TeacherGreetingOutcome) => {
      if (outcome.kind === 'reward') {
        handleTriggerEmote('salom', 2.8, false, true);
        soundEngine.playGreetingReward();
        addDayStats({ coins: 10, xp: 10 });
        let completedQuestTitle: string | null = null;
        setProfile((prev) => {
          const res = grantProfileReward(prev, {
            coins: 10,
            xp: 10,
            statDeltas: { greetingsGiven: 1 },
            questIds: ['daily_greet'],
          });
          completedQuestTitle = res.completedQuestTitle;
          saveProfile(res.updated);
          return res.updated;
        });
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 10,
          deltaXp: 10,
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
          const updated = applyEtiquettePenalty(prev, 5);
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
      let triggeredEvening = false;
      const baseXp = subject === 'pe' ? 40 : 35;
      const { finalCoins, gainedXp } = applyFoodBuffMultipliers(earnedCoins, baseXp, activeBuff);
      addDayStats({ lessons: 1, coins: finalCoins, xp: gainedXp });
      const safeTotal = Math.max(1, Math.floor(totalSteps));
      const safeCorrect = Math.max(0, Math.min(safeTotal, Math.floor(correctSteps)));

      setProfile((prev) => {
        const prevDayLessons = prev.dayLessonsCompleted || 0;
        const prevSubjStat = prev.subjectStats?.[subject] ?? {
          completed: prev.subjectCompletions[subject] || 0,
          correct: 0,
          totalQuestions: 0,
        };
        const res = grantProfileReward(prev, {
          coins: finalCoins,
          xp: gainedXp,
          statDeltas: subject === 'pe' ? { sportCompleted: 1 } : undefined,
          questIds: subject === 'pe' ? ['daily_sport', 'daily_lesson'] : ['daily_lesson'],
          evaluateAwards: true,
          completedLessonsDelta: 1,
          subjectCompletions: {
            ...prev.subjectCompletions,
            [subject]: (prev.subjectCompletions[subject] || 0) + 1,
          },
          subjectStats: {
            ...prev.subjectStats,
            [subject]: {
              completed: prevSubjStat.completed + 1,
              correct: prevSubjStat.correct + safeCorrect,
              totalQuestions: prevSubjStat.totalQuestions + safeTotal,
            },
          },
          lessonHistory: {
            lessons: 1,
            correct: safeCorrect,
            wrong: Math.max(0, safeTotal - safeCorrect),
          },
        });
        if (prevDayLessons < MANDATORY_LESSONS_PER_DAY && (res.updated.dayLessonsCompleted || 0) >= MANDATORY_LESSONS_PER_DAY) {
          triggeredEvening = true;
        }
        if (res.completedQuestTitle) {
          completedQuestTitle = res.completedQuestTitle;
        }
        saveProfile(res.updated);
        return res.updated;
      });

      if (triggeredEvening) {
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 0,
          title: '🌇 Quyosh botib, iliq shom tushdi!',
          subtitle: '3 ta majburiy dars bajarildi. Endi uyga qaytishingiz ham mumkin.',
        });
      }

      if (completedQuestTitle) {
        showGamificationToast({
          title: 'Kunlik vazifa bajarildi! Mukofotni oling',
          subtitle: completedQuestTitle,
          tone: 'quest',
        });
      }
    },
    [activeBuff, addDayStats, showEthicsToast, showGamificationToast]
  );

  const handleLockerAttemptSchoolUniform = useCallback(() => {
    soundEngine.playGreetingWarning();
    setProfile((prev) => {
      const updated = applyEtiquettePenalty(prev, 5);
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
      const { updated } = grantProfileReward(prev, { coins: 10, syncDaily: false });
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
        const { updated } = grantProfileReward(synced, {
          syncDaily: false,
          coins: earnedCoins,
          xp: earnedXp,
          breakGameClaim: { gameId: 'blitz', nowMs },
        });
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
        const { updated } = grantProfileReward(synced, {
          syncDaily: false,
          coins: earnedCoins,
          xp: earnedXp,
          breakGameClaim: { gameId: 'memory', nowMs },
        });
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
        const { updated } = grantProfileReward(synced, {
          syncDaily: false,
          coins: earnedCoins,
          xp: earnedXp,
          breakGameClaim: { gameId: 'bookHunt', nowMs },
        });
        saveProfile(updated);
        return updated;
      });

      showEthicsToast({
        kind: 'reward',
        deltaCoins: earnedCoins,
        deltaXp: earnedXp > 0 ? earnedXp : undefined,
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
          const nextBreakBase = {
            ...curBreak,
            gymBestBallScore: nextBestBall,
            gymShashkaWins: nextShashkaWins,
          };
          if (latestStatus.canEarnReward) {
            const { updated } = grantProfileReward(synced, {
              syncDaily: false,
              coins: 20,
              xp: 15,
              breakGameClaim: {
                gameId: 'gymFree',
                nowMs,
                baseBreakState: nextBreakBase,
              },
            });
            saveProfile(updated);
            return updated;
          }

          const updated: PlayerProfile = {
            ...synced,
            breakGameState: nextBreakBase,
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
            deltaXp: 15,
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
          const { updated } = grantProfileReward(prev, {
            syncDaily: false,
            coins: 10,
            xp: 10,
            statDeltas: { trashCollected: 1 },
          });
          saveProfile(updated);
          return updated;
        });
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 10,
          deltaXp: 10,
          title: '+10 tanga · +10 XP · Ozodalik uchun!',
          subtitle: `${outcome.trashLabel} axlat qutisiga tashlandi!`,
        });
      } else {
        soundEngine.playGreetingWarning();
        setProfile((prev) => {
          const updated = applyEtiquettePenalty(prev, 3);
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

    const evalRes = evaluateLessonPerformance(finishedSubject, correctCount, totalRounds);
    const { finalCoins, gainedXp } = applyFoodBuffMultipliers(
      earnedCoins,
      evalRes.baseXp,
      activeBuff
    );
    addDayStats({ lessons: 1, coins: finalCoins, xp: gainedXp });

    let completedQuestTitle: string | null = null;
    let triggeredEvening = false;
    setProfile((prev) => {
      const prevDayLessons = prev.dayLessonsCompleted || 0;
      const prevSubjStat = prev.subjectStats?.[finishedSubject] ?? {
        completed: prev.subjectCompletions[finishedSubject] || 0,
        correct: 0,
        totalQuestions: 0,
      };
      const res = grantProfileReward(prev, {
        coins: finalCoins,
        xp: gainedXp,
        statDeltas: {
          mathCompleted: evalRes.countsForMath ? 1 : 0,
          languageCompleted: evalRes.countsForLanguage ? 1 : 0,
          sportCompleted: evalRes.countsForSport ? 1 : 0,
        },
        questIds: ['daily_lesson'],
        evaluateAwards: true,
        completedLessonsDelta: 1,
        subjectCompletions: {
          ...prev.subjectCompletions,
          [finishedSubject]: (prev.subjectCompletions[finishedSubject] || 0) + 1,
        },
        subjectStats: {
          ...prev.subjectStats,
          [finishedSubject]: {
            completed: prevSubjStat.completed + 1,
            correct: prevSubjStat.correct + evalRes.safeCorrect,
            totalQuestions: prevSubjStat.totalQuestions + evalRes.safeTotal,
          },
        },
        activeSubjectIndex: finishedWasActive
          ? (prev.activeSubjectIndex + 1) % getSubjectOrderForGrade(prev.grade).length
          : prev.activeSubjectIndex,
        lessonHistory: {
          lessons: 1,
          correct: evalRes.safeCorrect,
          wrong: Math.max(0, evalRes.safeTotal - evalRes.safeCorrect),
        },
      });
      if (prevDayLessons < MANDATORY_LESSONS_PER_DAY && (res.updated.dayLessonsCompleted || 0) >= MANDATORY_LESSONS_PER_DAY) {
        triggeredEvening = true;
      }
      completedQuestTitle = res.completedQuestTitle;
      saveProfile(res.updated);
      return res.updated;
    });

    if (triggeredEvening) {
      showEthicsToast({
        kind: 'reward',
        deltaCoins: 0,
        title: '🌇 Quyosh botib, iliq shom tushdi!',
        subtitle: '3 ta majburiy dars bajarildi. Endi uyga qaytishingiz ham mumkin.',
      });
    }

    if (completedQuestTitle) {
      showGamificationToast({
        title: 'Kunlik vazifa bajarildi! Mukofotni oling',
        subtitle: completedQuestTitle,
        tone: 'quest',
      });
    }

    closeModalAndNudge();

    // Celebrate in the 3D corridor after closing the modal on excellent / high scores
    if (evalRes.isPerfect || evalRes.isGreat) {
      if (victoryEmoteTimerRef.current !== null) {
        window.clearTimeout(victoryEmoteTimerRef.current);
      }
      victoryEmoteTimerRef.current = window.setTimeout(() => {
        handleTriggerEmote(
          evalRes.isPerfect ? 'quvonch' : 'qarsak',
          evalRes.isPerfect ? 3.0 : 2.8,
          true
        );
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
        const { updated } = grantProfileReward(synced, {
          syncDaily: false,
          coins: targetQuest.rewardCoins,
          xp: targetQuest.rewardXp,
          claimedQuestId: questId,
        });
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
      const { updated } = grantProfileReward(synced, {
        syncDaily: false,
        coins: gift.coins,
        xp: gift.xp,
        streakBonusClaimDate: todayStr,
      });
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
      const { updated } = grantProfileReward(prev, { coins: 5, xp: 5 });
      saveProfile(updated);
      return updated;
    });
    showEthicsToast({
      kind: 'reward',
      deltaCoins: 5,
      deltaXp: 5,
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
    shirtColor: string,
    showRobotCompanion?: boolean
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
      ...(typeof showRobotCompanion === 'boolean' ? { showRobotCompanion } : {}),
    }));
  };

  // Real-time 3-hour daily playtime tracker (runs 1s tick while visible in school, persists every 15s & on unmount)
  const flushPlaytimeToStorage = useCallback(() => {
    const cur = profileRef.current;
    if (!cur || cur.name.trim().length < 2) return;
    const todayKey = getLocalDateKey();
    const clampedSec =
      livePlaytimeDateRef.current === todayKey
        ? Math.min(DAILY_PLAYTIME_LIMIT_SEC, Math.max(0, livePlaytimeSecRef.current))
        : 0;
    const updated: PlayerProfile = {
      ...cur,
      playtimeDate: todayKey,
      playtimeSecondsToday: clampedSec,
    };
    saveProfile(updated);
  }, []);

  useEffect(() => {
    if (screen !== 'school') return;

    const intervalId = window.setInterval(() => {
      const now = new Date();
      const todayKey = getLocalDateKey(now);

      if (todayKey !== livePlaytimeDateRef.current) {
        livePlaytimeDateRef.current = todayKey;
        livePlaytimeSecRef.current = 0;
        warned15MinDateRef.current = null;
        setLivePlaytimeSec(0);
        setProfile((prev) => {
          const synced = syncProfileDailyState(prev, now);
          const updated: PlayerProfile = {
            ...synced,
            playtimeDate: todayKey,
            playtimeSecondsToday: 0,
          };
          saveProfile(updated);
          return updated;
        });
        return;
      }

      if (livePlaytimeSecRef.current >= DAILY_PLAYTIME_LIMIT_SEC) {
        setMidnightCountdownSec(getSecondsUntilLocalMidnight(now));
        return;
      }

      if (document.visibilityState !== 'visible') {
        return;
      }

      const nextSec = Math.min(DAILY_PLAYTIME_LIMIT_SEC, livePlaytimeSecRef.current + 1);
      livePlaytimeSecRef.current = nextSec;
      setLivePlaytimeSec(nextSec);

      const remaining = DAILY_PLAYTIME_LIMIT_SEC - nextSec;
      if (remaining > 0 && remaining <= 900 && warned15MinDateRef.current !== todayKey) {
        warned15MinDateRef.current = todayKey;
        soundEngine.playEquip();
        showEthicsToast({
          kind: 'reward',
          deltaCoins: 0,
          title: "⏳ Bugungi 3 soatlik o'yin vaqtingizdan 15 daqiqa qoldi!",
          subtitle: "Qolgan vaqtdan unumli foydalaning.",
        });
      }

      if (nextSec >= DAILY_PLAYTIME_LIMIT_SEC) {
        stopSpeaking();
        setMidnightCountdownSec(getSecondsUntilLocalMidnight(now));
        setProfile((prev) => {
          const updated: PlayerProfile = {
            ...prev,
            playtimeDate: todayKey,
            playtimeSecondsToday: DAILY_PLAYTIME_LIMIT_SEC,
          };
          saveProfile(updated);
          return updated;
        });
      } else if (nextSec % 15 === 0) {
        setProfile((prev) => {
          const updated: PlayerProfile = {
            ...prev,
            playtimeDate: todayKey,
            playtimeSecondsToday: nextSec,
          };
          saveProfile(updated);
          return updated;
        });
      }
    }, 1000);

    const handleVisibilityOrUnload = () => {
      if (document.visibilityState === 'hidden') {
        flushPlaytimeToStorage();
      }
    };

    window.addEventListener('beforeunload', flushPlaytimeToStorage);
    document.addEventListener('visibilitychange', handleVisibilityOrUnload);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('beforeunload', flushPlaytimeToStorage);
      document.removeEventListener('visibilitychange', handleVisibilityOrUnload);
      flushPlaytimeToStorage();
    };
  }, [screen, flushPlaytimeToStorage, showEthicsToast]);

  const handleBackToStart = useCallback(() => {
    flushPlaytimeToStorage();
    setActiveModal({ type: 'none' });
    stopSpeaking();
    setInGym(false);
    setInCourtyard(false);
    setInLibrary(false);
    setLibraryPrompt(null);
    setInCafeteria(false);
    setCafeteriaPrompt(null);
    gymReturnToCampusRef.current = false;
    libraryReturnToCampusRef.current = false;
    cafeteriaReturnToCampusRef.current = false;
    setCourtyardOriginBuilding('school');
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
  }, [flushPlaytimeToStorage]);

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
          inCafeteria={inCafeteria}
          courtyardSpawnAtStreetSide={courtyardStreetSpawn}
          courtyardSpawnOrigin={courtyardOriginBuilding}
          courtyardSpawnToken={courtyardSpawnToken}
          courtyardActionToken={courtyardActionToken}
          needsCrosswalkEntry={Boolean(profile.needsCrosswalkEntry)}
          initialRoadViolations={
            profile.roadViolationsDate === getLocalDateKey() ? (profile.roadViolations ?? 0) : 0
          }
          dayTimePhase={dayTimePhase}
          hasRobotCompanion={hasRobotCompanion}
          libraryActionToken={libraryActionToken}
          cafeteriaActionToken={cafeteriaActionToken}
          gymWearEquipped={gymWearEquipped}
          gymFreeMode={gymFreeMode}
          activePeLessonIndex={activePeLessonIndex}
          gymActionToken={gymActionToken}
          gymSpaceToken={gymSpaceToken}
          seatActionToken={seatActionToken}
          standUpToken={standUpToken}
          isPhotoMode={isPhotoMode}
          photoPose={photoPose}
          photoSpot={photoSpot}
          photoCaptureRef={photoCaptureRef}
          leaderboardRows={leaderboardRows}
          isPaused={isPaused}
          suspendRender={suspendMainRender}
          graphicsQuality={graphicsQuality}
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
          onEnterCampusBuilding={handleEnterCampusBuilding}
          onNearbyZoneChange={setNearbyZone}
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
          onLawnPenalty={handleLawnPenalty}
          onLibraryPromptChange={setLibraryPrompt}
          onLibraryOpenBookReader={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'library_books' });
          }}
          onLibraryShelveComplete={handleLibraryShelveComplete}
          onLibraryQuietViolation={handleLibraryQuietViolation}
          onCafeteriaPromptChange={setCafeteriaPrompt}
          onCafeteriaOpenMenu={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'cafeteria' });
          }}
          speedMultiplier={getLiveFoodBuff(activeBuff)?.speedMultiplier ?? 1}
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
          onSeatStateChange={handleSeatStateChange}
        />
      </Suspense>

      {/* Always-visible lightweight Game HUD, Pure 3D Gym HUD, OR Live 3D Photo Mode Overlay */}
      {isPhotoMode ? (
        <Suspense fallback={null}>
          <PhotoModeOverlay
            profile={profile}
            isSeated={activeSeat !== null}
            activeLocation={photoLocation}
            activePose={photoPose}
            captureRef={photoCaptureRef}
            onSelectLocation={(loc) => {
              soundEngine.playEquip();
              setPhotoLocation(loc);
              if (loc === 'current') return;
              if (loc === 'gate') {
                if (!inCourtyard) enterCourtyard('school');
                window.setTimeout(() => {
                  setPhotoSpot({ x: 0, z: 3.4, yaw: 0, token: Date.now() });
                }, inCourtyard ? 0 : 120);
                return;
              }
              if (loc === 'courtyard') {
                if (!inCourtyard) enterCourtyard('school');
                window.setTimeout(() => {
                  setPhotoSpot({ x: 0, z: -13.5, yaw: 0, token: Date.now() });
                }, inCourtyard ? 0 : 120);
                return;
              }
              if (loc === 'floor1') {
                handleXaritaSelect({ kind: 'school', floor: 1 });
                return;
              }
              if (loc === 'gym') {
                handleXaritaSelect({ kind: 'gym' });
                return;
              }
              if (loc === 'library') {
                handleXaritaSelect({ kind: 'library' });
                return;
              }
              if (loc === 'cafeteria') {
                handleXaritaSelect({ kind: 'cafeteria' });
              }
            }}
            onSelectPose={setPhotoPose}
            onAlbumUpdated={setAlbumCount}
            onExit={handleExitPhotoMode}
          />
        </Suspense>
      ) : inGym ? (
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
            onOpenXarita={() => {
              soundEngine.playEquip();
              setActiveModal({ type: 'xarita' });
            }}
            onOpenGuide={handleOpenGuide}
            onOpenPhotoStudio={handleOpenPhotoStudio}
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
          nearbyZone={isPaused ? null : nearbyZone}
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
          inCafeteria={inCafeteria}
          cafeteriaPrompt={isPaused ? null : cafeteriaPrompt}
          nearbySeat={isPaused ? null : nearbySeat}
          activeSeat={isPaused ? null : activeSeat}
          onSeatAction={handleSeatAction}
          onStandUp={handleStandUp}
          gameDay={Math.max(1, profile.gameDay ?? 1)}
          dayTimePhase={dayTimePhase}
          playtimeRemainingSec={Math.max(0, DAILY_PLAYTIME_LIMIT_SEC - livePlaytimeSec)}
          activeBuff={activeBuff}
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
          onOpenXarita={() => {
            soundEngine.playEquip();
            setStandUpToken((t) => t + 1);
            setActiveModal({ type: 'xarita' });
          }}
          onOpenGuide={handleOpenGuide}
          onOpenPhotoStudio={handleOpenPhotoStudio}
          onEnterZone={handleEnterZone}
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
          onRequestCourtyardGreen={handleRequestCourtyardGreen}
          onLibraryAction={handleTriggerLibraryAction}
          onOpenLibraryBooks={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'library_books' });
          }}
          onCafeteriaAction={handleTriggerCafeteriaAction}
          onOpenCafeteriaMenu={() => {
            soundEngine.playEquip();
            setActiveModal({ type: 'cafeteria' });
          }}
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

      {/* Confetti Celebration on completing a 3D PE lesson or Level-Up */}
      <ConfettiCanvas
        active={gymConfettiActive || levelUpConfetti || robotConfetti}
        zIndexClass="z-40"
      />

      {/* Roblox / Arcade Game Juice Overlay (Flying Coins, +XP Bursts, Red Flash, Level-Up Sunburst) */}
      <RewardJuiceOverlay ethicsFeedback={ethicsFeedback} levelUpInfo={levelUpBanner} />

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
          <AwardsModal
            profile={profile}
            onOpenCertificate={handleOpenCertificate}
            onClose={() => setActiveModal({ type: 'none' })}
          />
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
            livePlaytimeSec={livePlaytimeSec}
            onRestoreProfile={handleRestoreProfile}
            onOpenCertificate={handleOpenCertificate}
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
            graphicsQuality={graphicsQuality}
            onGraphicsQualityChange={setGraphicsQuality}
            onSave={handleSaveSettings}
            onRestoreProfile={handleRestoreProfile}
            onOpenParentReport={() => {
              soundEngine.playEquip();
              setActiveModal({ type: 'parent_report' });
            }}
            onBackToStart={handleBackToStart}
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
            dayLessonsCompleted={Math.max(0, profile.dayLessonsCompleted ?? 0)}
            allRecommendedCompleted={
              Array.isArray(profile.dailyQuests) &&
              profile.dailyQuests.length > 0 &&
              profile.dailyQuests.every((q) => q.progress >= q.target)
            }
            perfectDayBonusAlreadyClaimed={profile.perfectDayBonusDate === getLocalDateKey()}
            onStartNextDay={handleStartNextDay}
            onClose={() => setActiveModal({ type: 'none' })}
          />
        </Suspense>
      )}

      {/* Interactive School & Campus Map Modal */}
      {activeModal.type === 'xarita' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <XaritaModal
            currentFloor={currentFloor}
            inCourtyard={inCourtyard}
            inGym={inGym}
            inLibrary={inLibrary}
            inCafeteria={inCafeteria}
            grade={profile.grade}
            activeSubject={activeSubject}
            onSelectDestination={handleXaritaSelect}
            onOpenEndOfDay={() => {
              soundEngine.playEquip();
              setActiveModal({ type: 'end_of_day' });
            }}
            onClose={closeModalAndNudge}
          />
        </Suspense>
      )}

      {/* One-Time 3-Step Onboarding Guide (re-openable via ! button in top HUD) */}
      {activeModal.type === 'onboarding_guide' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <OnboardingGuideModal onConfirm={handleCompleteOnboarding} />
        </Suspense>
      )}

      {/* Foto Studiya Launcher (3D Foto · Faxriy Sertifikat · Maktab Albomi) */}
      {activeModal.type === 'photo_studio' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <PhotoStudioModal
            albumCount={albumCount}
            onStartPhotoMode={handleStartPhotoMode}
            onOpenCertificate={handleOpenCertificate}
            onOpenAlbum={handleOpenAlbum}
            onClose={closeModalAndNudge}
          />
        </Suspense>
      )}

      {/* 1200x800 Faxriy Sertifikat PNG Generator */}
      {activeModal.type === 'certificate' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <CertificateModal
            profile={profile}
            onAlbumUpdated={setAlbumCount}
            onClose={closeModalAndNudge}
          />
        </Suspense>
      )}

      {/* In-App Maktab Albomi (up to 6 saved photos) */}
      {activeModal.type === 'album' && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <AlbumModal
            profileId={profile.id || 'default'}
            onAlbumUpdated={setAlbumCount}
            onOpenPhotoStudio={handleStartPhotoMode}
            onClose={closeModalAndNudge}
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

      {/* Full-Screen 3-Hour Daily Playtime Limit Overlay */}
      {isPlaytimeLimitReached && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="playtime-limit-title"
          className="fixed inset-0 z-[85] bg-gradient-to-br from-indigo-950 via-slate-900 to-amber-950/95 flex items-center justify-center p-4 sm:p-6"
        >
          <div className="w-[min(520px,95vw)] bg-white rounded-3xl shadow-2xl border-2 border-amber-300 overflow-hidden text-center">
            <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-amber-700 px-6 py-6 text-white flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-200">
                <Moon className="w-8 h-8" />
              </div>
              <h2
                id="playtime-limit-title"
                className="font-display font-extrabold text-xl sm:text-2xl leading-tight"
              >
                🌙 Bugungi 3 soatlik o&apos;yin vaqti tugadi!
              </h2>
            </div>

            <div className="p-6 sm:p-7 space-y-5 bg-slate-50">
              <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed">
                Barakalla! Bugun juda ko&apos;p bilim oldingiz. Ko&apos;zingiz va miyangiz dam
                olishi uchun ertaga yana kutamiz!
              </p>

              <div className="rounded-2xl bg-white border border-indigo-200 p-4 shadow-xs space-y-1">
                <div className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Ertaga ochilishigacha:</span>
                </div>
                <div className="font-mono-num font-extrabold text-2xl sm:text-3xl text-indigo-900 tabular-nums">
                  {formatHhMmSs(midnightCountdownSec)}
                </div>
              </div>

              <button
                type="button"
                onClick={handleBackToStart}
                className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-indigo-700 hover:bg-indigo-800 active:bg-indigo-900 text-white font-display font-extrabold text-sm sm:text-base shadow-md transition-colors cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>Bosh ekranga qaytish</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
