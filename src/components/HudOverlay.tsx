import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Clock,
  Coins,
  DoorOpen,
  Droplets,
  Eye,
  Flame,
  Gamepad2,
  GraduationCap,
  Hand,
  Heart,
  LayoutGrid,
  Lock,
  Music,
  Recycle,
  Settings,
  ShoppingBag,
  Smile,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ActiveFoodBuff,
  AvatarEmote,
  BookHuntHudState,
  CafeteriaPromptState,
  CourtyardTrafficState,
  EthicsFeedbackToast,
  FloorNumber,
  LibraryPromptState,
  PlayerProfile,
  SeatAnchor,
  SubjectId,
  TeacherGreetingPrompt,
  TrashPickupPrompt,
  VirtualControlsState,
  WorldZone,
  ZoneId,
} from '../types';
import { SUBJECT_META } from '../data/curriculum';
import { SCHOOL_WALL_POSTERS } from '../data/wallPosters';
import { ALL_AWARDS } from '../data/awards';
import { formatCooldownMmSs } from '../data/breakGames';
import { getLevelProgress } from '../data/gamification';
import { DAILY_PLAYTIME_LIMIT_SEC, DEV_UNLIMITED_COINS } from '../utils/storage';
import { DAY_TIME_META, DayTimePhase } from '../utils/dayTime';
import { ArcadeFeedbackToast } from './ArcadeFeedbackToast';

function formatPlaytimeCompact(remainingSec: number): string {
  const safe = Math.max(0, Math.floor(remainingSec));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (hours > 0) return `${hours}s ${mins}d`;
  if (mins > 0) return `${mins}d`;
  return `${safe}s`;
}

const EMOTE_MENU_ITEMS: {
  id: AvatarEmote;
  icon: React.ReactNode;
  label: string;
  durationSec: number;
}[] = [
  { id: 'salom', icon: <Hand className="w-4 h-4 text-amber-600" />, label: 'Salom berish', durationSec: 2.75 },
  { id: 'qarsak', icon: <Heart className="w-4 h-4 text-rose-500" />, label: 'Qarsak chalish', durationSec: 2.8 },
  { id: 'quvonch', icon: <Sparkles className="w-4 h-4 text-sky-500" />, label: 'Quvonish', durationSec: 2.85 },
  { id: 'milliy_raqs', icon: <Music className="w-4 h-4 text-indigo-600" />, label: 'Milliy raqs', durationSec: 3.0 },
];

