import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Star } from 'lucide-react';
import { EthicsFeedbackToast } from '../types';

interface ArcadeFeedbackToastProps {
  feedback: EthicsFeedbackToast | null;
  topClassName?: string;
  zIndexClassName?: string;
}

const SMOOTH_EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ArcadeFeedbackToast: React.FC<ArcadeFeedbackToastProps> = ({
  feedback,
  topClassName = 'top-20 sm:top-16',
  zIndexClassName = 'z-30',
}) => {
  const isReward = feedback?.kind === 'reward';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed ${topClassName} left-1/2 -translate-x-1/2 ${zIndexClassName} px-2 max-w-[calc(100vw-16px)]`}
    >
      <AnimatePresence mode="wait">
        {feedback && (
          <motion.div
            key={feedback.id}
            initial={
              isReward
                ? { opacity: 0, y: -18, scale: 0.9 }
                : { opacity: 0, y: -12, scale: 0.94, x: 0 }
            }
            animate={
              isReward
                ? { opacity: 1, y: 0, scale: 1 }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    x: [0, -7, 7, -4, 4, 0],
                  }
            }
            exit={{
              opacity: 0,
              y: -10,
              scale: 0.96,
              transition: { duration: 0.35, ease: 'easeOut' },
            }}
            transition={
              isReward
                ? { duration: 0.3, ease: SMOOTH_EASE_OUT }
                : {
                    duration: 0.3,
                    ease: SMOOTH_EASE_OUT,
                    x: { duration: 0.38, ease: 'easeOut' },
                  }
            }
            style={{ willChange: 'transform, opacity' }}
            className={`relative rounded-2xl p-[2.5px] ${
              isReward
                ? 'bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500 border-b-4 border-emerald-700'
                : 'bg-gradient-to-r from-rose-500 via-amber-400 to-rose-600 border-b-4 border-rose-800'
            }`}
          >
            <div
              className={`relative overflow-hidden rounded-[13px] px-3.5 py-2 sm:px-5 sm:py-2.5 flex items-center gap-2.5 sm:gap-3 ${
                isReward
                  ? 'bg-gradient-to-r from-emerald-50 via-white to-amber-50 text-emerald-950'
                  : 'bg-gradient-to-r from-rose-50 via-white to-amber-50 text-rose-950'
              }`}
            >
              {/* Glossy diagonal shine sweep (GPU transform only) */}
              {isReward && (
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-140%' }}
                  animate={{ x: '260%' }}
                  transition={{ duration: 0.9, ease: 'easeOut', delay: 0.12 }}
                  style={{ willChange: 'transform' }}
                  className="pointer-events-none absolute inset-y-0 w-20 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                />
              )}

              {/* Left 3D Medallion Badge */}
              <div
                className={`relative z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-extrabold shrink-0 border-2 border-b-[3px] ${
                  isReward
                    ? 'bg-emerald-500 border-amber-300 border-b-emerald-700 text-white'
                    : 'bg-rose-500 border-amber-300 border-b-rose-700 text-white'
                }`}
              >
                {isReward ? (
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-300 text-amber-100" />
                ) : (
                  <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </div>

              {/* Ribbon Copy */}
              <div className="relative z-10 leading-tight min-w-0 max-w-[18rem] sm:max-w-md">
                <div className="font-display font-extrabold text-xs sm:text-base truncate">
                  {feedback.title}
                </div>
                {feedback.subtitle && (
                  <div
                    className={`text-[11px] sm:text-xs font-semibold mt-0.5 truncate ${
                      isReward ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    {feedback.subtitle}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
