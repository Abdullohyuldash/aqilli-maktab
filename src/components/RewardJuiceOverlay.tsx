import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, Star } from 'lucide-react';
import { EthicsFeedbackToast } from '../types';

export interface LevelUpCelebrationInfo {
  id: number;
  level: number;
  title: string;
  xp: number;
}

interface FlyingCoinSpec {
  id: string;
  delay: number;
  midX: number;
  midY: number;
  targetX: number;
  targetY: number;
}

interface JuiceBurst {
  id: number;
  kind: 'reward' | 'penalty';
  deltaCoins: number;
  deltaXp: number;
  originX: number;
  originY: number;
  coins: FlyingCoinSpec[];
}

interface RewardJuiceOverlayProps {
  ethicsFeedback: EthicsFeedbackToast | null;
  levelUpInfo: LevelUpCelebrationInfo | null;
}

const SMOOTH_EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function resolveHudCoinTarget(): { x: number; y: number } {
  if (typeof window === 'undefined') return { x: 240, y: 36 };
  const pill = document.querySelector<HTMLElement>('[data-hud-coin-pill="true"]');
  if (pill) {
    const rect = pill.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
      };
    }
  }
  return {
    x: Math.max(window.innerWidth - 135, window.innerWidth * 0.65),
    y: 34,
  };
}

