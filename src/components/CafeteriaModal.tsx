import React from 'react';
import { Check, Coins, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { ActiveFoodBuff } from '../types';
import { DEV_UNLIMITED_COINS } from '../utils/storage';
import { AutoFitModal } from './AutoFitModal';

export interface CafeteriaSnackOption {
  id: ActiveFoodBuff['id'];
  name: string;
  emoji: string;
  price: number;
  durationMinutes: number;
  buffLabel: string;
  shortHudLabel: string;
  fact: string;
  speedMultiplier: number;
  xpMultiplier: number;
  coinMultiplier: number;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export const CAFETERIA_SNACKS: CafeteriaSnackOption[] = [
  {
    id: 'apple',
    name: 'Yangi Olma',
    emoji: '🍎',
    price: 10,
    durationMinutes: 3,
    buffLabel: '+25% tezroq yugurish',
    shortHudLabel: '+25% Tezlik',
    fact: 'Vitaminlarga boy, immunitetni mustahkamlaydi!',
    speedMultiplier: 1.25,
    xpMultiplier: 1,
    coinMultiplier: 1,
    accentBg: 'bg-rose-50',
    accentBorder: 'border-rose-200',
    accentText: 'text-rose-700',
  },
  {
    id: 'milk',
    name: 'Issiq Sut',
    emoji: '🥛',
    price: 15,
    durationMinutes: 3,
    buffLabel: '+15% XP bonusi',
    shortHudLabel: '+15% XP',
    fact: 'Kalsiyga boy, suyak va tishlarni baquvvat qiladi!',
    speedMultiplier: 1,
    xpMultiplier: 1.15,
    coinMultiplier: 1,
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    accentText: 'text-sky-700',
  },
  {
    id: 'tea_bread',
    name: "Ko'k Choy va Shirin Non",
    emoji: '🫖',
    price: 12,
    durationMinutes: 3,
    buffLabel: '+10% tezlik va +10% XP',
    shortHudLabel: '+10% Tezlik/+10% XP',
    fact: "Tanaffusda tetiklik va yaxshi kayfiyat bag'ishlaydi!",
    speedMultiplier: 1.1,
    xpMultiplier: 1.1,
    coinMultiplier: 1,
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    accentText: 'text-emerald-700',
  },
  {
    id: 'walnut_honey',
    name: "Yong'oq va Asal",
    emoji: '🥜',
    price: 25,
    durationMinutes: 4,
    buffLabel: '+20% XP va +15% tanga',
    shortHudLabel: '+20% XP/+15% Tanga',
    fact: 'Miya va xotira faoliyatini kuchaytiruvchi aql ozuqasi!',
    speedMultiplier: 1,
    xpMultiplier: 1.2,
    coinMultiplier: 1.15,
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-200',
    accentText: 'text-amber-800',
  },
];

interface CafeteriaModalProps {
  coins: number;
  activeBuff: ActiveFoodBuff | null;
  onPurchase: (snack: CafeteriaSnackOption) => void;
  onClose: () => void;
}

export const CafeteriaModal: React.FC<CafeteriaModalProps> = ({
  coins,
  activeBuff,
  onPurchase,
  onClose,
}) => {
  const isBuffCurrentlyActive = Boolean(activeBuff && activeBuff.expiresAt > Date.now());

  return (
    <AutoFitModal overlayClassName="z-50 bg-slate-900/65 p-2 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cafeteria-modal-title"
        className="w-[min(740px,95vw)] max-h-[90dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border-4 border-orange-300 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 px-4 py-3 sm:px-6 sm:py-4 text-white shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-inner">
              <UtensilsCrossed className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="min-w-0">
              <h2
                id="cafeteria-modal-title"
                className="font-display text-lg sm:text-2xl font-extrabold tracking-tight truncate"
              >
                Maktab Bufeti — Sog&apos;lom Ovqatlar
              </h2>
              <p className="text-xs font-semibold text-orange-100 truncate">
                To&apos;g&apos;ri ovqatlaning va darslarda yanada faol bo&apos;ling!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
            <div className="flex items-center gap-2 rounded-2xl border border-amber-200/40 bg-amber-950/25 px-3 py-1.5 font-display text-sm sm:text-base font-extrabold text-amber-100 whitespace-nowrap min-h-[40px]">
              <Coins className="h-4 w-4 text-amber-300" />
              <span>{DEV_UNLIMITED_COINS ? '∞' : coins}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="flex min-w-[44px] min-h-[44px] h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-white/20 text-white transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-3 sm:space-y-4 bg-orange-50/40 p-3 sm:p-6">
          {isBuffCurrentlyActive && activeBuff && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-900">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Hozir faol kuchaytirgich: <strong>{activeBuff.emoji} {activeBuff.label}</strong>
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-700 whitespace-nowrap">
                Yangi taom uni almashtiradi
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:gap-3.5 sm:grid-cols-2">
            {CAFETERIA_SNACKS.map((snack) => {
              const canAfford = DEV_UNLIMITED_COINS || coins >= snack.price;
              const isSameActive = isBuffCurrentlyActive && activeBuff?.id === snack.id;

              return (
                <div
                  key={snack.id}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 sm:p-4 transition ${snack.accentBg} ${snack.accentBorder}`}
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl border border-white bg-white text-2xl sm:text-3xl shadow-sm">
                        {snack.emoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                          {snack.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-bold text-slate-500">
                          {snack.price} tanga · {snack.durationMinutes} daqiqa
                        </p>
                        <p className={`mt-1.5 text-xs sm:text-sm font-extrabold ${snack.accentText}`}>
                          {snack.buffLabel}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2.5 sm:mt-3 text-xs font-medium leading-relaxed text-slate-700">
                      {snack.fact}
                    </p>
                  </div>

                  <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-3">
                    {isSameActive ? (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                        <Check className="h-4 w-4" />
                        Faol (yangilash mumkin)
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-slate-500">
                        Sog&apos;lom tanlov
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onPurchase(snack)}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                        canAfford
                          ? 'bg-orange-500 text-white shadow-sm hover:bg-orange-600 active:scale-[0.98] cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Coins className="h-3.5 w-3.5" />
                      <span>
                        {canAfford ? `Olish (${snack.price})` : `${snack.price} tanga kerak`}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Educational Rule Banner */}
          <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 px-3.5 py-2.5 sm:px-4 sm:py-3 text-center text-xs sm:text-sm font-bold text-rose-800">
            🚫 Gazli ichimlik va chipslar sotilmaydi — maktabimizda faqat sog&apos;lom taomlar!
          </div>
        </div>
      </div>
    </AutoFitModal>
  );
};
