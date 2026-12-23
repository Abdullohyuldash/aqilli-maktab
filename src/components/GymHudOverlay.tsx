import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Clock,
  Coins,
  Gamepad2,
  GraduationCap,
  Moon,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  EthicsFeedbackToast,
  GymGameSnapshot,
  PlayerProfile,
  VirtualControlsState,
} from '../types';
import { PE_GRADE_1_LESSONS } from '../data/peGrade1';
import { formatCooldownMmSs, getBreakGameStatus } from '../data/breakGames';
import { playLessonAudio, resolveLessonAudioId, soundEngine, stopSpeaking } from '../utils/sound';
import { ArcadeFeedbackToast } from './ArcadeFeedbackToast';

interface GymHudOverlayProps {
  profile: PlayerProfile;
  activePeLessonIndex: number;
  isFreeMode: boolean;
  snapshot: GymGameSnapshot | null;
  muted: boolean;
  ethicsFeedback: EthicsFeedbackToast | null;
  virtualControlsRef: React.MutableRefObject<VirtualControlsState>;
  onToggleMute: () => void;
  onSelectLesson: (index: number) => void;
  onToggleFreeMode: (enabled: boolean) => void;
  onActionTrigger: () => void;
  onSpaceTapTrigger: () => void;
  onExitGym: () => void;
  onOpenXarita: () => void;
  onOpenGuide?: () => void;
  onOpenPhotoStudio?: () => void;
}

