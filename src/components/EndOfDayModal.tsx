import React from 'react';
import { BookOpen, Coins, Moon, Sparkles, Sun, X } from 'lucide-react';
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
  onStartNextDay: () => void;
  onClose: () => void;
}

export const EndOfDayModal: React.FC<EndOfDayModalProps> = ({
  studentName,
  grade,
  gameDay,
  dayStats,
  onStartNextDay,
  onClose,
}) => {
  const safeDay = Math.max(1, Math.floor(gameDay || 1));
  const lessons = Math.max(0, Math.floor(dayStats.lessons || 0));
  const coins = Math.max(0, Math.floor(dayStats.coins || 0));
  const xp = Math.max(0, Math.floor(dayStats.xp || 0));

  const encouragementText =
    lessons >= 2
      ? `Ajoyib natija, ${studentName}! Bugun ${lessons} ta darsni muvaffaqiyatli tugatib, katta bilimga ega bo'ldingiz.`
      : lessons === 1
      ? `Barakalla, ${studentName}! Bugungi dars va harakatlaringiz bilan maktabda a'lo kun o'tkazdingiz.`
      : coins > 0 || xp > 0
      ? `Yaxshi harakat, ${studentName}! Bugun maktabda foydali tajriba va mukofotlar to'pladingiz.`
      : `Bugungi maktab sayohatingiz yakunlandi, ${studentName}. Ertaga yangi darslarda yanada faol bo'ling!`;

  return (
    <AutoFitModal overlayClassName="bg-slate-950/70 z-50">
      <div className="w-[560px] max-w-[94vw] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Warm Evening / Sunset Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-purple-900 to-amber-700 px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-200 shrink-0">
              <Moon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-tight">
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
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Today's Achievements Summary */}
        <div className="p-5 sm:p-6 bg-slate-50/80 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Bugungi yutuqlaringiz
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 text-center shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-2">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="font-mono-num font-extrabold text-xl sm:text-2xl text-slate-900 leading-none">
                {lessons}
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-1.5">
                ta dars
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-amber-200/90 p-3.5 sm:p-4 text-center shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-2">
                <Coins className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="font-mono-num font-extrabold text-xl sm:text-2xl text-amber-700 leading-none">
                +{coins}
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-1.5">
                tanga
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-indigo-200/90 p-3.5 sm:p-4 text-center shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto mb-2">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="font-mono-num font-extrabold text-xl sm:text-2xl text-indigo-700 leading-none">
                +{xp}
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-1.5">
                XP tajriba
              </div>
            </div>
          </div>

          {/* Encouraging Message Card */}
          <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 text-sm text-amber-950 font-medium leading-relaxed">
            {encouragementText}
          </div>

          <div className="text-xs text-slate-500 font-medium text-center">
            Ertangi kun boshlanganda ko&apos;cha narigi tomonidagi svetofor oldidan xavfsiz o&apos;tib maktabga kirasiz.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-5 sm:px-6 py-4 bg-white border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Maktabda qolish
          </button>
          <button
            type="button"
            onClick={onStartNextDay}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-display font-extrabold text-sm shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <Sun className="w-4 h-4 shrink-0" />
            <span>🌅 Ertangi kunni boshlash</span>
          </button>
        </div>
      </div>
    </AutoFitModal>
  );
};
