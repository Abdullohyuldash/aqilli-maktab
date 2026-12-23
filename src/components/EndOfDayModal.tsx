import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Coins,
  Moon,
  Sparkles,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { MANDATORY_LESSONS_PER_DAY } from '../types';
import { AutoFitModal } from './AutoFitModal';

export interface DayStatsSummary {
  lessons: number;
  coins: number;
  xp: number;
}

interface EndOfDayModalProps {
  studentName: string;
  grade: number;
  gameDay: number;
  dayStats: DayStatsSummary;
  dayLessonsCompleted: number;
  allRecommendedCompleted: boolean;
  perfectDayBonusAlreadyClaimed?: boolean;
  onStartNextDay: () => void;
  onClose: () => void;
}

export const EndOfDayModal: React.FC<EndOfDayModalProps> = ({
  studentName,
  grade,
  gameDay,
  dayStats,
  dayLessonsCompleted,
  allRecommendedCompleted,
  perfectDayBonusAlreadyClaimed = false,
  onStartNextDay,
  onClose,
}) => {
  const safeDay = Math.max(1, Math.floor(gameDay || 1));
  const lessons = Math.max(0, Math.floor(dayStats.lessons || 0));
  const coins = Math.max(0, Math.floor(dayStats.coins || 0));
  const xp = Math.max(0, Math.floor(dayStats.xp || 0));
  const mandatoryCount = Math.max(0, Math.floor(dayLessonsCompleted || 0));
  const mandatoryMissing = mandatoryCount < MANDATORY_LESSONS_PER_DAY;
  const perfectDayEarned = !mandatoryMissing && allRecommendedCompleted;
  const canClaimPerfectBonus = perfectDayEarned && !perfectDayBonusAlreadyClaimed;

  const encouragementText = canClaimPerfectBonus
    ? `A'lo darajada, ${studentName}! Majburiy 3 ta dars va barcha tavsiya etilgan vazifalarni bajarib, "Namunali Kun" unvoniga sazovor bo'ldingiz!`
    : !mandatoryMissing
    ? `Ajoyib natija, ${studentName}! Bugungi majburiy ${MANDATORY_LESSONS_PER_DAY} ta darsni muvaffaqiyatli bajardingiz!`
    : `Bugun ${mandatoryCount}/${MANDATORY_LESSONS_PER_DAY} ta majburiy dars bajarildi, ${studentName}. Yana ${
        MANDATORY_LESSONS_PER_DAY - mandatoryCount
      } ta dars tugatsangiz jarimasiz uyga ketishingiz mumkin!`;

  return (
    <AutoFitModal overlayClassName="bg-slate-950/70 z-50 p-2 sm:p-4">
      <div className="w-[min(580px,95vw)] max-h-[90dvh] flex flex-col bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Warm Evening / Sunset Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-purple-900 to-amber-700 px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-200 shrink-0">
              <Moon className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-lg sm:text-2xl text-white leading-tight truncate">
                🌙 {safeDay}-o&apos;quv kuni yakuni
              </h2>
              <p className="text-amber-100/90 text-xs sm:text-sm font-medium mt-0.5 truncate">
                {studentName} · {grade}-sinf o&apos;quvchisi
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

        {/* Today's Achievements Summary */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-6 bg-slate-50/80 space-y-3 sm:space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Bugungi yutuqlaringiz
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="bg-white rounded-2xl border border-slate-200 p-2.5 sm:p-4 text-center shadow-xs">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-1.5 sm:mb-2">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="font-mono-num font-extrabold text-lg sm:text-2xl text-slate-900 leading-none tabular-nums">
                {Math.max(lessons, mandatoryCount)} / {MANDATORY_LESSONS_PER_DAY}
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-1.5">
                majburiy dars
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-amber-200/90 p-2.5 sm:p-4 text-center shadow-xs">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-1.5 sm:mb-2">
                <Coins className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="font-mono-num font-extrabold text-lg sm:text-2xl text-amber-700 leading-none tabular-nums">
                +{coins}
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-1.5">
                tanga
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-indigo-200/90 p-2.5 sm:p-4 text-center shadow-xs">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto mb-1.5 sm:mb-2">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="font-mono-num font-extrabold text-lg sm:text-2xl text-indigo-700 leading-none tabular-nums">
                +{xp}
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-1.5">
                XP tajriba
              </div>
            </div>
          </div>

          {/* Mandatory Penalty Warning OR Perfect Day Celebration */}
          {mandatoryMissing ? (
            <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-3.5 sm:p-4 flex items-start gap-3 text-rose-950">
              <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="text-xs sm:text-sm font-semibold leading-relaxed">
                ⚠️ Bugungi majburiy 3 ta darsdan {mandatoryCount}/3 tasi bajarildi! Agar hozir uyga ketsangiz{' '}
                <strong className="text-rose-700">-15 tanga jarima</strong> yoziladi.
              </div>
            </div>
          ) : canClaimPerfectBonus ? (
            <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-yellow-50 to-emerald-50 p-3.5 sm:p-4 flex items-center gap-3 text-amber-950 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
                <Star className="w-5 h-5 fill-current" />
              </div>
              <div className="min-w-0">
                <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                  🌟 Namunali Kun Bonusi! +25 tanga
                </div>
                <div className="text-xs sm:text-sm text-amber-900 font-medium mt-0.5">
                  Majburiy 3 ta dars va barcha tavsiya etilgan vazifalar to&apos;liq bajarildi!
                </div>
              </div>
            </div>
          ) : perfectDayBonusAlreadyClaimed ? (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 sm:p-4 flex items-center gap-3 text-emerald-950">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div className="text-xs sm:text-sm font-semibold">
                ✅ Bugungi &apos;Namunali Kun&apos; bonusi (+25 tanga) allaqachon olingan.
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 sm:p-4 flex items-center gap-3 text-emerald-950">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div className="text-xs sm:text-sm font-semibold">
                ✅ Majburiy {MANDATORY_LESSONS_PER_DAY} ta dars bajarildi! Barcha tavsiya etilgan vazifalarni ham tugatsangiz +25 tanga bonus olasiz.
              </div>
            </div>
          )}

          {/* Encouraging Message Card */}
          <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm text-amber-950 font-medium leading-relaxed">
            {encouragementText}
          </div>

          <div className="text-xs text-slate-500 font-medium text-center">
            Ertangi kun boshlanganda ko&apos;cha narigi tomonidagi svetofor oldidan xavfsiz o&apos;tib maktabga kirasiz.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 bg-white border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-2.5 shrink-0">
          {mandatoryMissing ? (
            <>
              <button
                type="button"
                onClick={onStartNextDay}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Baribir uyga ketish (-15 tanga)
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white font-display font-extrabold text-sm shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span>📚 Qaytib darslarni bajaraman</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Maktabda qolish
              </button>
              <button
                type="button"
                onClick={onStartNextDay}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-display font-extrabold text-sm shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Sun className="w-4 h-4 shrink-0" />
                <span>🌅 Ertangi kunni boshlash{canClaimPerfectBonus ? ' (+25 tanga)' : ''}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </AutoFitModal>
  );
};