interface HudOverlayProps {
  profile: PlayerProfile;
  currentFloor: FloorNumber;
  activeSubject: SubjectId;
  muted: boolean;
  isPaused: boolean;
  activeEmote: AvatarEmote | null;
  nearbyZone?: WorldZone | null;
  nearbyInactiveZone: ZoneId | null;
  nearbyComingSoon: WorldZone | null;
  teacherGreetingPrompt: TeacherGreetingPrompt | null;
  trashPrompt: TrashPickupPrompt | null;
  ethicsFeedback: EthicsFeedbackToast | null;
  claimableQuestsCount: number;
  breakGamesReady: boolean;
  bookHuntState: BookHuntHudState;
  nearbyPosterSubject?: SubjectId | null;
  isInspectingPoster?: boolean;
  inCourtyard?: boolean;
  courtyardTraffic?: CourtyardTrafficState | null;
  inLibrary?: boolean;
  libraryPrompt?: LibraryPromptState | null;
  inCafeteria?: boolean;
  cafeteriaPrompt?: CafeteriaPromptState | null;
  nearbySeat?: SeatAnchor | null;
  activeSeat?: SeatAnchor | null;
  gameDay?: number;
  dayTimePhase?: DayTimePhase;
  playtimeRemainingSec?: number;
  activeBuff?: ActiveFoodBuff | null;
  virtualControlsRef: React.MutableRefObject<VirtualControlsState>;
  onToggleMute: () => void;
  onOpenSchedule: () => void;
  onOpenAwards: () => void;
  onOpenQuests: () => void;
  onOpenBreakGames: () => void;
  onOpenLeaderboard: () => void;
  onOpenShop: () => void;
  onOpenInspector: () => void;
  onOpenParentReport: () => void;
  onOpenSettings: () => void;
  onOpenXarita: () => void;
  onOpenGuide?: () => void;
  onOpenPhotoStudio?: () => void;
  onEnterZone?: (zone: ZoneId) => void;
  onEnterSpecificSubject: (subject: SubjectId) => void;
  onTriggerEmote: (emote: AvatarEmote, durationSec?: number) => void;
  onGreetTeacher: () => void;
  onPickupTrash: () => void;
  onCollectBook: () => void;
  onInspectPoster?: (subject: SubjectId) => void;
  onRequestCourtyardGreen?: () => void;
  onLibraryAction?: () => void;
  onOpenLibraryBooks?: () => void;
  onCafeteriaAction?: () => void;
  onOpenCafeteriaMenu?: () => void;
  onSeatAction?: () => void;
  onStandUp?: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  profile,
  currentFloor,
  activeSubject,
  muted,
  isPaused,
  activeEmote,
  nearbyZone = null,
  nearbyInactiveZone,
  nearbyComingSoon,
  teacherGreetingPrompt,
  trashPrompt,
  ethicsFeedback,
  claimableQuestsCount,
  breakGamesReady,
  bookHuntState,
  nearbyPosterSubject = null,
  isInspectingPoster = false,
  inCourtyard = false,
  courtyardTraffic = null,
  inLibrary = false,
  libraryPrompt = null,
  inCafeteria = false,
  cafeteriaPrompt = null,
  nearbySeat = null,
  activeSeat = null,
  gameDay = 1,
  dayTimePhase = 'day',
  playtimeRemainingSec = DAILY_PLAYTIME_LIMIT_SEC,
  activeBuff = null,
  virtualControlsRef,
  onToggleMute,
  onOpenSchedule,
  onOpenAwards,
  onOpenQuests,
  onOpenBreakGames,
  onOpenLeaderboard,
  onOpenShop,
  onOpenInspector,
  onOpenParentReport,
  onOpenSettings,
  onOpenXarita,
  onOpenGuide,
  onOpenPhotoStudio,
  onEnterZone,
  onEnterSpecificSubject,
  onTriggerEmote,
  onGreetTeacher,
  onPickupTrash,
  onCollectBook,
  onInspectPoster,
  onRequestCourtyardGreen,
  onLibraryAction,
  onOpenLibraryBooks,
  onCafeteriaAction,
  onOpenCafeteriaMenu,
  onSeatAction,
  onStandUp,
}) => {
  const [emotesOpen, setEmotesOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileHovered, setProfileHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [buffNowMs, setBuffNowMs] = useState(() => Date.now());
  const [coinBouncePulse, setCoinBouncePulse] = useState(false);
  const prevCoinsRef = useRef<number>(profile.coins);
  const lastBouncedToastIdRef = useRef<number | null>(null);
  const coinBounceTimerRef = useRef<number | null>(null);
  const coinArriveDelayTimerRef = useRef<number | null>(null);
  const emoteMenuRef = useRef<HTMLDivElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const profilePopoverRef = useRef<HTMLDivElement | null>(null);
  const quickMenuRef = useRef<HTMLDivElement | null>(null);
  const quickMenuDropdownRef = useRef<HTMLDivElement | null>(null);

  const triggerCoinPillPop = () => {
    setCoinBouncePulse(false);
    window.requestAnimationFrame(() => setCoinBouncePulse(true));
    if (coinBounceTimerRef.current !== null) window.clearTimeout(coinBounceTimerRef.current);
    coinBounceTimerRef.current = window.setTimeout(() => {
      setCoinBouncePulse(false);
      coinBounceTimerRef.current = null;
    }, 450);
  };

  useEffect(() => {
    return () => {
      if (coinBounceTimerRef.current !== null) window.clearTimeout(coinBounceTimerRef.current);
      if (coinArriveDelayTimerRef.current !== null) window.clearTimeout(coinArriveDelayTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const coinsIncreased = profile.coins > prevCoinsRef.current;
    prevCoinsRef.current = profile.coins;

    if (
      ethicsFeedback &&
      ethicsFeedback.kind === 'reward' &&
      ethicsFeedback.deltaCoins > 0 &&
      lastBouncedToastIdRef.current !== ethicsFeedback.id
    ) {
      lastBouncedToastIdRef.current = ethicsFeedback.id;
      if (coinArriveDelayTimerRef.current !== null) {
        window.clearTimeout(coinArriveDelayTimerRef.current);
      }
      coinArriveDelayTimerRef.current = window.setTimeout(() => {
        triggerCoinPillPop();
        coinArriveDelayTimerRef.current = null;
      }, 820);
      return;
    }

    if (coinsIncreased) {
      triggerCoinPillPop();
    }
  }, [ethicsFeedback, profile.coins]);

  useEffect(() => {
    if (!activeBuff) return;
    setBuffNowMs(Date.now());
    const id = window.setInterval(() => setBuffNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeBuff]);

  const buffRemainingMs = activeBuff ? Math.max(0, activeBuff.expiresAt - buffNowMs) : 0;

  useEffect(() => {
    if (isPaused) {
      setEmotesOpen(false);
      setProfileOpen(false);
      setProfileHovered(false);
      setMenuOpen(false);
    }
  }, [isPaused]);

  useEffect(() => {
    if (!emotesOpen && !profileOpen && !menuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (emotesOpen && emoteMenuRef.current && !emoteMenuRef.current.contains(target)) {
        setEmotesOpen(false);
      }
      if (
        profileOpen &&
        !profileMenuRef.current?.contains(target) &&
        !profilePopoverRef.current?.contains(target)
      ) {
        setProfileOpen(false);
      }
      if (
        menuOpen &&
        !quickMenuRef.current?.contains(target) &&
        !quickMenuDropdownRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEmotesOpen(false);
        setProfileOpen(false);
        setMenuOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [emotesOpen, profileOpen, menuOpen]);

  const activeMeta = SUBJECT_META[activeSubject];
  const isLessonOnThisFloor = activeMeta.floor === currentFloor;
  const isOnboarded = Boolean(profile.onboardingCompleted);
  const showProfilePopover = (profileOpen || profileHovered) && !isPaused;
  const levelInfo = getLevelProgress(profile.xp);
  const streakDays = Math.max(1, profile.streakDays || 1);
  const currentPlaceShort = inCourtyard
    ? 'Hovli'
    : inLibrary
    ? 'Kutubxona'
    : inCafeteria
    ? 'Oshxona'
    : `${currentFloor}-qavat`;

  const bannerMessage = isLessonOnThisFloor
    ? `Hozir ${activeMeta.name} darsi — ${activeMeta.roomName}ga kiring`
    : `${activeMeta.name} darsi (${activeMeta.floor}-qavat) — Liftga boring`;

  const compactBannerMessage = isLessonOnThisFloor
    ? `${activeMeta.roomName}ga kiring`
    : `${activeMeta.floor}-qavat · Liftga boring`;

  const setControl = (key: keyof VirtualControlsState, value: boolean) => {
    virtualControlsRef.current[key] = value;
  };

  const makeHoldHandlers = (key: keyof VirtualControlsState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      setControl(key, true);
    },
    onPointerUp: () => setControl(key, false),
    onPointerLeave: () => setControl(key, false),
    onPointerCancel: () => setControl(key, false),
  });

  const nearbyMeta =
    nearbyInactiveZone &&
    nearbyInactiveZone in SUBJECT_META
      ? SUBJECT_META[nearbyInactiveZone as SubjectId]
      : null;

  const nearbyPoster =
    nearbyPosterSubject && !isInspectingPoster ? SCHOOL_WALL_POSTERS[nearbyPosterSubject] : null;

  const stopHudEvent = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const hudGuardProps = {
    onPointerDown: stopHudEvent,
    onWheel: stopHudEvent,
  };

  const svetoforDisplay = (() => {
    const phase = courtyardTraffic?.pedPhase ?? 'red';
    const sec = courtyardTraffic?.remainingSec ?? 0;
    if (phase === 'green') {
      return {
        dotClass: 'bg-emerald-500',
        pillClass: 'bg-emerald-50 border-emerald-400 text-emerald-950',
        fullText: `YASHIL · Yo'ldan o'tish mumkin · ${sec}s`,
        shortText: `YASHIL · ${sec}s`,
      };
    }
    if (phase === 'yellow') {
      return {
        dotClass: 'bg-amber-400',
        pillClass: 'bg-amber-50 border-amber-400 text-amber-950',
        fullText: `TAYYORLANING · ${sec}s`,
        shortText: `TAYYORLANING · ${sec}s`,
      };
    }
    return {
      dotClass: 'bg-rose-500',
      pillClass: 'bg-rose-50 border-rose-400 text-rose-950',
      fullText: `QIZIL · Kuting · ${sec}s`,
      shortText: `QIZIL · ${sec}s`,
    };
  })();

  const contextualPromptNode =
    activeSeat && !isPaused ? null : inLibrary &&
      libraryPrompt?.kind &&
      libraryPrompt.kind !== 'study_table' &&
      !isPaused ? (
      <div
        {...hudGuardProps}
        role="dialog"
        aria-label="Kutubxona harakati"
        className="pointer-events-auto mx-auto bg-white border-2 border-amber-500 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
      >
        <div className="min-w-0">
          <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {libraryPrompt.kind === 'return_shelf'
                ? `Kitob javoni · ${libraryPrompt.shelvedCount}/${libraryPrompt.totalBooks}`
                : libraryPrompt.kind === 'pickup_book'
                ? `Yo‘qolgan kitob · ${libraryPrompt.shelvedCount}/${libraryPrompt.totalBooks}`
                : "O‘qish stoli"}
            </span>
          </div>
          <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
            {libraryPrompt.kind === 'return_shelf'
              ? isOnboarded
                ? "E — Qo'yish"
                : `E — "${libraryPrompt.bookTitle ?? 'Kitob'}"ni javonga qo‘yish`
              : libraryPrompt.kind === 'pickup_book'
              ? isOnboarded
                ? 'E — Olish'
                : `E — "${libraryPrompt.bookTitle ?? 'Kitob'}"ni olish`
              : 'E — Kitob tanlash'}
          </div>
        </div>
        <button
          type="button"
          onClick={onLibraryAction}
          className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 active:bg-amber-900 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none"
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>
            {libraryPrompt.kind === 'return_shelf'
              ? 'Qo‘yish (E)'
              : libraryPrompt.kind === 'pickup_book'
              ? 'Olish (E)'
              : 'Tanlash (E)'}
          </span>
        </button>
      </div>
    ) : inLibrary && libraryPrompt?.carryingBook && !isPaused ? (
      <div
        {...hudGuardProps}
        role="status"
        className="pointer-events-auto mx-auto bg-amber-950/95 border border-amber-400 text-amber-50 rounded-full px-4 py-2 shadow-lg flex items-center gap-2 text-xs sm:text-sm font-display font-bold max-w-full"
      >
        <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
        <span className="truncate">
          Kitobni «Kitob javoni»ga olib boring ({libraryPrompt.shelvedCount}/{libraryPrompt.totalBooks})
        </span>
      </div>
    ) : inCafeteria && cafeteriaPrompt?.kind && !isPaused ? (
      cafeteriaPrompt.kind === 'counter' ? (
        <div
          {...hudGuardProps}
          role="dialog"
          aria-label="Maktab Oshxonasi peshtaxtasi"
          className="pointer-events-auto mx-auto bg-white border-2 border-orange-500 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
        >
          <div className="min-w-0">
            <div className="text-xs font-bold text-orange-700 flex items-center gap-1.5">
              <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Maktab Oshxonasi</span>
            </div>
            <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
              {isOnboarded ? 'E — Menyu' : 'E — Bufet menyusini ochish'}
            </div>
          </div>
          <button
            type="button"
            onClick={onCafeteriaAction}
            className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none"
          >
            <UtensilsCrossed className="w-4 h-4 shrink-0" />
            <span>Menyu (E)</span>
          </button>
        </div>
      ) : (
        <div
          {...hudGuardProps}
          role="dialog"
          aria-label="Qo'lni yuvish"
          className="pointer-events-auto mx-auto bg-white border-2 border-sky-500 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
        >
          <div className="min-w-0">
            <div className="text-xs font-bold text-sky-700 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Qo&apos;l yuvish chashmasi</span>
            </div>
            <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
              {isOnboarded ? "E — Qo'lni yuvish" : "E — Qo'lni yuvish (Tozalik bonusi)"}
            </div>
          </div>
          <button
            type="button"
            onClick={onCafeteriaAction}
            className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none"
          >
            <Droplets className="w-4 h-4 shrink-0" />
            <span>Yuvish (E)</span>
          </button>
        </div>
      )
    ) : inCourtyard && courtyardTraffic?.nearRequestPost && !isPaused ? (
      courtyardTraffic.canRequestGreen ? (
        <div
          {...hudGuardProps}
          role="dialog"
          aria-label="Svetofor tugmasi"
          className="pointer-events-auto mx-auto bg-white/95 border-2 border-emerald-500 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
        >
          <div className="min-w-0">
            <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
              <span>Piyodalar o&apos;tish joyi</span>
            </div>
            <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
              E — Svetofor tugmasi
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestCourtyardGreen}
            className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none"
          >
            <Hand className="w-4 h-4 shrink-0" />
            <span>So&apos;rash (E)</span>
          </button>
        </div>
      ) : (
        <div
          {...hudGuardProps}
          role="status"
          className="pointer-events-auto mx-auto bg-white/95 border-2 border-emerald-400 rounded-2xl px-4 py-2.5 shadow-lg flex items-center gap-2.5 text-xs sm:text-sm font-display font-bold text-slate-900"
        >
          <span
            className={`w-3 h-3 rounded-full shrink-0 ${
              courtyardTraffic.pedPhase === 'green' ? 'bg-emerald-500' : 'bg-amber-400'
            }`}
          />
          <span>
            {courtyardTraffic.pedPhase === 'green'
              ? isOnboarded
                ? "Yashil chiroq · O'ting"
                : "Yashil chiroq! Zebra chizig'idan xavfsiz o'ting."
              : isOnboarded
              ? 'Kuting...'
              : "Svetofor tez orada yashilga o'tadi..."}
          </span>
        </div>
      )
    ) : nearbySeat && !isPaused ? (
      <div
        {...hudGuardProps}
        role="dialog"
        aria-label="O'tirish"
        className="pointer-events-auto mx-auto bg-white/95 border-2 border-emerald-500 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
      >
        <div className="min-w-0">
          <div className="text-xs font-bold text-emerald-700 truncate">
            {nearbySeat.kind === 'library'
              ? '🪑 Kutubxona stuli'
              : nearbySeat.kind === 'cafeteria'
              ? '🪑 Oshxona stoli'
              : '🪑 Dam olish joyi'}
          </div>
          <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
            {isOnboarded ? "E — O'tirish" : `E — O‘tirish (${nearbySeat.label})`}
          </div>
        </div>
        <button
          type="button"
          onClick={onSeatAction}
          className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none"
        >
          <span>O&lsquo;tirish (E)</span>
        </button>
      </div>
    ) : teacherGreetingPrompt && !isPaused ? (
      <div
        {...hudGuardProps}
        role="dialog"
        aria-label="Ustozga salom berish"
        className="pointer-events-auto mx-auto bg-white border-2 border-amber-400 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex flex-col gap-2 w-full max-w-sm sm:max-w-md"
      >
        <div className="flex items-center justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="truncate">{teacherGreetingPrompt.teacherName}</span>
              <span className="text-slate-300">·</span>
              <span
                className={`font-mono-num font-extrabold ${
                  teacherGreetingPrompt.timeRemainingSec <= 2 ? 'text-rose-600' : 'text-amber-700'
                }`}
              >
                {Math.max(1, Math.ceil(teacherGreetingPrompt.timeRemainingSec))}s
              </span>
            </div>
            <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
              E — Salom berish
            </div>
          </div>

          <button
            type="button"
            onClick={onGreetTeacher}
            className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Hand className="w-4 h-4 shrink-0" />
            <span>Salom berish (E)</span>
          </button>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-100 ${
              teacherGreetingPrompt.timeRemainingSec <= 2 ? 'bg-rose-500' : 'bg-amber-400'
            }`}
            style={{
              width: `${Math.max(
                0,
                Math.min(
                  100,
                  (teacherGreetingPrompt.timeRemainingSec / teacherGreetingPrompt.totalTimeSec) * 100
                )
              )}%`,
            }}
          />
        </div>
      </div>
    ) : trashPrompt && !isPaused ? (
      trashPrompt.mode === 'carrying' ? (
        <div
          {...hudGuardProps}
          role="status"
          aria-live="polite"
          className="pointer-events-auto mx-auto bg-emerald-900/95 border border-emerald-400 text-emerald-50 rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 shadow-lg flex items-center gap-2 text-xs sm:text-sm font-display font-bold max-w-full"
        >
          <Trash2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span className="truncate">Axlat qutisiga olib boring</span>
          <span className="text-emerald-300/80 font-normal hidden sm:inline">·</span>
          <span className="text-emerald-200 font-semibold hidden sm:inline truncate">
            {trashPrompt.trashLabel}
          </span>
        </div>
      ) : trashPrompt.mode === 'dropoff' ? (
        <div
          {...hudGuardProps}
          role="dialog"
          aria-label="Chiqindini axlat qutisiga tashlash"
          className="pointer-events-auto mx-auto bg-white border-2 border-emerald-500 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
        >
          <div className="min-w-0">
            <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{trashPrompt.trashLabel}</span>
            </div>
            <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
              Qutiga tashlash [E]
            </div>
          </div>

          <button
            type="button"
            onClick={onPickupTrash}
            className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>Tashlash (E)</span>
          </button>
        </div>
      ) : (
        <div
          {...hudGuardProps}
          role="dialog"
          aria-label="Chiqindini olish"
          className="pointer-events-auto mx-auto bg-white border-2 border-amber-400 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex flex-col gap-2 w-full max-w-sm sm:max-w-md"
        >
          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                <Recycle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{trashPrompt.trashLabel}</span>
                <span className="text-slate-300">·</span>
                <span
                  className={`font-mono-num font-extrabold ${
                    trashPrompt.timeRemainingSec <= 5 ? 'text-rose-600' : 'text-amber-700'
                  }`}
                >
                  {Math.max(1, Math.ceil(trashPrompt.timeRemainingSec))}s
                </span>
              </div>
              <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                {isOnboarded ? 'E — Olish' : 'Chiqindini oling va qutiga olib boring!'}
              </div>
            </div>

            <button
              type="button"
              onClick={onPickupTrash}
              className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Hand className="w-4 h-4 shrink-0" />
              <span>Olish (E)</span>
            </button>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-100 ${
                trashPrompt.timeRemainingSec <= 5 ? 'bg-rose-500' : 'bg-amber-400'
              }`}
              style={{
                width: `${Math.max(
                  0,
                  Math.min(
                    100,
                    (trashPrompt.timeRemainingSec / trashPrompt.totalTimeSec) * 100
                  )
                )}%`,
              }}
            />
          </div>
        </div>
      )
    ) : bookHuntState.active && bookHuntState.nearbyBookId && !isPaused ? (
      <div
        {...hudGuardProps}
        role="dialog"
        aria-label="Yo'qolgan kitobni olish"
        className="pointer-events-auto mx-auto bg-white border-2 border-emerald-500 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
      >
        <div className="min-w-0">
          <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 font-mono-num">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>
              Kitoblar: {bookHuntState.collected}/{bookHuntState.total}
            </span>
          </div>
          <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
            Kitobni topdingiz!
          </div>
        </div>

        <button
          type="button"
          onClick={onCollectBook}
          className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Olish (E)</span>
        </button>
      </div>
    ) : nearbyComingSoon ? (
      <div
        {...hudGuardProps}
        className="pointer-events-auto mx-auto bg-slate-900/95 border border-slate-700 text-white rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 shadow-xl flex items-center gap-3 max-w-sm sm:max-w-md"
      >
        <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
          <Lock className="w-4 h-4" />
        </div>
        <div className="text-xs sm:text-sm min-w-0">
          <div className="font-display font-bold text-white truncate">{nearbyComingSoon.title}</div>
          <div className="text-amber-200 font-medium">Bu xona tez orada ochiladi!</div>
        </div>
      </div>
    ) : nearbyPoster ? (
      <div
        {...hudGuardProps}
        role="dialog"
        aria-label={`${nearbyPoster.scholarName} plakati`}
        className="pointer-events-auto mx-auto bg-white/95 border-2 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
        style={{ borderColor: nearbyPoster.accentHex }}
      >
        <div className="min-w-0">
          <div
            className="text-xs font-bold flex items-center gap-1.5"
            style={{ color: nearbyPoster.accentHex }}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {SUBJECT_META[nearbyPoster.subject].name} · {nearbyPoster.years}
            </span>
          </div>
          <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
            {isOnboarded
              ? `E — O'qish`
              : `E — "${nearbyPoster.scholarName}" plakatini yaqindan o'qish`}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onInspectPoster?.(nearbyPoster.subject)}
          className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-opacity hover:opacity-90 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none"
          style={{ backgroundColor: nearbyPoster.accentHex }}
        >
          <Eye className="w-4 h-4 shrink-0" />
          <span>O&apos;qish (E)</span>
        </button>
      </div>
    ) : nearbyZone && !isPaused ? (
      <div
        {...hudGuardProps}
        role="dialog"
        aria-label={`${nearbyZone.title}ga kirish`}
        className="pointer-events-auto mx-auto bg-white border-2 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 w-full max-w-sm sm:max-w-md"
        style={{ borderColor: nearbyZone.color }}
      >
        <div className="min-w-0">
          <div
            className="text-xs font-bold flex items-center gap-1.5"
            style={{ color: nearbyZone.color }}
          >
            <DoorOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{nearbyZone.title}</span>
          </div>
          <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
            {nearbyZone.id === activeSubject
              ? 'E — Darsga kirish'
              : nearbyZone.id === 'schedule' || nearbyZone.id === 'leaderboard'
              ? 'E — Ochish'
              : nearbyZone.id === 'courtyard'
              ? 'E — Chiqish'
              : 'E — Kirish'}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onEnterZone?.(nearbyZone.id)}
          className="min-h-[44px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-white font-display font-bold text-xs sm:text-sm shadow-sm transition-opacity hover:opacity-90 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 touch-none select-none focus-visible:outline-none focus-visible:ring-2"
          style={{ backgroundColor: nearbyZone.color }}
        >
          <DoorOpen className="w-4 h-4 shrink-0" />
          <span>
            {nearbyZone.id === 'courtyard'
              ? 'Chiqish (E)'
              : nearbyZone.id === 'schedule' || nearbyZone.id === 'leaderboard'
              ? 'Ochish (E)'
              : 'Kirish (E)'}
          </span>
        </button>
      </div>
    ) : nearbyMeta ? (
      <div
        {...hudGuardProps}
        className="pointer-events-auto mx-auto bg-white/95 border border-slate-200 rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-lg flex items-center justify-between gap-3 w-full max-w-sm sm:max-w-md"
      >
        <div className="text-xs sm:text-sm min-w-0">
          <div className="font-bold text-slate-900 truncate">{nearbyMeta.roomName}</div>
          {!isOnboarded && (
            <div className="text-slate-500 truncate sm:whitespace-normal">
              Hozir {activeMeta.name} darsi, lekin kirishingiz mumkin.
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => (onEnterZone ? onEnterZone(nearbyMeta.id) : onEnterSpecificSubject(nearbyMeta.id))}
          className="min-h-[44px] px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 touch-none select-none"
          style={{ backgroundColor: nearbyMeta.color }}
        >
          <DoorOpen className="w-4 h-4" />
          <span>Kirish (E)</span>
        </button>
      </div>
    ) : null;

  const quickMenuItems: {
    id: string;
    label: string;
    icon: React.ReactNode;
    iconBg: string;
    badge?: number;
    readyDot?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'break_games',
      label: 'Tanaffus',
      icon: <Gamepad2 className="w-4 h-4 text-white" />,
      iconBg: 'bg-sky-600',
      readyDot: breakGamesReady,
      onClick: onOpenBreakGames,
    },
    {
      id: 'quests',
      label: 'Vazifalar',
      icon: <Target className="w-4 h-4 text-white" />,
      iconBg: 'bg-emerald-600',
      badge: claimableQuestsCount,
      onClick: onOpenQuests,
    },
    {
      id: 'leaderboard',
      label: 'Reyting',
      icon: <Trophy className="w-4 h-4 text-white" />,
      iconBg: 'bg-amber-500',
      onClick: onOpenLeaderboard,
    },
    {
      id: 'awards',
      label: 'Yutuqlar',
      icon: <Award className="w-4 h-4 text-amber-200" />,
      iconBg: 'bg-indigo-600',
      onClick: onOpenAwards,
    },
    {
      id: 'schedule',
      label: 'Dars jadvali',
      icon: <CalendarDays className="w-4 h-4 text-white" />,
      iconBg: 'bg-teal-600',
      onClick: onOpenSchedule,
    },
    {
      id: 'shop',
      label: "Do'kon",
      icon: <ShoppingBag className="w-4 h-4 text-white" />,
      iconBg: 'bg-orange-500',
      onClick: onOpenShop,
    },
    ...(inLibrary && onOpenLibraryBooks
      ? [
          {
            id: 'library_books',
            label: "Kitob o'qish",
            icon: <BookOpen className="w-4 h-4 text-white" />,
            iconBg: 'bg-amber-700',
            onClick: onOpenLibraryBooks,
          },
        ]
      : []),
    ...(inCafeteria && onOpenCafeteriaMenu
      ? [
          {
            id: 'cafeteria_menu',
            label: 'Bufet menyusi',
            icon: <UtensilsCrossed className="w-4 h-4 text-white" />,
            iconBg: 'bg-orange-600',
            onClick: onOpenCafeteriaMenu,
          },
        ]
      : []),
    {
      id: 'inspector',
      label: 'Barcha darslar',
      icon: <BookOpen className="w-4 h-4 text-blue-600" />,
      iconBg: 'bg-blue-50 border border-blue-200',
      onClick: onOpenInspector,
    },
    {
      id: 'parent',
      label: 'Ota-ona hisoboti',
      icon: <BarChart3 className="w-4 h-4 text-blue-700" />,
      iconBg: 'bg-blue-50 border border-blue-200',
      onClick: onOpenParentReport,
    },
    {
      id: 'settings',
      label: 'Sozlamalar',
      icon: <Settings className="w-4 h-4 text-slate-700" />,
      iconBg: 'bg-slate-100 border border-slate-200',
      onClick: onOpenSettings,
    },
  ];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* TOP BAR: Single compact row on < 640px with horizontal scroll safety; full toolbar on xl+ */}
      <div className="fixed top-0 inset-x-0 z-20 pointer-events-none flex flex-col items-center gap-1 sm:gap-1.5 p-1.5 sm:p-3 lg:p-4">
        <div className="w-full flex items-center justify-between gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar py-0.5">
          {/* Top-Left: Profile Chip + Level/XP Badge + Streak */}
          <div
            ref={profileMenuRef}
            {...hudGuardProps}
            onMouseEnter={() => setProfileHovered(true)}
            onMouseLeave={() => setProfileHovered(false)}
            className="pointer-events-auto shrink-0 flex items-center gap-1 sm:gap-1.5"
          >
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={showProfilePopover}
              aria-haspopup="dialog"
              className="min-h-[40px] h-10 px-2 py-1 sm:pr-3 rounded-xl sm:rounded-2xl bg-white/95 hover:bg-white border border-slate-200 shadow-sm transition-colors flex items-center gap-1.5 sm:gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 touch-none"
              title="O'quvchi ma'lumotlari"
            >
              <span
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-white font-display font-extrabold text-[11px] sm:text-xs shrink-0 shadow-xs"
                style={{ backgroundColor: profile.shirtColor }}
              >
                {profile.name.charAt(0).toUpperCase()}
              </span>
              <div className="flex flex-col items-start leading-none min-w-0">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 truncate max-w-[52px] sm:max-w-[110px] lg:max-w-[140px] whitespace-nowrap">
                    {profile.name}
                  </span>
                  <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-[11px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-1 sm:px-1.5 py-0.5 rounded-md whitespace-nowrap">
                    <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-indigo-600 shrink-0" />
                    <span className="sm:hidden">{levelInfo.level}-d</span>
                    <span className="hidden sm:inline">{levelInfo.level}-daraja</span>
                  </span>
                </div>
                <div className="w-full min-w-[50px] sm:min-w-[90px] h-1 rounded-full bg-slate-200/80 overflow-hidden mt-1">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-300"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenQuests}
              className="min-h-[40px] min-w-[40px] h-10 px-2 py-1 sm:px-2.5 rounded-xl sm:rounded-2xl bg-orange-50/95 hover:bg-orange-100 border border-orange-300/90 shadow-sm flex items-center justify-center gap-1 text-orange-700 font-mono-num font-extrabold text-xs cursor-pointer transition-colors shrink-0 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              title={`Ketma-ket faollik: ${streakDays} kun`}
              aria-label={`Ketma-ket faollik: ${streakDays} kun`}
            >
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-500 shrink-0" />
              <span>{streakDays}</span>
            </button>

            <div
              className={`hidden md:flex h-10 px-2.5 rounded-2xl border shadow-sm items-center gap-1 font-mono-num font-extrabold text-xs whitespace-nowrap shrink-0 transition-colors ${
                dayTimePhase === 'morning'
                  ? 'bg-orange-50/95 border-amber-300 text-amber-900'
                  : dayTimePhase === 'evening'
                  ? 'bg-orange-100/95 border-rose-300 text-rose-950'
                  : 'bg-indigo-50/95 border-indigo-200 text-indigo-800'
              }`}
              title={`${gameDay}-o'quv kuni · ${DAY_TIME_META[dayTimePhase].hint}`}
            >
              <span aria-hidden="true">{DAY_TIME_META[dayTimePhase].emoji}</span>
              <span>{gameDay}-kun</span>
            </div>

            <div
              className={`hidden sm:flex h-10 px-2.5 rounded-2xl border shadow-sm items-center gap-1 font-mono-num font-extrabold text-xs whitespace-nowrap shrink-0 tabular-nums ${
                playtimeRemainingSec <= 900
                  ? 'bg-amber-50/95 border-amber-300 text-amber-800'
                  : 'bg-white/95 border-slate-200 text-slate-700'
              }`}
              title={`Bugungi o'yin vaqtidan qolgan: ${formatPlaytimeCompact(playtimeRemainingSec)}`}
            >
              <Clock
                className={`w-3.5 h-3.5 shrink-0 ${
                  playtimeRemainingSec <= 900 ? 'text-amber-600' : 'text-sky-600'
                }`}
              />
              <span>{formatPlaytimeCompact(playtimeRemainingSec)}</span>
            </div>
          </div>

          {/* Top-Center (Landscape Mobile, Tablet & Desktop >= sm): Svetofor Pill in Courtyard OR Lesson Guidance Pill */}
          <div
            {...hudGuardProps}
            className="pointer-events-auto hidden sm:flex flex-1 justify-center min-w-0 px-1"
          >
            {inLibrary ? (
              <div
                role="status"
                aria-live="polite"
                className="h-9 sm:h-10 bg-amber-50 border-2 border-amber-400 text-amber-950 rounded-full pl-3 pr-4 shadow-sm flex items-center gap-2 max-w-full lg:max-w-xl min-w-0"
              >
                <BookOpen className="w-4 h-4 text-amber-700 shrink-0" />
                <span className="text-xs lg:text-sm font-display font-extrabold truncate whitespace-nowrap">
                  🤫 Kutubxona · Tinchlik saqlang
                </span>
                <span className="hidden lg:inline text-amber-300">·</span>
                <span className="hidden lg:inline text-xs font-mono-num font-bold text-amber-800 whitespace-nowrap">
                  Javon: {libraryPrompt?.shelvedCount ?? 0}/{libraryPrompt?.totalBooks ?? 3}
                </span>
              </div>
            ) : inCafeteria ? (
              <div
                role="status"
                aria-live="polite"
                className="h-9 sm:h-10 bg-orange-50 border-2 border-orange-400 text-orange-950 rounded-full pl-3 pr-4 shadow-sm flex items-center gap-2 max-w-full lg:max-w-xl min-w-0"
              >
                <UtensilsCrossed className="w-4 h-4 text-orange-600 shrink-0" />
                <span className="text-xs lg:text-sm font-display font-extrabold truncate whitespace-nowrap">
                  🍽️ Maktab Oshxonasi · Sog‘lom ovqatlanish
                </span>
              </div>
            ) : inCourtyard ? (
              <div
                role="status"
                aria-live="polite"
                className={`h-9 sm:h-10 border-2 rounded-full pl-2.5 pr-4 shadow-sm flex items-center gap-2 max-w-full lg:max-w-xl min-w-0 ${svetoforDisplay.pillClass}`}
              >
                <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${svetoforDisplay.dotClass}`} />
                <span className="text-xs lg:text-sm font-display font-extrabold truncate whitespace-nowrap lg:hidden">
                  {svetoforDisplay.shortText}
                </span>
                <span className="text-xs lg:text-sm font-display font-extrabold truncate whitespace-nowrap hidden lg:inline">
                  {svetoforDisplay.fullText}
                </span>
              </div>
            ) : (
              <div
                className="h-9 sm:h-10 bg-white/95 border rounded-full pl-1.5 pr-3 sm:pl-2 sm:pr-4 shadow-sm flex items-center gap-2 max-w-full lg:max-w-xl min-w-0"
                style={{ borderColor: `${activeMeta.color}55` }}
              >
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: activeMeta.color }}
                  aria-hidden="true"
                >
                  <Bell className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs lg:text-sm font-display font-bold text-slate-900 truncate whitespace-nowrap lg:hidden">
                  {compactBannerMessage}
                </span>
                <span className="text-xs lg:text-sm font-display font-bold text-slate-900 truncate whitespace-nowrap hidden lg:inline">
                  {bannerMessage}
                </span>
              </div>
            )}
          </div>

          {/* Top-Right: Coins + Unified Map + Compact Quick Menu (< xl) + Full Desktop Toolbar (xl+) */}
          <div
            {...hudGuardProps}
            className="pointer-events-auto flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 ml-auto"
          >
            <motion.div
              data-hud-coin-pill="true"
              animate={
                coinBouncePulse
                  ? { scale: [1, 1.15, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              style={{ willChange: 'transform' }}
              className="min-h-[40px] h-10 px-2 py-1 sm:px-3 rounded-xl bg-amber-50/95 border border-amber-300/90 shadow-sm flex items-center gap-1 sm:gap-1.5 shrink-0"
              title="Tangalar"
              aria-label={`Tangalar: ${DEV_UNLIMITED_COINS ? Math.max(999999, profile.coins) : profile.coins}`}
            >
              <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
              <span className="font-mono-num font-extrabold text-xs sm:text-sm text-amber-950 whitespace-nowrap">
                {DEV_UNLIMITED_COINS ? Math.max(999999, profile.coins) : profile.coins}
              </span>
            </motion.div>

            {inLibrary && onOpenLibraryBooks && (
              <button
                type="button"
                onClick={onOpenLibraryBooks}
                className="min-h-[40px] h-10 px-2 py-1 sm:px-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 font-display font-bold text-xs sm:text-sm whitespace-nowrap touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title="Kitoblar javoni va mutolaa"
                aria-label="Kitoblar javoni va mutolaa"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">📚 Kitob o&apos;qish</span>
              </button>
            )}

            {inCafeteria && onOpenCafeteriaMenu && (
              <button
                type="button"
                onClick={onOpenCafeteriaMenu}
                className="min-h-[40px] h-10 px-2 py-1 sm:px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 font-display font-bold text-xs sm:text-sm whitespace-nowrap touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                title="Bufet menyusi"
                aria-label="Bufet menyusi"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">🍽️ Menyu</span>
              </button>
            )}

            {/* Single Unified Interactive Map Button */}
            <button
              type="button"
              onClick={onOpenXarita}
              className="min-h-[40px] min-w-[40px] h-10 px-2 py-1 sm:px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm transition-colors flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 whitespace-nowrap touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Maktab va kampus xaritasi"
              aria-label="Xarita"
            >
              <span className="text-sm sm:text-base leading-none" aria-hidden="true">
                🗺️
              </span>
              <span className="hidden min-[380px]:flex flex-col items-start leading-none">
                <span className="font-display font-extrabold text-xs sm:text-sm">Xarita</span>
                <span className="text-[10px] font-semibold text-emerald-100 hidden sm:inline mt-0.5">
                  {currentPlaceShort}
                </span>
              </span>
            </button>

            {/* Tablet landscape quick shortcuts (lg only, hidden on smaller mobile & replaced by full bar on xl) */}
            <button
              type="button"
              onClick={onOpenBreakGames}
              className="relative hidden lg:flex xl:hidden h-10 px-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition-colors items-center gap-1.5 cursor-pointer shrink-0 font-display font-bold text-xs"
              title="Tanaffus o'yinlari"
              aria-label="Tanaffus o'yinlari"
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>Tanaffus</span>
              {breakGamesReady && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 border border-white/80 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSchedule}
              className="hidden lg:flex xl:hidden w-10 h-10 rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition-colors items-center justify-center cursor-pointer shrink-0"
              title="Dars jadvali"
              aria-label="Dars jadvali"
            >
              <CalendarDays className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenShop}
              className="hidden lg:flex xl:hidden w-10 h-10 rounded-xl bg-orange-500 hover:bg-orange-600 text-white shadow-sm transition-colors items-center justify-center cursor-pointer shrink-0"
              title="Maktab do'koni"
              aria-label="Maktab do'koni"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>

            {/* Full inline desktop toolbar (xl >= 1280px) */}
            <div className="hidden xl:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenBreakGames}
                className="relative h-10 px-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 font-display font-bold text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                title="Tanaffus o'yinlari"
                aria-label="Tanaffus o'yinlari"
              >
                <Gamepad2 className="w-4 h-4 shrink-0" />
                <span>Tanaffus</span>
                {breakGamesReady && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 border border-white/80 shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenQuests}
                className="relative h-10 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 font-display font-bold text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Kunlik vazifalar va Streak"
                aria-label="Kunlik vazifalar"
              >
                <Target className="w-4 h-4 shrink-0" />
                <span>Vazifalar</span>
                {claimableQuestsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-mono-num font-extrabold text-[10px] flex items-center justify-center border-2 border-white">
                    {claimableQuestsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="h-10 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 font-display font-bold text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title="Maktab reytingi (Eng faol o'quvchilar)"
                aria-label="Maktab reytingi"
              >
                <Trophy className="w-4 h-4 shrink-0" />
                <span>Reyting</span>
              </button>

              <button
                type="button"
                onClick={onOpenAwards}
                className="h-10 w-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-amber-300 shadow-sm transition-colors flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                title={`Yutuqlar (${profile.unlockedAwards.length}/${ALL_AWARDS.length})`}
                aria-label="Yutuqlar"
              >
                <Award className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenSchedule}
                className="w-10 h-10 rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition-colors flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                title="Dars jadvali"
                aria-label="Dars jadvali"
              >
                <CalendarDays className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenShop}
                className="w-10 h-10 rounded-xl bg-orange-500 hover:bg-orange-600 text-white shadow-sm transition-colors flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                title="Maktab do'koni"
                aria-label="Maktab do'koni"
              >
                <ShoppingBag className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenInspector}
                className="w-10 h-10 rounded-xl bg-white/95 hover:bg-slate-100 border border-slate-200 text-blue-600 shadow-sm transition-colors flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                title="Barcha darslar"
                aria-label="Barcha darslar"
              >
                <BookOpen className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              className="min-w-[40px] min-h-[40px] h-10 w-10 rounded-xl bg-white/95 hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm transition-colors flex items-center justify-center cursor-pointer shrink-0 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              title={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
              aria-label={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {onOpenPhotoStudio && (
              <button
                type="button"
                onClick={onOpenPhotoStudio}
                className="min-w-[40px] min-h-[40px] h-10 w-10 rounded-xl bg-sky-50/95 hover:bg-sky-100 border border-sky-300/90 text-sky-900 shadow-sm transition-colors flex items-center justify-center text-base leading-none cursor-pointer shrink-0 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                title="Foto · Sertifikat · Albom"
                aria-label="Foto studiya"
              >
                <span aria-hidden="true">📷</span>
              </button>
            )}

            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="min-w-[40px] min-h-[40px] h-10 w-10 rounded-xl bg-amber-50/95 hover:bg-amber-100 border border-amber-300/90 text-amber-800 shadow-sm transition-colors flex items-center justify-center font-display font-black text-base leading-none cursor-pointer shrink-0 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title="Yo'riqnoma"
                aria-label="Yo'riqnoma"
              >
                !
              </button>
            )}

            {/* Desktop Parent Report & Settings */}
            <div className="hidden xl:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenParentReport}
                className="h-10 w-10 rounded-xl bg-white/95 hover:bg-blue-50 border border-slate-200 text-blue-700 shadow-sm transition-colors flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                title="Ota-ona hisoboti"
                aria-label="Ota-ona hisoboti"
              >
                <BarChart3 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="h-10 w-10 rounded-xl bg-white/95 hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm transition-colors flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                title="Sozlamalar"
                aria-label="Sozlamalar"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile & Tablet Quick Menu Trigger (< xl) */}
            <div ref={quickMenuRef} className="xl:hidden shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className={`relative min-w-[40px] min-h-[40px] h-10 px-2.5 sm:px-3 rounded-xl border shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer font-display font-bold text-xs whitespace-nowrap touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  menuOpen
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white/95 hover:bg-slate-100 border-slate-200 text-slate-800'
                }`}
                title="Maktab menyusi"
                aria-label="Maktab menyusi"
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Menyu</span>
                {claimableQuestsCount > 0 ? (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white font-mono-num font-extrabold text-[10px] flex items-center justify-center border border-white">
                    {claimableQuestsCount}
                  </span>
                ) : breakGamesReady ? (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                ) : null}
              </button>
            </div>
          </div>
        </div>

        {/* Portrait Mobile (< sm) Only: Ultra-Slim Library, Svetofor or Lesson Guidance Strip */}
        <div {...hudGuardProps} className="pointer-events-auto sm:hidden w-full flex justify-center">
          {inLibrary ? (
            <div
              role="status"
              aria-live="polite"
              className="h-7 bg-amber-50 border border-amber-400 text-amber-950 rounded-full pl-2.5 pr-3 shadow-xs flex items-center gap-1.5 max-w-full min-w-0"
            >
              <BookOpen className="w-3 h-3 text-amber-700 shrink-0" />
              <span className="text-[11px] font-display font-extrabold truncate whitespace-nowrap">
                🤫 Kutubxona · Tinchlik saqlang ({libraryPrompt?.shelvedCount ?? 0}/{libraryPrompt?.totalBooks ?? 3})
              </span>
            </div>
          ) : inCafeteria ? (
            <div
              role="status"
              aria-live="polite"
              className="h-7 bg-orange-50 border border-orange-400 text-orange-950 rounded-full pl-2.5 pr-3 shadow-xs flex items-center gap-1.5 max-w-full min-w-0"
            >
              <UtensilsCrossed className="w-3 h-3 text-orange-600 shrink-0" />
              <span className="text-[11px] font-display font-extrabold truncate whitespace-nowrap">
                🍽️ Maktab Oshxonasi · Sog‘lom ovqatlanish
              </span>
            </div>
          ) : inCourtyard ? (
            <div
              role="status"
              aria-live="polite"
              className={`h-7 border rounded-full pl-2 pr-3 shadow-xs flex items-center gap-1.5 max-w-full min-w-0 ${svetoforDisplay.pillClass}`}
            >
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${svetoforDisplay.dotClass}`} />
              <span className="text-[11px] font-display font-extrabold truncate whitespace-nowrap">
                {svetoforDisplay.shortText}
              </span>
            </div>
          ) : (
            <div
              className="h-7 bg-white/95 border rounded-full pl-1.5 pr-3 shadow-xs flex items-center gap-1.5 max-w-full min-w-0"
              style={{ borderColor: `${activeMeta.color}55` }}
            >
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: activeMeta.color }}
                aria-hidden="true"
              >
                <Bell className="w-2.5 h-2.5" />
              </span>
              <span className="text-[11px] font-display font-bold text-slate-900 truncate whitespace-nowrap">
                {compactBannerMessage}
              </span>
            </div>
          )}
        </div>

        {/* Active Healthy Food Buff Live Countdown Pill */}
        {activeBuff && buffRemainingMs > 0 && (
          <div
            {...hudGuardProps}
            role="status"
            aria-live="polite"
            className="pointer-events-auto bg-orange-950/90 border border-orange-400 text-white rounded-full px-3 py-1 shadow-lg flex items-center gap-2 text-xs font-display font-bold"
          >
            <span className="text-sm leading-none">{activeBuff.emoji}</span>
            <span className="whitespace-nowrap">{activeBuff.label}</span>
            <span className="text-orange-300/80">·</span>
            <span className="font-mono-num text-amber-200 whitespace-nowrap">
              {formatCooldownMmSs(buffRemainingMs)}
            </span>
          </div>
        )}

        {/* Active 3D Book Hunt Live Timer & Counter Pill */}
        {bookHuntState.active && (
          <div
            {...hudGuardProps}
            role="status"
            aria-live="polite"
            className="pointer-events-auto bg-emerald-950/90 border border-emerald-400 text-white rounded-full px-3 py-1 shadow-lg flex items-center gap-2 text-xs font-display font-bold"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span className="font-mono-num">
              Kitoblar: {bookHuntState.collected}/{bookHuntState.total}
            </span>
            <span className="text-emerald-400/80">·</span>
            <span
              className={`font-mono-num ${
                bookHuntState.timeRemainingSec <= 12 ? 'text-amber-300' : 'text-emerald-200'
              }`}
            >
              {formatCooldownMmSs(bookHuntState.timeRemainingSec * 1000)}
            </span>
          </div>
        )}
      </div>

      {/* PROFILE POPOVER (Rendered outside horizontal-scroll bar so it is never clipped) */}
      {showProfilePopover && (
        <div
          ref={profilePopoverRef}
          {...hudGuardProps}
          onMouseEnter={() => setProfileHovered(true)}
          onMouseLeave={() => setProfileHovered(false)}
          role="dialog"
          aria-label="O'quvchi statistikasi"
          className="pointer-events-auto fixed top-12 sm:top-16 left-2 sm:left-3 lg:left-4 w-64 max-w-[calc(100vw-16px)] bg-white border border-slate-200 rounded-2xl shadow-lg p-3.5 text-xs text-slate-700 z-40"
        >
          <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white font-display font-extrabold text-sm shrink-0"
              style={{ backgroundColor: profile.shirtColor }}
            >
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-slate-900 truncate">
                {profile.name}
              </div>
              <div className="text-slate-500 font-medium">{profile.grade}-sinf o&apos;quvchisi</div>
            </div>
          </div>

          <div className="pt-2.5 pb-2 border-b border-slate-100">
            <div className="flex items-center justify-between text-[11px] font-bold text-indigo-800 mb-1">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                {levelInfo.level}-daraja · {levelInfo.title}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-500"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
            <div className="text-[11px] font-mono-num text-slate-500 mt-1 text-right">
              {levelInfo.nextLevelXp !== null
                ? `${levelInfo.currentXp} / ${levelInfo.nextLevelXp} XP`
                : `${levelInfo.currentXp} XP (Maksimal)`}
            </div>
          </div>

          <div className="pt-2 space-y-1.5 font-mono-num">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">O&apos;quv kuni</span>
              <span className="font-bold text-indigo-700 inline-flex items-center gap-1">
                <span aria-hidden="true">{DAY_TIME_META[dayTimePhase].emoji}</span>
                <span>{gameDay}-kun</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Bugungi qolgan vaqt</span>
              <span
                className={`font-bold ${
                  playtimeRemainingSec <= 900 ? 'text-amber-600' : 'text-sky-700'
                }`}
              >
                {formatPlaytimeCompact(playtimeRemainingSec)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Joriy qavat</span>
              <span className="font-bold text-slate-900">{currentFloor}-qavat</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Bajarilgan darslar</span>
              <span className="font-bold text-slate-900">{profile.completedLessons}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Ketma-ket kunlar</span>
              <span className="inline-flex items-center gap-1 font-bold text-orange-600">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                {streakDays} kun
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Medallar</span>
              <span className="font-bold text-slate-900">
                {profile.unlockedAwards.length} / {ALL_AWARDS.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setProfileHovered(false);
              onOpenParentReport();
            }}
            className="mt-3 w-full py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-display font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Ota-ona hisoboti</span>
          </button>
        </div>
      )}

      {/* MOBILE / TABLET QUICK MENU DROPDOWN (Rendered outside horizontal-scroll bar so it is never clipped) */}
      {menuOpen && (
        <div
          ref={quickMenuDropdownRef}
          {...hudGuardProps}
          role="menu"
          aria-label="Maktab bo'limlari"
          className="pointer-events-auto xl:hidden fixed top-12 sm:top-16 right-2 sm:right-3 lg:right-4 w-[272px] sm:w-[310px] max-w-[calc(100vw-16px)] max-h-[calc(100dvh-76px)] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-2xl p-2.5 z-40"
        >
          <div className="flex items-center justify-between px-1.5 pb-2 mb-2 border-b border-slate-100">
            <span className="text-xs font-display font-bold text-slate-600">
              Maktab bo&apos;limlari
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Menyuni yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {quickMenuItems.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  item.onClick();
                }}
                className="relative min-h-[46px] px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200/70 flex items-center gap-2 text-left transition-colors cursor-pointer"
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}
                >
                  {item.icon}
                </span>
                <span className="text-xs font-display font-bold text-slate-800 leading-tight">
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 ? (
                  <span className="ml-auto min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-mono-num font-extrabold text-[10px] flex items-center justify-center">
                    {item.badge}
                  </span>
                ) : item.readyDot ? (
                  <span className="ml-auto w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* FLOATING ETHICS REWARD / PENALTY ARCADE RIBBON TOAST (non-obstructive upper-center) */}
      <ArcadeFeedbackToast
        feedback={ethicsFeedback}
        topClassName="top-20 sm:top-16"
        zIndexClassName="z-30"
      />

      {/* BOTTOM VIRTUAL CONTROLS & CENTER PROXIMITY PROMPTS (Corner-anchored so nothing overlaps on 360px phones) */}
      {!isInspectingPoster && (
        <>
          {/* Sleek Seated Action Pill (bottom-28 on mobile above D-pad/Jump, bottom-6 on sm+) */}
          {activeSeat && !isPaused ? (
            <div
              {...hudGuardProps}
              role="region"
              aria-label="O'tirish boshqaruvi"
              className="pointer-events-auto fixed bottom-28 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-1.25rem)] bg-slate-900/95 border-2 border-amber-400 text-white rounded-2xl px-3.5 py-2 shadow-2xl flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:gap-2.5"
            >
              <span className="font-display font-bold text-xs sm:text-sm whitespace-nowrap text-amber-100">
                {activeSeat.kind === 'library'
                  ? "🪑 Kutubxonada o'tiribsiz"
                  : activeSeat.kind === 'cafeteria'
                  ? '🪑 Oshxonada dam olyapsiz'
                  : '🪑 Dam olyapsiz'}
              </span>
              {activeSeat.kind === 'library' && onOpenLibraryBooks && (
                <button
                  type="button"
                  onClick={onOpenLibraryBooks}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 font-display font-extrabold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 touch-none select-none"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Kitob o&lsquo;qish</span>
                </button>
              )}
              <button
                type="button"
                onClick={onStandUp ?? onSeatAction}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-900 font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 touch-none select-none"
              >
                Turish (Space / E)
              </button>
            </div>
          ) : (
            contextualPromptNode && (
              <div className="pointer-events-none fixed bottom-44 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 w-full max-w-[calc(100vw-1.5rem)] sm:max-w-[min(24rem,calc(100vw-24rem))] md:max-w-md flex justify-center">
                {contextualPromptNode}
              </div>
            )
          )}

          {/* Bottom-Left: Ergonomic Left-Thumb Movement D-Pad */}
          <div
            {...hudGuardProps}
            className="pointer-events-auto fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-2.5 sm:bottom-5 sm:left-5 z-20 touch-none select-none"
          >
            <div className="grid grid-cols-3 gap-1 sm:gap-1.5 bg-white/95 border border-slate-200 p-1.5 sm:p-2 rounded-2xl shadow-md">
              <div />
              <button
                type="button"
                {...makeHoldHandlers('up')}
                className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-blue-600 active:text-white text-slate-800 flex items-center justify-center transition-colors cursor-pointer touch-none select-none"
                aria-label="Oldinga yurish"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
              <div />
              <button
                type="button"
                {...makeHoldHandlers('left')}
                className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-blue-600 active:text-white text-slate-800 flex items-center justify-center transition-colors cursor-pointer touch-none select-none"
                aria-label="Chapga yurish"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                {...makeHoldHandlers('down')}
                className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-blue-600 active:text-white text-slate-800 flex items-center justify-center transition-colors cursor-pointer touch-none select-none"
                aria-label="Orqaga yurish"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
              <button
                type="button"
                {...makeHoldHandlers('right')}
                className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-blue-600 active:text-white text-slate-800 flex items-center justify-center transition-colors cursor-pointer touch-none select-none"
                aria-label="O'ngga yurish"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Bottom-Right: Right-Hand Emotes & Jump Controls */}
          <div
            {...hudGuardProps}
            className="pointer-events-auto fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-2.5 sm:bottom-5 sm:right-5 z-20 flex flex-col items-end gap-1.5 sm:gap-2 touch-none select-none"
          >
            {/* Compact Emotes Trigger & Popover Menu */}
            <div ref={emoteMenuRef} className="relative">
              {emotesOpen && (
                <div
                  role="menu"
                  aria-label="Odobli harakatlar menyusi"
                  className="absolute bottom-full right-0 mb-2.5 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 space-y-1"
                >
                  <div className="flex items-center justify-between px-2.5 py-1 border-b border-slate-100 mb-1">
                    <span className="text-xs font-semibold text-slate-500">Odobli harakatlar</span>
                    <button
                      type="button"
                      onClick={() => setEmotesOpen(false)}
                      className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors"
                      aria-label="Menyuni yopish"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {EMOTE_MENU_ITEMS.map((item) => {
                    const isCurrent = activeEmote === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onTriggerEmote(item.id, item.durationSec);
                          setEmotesOpen(false);
                        }}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-left text-sm font-semibold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isCurrent
                            ? 'bg-amber-50 text-amber-900 border border-amber-300'
                            : 'text-slate-800 hover:bg-slate-100 active:bg-slate-200 border border-transparent'
                        }`}
                      >
                        <span className="text-lg leading-none" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setEmotesOpen((prev) => !prev)}
                aria-expanded={emotesOpen}
                aria-haspopup="menu"
                className={`min-h-[44px] min-w-[44px] h-11 px-3 sm:px-3.5 rounded-2xl border font-display font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  emotesOpen || activeEmote
                    ? 'bg-amber-400 hover:bg-amber-500 border-amber-500 text-slate-950'
                    : 'bg-white/95 hover:bg-amber-50 border-slate-200 text-slate-800'
                }`}
                title="Odobli harakatlar (Emotes)"
              >
                <Smile className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Harakatlar</span>
              </button>
            </div>

            <button
              type="button"
              {...makeHoldHandlers('jump')}
              className="min-h-[48px] min-w-[88px] h-12 sm:h-14 w-full px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-display font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer touch-none select-none whitespace-nowrap"
            >
              Sakrash
            </button>
          </div>
        </>
      )}
    </div>
  );
};