export const RewardJuiceOverlay: React.FC<RewardJuiceOverlayProps> = ({
  ethicsFeedback,
  levelUpInfo,
}) => {
  const [bursts, setBursts] = useState<JuiceBurst[]>([]);
  const [penaltyVignetteKey, setPenaltyVignetteKey] = useState<number | null>(null);

  useEffect(() => {
    if (!ethicsFeedback) return;

    const hasCoins = ethicsFeedback.deltaCoins !== 0;
    const hasXp = (ethicsFeedback.deltaXp ?? 0) > 0;
    if (!hasCoins && !hasXp) return;

    const originX = typeof window !== 'undefined' ? window.innerWidth * 0.5 : 400;
    const originY = typeof window !== 'undefined' ? window.innerHeight * 0.45 : 300;
    const target = resolveHudCoinTarget();

    // Keep to 4 lightweight flying coins max with gentle staggered arcs
    const coinCount = ethicsFeedback.kind === 'reward' && ethicsFeedback.deltaCoins > 0 ? 4 : 0;
    const coins: FlyingCoinSpec[] = Array.from({ length: coinCount }, (_, idx) => {
      const spread = (idx - (coinCount - 1) / 2) * 32;
      const midX = (originX + target.x) * 0.5 + spread;
      const midY = Math.min(originY, target.y) + 26 + (idx % 2) * 20;
      return {
        id: `${ethicsFeedback.id}-coin-${idx}`,
        delay: idx * 0.06,
        midX,
        midY,
        targetX: target.x,
        targetY: target.y,
      };
    });

    const newBurst: JuiceBurst = {
      id: ethicsFeedback.id,
      kind: ethicsFeedback.kind,
      deltaCoins: ethicsFeedback.deltaCoins,
      deltaXp: ethicsFeedback.deltaXp ?? 0,
      originX,
      originY,
      coins,
    };

    setBursts((prev) => [...prev.slice(-2), newBurst]);

    let vignetteTimer: number | null = null;
    if (ethicsFeedback.kind === 'penalty' && ethicsFeedback.deltaCoins < 0) {
      setPenaltyVignetteKey(ethicsFeedback.id);
      vignetteTimer = window.setTimeout(() => {
        setPenaltyVignetteKey((cur) => (cur === ethicsFeedback.id ? null : cur));
      }, 600);
    }

    const cleanupTimer = window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== newBurst.id));
    }, 1950);

    return () => {
      window.clearTimeout(cleanupTimer);
      if (vignetteTimer !== null) window.clearTimeout(vignetteTimer);
    };
  }, [ethicsFeedback]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-[45] select-none"
    >
      {/* Smooth 0.55s soft red edge-vignette flash on penalty (opacity-only, no shadows) */}
      <AnimatePresence>
        {penaltyVignetteKey !== null && (
          <motion.div
            key={`vignette-${penaltyVignetteKey}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, times: [0, 0.25, 1], ease: 'easeInOut' }}
            style={{
              willChange: 'opacity',
              background:
                'radial-gradient(circle at center, transparent 56%, rgba(244, 63, 94, 0.4) 100%)',
            }}
            className="pointer-events-none fixed inset-0"
          />
        )}
      </AnimatePresence>

      {/* Center-top Avatar Floating Coin/XP Bursts (1.8s readable duration) & 4 Flying Coins */}
      {bursts.map((burst) => (
        <React.Fragment key={burst.id}>
          {burst.kind === 'reward' ? (
            <div
              style={{ left: burst.originX, top: burst.originY }}
              className="pointer-events-none fixed -translate-x-1/2"
            >
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.65 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: [10, -14, -54, -72],
                  scale: [0.65, 1.12, 1, 0.96],
                }}
                transition={{
                  duration: 1.8,
                  times: [0, 0.14, 0.75, 1],
                  ease: SMOOTH_EASE_OUT,
                }}
                style={{ willChange: 'transform, opacity' }}
                className="flex items-center gap-1.5"
              >
                {burst.deltaCoins > 0 && (
                  <div className="px-3 py-1 rounded-2xl bg-amber-400 border-2 border-white border-b-4 border-b-amber-600 text-amber-950 font-display font-extrabold text-base sm:text-xl flex items-center gap-1 whitespace-nowrap">
                    <span>+{burst.deltaCoins}</span>
                    <span role="img" aria-hidden="true">
                      🪙
                    </span>
                  </div>
                )}
                {burst.deltaXp > 0 && (
                  <div className="px-2.5 py-1 rounded-2xl bg-sky-500 border-2 border-white border-b-4 border-b-indigo-700 text-white font-display font-extrabold text-sm sm:text-base whitespace-nowrap">
                    +{burst.deltaXp} XP
                  </div>
                )}
              </motion.div>
            </div>
          ) : (
            <div
              style={{ left: burst.originX, top: burst.originY }}
              className="pointer-events-none fixed -translate-x-1/2"
            >
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.75, x: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  x: [0, -8, 8, 0, 0],
                  y: [-6, 12, 34, 48, 62],
                  scale: [0.75, 1.08, 1, 1, 0.94],
                }}
                transition={{
                  duration: 1.8,
                  times: [0, 0.14, 0.3, 0.75, 1],
                  ease: SMOOTH_EASE_OUT,
                }}
                style={{ willChange: 'transform, opacity' }}
              >
                <div className="px-3 py-1 rounded-2xl bg-rose-500 border-2 border-amber-200 border-b-4 border-b-rose-800 text-white font-display font-extrabold text-base sm:text-xl flex items-center gap-1 whitespace-nowrap">
                  <span>{burst.deltaCoins}</span>
                  <span role="img" aria-hidden="true">
                    🪙
                  </span>
                </div>
              </motion.div>
            </div>
          )}

          {/* 4 Lightweight Gold Coins Flying Along a Smooth Ease-Out Arc (0.85s) */}
          {burst.coins.map((coin) => (
            <motion.div
              key={coin.id}
              initial={{
                x: burst.originX - 12,
                y: burst.originY - 12,
                scale: 0.65,
                opacity: 0,
                rotate: 0,
              }}
              animate={{
                x: [burst.originX - 12, coin.midX - 12, coin.targetX - 12],
                y: [burst.originY - 12, coin.midY - 12, coin.targetY - 12],
                scale: [0.65, 1.08, 0.7],
                opacity: [0, 1, 1, 0],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 0.85,
                delay: coin.delay,
                ease: SMOOTH_EASE_OUT,
              }}
              style={{ willChange: 'transform, opacity' }}
              className="pointer-events-none fixed top-0 left-0 w-6 h-6 rounded-full bg-amber-400 border-2 border-yellow-100 border-b-[3px] border-b-amber-600 flex items-center justify-center text-[11px] font-black text-amber-950"
            >
              ★
            </motion.div>
          ))}
        </React.Fragment>
      ))}

      {/* Celebratory Level-Up Banner (3.5s) with Subtle Lightweight Spinning SVG Sunburst */}
      <AnimatePresence>
        {levelUpInfo && (
          <motion.div
            key={`level-up-${levelUpInfo.id}`}
            initial={{ opacity: 0, y: -24, scale: 0.82 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: -14,
              scale: 0.92,
              transition: { duration: 0.35, ease: 'easeOut' },
            }}
            transition={{ duration: 0.35, ease: SMOOTH_EASE_OUT }}
            style={{ willChange: 'transform, opacity' }}
            className="pointer-events-none fixed top-24 sm:top-20 left-1/2 -translate-x-1/2 flex flex-col items-center max-w-[calc(100vw-24px)]"
          >
            {/* Lightweight SVG Sunburst + Star Badge */}
            <div className="relative flex items-center justify-center mb-[-16px] z-10 w-24 h-24 sm:w-28 sm:h-28">
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full animate-sunburst-slow opacity-85"
                aria-hidden="true"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <polygon
                    key={i}
                    points="60,60 54,6 66,6"
                    fill="#FBBF24"
                    fillOpacity="0.45"
                    transform={`rotate(${i * 30} 60 60)`}
                  />
                ))}
              </svg>
              <div className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 border-[3px] border-white border-b-4 border-b-amber-700 flex items-center justify-center">
                <Star className="w-8 h-8 sm:w-9 sm:h-9 text-white fill-white" />
              </div>
            </div>

            {/* Golden/Indigo 3D Celebration Ribbon (no blurred shadow) */}
            <div className="relative rounded-3xl p-[3px] bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 border-b-[5px] border-amber-700">
              <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 px-5 sm:px-7 pt-5 pb-3 text-center text-white">
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-130%' }}
                  animate={{ x: '250%' }}
                  transition={{ duration: 1.15, ease: 'easeOut', delay: 0.2 }}
                  style={{ willChange: 'transform' }}
                  className="pointer-events-none absolute inset-y-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent"
                />
                <div className="relative z-10 flex items-center justify-center gap-1.5 font-display font-black text-base sm:text-xl tracking-wide text-amber-300 whitespace-nowrap">
                  <span>⭐ YANGI DARAJA! {levelUpInfo.level}-daraja!</span>
                  <Sparkles className="w-5 h-5 text-yellow-200 shrink-0" />
                </div>
                <div className="relative z-10 text-xs sm:text-sm font-bold text-indigo-100 mt-0.5 whitespace-nowrap">
                  {levelUpInfo.title} · Jami {levelUpInfo.xp} XP
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