export const GymHudOverlay: React.FC<GymHudOverlayProps> = ({
  profile,
  activePeLessonIndex,
  isFreeMode,
  snapshot,
  muted,
  ethicsFeedback,
  virtualControlsRef,
  onToggleMute,
  onSelectLesson,
  onToggleFreeMode,
  onActionTrigger,
  onSpaceTapTrigger,
  onExitGym,
  onOpenXarita,
  onOpenGuide,
  onOpenPhotoStudio,
}) => {
  const [showSelector, setShowSelector] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [coinBouncePulse, setCoinBouncePulse] = useState(false);
  const prevCoinsRef = useRef<number>(profile.coins);
  const lastBouncedToastIdRef = useRef<number | null>(null);
  const coinBounceTimerRef = useRef<number | null>(null);
  const coinArriveDelayTimerRef = useRef<number | null>(null);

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

  const gymStatus = getBreakGameStatus(profile.breakGameState, 'gymFree', nowMs);

  useEffect(() => {
    if (!isFreeMode || !gymStatus.isOnCooldown) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isFreeMode, gymStatus.isOnCooldown]);

  const lessonPlan = PE_GRADE_1_LESSONS[activePeLessonIndex] || PE_GRADE_1_LESSONS[0];
  const commandText =
    snapshot?.commandText ||
    (isFreeMode ? 'Erkin Mashq: Basketbol yoki 3D Shashka' : lessonPlan.ruleTitle);
  const subHintText =
    snapshot?.subHintText ||
    (isFreeMode
      ? "To'p tashlash (3 ta savat) yoki Shashka o'ynab rekord yangilang"
      : lessonPlan.explanation);
  const step = snapshot?.step ?? 0;
  const totalSteps = snapshot?.totalSteps ?? 3;
  const completed = !isFreeMode && Boolean(snapshot?.completed);
  const bestBall = profile.breakGameState?.gymBestBallScore ?? 0;
  const shashkaWins = profile.breakGameState?.gymShashkaWins ?? 0;

  useEffect(() => {
    stopSpeaking();
  }, [activePeLessonIndex, isFreeMode]);

  const handleSpeakTeacher = () => {
    soundEngine.playEquip();
    if (isFreeMode) {
      playLessonAudio('pe', 'free_mode', {
        fallbackText: `${commandText}. ${subHintText}`,
      });
      return;
    }
    const lessonId = resolveLessonAudioId(lessonPlan.topicTitle, 1);
    playLessonAudio('pe', lessonId, {
      fallbackText: `${lessonPlan.ruleTitle}. ${lessonPlan.explanation}`,
    });
  };

  const setControl = (key: keyof VirtualControlsState, value: boolean) => {
    virtualControlsRef.current[key] = value;
  };

  const makeHoldHandlers = (key: keyof VirtualControlsState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setControl(key, true);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.stopPropagation();
      setControl(key, false);
    },
    onPointerLeave: () => setControl(key, false),
    onPointerCancel: () => setControl(key, false),
  });

  const stopHudEvent = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const hudGuardProps = {
    onPointerDown: stopHudEvent,
    onWheel: stopHudEvent,
  };

  const sweetMin = snapshot?.timingSweetMin ?? 35;
  const sweetMax = snapshot?.timingSweetMax ?? 65;
  const timingVal = Math.max(0, Math.min(100, snapshot?.timingValue ?? 50));

  const hasContextualHud = Boolean(
    (snapshot?.shashkaActive && !completed) ||
      (snapshot?.timingActive && !completed) ||
      (snapshot?.actionPrompt && !completed) ||
      completed
  );

  const contextualGymHudNode = hasContextualHud ? (
    <>
      {/* 3D Shashka Board Active Banner */}
      {snapshot?.shashkaActive && !completed && (
        <div
          {...hudGuardProps}
          className="pointer-events-auto w-full bg-slate-900/95 border-2 border-amber-400 rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 text-white shadow-xl flex items-center justify-between gap-2.5 sm:gap-3"
        >
          <div className="min-w-0">
            <div className="text-[10px] sm:text-[11px] font-bold text-amber-300 uppercase">
              3D Shashka Doskasi
            </div>
            <div className="text-xs sm:text-sm font-display font-bold truncate">
              {snapshot.shashkaTurnHint || 'Oq donani va yashil katakni bosing'}
            </div>
          </div>
          <button
            type="button"
            onClick={onActionTrigger}
            className="min-h-[44px] px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap touch-none select-none"
          >
            Turish (E)
          </button>
        </div>
      )}

      {/* Timing / Power / Aim Bar for Apparatus, Long Jump & Ball Throw */}
      {snapshot?.timingActive && !completed && (
        <div
          {...hudGuardProps}
          className="pointer-events-auto w-full bg-slate-900/95 border-2 border-sky-400 rounded-2xl px-3.5 py-2 sm:px-4 sm:py-3 text-white shadow-xl space-y-1.5 sm:space-y-2"
        >
          <div className="flex items-center justify-between text-xs font-bold gap-2">
            <span className="text-sky-300 truncate">{snapshot.timingLabel}</span>
            <span className="font-mono-num text-emerald-300 shrink-0">{timingVal}%</span>
          </div>
          <div className="relative h-4 sm:h-5 rounded-full bg-slate-800 border border-slate-600 overflow-hidden">
            {/* Green Sweet Spot Zone */}
            <div
              className="absolute top-0 bottom-0 bg-emerald-500/55 border-x-2 border-emerald-300"
              style={{
                left: `${sweetMin}%`,
                width: `${Math.max(4, sweetMax - sweetMin)}%`,
              }}
            />
            {/* Moving Needle */}
            <div
              className="absolute top-0 bottom-0 w-2 -ml-1 bg-amber-300 rounded-full shadow-[0_0_8px_#fcd34d]"
              style={{ left: `${timingVal}%` }}
            />
          </div>
        </div>
      )}

      {/* Contextual Action Prompt Pill */}
      {snapshot?.actionPrompt && !completed && (
        <div {...hudGuardProps} className="pointer-events-auto max-w-full">
          <button
            type="button"
            onClick={() => {
              if (snapshot.actionPrompt?.startsWith('E')) {
                onActionTrigger();
              } else {
                onSpaceTapTrigger();
              }
            }}
            className="min-h-[44px] px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-display font-bold text-xs sm:text-sm shadow-xl border-2 border-emerald-300 flex items-center gap-2 cursor-pointer transition max-w-full touch-none select-none"
          >
            <Zap className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="truncate">{snapshot.actionPrompt}</span>
          </button>
        </div>
      )}

      {/* Lesson Completed Celebration Card */}
      {completed && (
        <div
          {...hudGuardProps}
          className="pointer-events-auto w-full bg-emerald-950/95 border-2 border-emerald-400 rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3.5 text-center text-white shadow-2xl space-y-2"
        >
          <div className="font-display font-black text-sm sm:text-lg text-emerald-300 flex items-center justify-center gap-2">
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 shrink-0" />
            <span>Barakalla! +25 tanga olindi!</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playEquip();
                const nextIdx = (activePeLessonIndex + 1) % PE_GRADE_1_LESSONS.length;
                onSelectLesson(nextIdx);
              }}
              className="min-h-[44px] px-3.5 py-2 sm:px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-extrabold text-xs sm:text-sm shadow-md transition cursor-pointer inline-flex items-center gap-1.5 touch-none select-none"
            >
              <span>Keyingi dars</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={onExitGym}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition cursor-pointer touch-none select-none"
            >
              Zaldan chiqish
            </button>
          </div>
        </div>
      )}
    </>
  ) : null;

  return (
    <div className="fixed inset-0 pointer-events-none z-30 select-none">
      {/* TOP BAR & USTOZ RUSTAM LIVE COMMAND STRIP */}
      <div className="fixed top-0 inset-x-0 z-30 pointer-events-none flex flex-col gap-1 sm:gap-2 items-center p-1.5 sm:p-3 lg:p-4">
        {/* Top Header Bar (compact & scrollable if needed on narrow 360px portrait) */}
        <div
          {...hudGuardProps}
          className="w-full flex items-center justify-between gap-1.5 sm:gap-2 bg-slate-900/95 text-white px-2 py-1 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl shadow-xl pointer-events-auto border border-sky-500/35 overflow-x-auto no-scrollbar"
        >
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0 sm:flex-1">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 sm:gap-2 text-[10px] sm:text-[11px] uppercase tracking-wider text-sky-300 font-bold whitespace-nowrap">
                <span className="sm:hidden">{isFreeMode ? 'Mashq' : 'Zal'}</span>
                <span className="hidden sm:inline">
                  {isFreeMode ? '3D Sport Zali · Erkin Mashq' : '3D Sport Zali · 1-Sinf'}
                </span>
                <span className="text-slate-500">•</span>
                {isFreeMode ? (
                  <span className="text-emerald-300 font-mono-num">
                    {gymStatus.canEarnReward
                      ? `${gymStatus.dailyUsed}/${gymStatus.dailyCap}`
                      : gymStatus.isDailyCapped
                      ? `${gymStatus.dailyUsed}/${gymStatus.dailyCap}`
                      : formatCooldownMmSs(gymStatus.cooldownRemainingMs)}
                  </span>
                ) : (
                  <span className="text-emerald-300 font-mono-num">
                    <span className="sm:hidden">
                      {Math.min(step + (completed ? 0 : 1), totalSteps)}/{totalSteps}
                    </span>
                    <span className="hidden sm:inline">
                      Bosqich: {Math.min(step + (completed ? 0 : 1), totalSteps)}/{totalSteps}
                    </span>
                  </span>
                )}
                {snapshot?.timerSec !== null && snapshot?.timerSec !== undefined && (
                  <>
                    <span className="text-slate-500">•</span>
                    <span
                      className={`font-mono-num inline-flex items-center gap-0.5 sm:gap-1 ${
                        snapshot.timerSec <= 3 ? 'text-rose-400 font-extrabold' : 'text-amber-300'
                      }`}
                    >
                      <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                      {Math.ceil(snapshot.timerSec)}s
                    </span>
                  </>
                )}
              </div>
              <div className="hidden sm:flex text-xs sm:text-sm font-display font-extrabold text-white truncate items-center gap-2">
                <span className="truncate">
                  {isFreeMode ? 'Erkin Mashq va Rekord' : lessonPlan.topicTitle}
                </span>
                {isFreeMode && (
                  <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono-num font-bold bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-lg text-amber-300 shrink-0">
                    <Trophy className="w-3 h-3" />
                    Savat: {bestBall} · Shashka: {shashkaWins}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 ml-auto">
            <button
              type="button"
              onClick={() => {
                soundEngine.playEquip();
                setShowSelector(false);
                onToggleFreeMode(!isFreeMode);
              }}
              className={`min-h-[38px] min-w-[38px] sm:min-h-[36px] h-9.5 sm:h-9 px-2 py-1 sm:px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap touch-none ${
                isFreeMode
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-emerald-300'
              }`}
              title="Erkin Mashq va Rekord"
              aria-label="Erkin Mashq va Rekord"
            >
              <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Erkin Mashq</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playEquip();
                setShowSelector((prev) => !prev);
              }}
              className="min-h-[38px] min-w-[38px] sm:min-h-[36px] h-9.5 sm:h-9 px-2 py-1 sm:px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap touch-none"
              title="Dars tanlash (1–34)"
              aria-label="Dars tanlash"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden min-[400px]:inline sm:hidden">Dars</span>
              <span className="hidden sm:inline">Dars tanlash (1–34)</span>
            </button>

            <motion.div
              data-hud-coin-pill="true"
              animate={
                coinBouncePulse
                  ? { scale: [1, 1.15, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              style={{ willChange: 'transform' }}
              className="min-h-[38px] sm:min-h-[36px] h-9.5 sm:h-9 px-2 py-1 sm:px-3 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-mono-num font-bold border border-amber-500/35 flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
              title="Tangalar"
              aria-label={`Tangalar: ${profile.coins}`}
            >
              <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{profile.coins}</span>
            </motion.div>

            <button
              type="button"
              onClick={onToggleMute}
              className="min-w-[38px] min-h-[38px] sm:min-w-[36px] sm:min-h-[36px] h-9.5 w-9.5 sm:h-9 sm:w-9 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center transition cursor-pointer shrink-0 touch-none"
              title={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
              aria-label={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {onOpenPhotoStudio && (
              <button
                type="button"
                onClick={onOpenPhotoStudio}
                className="min-w-[40px] min-h-[40px] h-10 w-10 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-100 flex items-center justify-center text-base leading-none transition cursor-pointer shrink-0 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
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
                className="min-w-[40px] min-h-[40px] h-10 w-10 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 flex items-center justify-center font-display font-black text-base leading-none transition cursor-pointer shrink-0 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                title="Yo'riqnoma"
                aria-label="Yo'riqnoma"
              >
                !
              </button>
            )}

            <button
              type="button"
              onClick={onOpenXarita}
              className="min-h-[38px] min-w-[38px] sm:min-h-[36px] h-9.5 sm:h-9 px-2 py-1 sm:px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              title="Maktab va kampus xaritasi"
              aria-label="Xarita"
            >
              <span className="text-sm leading-none" aria-hidden="true">
                🗺️
              </span>
              <span className="hidden min-[380px]:flex flex-col items-start leading-none">
                <span className="font-display font-extrabold">Xarita</span>
                <span className="text-[9px] font-semibold text-emerald-100 hidden sm:inline">
                  Sport Zali
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Ustoz Rustam Live Command Strip (ultra-slim on mobile, compact on tablet/desktop) */}
        <div
          {...hudGuardProps}
          className="pointer-events-auto max-w-2xl w-full bg-white/95 border-2 border-sky-400/70 rounded-xl sm:rounded-2xl px-2 py-1 sm:px-4 sm:py-2 shadow-lg flex items-center justify-between gap-2 sm:gap-3"
        >
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-6 h-6 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <GraduationCap className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-xs sm:text-sm md:text-base text-slate-900 truncate">
                {commandText}
              </div>
              <div className="hidden md:block text-xs font-medium text-slate-600 truncate">
                {subHintText}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Lesson 19: KUN / TUN live badge */}
            {snapshot?.dayNightPhase && (
              <div
                className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-xl font-display font-extrabold text-[11px] sm:text-xs border-2 shadow-xs inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap ${
                  snapshot.dayNightPhase === 'kun'
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-indigo-950 border-indigo-500 text-indigo-100 animate-pulse'
                }`}
              >
                {snapshot.dayNightPhase === 'kun' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 shrink-0" />
                    <span>KUN — YUGUR!</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-300 shrink-0" />
                    <span>TUN — QOTIB TUR!</span>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleSpeakTeacher}
              className="min-h-[36px] min-w-[36px] sm:min-h-[36px] h-9 px-2 sm:px-3 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-800 text-xs font-bold border border-sky-300 transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap touch-none"
              title="Ustoz ko'rsatmasini tinglash"
              aria-label="Ustoz ko'rsatmasini tinglash"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Tinglash</span>
            </button>
          </div>
        </div>
      </div>

      {/* LESSON SELECTOR DRAWER MODAL (1–34) */}
      {showSelector && (
        <div
          {...hudGuardProps}
          className="fixed top-14 sm:top-20 left-3 right-3 sm:left-4 sm:right-4 max-w-2xl mx-auto bg-slate-900/98 border border-sky-500/45 rounded-2xl p-3 sm:p-4 shadow-2xl pointer-events-auto max-h-[85dvh] overflow-y-auto z-40"
        >
          <div className="flex justify-between items-center mb-3 border-b border-slate-700 pb-2">
            <h3 className="text-white font-display font-bold text-sm">
              Jismoniy tarbiya: Barcha 34 ta 3D dars
            </h3>
            <button
              type="button"
              onClick={() => setShowSelector(false)}
              className="min-h-[44px] sm:min-h-[32px] text-slate-300 hover:text-white text-xs font-bold px-3 py-1.5 bg-slate-800 rounded-lg cursor-pointer inline-flex items-center gap-1 touch-none"
            >
              <X className="w-3.5 h-3.5" />
              <span>Yopish</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {PE_GRADE_1_LESSONS.map((l, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundEngine.playEquip();
                  if (isFreeMode) onToggleFreeMode(false);
                  onSelectLesson(idx);
                  setShowSelector(false);
                }}
                className={`min-h-[44px] text-left p-2.5 rounded-xl text-xs transition border cursor-pointer ${
                  !isFreeMode && activePeLessonIndex === idx
                    ? 'bg-sky-600 text-white border-sky-400 font-bold shadow-lg'
                    : 'bg-slate-800/85 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <div className="text-[10px] text-sky-300 font-bold">{idx + 1}-dars</div>
                <div className="truncate">{l.topicTitle.split(':')[1]?.trim() || l.topicTitle}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* FLOATING ETHICS / LOCKER ROOM ARCADE RIBBON TOAST */}
      <ArcadeFeedbackToast
        feedback={ethicsFeedback}
        topClassName="top-24 sm:top-28"
        zIndexClassName="z-40"
      />

      {/* CENTER-BOTTOM CONTEXTUAL 3D MECHANIC BARS (Elevated on < sm portrait, centered between corners on sm+) */}
      {contextualGymHudNode && (
        <div className="pointer-events-none fixed bottom-44 sm:bottom-5 left-1/2 -translate-x-1/2 z-30 w-full max-w-[calc(100vw-1.5rem)] sm:max-w-[min(24rem,calc(100vw-24rem))] md:max-w-md flex flex-col items-center gap-2">
          {contextualGymHudNode}
        </div>
      )}

      {/* Bottom-Left: Movement D-Pad */}
      <div
        {...hudGuardProps}
        className="pointer-events-auto fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-2.5 sm:bottom-5 sm:left-5 z-30 touch-none select-none"
      >
        <div className="grid grid-cols-3 gap-1 sm:gap-1.5 bg-white/95 border border-slate-200 p-1.5 sm:p-2 rounded-2xl shadow-md">
          <div />
          <button
            type="button"
            {...makeHoldHandlers('up')}
            className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-sky-600 active:text-white text-slate-800 flex items-center justify-center transition-colors cursor-pointer touch-none select-none"
            aria-label="Oldinga yurish"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            {...makeHoldHandlers('left')}
            className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-sky-600 active:text-white text-slate-800 flex items-center justify-center transition-colors cursor-pointer touch-none select-none"
            aria-label="Chapga yurish"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            {...makeHoldHandlers('down')}
            className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-sky-600 active:text-white text-slate-800 flex items-center justify-center transition-colors cursor-pointer touch-none select-none"
            aria-label="Orqaga yurish"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            {...makeHoldHandlers('right')}
            className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-sky-600 active:text-white text-slate-800 flex items-center justify-center transition-colors cursor-pointer touch-none select-none"
            aria-label="O'ngga yurish"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bottom-Right: [E] Harakat + Space Sakrash/Bajarish */}
      <div
        {...hudGuardProps}
        className="pointer-events-auto fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-2.5 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-1.5 sm:gap-2 touch-none select-none"
      >
        {snapshot?.actionPrompt && !completed && (
          <button
            type="button"
            onClick={onActionTrigger}
            className="min-h-[44px] min-w-[44px] h-11 px-3.5 sm:px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-display font-extrabold text-xs shadow-md border border-amber-500 cursor-pointer whitespace-nowrap touch-none select-none"
          >
            Harakat (E)
          </button>
        )}
        <button
          type="button"
          {...makeHoldHandlers('jump')}
          className="min-h-[48px] min-w-[88px] h-12 sm:h-14 px-4 sm:px-5 rounded-2xl bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white font-display font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer touch-none select-none whitespace-nowrap"
        >
          Sakrash
        </button>
      </div>
    </div>
  );
};
