import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Coins,
  Flame,
  Gamepad2,
  Gift,
  Hand,
  Sparkles,
  Star,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { DailyQuestId, MANDATORY_LESSONS_PER_DAY, PlayerProfile } from '../types';
import {
  getLevelProgress,
  getLocalDateKey,
  getStreakGiftReward,
} from '../data/gamification';
import { soundEngine } from '../utils/sound';
import { AutoFitModal } from './AutoFitModal';
import { ConfettiCanvas } from './ConfettiCanvas';

interface QuestsModalProps {
  profile: PlayerProfile;
  onClaimQuest: (questId: DailyQuestId) => void;
  onClaimStreakBonus: () => void;
  onClose: () => void;
}

export const QuestsModal: React.FC<QuestsModalProps> = ({
  profile,
  onClaimQuest,
  onClaimStreakBonus,
  onClose,
}) => {
  const [burstActive, setBurstActive] = useState(false);
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  const triggerCelebration = () => {
    soundEngine.playAwardUnlocked();
    setBurstActive(true);
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      setBurstActive(false);
      burstTimerRef.current = null;
    }, 2600);
  };

  const todayStr = getLocalDateKey();
  const streakDays = Math.max(1, profile.streakDays || 1);
  const currentCycleDay = ((streakDays - 1) % 7) + 1;
  const streakClaimedToday = profile.streakBonusClaimedDate === todayStr;
  const streakReward = getStreakGiftReward(streakDays);
  const levelInfo = getLevelProgress(profile.xp);

  const dayLessonsCompleted = Math.max(0, Math.floor(profile.dayLessonsCompleted ?? 0));
  const mandatoryDone = dayLessonsCompleted >= MANDATORY_LESSONS_PER_DAY;
  const mandatoryPct = Math.min(
    100,
    Math.round((dayLessonsCompleted / MANDATORY_LESSONS_PER_DAY) * 100)
  );
  const allRecommendedDone =
    profile.dailyQuests.length > 0 &&
    profile.dailyQuests.every((q) => q.progress >= q.target);

  return (
    <>
      <ConfettiCanvas active={burstActive} zIndexClass="z-[75]" />
      <AutoFitModal overlayClassName="bg-slate-900/60 z-50 p-2 sm:p-4">
        <div className="w-[880px] max-w-[96vw] max-h-[92dvh] flex flex-col bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-white shrink-0">
                <Target className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-extrabold text-lg sm:text-2xl text-white leading-tight truncate">
                  Kunlik Vazifalar (3 Bosqich)
                </h2>
                <p className="text-emerald-50 text-xs sm:text-sm font-medium mt-0.5 truncate">
                  {levelInfo.level}-daraja · {levelInfo.title} ·{' '}
                  <strong className="font-mono-num text-white">{levelInfo.currentXp} XP</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-10 sm:h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-5 bg-slate-50/80 space-y-4">
            {/* Tier 1: Majburiy (Kunlik Burch) */}
            <section className="rounded-2xl border-2 border-rose-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base leading-none" aria-hidden="true">
                    🔴
                  </span>
                  <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                    Majburiy (Kunlik Burch)
                  </h3>
                </div>

                {mandatoryDone ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-display font-extrabold text-xs">
                    ✅ Bajarildi
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-mono-num font-extrabold text-xs tabular-nums">
                    {dayLessonsCompleted} / {MANDATORY_LESSONS_PER_DAY} dars
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-sm sm:text-base text-slate-900">
                    Bugun 3 ta fan darsini tugatish ({dayLessonsCompleted}/{MANDATORY_LESSONS_PER_DAY})
                  </div>
                  <div className="text-xs text-rose-700 font-semibold mt-0.5 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Bajarilmasa kun yakunida -15 tanga jarima</span>
                  </div>
                </div>
              </div>

              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    mandatoryDone ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${mandatoryPct}%` }}
                />
              </div>
            </section>

            {/* Tier 2: Tavsiya etilgan (Qilsangiz katta bonus!) */}
            <section className="rounded-2xl border-2 border-amber-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base leading-none" aria-hidden="true">
                    🟡
                  </span>
                  <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                    Tavsiya etilgan (Qilsangiz katta bonus!)
                  </h3>
                </div>

                {allRecommendedDone && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 font-display font-extrabold text-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600 shrink-0" />
                    <span>+25 tanga bonusi tayyor!</span>
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs sm:text-sm font-semibold text-amber-950">
                🌟 Barcha tavsiya etilgan vazifalar bajarilsa, kun yakunida +25 tanga &apos;Namunali Kun&apos; bonusi!
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {profile.dailyQuests.map((quest) => {
                  const isDone = quest.progress >= quest.target;
                  const canClaim = isDone && !quest.claimed;
                  const pct =
                    quest.target > 0
                      ? Math.min(100, Math.round((quest.progress / quest.target) * 100))
                      : 100;

                  return (
                    <div
                      key={quest.id}
                      className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                        quest.claimed
                          ? 'bg-emerald-50/70 border-emerald-300'
                          : canClaim
                          ? 'bg-emerald-50/40 border-emerald-500 shadow-xs'
                          : 'bg-slate-50/60 border-slate-200'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                            {quest.id === 'daily_sport' ? (
                              <Activity className="w-5 h-5 text-sky-600" />
                            ) : quest.id === 'daily_greet' ? (
                              <Hand className="w-5 h-5 text-amber-600" />
                            ) : (
                              <BookOpen className="w-5 h-5 text-emerald-600" />
                            )}
                          </div>
                          <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-mono-num font-extrabold text-xs tabular-nums">
                            {Math.min(quest.progress, quest.target)} / {quest.target}
                          </span>
                        </div>

                        <h4 className="font-display font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                          {quest.title}
                        </h4>

                        <div className="w-full h-2 rounded-full bg-slate-200/80 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isDone ? 'bg-emerald-500' : 'bg-teal-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex items-center gap-2 text-xs font-mono-num font-extrabold tabular-nums">
                          <span className="inline-flex items-center gap-1 text-amber-800">
                            <Coins className="w-3.5 h-3.5 text-amber-500" />+{quest.rewardCoins}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 text-indigo-700">
                            <Sparkles className="w-3 h-3" />+{quest.rewardXp} XP
                          </span>
                        </div>
                      </div>

                      {quest.claimed ? (
                        <div className="w-full py-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5">
                          <Check className="w-4 h-4" strokeWidth={3} />
                          <span>Mukofot olindi</span>
                        </div>
                      ) : canClaim ? (
                        <button
                          type="button"
                          onClick={() => {
                            triggerCelebration();
                            onClaimQuest(quest.id);
                          }}
                          className="w-full min-h-[40px] py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-extrabold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                          Mukofotni olish
                        </button>
                      ) : (
                        <div className="w-full py-2 rounded-xl bg-white border border-slate-200 text-slate-500 font-display font-bold text-xs sm:text-sm text-center">
                          Bajarilmoqda ({Math.min(quest.progress, quest.target)}/{quest.target})
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Tier 3: Ixtiyoriy */}
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 sm:p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center shrink-0">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-1.5">
                  <span aria-hidden="true">🟢</span>
                  <span>Ixtiyoriy (Erkin mashg&apos;ulot)</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 font-medium mt-0.5 leading-relaxed">
                  Bo&apos;sh vaqtingizda <strong>Tanaffus o&apos;yinlari</strong>da qo&apos;shimcha tanga yig&apos;ing,{' '}
                  <strong>Maktab Do&apos;koni</strong>dan yangi kiyimlar sotib oling va yo&apos;laklardagi{' '}
                  <strong>Devor plakatlari</strong>ni o&apos;qib bilimingizni boyiting!
                </p>
              </div>
            </section>

            {/* 7-Day Streak Banner */}
            <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 border border-amber-300 rounded-2xl p-3.5 sm:p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-1.5">
                      <span>Ketma-ket kunlar (Streak):</span>
                      <span className="text-orange-600 font-mono-num">{streakDays} kun</span>
                    </div>
                    <div className="text-xs text-slate-600 font-medium">
                      Har kuni kiring — 7-kungacha sovg&lsquo;alar kattalashib boradi!
                    </div>
                  </div>
                </div>

                {streakClaimedToday ? (
                  <div className="px-3.5 py-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-display font-bold text-xs flex items-center gap-1.5 shrink-0">
                    <Check className="w-4 h-4" strokeWidth={3} />
                    <span>Bugungi sovg&lsquo;a olindi</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      triggerCelebration();
                      onClaimStreakBonus();
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-[0.99] text-white font-display font-extrabold text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                  >
                    <Gift className="w-4 h-4 shrink-0" />
                    <span>
                      Streak sovg&lsquo;asi (+{streakReward.coins} tanga, +{streakReward.xp} XP)
                    </span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                  const dayGift = getStreakGiftReward(dayNum);
                  const isToday = dayNum === currentCycleDay;
                  const isPastCompleted =
                    dayNum < currentCycleDay || (isToday && streakClaimedToday);
                  const isReadyToday = isToday && !streakClaimedToday;

                  return (
                    <div
                      key={dayNum}
                      className={`rounded-xl border px-1.5 py-1.5 text-center transition-colors ${
                        isReadyToday
                          ? 'bg-amber-400/25 border-orange-500 ring-2 ring-orange-400/50'
                          : isPastCompleted
                          ? 'bg-emerald-50 border-emerald-300'
                          : 'bg-white/80 border-amber-200/80'
                      }`}
                    >
                      <div className="text-[10px] sm:text-[11px] font-bold text-slate-600">
                        {dayNum}-kun
                      </div>
                      <div className="flex items-center justify-center my-0.5" aria-hidden="true">
                        {isPastCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : isReadyToday ? (
                          <Gift className="w-4 h-4 text-orange-500" />
                        ) : dayNum === 7 ? (
                          <Trophy className="w-4 h-4 text-amber-500" />
                        ) : (
                          <Coins className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                      <div className="font-mono-num font-extrabold text-[10px] sm:text-[11px] text-amber-800 inline-flex items-center justify-center gap-0.5">
                        +{dayGift.coins}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 sm:px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-4 shrink-0">
            <div className="text-xs sm:text-sm text-slate-600 font-medium flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-500 shrink-0" />
                <strong className="text-slate-900 font-mono-num">{profile.coins} tanga</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                <strong className="text-slate-900 font-mono-num">{profile.xp} XP</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-6 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-display font-bold text-sm shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              Yopish
            </button>
          </div>
        </div>
      </AutoFitModal>
    </>
  );
};
