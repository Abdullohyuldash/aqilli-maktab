import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { AutoFitModal } from './AutoFitModal';

interface OnboardingGuideModalProps {
  onConfirm: () => void;
}

const GUIDE_STEPS = [
  {
    emoji: '🚦',
    title: "Yashil chiroqda o'ting",
    desc: "Zebra orqali xavfsiz o'ting",
    surfaceClass: 'bg-emerald-50/85 border-emerald-200',
    iconBgClass: 'bg-white border-emerald-200/80',
    titleClass: 'text-emerald-950',
    descClass: 'text-emerald-800',
  },
  {
    emoji: '🗺️',
    title: 'Xaritadan foydalaning',
    desc: "Barcha bino va qavatlarga 1 bosishda o'ting",
    surfaceClass: 'bg-sky-50/85 border-sky-200',
    iconBgClass: 'bg-white border-sky-200/80',
    titleClass: 'text-sky-950',
    descClass: 'text-sky-800',
  },
  {
    emoji: '📚',
    title: '3 ta dars qiling',
    desc: "Tanga, XP va mukofotlar yig'ing",
    surfaceClass: 'bg-amber-50/85 border-amber-200',
    iconBgClass: 'bg-white border-amber-200/80',
    titleClass: 'text-amber-950',
    descClass: 'text-amber-800',
  },
] as const;

export const OnboardingGuideModal: React.FC<OnboardingGuideModalProps> = ({ onConfirm }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onConfirm();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onConfirm]);

  return (
    <AutoFitModal
      overlayClassName="bg-slate-900/55 z-50"
      widthRatio={0.94}
      heightRatio={0.92}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-guide-title"
        className="w-[620px] max-w-[calc(100vw-24px)] bg-white border border-slate-200 rounded-3xl shadow-2xl p-5 sm:p-6 text-slate-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <h2
              id="onboarding-guide-title"
              className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight"
            >
              Tezkor yo&apos;riqnoma
            </h2>
          </div>

          <button
            type="button"
            onClick={onConfirm}
            aria-label="Yopish"
            className="min-w-[40px] min-h-[40px] w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Visual Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {GUIDE_STEPS.map((step, index) => (
            <div
              key={step.title}
              className={`rounded-2xl border p-4 flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2.5 ${step.surfaceClass}`}
            >
              <div className="flex items-center gap-2 shrink-0">
                <div
                  className={`w-11 h-11 rounded-xl border shadow-xs flex items-center justify-center text-2xl leading-none ${step.iconBgClass}`}
                  aria-hidden="true"
                >
                  {step.emoji}
                </div>
                <span className="hidden sm:inline text-xs font-mono-num font-bold text-slate-500">
                  0{index + 1}
                </span>
              </div>
              <div className="min-w-0">
                <div className={`font-display font-extrabold text-sm sm:text-base leading-snug ${step.titleClass}`}>
                  {step.title}
                </div>
                <p className={`text-xs sm:text-[13px] font-medium mt-0.5 leading-snug ${step.descClass}`}>
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Compact Control Row */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-semibold text-slate-600">
          <span>
            <strong className="text-slate-900">WASD / Joystik</strong> — Yurish
          </span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="text-slate-900">Space</strong> — Sakrash
          </span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span>
            <strong className="text-slate-900">E</strong> — Harakat
          </span>
        </div>

        {/* Primary Action */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full sm:w-auto min-w-[210px] min-h-[46px] px-7 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-display font-extrabold text-sm sm:text-base shadow-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            ✅ Tushunarli!
          </button>
        </div>
      </div>
    </AutoFitModal>
  );
};
