import React, { useEffect, useRef, useState } from 'react';
import { Activity, BookOpen, Check, CheckCircle2, Coins, Flame, Gift, Hand, Sparkles, Target, Trophy, X } from 'lucide-react';
import { DailyQuestId, PlayerProfile } from '../types';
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

  return (
    <>
      <ConfettiCanvas active={burstActive} zIndexClass="z-[75]" />
      <AutoFitModal overlayClassName="bg-slate-900/60 z-50">
        <div className="w-[860px] max-w-[96vw] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-white shrink-0">
                <Target className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-tight truncate">
                  Kunlik Vazifalar va Faollik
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
              className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 bg-slate-50/80 space-y-4">
            {/* Top Streak Banner + 7-Day Visual Strip */}
            <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 border-2 border-amber-300 rounded-2xl p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
                    <Flame className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-display font-extrabold text-base sm:text-lg text-slate-900 flex items-center gap-1.5">
                      <Flame className="w-5 h-5 text-orange-500 shrink-0" />
                      <span>Ketma-ket kunlar (Streak):</span>
                      <span className="text-orange-600 font-mono-num">{streakDays} kun</span>
                    </div>
                    <div className="text-xs text-slate-600 font-medium">
                      Har kuni maktabga kiring — 7-kungacha sovg&lsquo;alar kattalashib boradi!
                    </div>
                  </div>
                </div>

                {streakClaimedToday ? (
                  <div className="px-4 py-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 shrink-0">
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
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-[0.99] text-white font-display font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                  >
                    <Gift className="w-4 h-4 shrink-0" />
                    <span className="inline-flex items-center gap-1">
                      Kunlik streak sovg&lsquo;asini olish (+{streakReward.coins} tanga, +
                      {streakReward.xp} XP)
                    </span>
                  </button>
                )}
              </div>

              {/* 7-Day Calendar Strip */}
              <div className="grid grid-cols-7 gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                  const dayGift = getStreakGiftReward(dayNum);
                  const isToday = dayNum === currentCycleDay;
                  const isPastCompleted = dayNum < currentCycleDay || (isToday && streakClaimedToday);
                  const isReadyToday = isToday && !streakClaimedToday;

                  return (
                    <div
                      key={dayNum}
                      className={`rounded-xl border px-2 py-2 text-center transition-colors ${
                        isReadyToday
                          ? 'bg-amber-400/25 border-orange-500 ring-2 ring-orange-400/50'
                          : isPastCompleted
                          ? 'bg-emerald-50 border-emerald-300'
                          : 'bg-white/80 border-amber-200/80'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-slate-600">{dayNum}-kun</div>
                      <div className="flex items-center justify-center my-1" aria-hidden="true">
                        {isPastCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        ) : isReadyToday ? (
                          <Gift className="w-5 h-5 text-orange-500" />
                        ) : dayNum === 7 ? (
                          <Trophy className="w-5 h-5 text-amber-500" />
                        ) : (
                          <Coins className="w-5 h-5 text-amber-500" />
                        )}
                      </div>
                      <div className="font-mono-num font-extrabold text-[11px] text-amber-800 inline-flex items-center justify-center gap-0.5">
                        +{dayGift.coins}
                        <Coins className="w-3 h-3 text-amber-600 shrink-0" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3 Daily Quest Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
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
                    className={`rounded-2xl border-2 p-4 shadow-sm flex flex-col justify-between gap-3 transition-colors ${
                      quest.claimed
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : canClaim
                        ? 'bg-white border-emerald-500 shadow-md'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                          {quest.id === 'daily_sport' ? (
                            <Activity className="w-5 h-5 text-sky-600" />
                          ) : quest.id === 'daily_greet' ? (
                            <Hand className="w-5 h-5 text-amber-600" />
                          ) : (
                            <BookOpen className="w-5 h-5 text-emerald-600" />
                          )}
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono-num font-extrabold text-xs">
                          {Math.min(quest.progress, quest.target)} / {quest.target}
                        </span>
                      </div>

                      <h3 className="font-display font-extrabold text-base text-slate-900 leading-snug">
                        {quest.title}
                      </h3>

                      {/* Progress bar */}
                      <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isDone ? 'bg-emerald-500' : 'bg-teal-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {/* Reward Pills */}
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-mono-num font-extrabold text-xs">
                          <Coins className="w-3.5 h-3.5 text-amber-500" />+{quest.rewardCoins}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 font-mono-num font-extrabold text-xs">
                          <Sparkles className="w-3 h-3" />+{quest.rewardXp} XP
                        </span>
                      </div>
                    </div>

                    {quest.claimed ? (
                      <div className="w-full py-2.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-display font-bold text-sm flex items-center justify-center gap-1.5">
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
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-extrabold text-sm shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        Mukofotni olish
                      </button>
                    ) : (
                      <div className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-500 font-display font-bold text-sm text-center">
                        Bajarilmoqda ({Math.min(quest.progress, quest.target)}/{quest.target})
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between gap-4">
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
              className="px-7 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-display font-bold text-sm sm:text-base shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              Yopish
            </button>
          </div>
        </div>
      </AutoFitModal>
    </>
  );
};
