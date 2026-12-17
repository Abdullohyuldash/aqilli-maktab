import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Dumbbell,
  Flame,
  Gamepad2,
  Grid2x2,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { BreakGameId, PlayerProfile } from '../types';
import {
  BlitzQuestion,
  formatCooldownMmSs,
  getBlitzQuestions,
  getBreakGameStatus,
  getMemoryPairs,
} from '../data/breakGames';
import { soundEngine } from '../utils/sound';
import { AutoFitModal } from './AutoFitModal';

export interface BreakRewardResult {
  awarded: boolean;
  coins: number;
  xp: number;
  reason?: string;
}

interface BreakGamesModalProps {
  profile: PlayerProfile;
  onClaimBlitzReward: (correctCount: number, totalCount: number) => BreakRewardResult;
  onClaimMemoryReward: (mismatches: number) => BreakRewardResult;
  onStartBookHunt: () => void;
  onEnterGymFreeMode: () => void;
  onClose: () => void;
}

interface MemoryCard {
  uid: string;
  pairId: string;
  text: string;
  badge: string;
  side: 'left' | 'right';
}

type ModalView = 'hub' | 'blitz' | 'memory';

const BLITZ_DURATION_SEC = 45;
const MEMORY_DURATION_SEC = 60;

const BLITZ_TILE_THEMES = [
  {
    letter: 'A',
    idle: 'bg-sky-50 hover:bg-sky-100/90 border-sky-300 border-b-sky-500 text-slate-900',
    badge: 'bg-sky-500 text-white border-sky-700',
  },
  {
    letter: 'B',
    idle: 'bg-amber-50 hover:bg-amber-100/90 border-amber-300 border-b-amber-500 text-slate-900',
    badge: 'bg-amber-500 text-white border-amber-700',
  },
  {
    letter: 'C',
    idle: 'bg-violet-50 hover:bg-violet-100/90 border-violet-300 border-b-violet-500 text-slate-900',
    badge: 'bg-violet-600 text-white border-violet-800',
  },
  {
    letter: 'D',
    idle: 'bg-rose-50 hover:bg-rose-100/90 border-rose-300 border-b-rose-500 text-slate-900',
    badge: 'bg-rose-500 text-white border-rose-700',
  },
] as const;

function getMemoryBadgeStyle(badge: string): {
  card: string;
  tag: string;
} {
  if (badge === 'EN-UZ') {
    return {
      card: 'bg-sky-50 border-sky-300 border-b-sky-500 text-sky-950',
      tag: 'bg-sky-100 text-sky-800',
    };
  }
  if (badge === 'RU-UZ') {
    return {
      card: 'bg-rose-50 border-rose-300 border-b-rose-500 text-rose-950',
      tag: 'bg-rose-100 text-rose-800',
    };
  }
  if (badge === 'Math' || badge === 'Algebra' || badge === 'Trigo') {
    return {
      card: 'bg-amber-50 border-amber-300 border-b-amber-500 text-amber-950',
      tag: 'bg-amber-100 text-amber-800',
    };
  }
  if (badge === 'Kimyo' || badge === 'Bio') {
    return {
      card: 'bg-emerald-50 border-emerald-300 border-b-emerald-500 text-emerald-950',
      tag: 'bg-emerald-100 text-emerald-800',
    };
  }
  return {
    card: 'bg-violet-50 border-violet-300 border-b-violet-500 text-violet-950',
    tag: 'bg-violet-100 text-violet-800',
  };
}

function buildMemoryDeck(grade: number): MemoryCard[] {
  const pairs = getMemoryPairs(grade);
  const cards: MemoryCard[] = [];
  for (const p of pairs) {
    cards.push({
      uid: `${p.id}_L`,
      pairId: p.id,
      text: p.leftText,
      badge: p.badge,
      side: 'left',
    });
    cards.push({
      uid: `${p.id}_R`,
      pairId: p.id,
      text: p.rightText,
      badge: p.badge,
      side: 'right',
    });
  }
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

const BlitzBannerArtwork: React.FC = () => (
  <svg viewBox="0 0 140 84" className="w-28 h-[68px] shrink-0 select-none" aria-hidden="true">
    <defs>
      <linearGradient id="blitzBolt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="100%" stopColor="#FACC15" />
      </linearGradient>
    </defs>
    <circle cx="92" cy="42" r="32" fill="rgba(255,255,255,0.16)" />
    <circle cx="42" cy="24" r="14" fill="rgba(255,255,255,0.12)" />
    {/* Star emblem */}
    <path
      d="M44 26l4.6 9.3 10.2 1.5-7.4 7.2 1.8 10.2L44 49.4l-9.2 4.8 1.8-10.2-7.4-7.2 10.2-1.5L44 26z"
      fill="#FEF9C3"
      stroke="#B45309"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Main glowing lightning bolt */}
    <path
      d="M95 10L74 44h15l-6 28 27-37H94l1-25z"
      fill="url(#blitzBolt)"
      stroke="#9A3412"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Sparkles */}
    <path d="M122 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" fill="#FEF08A" />
    <circle cx="24" cy="60" r="3.5" fill="#FDE047" />
  </svg>
);

const MemoryBannerArtwork: React.FC = () => (
  <svg viewBox="0 0 140 84" className="w-28 h-[68px] shrink-0 select-none" aria-hidden="true">
    <circle cx="76" cy="42" r="32" fill="rgba(255,255,255,0.14)" />
    {/* Back tilted card */}
    <g transform="translate(36 16) rotate(-11 22 28)">
      <rect
        x="0"
        y="0"
        width="44"
        height="56"
        rx="9"
        fill="#312E81"
        stroke="#C7D2FE"
        strokeWidth="2.5"
      />
      <rect x="6" y="6" width="32" height="44" rx="5" fill="#4338CA" />
      <path
        d="M22 18l3 6 6.5 1-4.7 4.6 1.1 6.4L22 33l-5.9 3 1.1-6.4-4.7-4.6 6.5-1 3-6z"
        fill="#FACC15"
      />
    </g>
    {/* Front tilted card */}
    <g transform="translate(68 13) rotate(10 22 28)">
      <rect
        x="0"
        y="0"
        width="44"
        height="56"
        rx="9"
        fill="#FFFFFF"
        stroke="#4338CA"
        strokeWidth="2.5"
      />
      <rect x="8" y="9" width="28" height="10" rx="4" fill="#E0E7FF" />
      <circle cx="22" cy="36" r="10" fill="#10B981" />
      <path
        d="M17.5 36l3 3 6-6.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <path d="M22 20l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2 2-4.5z" fill="#FDE047" />
    <path d="M123 56l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8 1.8-4z" fill="#E0E7FF" />
  </svg>
);

const BookHuntBannerArtwork: React.FC = () => (
  <svg viewBox="0 0 140 84" className="w-28 h-[68px] shrink-0 select-none" aria-hidden="true">
    <circle cx="72" cy="43" r="32" fill="rgba(255,255,255,0.16)" />
    {/* Open magic book */}
    <g transform="translate(30 22)">
      <path
        d="M4 10c14-5 28-3 38 4v32c-10-6-24-8-38-3V10z"
        fill="#ECFDF5"
        stroke="#065F46"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M80 10c-14-5-28-3-38 4v32c10-6 24-8 38-3V10z"
        fill="#FFFFFF"
        stroke="#065F46"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M42 14v32" stroke="#047857" strokeWidth="2.4" />
      <path d="M12 20l18-1M12 28l18-1M52 19l18 1M52 27l18 1" stroke="#6EE7B7" strokeWidth="2.5" strokeLinecap="round" />
      {/* Gold bookmark */}
      <path d="M56 12v22l4.5-3.5 4.5 3.5V12z" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
    </g>
    {/* Mini compass badge */}
    <circle cx="108" cy="24" r="12" fill="#FEF9C3" stroke="#065F46" strokeWidth="2" />
    <path d="M108 16l3.5 8-3.5 8-3.5-8 3.5-8z" fill="#EF4444" />
    <path d="M24 22l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2 2-4.5z" fill="#FDE047" />
  </svg>
);

const GymFreeBannerArtwork: React.FC = () => (
  <svg viewBox="0 0 140 84" className="w-28 h-[68px] shrink-0 select-none" aria-hidden="true">
    <circle cx="76" cy="42" r="32" fill="rgba(255,255,255,0.16)" />
    {/* Basketball */}
    <g transform="translate(30 16)">
      <circle cx="26" cy="28" r="22" fill="#F97316" stroke="#7C2D12" strokeWidth="2.5" />
      <path d="M5 28h42M26 6v44" stroke="#7C2D12" strokeWidth="2" />
      <path
        d="M11 12c8 10 8 22 0 32M41 12c-8 10-8 22 0 32"
        fill="none"
        stroke="#7C2D12"
        strokeWidth="2"
      />
      <circle cx="19" cy="18" r="4" fill="rgba(255,255,255,0.28)" />
    </g>
    {/* Trophy + checker piece */}
    <g transform="translate(82 20)">
      <path
        d="M8 6h24v12c0 8-5.4 14-12 14s-12-6-12-14V6z"
        fill="#FACC15"
        stroke="#854D0E"
        strokeWidth="2.2"
      />
      <path
        d="M8 10H2c0 7 3 10 6 10M32 10h6c0 7-3 10-6 10"
        fill="none"
        stroke="#FDE047"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="17" y="32" width="6" height="8" fill="#EAB308" />
      <rect x="11" y="40" width="18" height="6" rx="2" fill="#854D0E" />
    </g>
    {/* Checkers disc */}
    <ellipse cx="77" cy="64" rx="13" ry="6" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2" />
    <ellipse cx="77" cy="61" rx="13" ry="5" fill="#334155" stroke="#CBD5E1" strokeWidth="1.5" />
  </svg>
);

export const BreakGamesModal: React.FC<BreakGamesModalProps> = ({
  profile,
  onClaimBlitzReward,
  onClaimMemoryReward,
  onStartBookHunt,
  onEnterGymFreeMode,
  onClose,
}) => {
  const [view, setView] = useState<ModalView>('hub');
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Blitz game state
  const [blitzQuestions, setBlitzQuestions] = useState<BlitzQuestion[]>([]);
  const [blitzIndex, setBlitzIndex] = useState(0);
  const [blitzSelected, setBlitzSelected] = useState<number | null>(null);
  const [blitzCorrectCount, setBlitzCorrectCount] = useState(0);
  const [blitzCombo, setBlitzCombo] = useState(0);
  const [blitzBestCombo, setBlitzBestCombo] = useState(0);
  const [blitzCoinPopKey, setBlitzCoinPopKey] = useState(0);
  const [blitzTimeLeft, setBlitzTimeLeft] = useState(BLITZ_DURATION_SEC);
  const [blitzFinished, setBlitzFinished] = useState(false);
  const [blitzPracticeMode, setBlitzPracticeMode] = useState(false);
  const [blitzRewardResult, setBlitzRewardResult] = useState<BreakRewardResult | null>(null);
  const blitzClaimedRef = useRef(false);
  const blitzAdvanceTimerRef = useRef<number | null>(null);

  // Memory game state
  const [memoryCards, setMemoryCards] = useState<MemoryCard[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [justMatchedPairId, setJustMatchedPairId] = useState<string | null>(null);
  const [mismatchShakeUids, setMismatchShakeUids] = useState<string[]>([]);
  const [memoryMismatches, setMemoryMismatches] = useState(0);
  const [memoryTimeLeft, setMemoryTimeLeft] = useState(MEMORY_DURATION_SEC);
  const [memoryFinished, setMemoryFinished] = useState<'won' | 'timeout' | null>(null);
  const [memoryPracticeMode, setMemoryPracticeMode] = useState(false);
  const [memoryLocked, setMemoryLocked] = useState(false);
  const [memoryRewardResult, setMemoryRewardResult] = useState<BreakRewardResult | null>(null);
  const memoryClaimedRef = useRef(false);
  const memoryMismatchTimerRef = useRef<number | null>(null);
  const memoryMatchPopTimerRef = useRef<number | null>(null);

  // Clean up pending mini-game timers on unmount
  useEffect(() => {
    return () => {
      if (blitzAdvanceTimerRef.current !== null) {
        window.clearTimeout(blitzAdvanceTimerRef.current);
      }
      if (memoryMismatchTimerRef.current !== null) {
        window.clearTimeout(memoryMismatchTimerRef.current);
      }
      if (memoryMatchPopTimerRef.current !== null) {
        window.clearTimeout(memoryMatchPopTimerRef.current);
      }
    };
  }, []);

  // ESC closes modal in hub view or returns to hub
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (view !== 'hub') {
          setView('hub');
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, onClose]);

  // Live 1s clock for cooldown timers on Hub
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const statuses = useMemo(() => {
    const ids: BreakGameId[] = ['blitz', 'memory', 'bookHunt', 'gymFree'];
    return {
      blitz: getBreakGameStatus(profile.breakGameState, 'blitz', nowMs),
      memory: getBreakGameStatus(profile.breakGameState, 'memory', nowMs),
      bookHunt: getBreakGameStatus(profile.breakGameState, 'bookHunt', nowMs),
      gymFree: getBreakGameStatus(profile.breakGameState, 'gymFree', nowMs),
      readyCount: ids.filter((id) =>
        getBreakGameStatus(profile.breakGameState, id, nowMs).canEarnReward
      ).length,
    };
  }, [profile.breakGameState, nowMs]);

  // Blitz countdown timer
  useEffect(() => {
    if (view !== 'blitz' || blitzFinished) return;
    const id = window.setInterval(() => {
      setBlitzTimeLeft((prev) => {
        if (prev <= 1) {
          setBlitzFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, blitzFinished]);

  // Claim Blitz reward once when finished
  useEffect(() => {
    if (view !== 'blitz' || !blitzFinished || blitzClaimedRef.current) return;
    blitzClaimedRef.current = true;
    const res = onClaimBlitzReward(blitzCorrectCount, Math.max(1, blitzQuestions.length));
    setBlitzRewardResult(res);
  }, [view, blitzFinished, blitzCorrectCount, blitzQuestions.length, onClaimBlitzReward]);

  // Memory countdown timer
  useEffect(() => {
    if (view !== 'memory' || memoryFinished !== null) return;
    const id = window.setInterval(() => {
      setMemoryTimeLeft((prev) => {
        if (prev <= 1) {
          setMemoryFinished('timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, memoryFinished]);

  // Claim Memory reward once when won
  useEffect(() => {
    if (view !== 'memory' || memoryFinished !== 'won' || memoryClaimedRef.current) return;
    memoryClaimedRef.current = true;
    const res = onClaimMemoryReward(memoryMismatches);
    setMemoryRewardResult(res);
  }, [view, memoryFinished, memoryMismatches, onClaimMemoryReward]);

  const startBlitzGame = () => {
    if (blitzAdvanceTimerRef.current !== null) {
      window.clearTimeout(blitzAdvanceTimerRef.current);
      blitzAdvanceTimerRef.current = null;
    }
    const status = getBreakGameStatus(profile.breakGameState, 'blitz', Date.now());
    soundEngine.playEquip();
    setBlitzQuestions(getBlitzQuestions(profile.grade));
    setBlitzIndex(0);
    setBlitzSelected(null);
    setBlitzCorrectCount(0);
    setBlitzCombo(0);
    setBlitzBestCombo(0);
    setBlitzCoinPopKey(0);
    setBlitzTimeLeft(BLITZ_DURATION_SEC);
    setBlitzFinished(false);
    setBlitzPracticeMode(!status.canEarnReward);
    setBlitzRewardResult(null);
    blitzClaimedRef.current = false;
    setView('blitz');
  };

  const handleSelectBlitzOption = (optionIdx: number) => {
    if (blitzSelected !== null || blitzFinished) return;
    const currentQ = blitzQuestions[blitzIndex];
    if (!currentQ) return;

    const isCorrect = optionIdx === currentQ.correctIndex;
    setBlitzSelected(optionIdx);
    if (isCorrect) {
      soundEngine.playCorrect();
      setBlitzCorrectCount((c) => c + 1);
      setBlitzCoinPopKey((k) => k + 1);
      setBlitzCombo((prev) => {
        const next = prev + 1;
        setBlitzBestCombo((best) => Math.max(best, next));
        return next;
      });
    } else {
      soundEngine.playWrong();
      setBlitzCombo(0);
    }

    blitzAdvanceTimerRef.current = window.setTimeout(() => {
      blitzAdvanceTimerRef.current = null;
      if (blitzIndex + 1 >= blitzQuestions.length) {
        setBlitzFinished(true);
      } else {
        setBlitzIndex((i) => i + 1);
        setBlitzSelected(null);
      }
    }, 620);
  };

  const startMemoryGame = () => {
    if (memoryMismatchTimerRef.current !== null) {
      window.clearTimeout(memoryMismatchTimerRef.current);
      memoryMismatchTimerRef.current = null;
    }
    if (memoryMatchPopTimerRef.current !== null) {
      window.clearTimeout(memoryMatchPopTimerRef.current);
      memoryMatchPopTimerRef.current = null;
    }
    const status = getBreakGameStatus(profile.breakGameState, 'memory', Date.now());
    soundEngine.playEquip();
    setMemoryCards(buildMemoryDeck(profile.grade));
    setFlippedUids([]);
    setMatchedPairIds([]);
    setJustMatchedPairId(null);
    setMismatchShakeUids([]);
    setMemoryMismatches(0);
    setMemoryTimeLeft(MEMORY_DURATION_SEC);
    setMemoryFinished(null);
    setMemoryLocked(false);
    setMemoryPracticeMode(!status.canEarnReward);
    setMemoryRewardResult(null);
    memoryClaimedRef.current = false;
    setView('memory');
  };

  const handleFlipMemoryCard = (card: MemoryCard) => {
    if (memoryLocked || memoryFinished !== null) return;
    if (flippedUids.includes(card.uid) || matchedPairIds.includes(card.pairId)) return;

    soundEngine.playEquip();
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length < 2) return;

    const firstCard = memoryCards.find((c) => c.uid === nextFlipped[0]);
    if (!firstCard) return;

    if (firstCard.pairId === card.pairId && firstCard.uid !== card.uid) {
      soundEngine.playCorrect();
      const nextMatched = [...matchedPairIds, card.pairId];
      setMatchedPairIds(nextMatched);
      setJustMatchedPairId(card.pairId);
      setFlippedUids([]);
      if (memoryMatchPopTimerRef.current !== null) {
        window.clearTimeout(memoryMatchPopTimerRef.current);
      }
      memoryMatchPopTimerRef.current = window.setTimeout(() => {
        setJustMatchedPairId(null);
        memoryMatchPopTimerRef.current = null;
      }, 500);
      if (nextMatched.length >= 6) {
        setMemoryFinished('won');
      }
    } else {
      soundEngine.playWrong();
      setMemoryMismatches((m) => m + 1);
      setMemoryLocked(true);
      setMismatchShakeUids([firstCard.uid, card.uid]);
      memoryMismatchTimerRef.current = window.setTimeout(() => {
        memoryMismatchTimerRef.current = null;
        setFlippedUids([]);
        setMismatchShakeUids([]);
        setMemoryLocked(false);
      }, 680);
    }
  };

  const renderStatusPill = (gameId: BreakGameId) => {
    const st = statuses[gameId];
    if (st.canEarnReward) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 border border-emerald-200 shadow-xs text-[11px] font-extrabold whitespace-nowrap animate-pulse">
          <span>✨ Tayyor!</span>
        </span>
      );
    }
    if (st.isDailyCapped) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900/70 text-slate-100 border border-white/25 text-[11px] font-bold whitespace-nowrap">
          Kunlik limit to&apos;ldi
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/75 text-amber-100 border border-amber-300/60 text-[11px] font-mono-num font-bold whitespace-nowrap">
        <Clock className="w-3 h-3 text-amber-300 shrink-0" />
        {formatCooldownMmSs(st.cooldownRemainingMs)}
      </span>
    );
  };

  const renderDailyDots = (used: number, cap: number, activeDotColor: string) => (
    <div className="flex items-center gap-1.5" aria-label={`Bugungi mukofotlar: ${used}/${cap}`}>
      <div className="flex items-center gap-1">
        {Array.from({ length: cap }).map((_, idx) => {
          const filled = idx < used;
          return (
            <span
              key={idx}
              className={`h-2 w-3.5 rounded-sm transition-colors ${
                filled ? activeDotColor : 'bg-slate-200'
              }`}
            />
          );
        })}
      </div>
      <span className="text-[11px] font-mono-num font-bold text-slate-600">
        {used}/{cap}
      </span>
    </div>
  );

  const bestBall = profile.breakGameState?.gymBestBallScore ?? 0;
  const shashkaWins = profile.breakGameState?.gymShashkaWins ?? 0;

  const blitzTimerPct = Math.max(0, Math.min(1, blitzTimeLeft / BLITZ_DURATION_SEC));
  const blitzTimerColor =
    blitzTimeLeft <= 10
      ? 'bg-rose-500 animate-pulse'
      : blitzTimeLeft <= 22
      ? 'bg-amber-400'
      : 'bg-emerald-500';

  const blitzEarnedPreview = blitzCorrectCount * 5;
  const blitzStars =
    blitzCorrectCount >= 5
      ? 3
      : blitzCorrectCount >= 3
      ? 2
      : blitzCorrectCount >= 1
      ? 1
      : 0;
  const memoryStars =
    memoryFinished === 'won'
      ? memoryMismatches <= 2
        ? 3
        : memoryMismatches <= 5
        ? 2
        : 1
      : 0;

  return (
    <MotionConfig reducedMotion="user">
      <AutoFitModal
        overlayClassName="z-50 bg-slate-950/65 p-2 sm:p-4"
        widthRatio={0.95}
        heightRatio={0.93}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label="Tanaffus o'yinlari"
          className="w-[min(95vw,800px)] max-h-[90dvh] flex flex-col bg-slate-100 rounded-2xl sm:rounded-3xl shadow-2xl border-2 border-indigo-300/60 overflow-hidden"
        >
          {/* GAME-CONSOLE HEADER */}
          <div className="relative overflow-hidden bg-gradient-to-r from-indigo-900 via-blue-700 to-sky-600 px-4 py-3 sm:px-5 sm:py-4 text-white flex items-center justify-between gap-2.5 sm:gap-3 border-b-4 border-indigo-950/40 shrink-0">
            {/* Subtle decorative arcade stars */}
            <div className="pointer-events-none absolute inset-0 opacity-20" aria-hidden="true">
              <Sparkles className="w-8 h-8 text-amber-300 absolute right-28 -top-1 rotate-12" />
              <Star className="w-5 h-5 text-sky-200 fill-sky-200 absolute left-1/2 bottom-1" />
              <Star className="w-4 h-4 text-amber-200 fill-amber-200 absolute right-48 top-2" />
            </div>

            <div className="relative flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 border-2 border-white/60 shadow-lg flex items-center justify-center shrink-0">
                {view === 'blitz' ? (
                  <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950 fill-slate-950" />
                ) : view === 'memory' ? (
                  <Grid2x2 className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950" />
                ) : (
                  <Gamepad2 className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h2 className="font-display font-extrabold text-base sm:text-xl leading-tight truncate text-balance">
                    {view === 'hub'
                      ? "Tanaffus O'yinlari"
                      : view === 'blitz'
                      ? 'Bilimdon Blitz'
                      : 'Juftini Top'}
                  </h2>
                  {view === 'hub' && (
                    <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full bg-emerald-400/25 border border-emerald-300/60 text-emerald-100 font-mono-num font-extrabold text-[11px] whitespace-nowrap">
                      <Sparkles className="w-3 h-3 text-emerald-300 shrink-0" />
                      {statuses.readyCount}/4 mukofot tayyor
                    </span>
                  )}
                </div>
                <p className="text-xs text-sky-100/95 truncate mt-0.5">
                  {view === 'hub'
                    ? "Darslar orasida o'ynang, rekord o'rnating va tanga to'plang"
                    : `${profile.grade}-sinf darajasi · ${
                        view === 'blitz' ? '45 soniyada 5 ta savol' : '60 soniyada 6 ta juftlik'
                      }`}
                </p>
              </div>
            </div>

            <div className="relative flex items-center gap-2 shrink-0">
              {view !== 'hub' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playEquip();
                    setView('hub');
                  }}
                  className="min-h-[44px] sm:min-h-[36px] h-11 sm:h-9 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 border-b-2 text-white text-xs font-display font-extrabold cursor-pointer transition-all active:translate-y-0.5 whitespace-nowrap"
                >
                  Menyu
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] w-11 h-11 sm:w-9 sm:h-9 rounded-xl bg-white/15 hover:bg-rose-500/80 border border-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto">
          {/* HUB VIEW: ROBLOX / ARCADE LOBBY */}
          {view === 'hub' && (
            <div className="p-3 sm:p-5 space-y-3 sm:space-y-3.5 bg-gradient-to-b from-slate-100 to-indigo-50/60">
              <div className="rounded-2xl bg-white border border-slate-200 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 shadow-xs">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>
                    Mukofot tanaffusi:{' '}
                    <strong className="text-slate-900 font-mono-num">3 daqiqa</strong>
                  </span>
                </span>
                <span className="text-slate-500">
                  Kutish vaqtida ham <strong>mashq rejimida</strong> cheksiz o&apos;ynang
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 1. BILIMDON BLITZ CARD */}
                <div className="rounded-2xl bg-white border-2 border-amber-200/90 shadow-md overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 px-4 pt-3 pb-2.5 text-white">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-mono-num font-extrabold uppercase tracking-wider text-amber-100">
                          Tezkor Viktorina · 45s
                        </span>
                        {renderStatusPill('blitz')}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display font-extrabold text-lg leading-tight drop-shadow-xs">
                            Bilimdon Blitz
                          </h3>
                          <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-lg bg-black/20 text-amber-50 font-mono-num font-bold text-[11px]">
                            <Coins className="w-3 h-3 text-yellow-300" />
                            40 tangagacha + 25 XP
                          </div>
                        </div>
                        <BlitzBannerArtwork />
                      </div>
                    </div>

                    <div className="px-4 pt-3 pb-2 space-y-2">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        5 ta tezkor savolga javob bering: har to&apos;g&apos;ri javob +5 tanga, 5/5
                        natijaga +15 bonus!
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        {renderDailyDots(
                          statuses.blitz.dailyUsed,
                          statuses.blitz.dailyCap,
                          'bg-amber-500'
                        )}
                        {!statuses.blitz.canEarnReward && (
                          <span className="text-[11px] font-bold text-amber-700">
                            Mashq rejimi
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-3.5 pt-1">
                    <button
                      type="button"
                      onClick={startBlitzGame}
                      className={`w-full h-11 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all border-b-4 hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 ${
                        statuses.blitz.canEarnReward
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-500 border-orange-700 text-white shadow-sm'
                          : 'bg-slate-200 hover:bg-slate-300 border-slate-400 text-slate-800'
                      }`}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{statuses.blitz.canEarnReward ? 'Boshlash' : 'Mashq qilish'}</span>
                    </button>
                  </div>
                </div>

                {/* 2. JUFTINI TOP CARD */}
                <div className="rounded-2xl bg-white border-2 border-indigo-200/90 shadow-md overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 px-4 pt-3 pb-2.5 text-white">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-mono-num font-extrabold uppercase tracking-wider text-indigo-100">
                          Xotira O&apos;yini · 60s
                        </span>
                        {renderStatusPill('memory')}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display font-extrabold text-lg leading-tight drop-shadow-xs">
                            Juftini Top
                          </h3>
                          <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-lg bg-black/20 text-indigo-50 font-mono-num font-bold text-[11px]">
                            <Coins className="w-3 h-3 text-yellow-300" />
                            25–30 tanga + 15 XP
                          </div>
                        </div>
                        <MemoryBannerArtwork />
                      </div>
                    </div>

                    <div className="px-4 pt-3 pb-2 space-y-2">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        12 ta 3D kartochkadan 6 ta ilmiy juftlikni (tarjima, formula, misol) 60
                        soniyada oching!
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        {renderDailyDots(
                          statuses.memory.dailyUsed,
                          statuses.memory.dailyCap,
                          'bg-indigo-600'
                        )}
                        {!statuses.memory.canEarnReward && (
                          <span className="text-[11px] font-bold text-indigo-700">
                            Mashq rejimi
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-3.5 pt-1">
                    <button
                      type="button"
                      onClick={startMemoryGame}
                      className={`w-full h-11 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all border-b-4 hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 ${
                        statuses.memory.canEarnReward
                          ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-600 border-indigo-900 text-white shadow-sm'
                          : 'bg-slate-200 hover:bg-slate-300 border-slate-400 text-slate-800'
                      }`}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{statuses.memory.canEarnReward ? 'Boshlash' : 'Mashq qilish'}</span>
                    </button>
                  </div>
                </div>

                {/* 3. 3D KITOB YIG'ISH CARD */}
                <div className="rounded-2xl bg-white border-2 border-emerald-200/90 shadow-md overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 px-4 pt-3 pb-2.5 text-white">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-mono-num font-extrabold uppercase tracking-wider text-emerald-100">
                          3D Koridor Sarguzashti · 60s
                        </span>
                        {renderStatusPill('bookHunt')}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display font-extrabold text-lg leading-tight drop-shadow-xs">
                            3D Kitob Yig&apos;ish
                          </h3>
                          <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-lg bg-black/20 text-emerald-50 font-mono-num font-bold text-[11px]">
                            <Coins className="w-3 h-3 text-yellow-300" />
                            30 tangagacha + 15 XP
                          </div>
                        </div>
                        <BookHuntBannerArtwork />
                      </div>
                    </div>

                    <div className="px-4 pt-3 pb-2 space-y-2">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Joriy qavat koridoridagi 5 ta yaltiroq kitobni 60 soniyada toping va [E]
                        tugmasi bilan yig&apos;ing!
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        {renderDailyDots(
                          statuses.bookHunt.dailyUsed,
                          statuses.bookHunt.dailyCap,
                          'bg-emerald-500'
                        )}
                        {!statuses.bookHunt.canEarnReward && (
                          <span className="text-[11px] font-bold text-emerald-700">
                            Mashq rejimi
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-3.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playEquip();
                        onStartBookHunt();
                      }}
                      className={`w-full h-11 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all border-b-4 hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 ${
                        statuses.bookHunt.canEarnReward
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 border-emerald-800 text-white shadow-sm'
                          : 'bg-slate-200 hover:bg-slate-300 border-slate-400 text-slate-800'
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>3D Maktabda boshlash</span>
                    </button>
                  </div>
                </div>

                {/* 4. SPORT ZALI ERKIN MASHQ CARD */}
                <div className="rounded-2xl bg-white border-2 border-sky-200/90 shadow-md overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative bg-gradient-to-br from-sky-500 via-cyan-500 to-blue-600 px-4 pt-3 pb-2.5 text-white">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-mono-num font-extrabold uppercase tracking-wider text-sky-100">
                          3D Sport Arena · Rekord
                        </span>
                        {renderStatusPill('gymFree')}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display font-extrabold text-lg leading-tight drop-shadow-xs">
                            Sport Zali Erkin Mashq
                          </h3>
                          <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-lg bg-black/20 text-sky-50 font-mono-num font-bold text-[11px]">
                            <Coins className="w-3 h-3 text-yellow-300" />
                            +20 tanga + 15 XP
                          </div>
                        </div>
                        <GymFreeBannerArtwork />
                      </div>
                    </div>

                    <div className="px-4 pt-3 pb-2 space-y-2">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        3D Sport zalida basketbol savatiga to&apos;p tashlang (3 gol) yoki AI ga
                        qarshi 3D Shashka o&apos;ynang!
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        {renderDailyDots(
                          statuses.gymFree.dailyUsed,
                          statuses.gymFree.dailyCap,
                          'bg-sky-500'
                        )}
                        <span className="inline-flex items-center gap-1 font-mono-num font-extrabold text-[11px] text-slate-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-lg">
                          <Trophy className="w-3 h-3 text-amber-500" />
                          Savat: {bestBall} · Shashka: {shashkaWins}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-3.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playEquip();
                        onEnterGymFreeMode();
                      }}
                      className={`w-full h-11 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all border-b-4 hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 ${
                        statuses.gymFree.canEarnReward
                          ? 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 border-blue-800 text-white shadow-sm'
                          : 'bg-slate-200 hover:bg-slate-300 border-slate-400 text-slate-800'
                      }`}
                    >
                      <Dumbbell className="w-4 h-4" />
                      <span>Sport Zaliga o&apos;tish</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* BILIMDON BLITZ GAME ARENA */}
          {view === 'blitz' && (
            <div className="p-3 sm:p-5 space-y-3.5 sm:space-y-4 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white">
              {blitzPracticeMode && (
                <div className="rounded-xl bg-amber-400/15 border border-amber-300/40 px-3.5 py-2 text-xs font-semibold text-amber-200 flex items-center justify-between gap-2">
                  <span>Mashq rejimi (mukofot keyingi tanaffusda)</span>
                  <span className="font-mono-num">
                    {statuses.blitz.isDailyCapped
                      ? `Limit: ${statuses.blitz.dailyUsed}/${statuses.blitz.dailyCap}`
                      : formatCooldownMmSs(statuses.blitz.cooldownRemainingMs)}
                  </span>
                </div>
              )}

              {!blitzFinished && blitzQuestions[blitzIndex] ? (
                <>
                  {/* Game-Show Arena HUD */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-xl bg-white/10 border border-white/20 font-mono-num font-extrabold text-xs text-white">
                          Savol {blitzIndex + 1} / {blitzQuestions.length}
                        </span>
                        <span className="px-3 py-1 rounded-xl bg-sky-500/25 border border-sky-400/40 font-display font-bold text-xs text-sky-100">
                          {blitzQuestions[blitzIndex].subject}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <AnimatePresence>
                          {blitzCombo >= 2 && (
                            <motion.div
                              key={blitzCombo}
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.8, opacity: 0 }}
                              transition={{ duration: 0.18 }}
                              className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 border border-amber-300/70 text-white font-display font-extrabold text-xs flex items-center gap-1 shadow-sm"
                            >
                              <Flame className="w-3.5 h-3.5 text-yellow-200 fill-yellow-200" />
                              <span className="font-mono-num">{blitzCombo}x Ketma-ket!</span>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="relative px-3 py-1 rounded-xl bg-amber-400/20 border border-amber-300/50 text-amber-200 font-mono-num font-extrabold text-xs flex items-center gap-1.5">
                          <Coins className="w-3.5 h-3.5 text-yellow-300" />
                          <span>{blitzEarnedPreview}</span>
                          <AnimatePresence>
                            {blitzCoinPopKey > 0 && (
                              <motion.span
                                key={blitzCoinPopKey}
                                initial={{ opacity: 1, y: 0, scale: 0.9 }}
                                animate={{ opacity: 0, y: -18, scale: 1.15 }}
                                transition={{ duration: 0.55 }}
                                className="pointer-events-none absolute -top-2 right-0 text-xs font-extrabold text-emerald-300"
                              >
                                +5
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </div>

                        <div
                          className={`px-3 py-1 rounded-xl font-mono-num font-extrabold text-xs flex items-center gap-1.5 border ${
                            blitzTimeLeft <= 10
                              ? 'bg-rose-500/30 text-rose-100 border-rose-400'
                              : 'bg-white/10 text-white border-white/25'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>{blitzTimeLeft}s</span>
                        </div>
                      </div>
                    </div>

                    {/* Smooth Compositor-Only Countdown Bar */}
                    <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden border border-white/10">
                      <motion.div
                        className={`h-full w-full origin-left rounded-full ${blitzTimerColor}`}
                        animate={{ scaleX: blitzTimerPct }}
                        transition={{ duration: 0.3, ease: 'linear' }}
                      />
                    </div>
                  </div>

                  {/* Question Stage */}
                  <motion.div
                    key={blitzQuestions[blitzIndex].id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-2xl bg-white text-slate-900 border-2 border-indigo-200 border-b-4 border-b-indigo-400 p-4 sm:p-5 shadow-lg"
                  >
                    <p className="font-display font-extrabold text-base sm:text-xl leading-snug text-center text-balance">
                      {blitzQuestions[blitzIndex].question}
                    </p>
                  </motion.div>

                  {/* 4 Tactile Arcade Answer Tiles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {blitzQuestions[blitzIndex].options.map((option, idx) => {
                      const theme = BLITZ_TILE_THEMES[idx % BLITZ_TILE_THEMES.length];
                      const isPicked = blitzSelected === idx;
                      const isCorrect = idx === blitzQuestions[blitzIndex].correctIndex;

                      let tileClasses: string = theme.idle;
                      let badgeClasses: string = theme.badge;
                      if (blitzSelected !== null) {
                        if (isCorrect) {
                          tileClasses =
                            'bg-emerald-500 border-emerald-300 border-b-emerald-700 text-white';
                          badgeClasses = 'bg-white text-emerald-700 border-emerald-200';
                        } else if (isPicked) {
                          tileClasses =
                            'bg-rose-500 border-rose-300 border-b-rose-700 text-white';
                          badgeClasses = 'bg-white text-rose-700 border-rose-200';
                        } else {
                          tileClasses =
                            'bg-slate-800/70 border-slate-700 border-b-slate-900 text-slate-400 opacity-65';
                          badgeClasses = 'bg-slate-700 text-slate-300 border-slate-600';
                        }
                      }

                      const isWrongPicked = blitzSelected !== null && isPicked && !isCorrect;
                      const isRightHighlight = blitzSelected !== null && isCorrect;

                      return (
                        <motion.button
                          key={`${blitzQuestions[blitzIndex].id}_${idx}`}
                          type="button"
                          disabled={blitzSelected !== null}
                          whileTap={blitzSelected === null ? { scale: 0.97 } : undefined}
                          animate={
                            isWrongPicked
                              ? { x: [0, -7, 7, -5, 5, 0] }
                              : isRightHighlight
                              ? { scale: [1, 1.03, 1] }
                              : { x: 0, scale: 1 }
                          }
                          transition={{ duration: 0.28 }}
                          onClick={() => handleSelectBlitzOption(idx)}
                          className={`min-h-[58px] px-3.5 py-3 rounded-2xl border-2 border-b-4 font-display font-extrabold text-sm sm:text-base text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer disabled:cursor-default shadow-md ${tileClasses}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-xl border-b-2 font-mono-num font-extrabold text-xs flex items-center justify-center shrink-0 ${badgeClasses}`}
                            >
                              {theme.letter}
                            </span>
                            <span className="leading-snug">{option}</span>
                          </div>
                          {blitzSelected !== null && isCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                          )}
                          {blitzSelected !== null && isPicked && !isCorrect && (
                            <XCircle className="w-5 h-5 text-white shrink-0" />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* CELEBRATORY VICTORY SCREEN — BLITZ */
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22 }}
                  className="py-4 px-2 text-center space-y-4"
                >
                  {/* Animated 1-3 Stars */}
                  <div className="flex items-center justify-center gap-3">
                    {[1, 2, 3].map((starIdx) => {
                      const earned = starIdx <= blitzStars;
                      return (
                        <motion.div
                          key={starIdx}
                          initial={{ scale: 0, rotate: -25 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            delay: 0.08 * starIdx,
                            type: 'spring',
                            stiffness: 360,
                            damping: 18,
                          }}
                          className={starIdx === 2 ? '-mt-3' : ''}
                        >
                          <Star
                            className={`w-10 h-10 sm:w-11 sm:h-11 ${
                              earned
                                ? 'text-yellow-300 fill-yellow-300 drop-shadow-[0_2px_10px_rgba(250,204,21,0.55)]'
                                : 'text-slate-600 fill-slate-700'
                            }`}
                          />
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 border-2 border-amber-100 shadow-xl flex items-center justify-center">
                    <Trophy className="w-9 h-9 text-slate-950" />
                  </div>

                  <div>
                    <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                      {blitzCorrectCount === blitzQuestions.length
                        ? 'Mukammal G‘alaba!'
                        : blitzCorrectCount >= 3
                        ? 'Ajoyib Natija!'
                        : 'Bilimdon Blitz Yakunlandi!'}
                    </h3>
                    <p className="text-xs sm:text-sm text-indigo-200 mt-1 font-mono-num">
                      To&apos;g&apos;ri javoblar: {blitzCorrectCount}/{blitzQuestions.length}
                      {blitzBestCombo >= 2 ? ` · Eng yaxshi seriya: ${blitzBestCombo}x` : ''}
                    </p>
                  </div>

                  {blitzRewardResult?.awarded ? (
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 border-b-4 border-amber-600 font-display font-extrabold text-sm font-mono-num shadow-md">
                        <Coins className="w-4 h-4" />
                        <span>+{blitzRewardResult.coins} Tanga</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-400 text-emerald-950 border-b-4 border-emerald-600 font-display font-extrabold text-sm font-mono-num shadow-md">
                        <Sparkles className="w-4 h-4" />
                        <span>+{blitzRewardResult.xp} XP</span>
                      </div>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 border border-white/20 text-indigo-100 font-display font-bold text-xs sm:text-sm">
                      {blitzRewardResult?.reason || 'Mashq rejimi (mukofot keyingi tanaffusda)'}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={startBlitzGame}
                      className="h-11 px-5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 border-b-4 border-orange-700 text-slate-950 font-display font-extrabold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Qayta o&apos;ynash</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('hub')}
                      className="h-11 px-5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 border-b-4 border-b-white/30 text-white font-display font-extrabold text-xs sm:text-sm cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2"
                    >
                      Menyuga qaytish
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="h-11 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 border-b-4 border-sky-700 text-white font-display font-extrabold text-xs sm:text-sm cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2"
                    >
                      Yopish
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* JUFTINI TOP — 3D CARD-FLIP MEMORY TABLE */}
          {view === 'memory' && (
            <div className="p-3 sm:p-5 space-y-3 sm:space-y-3.5 bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-950 text-white">
              {memoryPracticeMode && (
                <div className="rounded-xl bg-amber-400/15 border border-amber-300/40 px-3.5 py-2 text-xs font-semibold text-amber-200 flex items-center justify-between gap-2">
                  <span>Mashq rejimi (mukofot keyingi tanaffusda)</span>
                  <span className="font-mono-num">
                    {statuses.memory.isDailyCapped
                      ? `Limit: ${statuses.memory.dailyUsed}/${statuses.memory.dailyCap}`
                      : formatCooldownMmSs(statuses.memory.cooldownRemainingMs)}
                  </span>
                </div>
              )}

              {memoryFinished === null ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 font-extrabold">
                        Juftliklar: {matchedPairIds.length}/6
                      </span>
                      <span className="px-3 py-1 rounded-xl bg-white/10 text-slate-200 border border-white/15 font-bold">
                        Xatolar: {memoryMismatches}
                      </span>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-xl font-extrabold flex items-center gap-1.5 border ${
                        memoryTimeLeft <= 12
                          ? 'bg-rose-500/30 text-rose-100 border-rose-400 animate-pulse'
                          : 'bg-amber-400/20 text-amber-200 border-amber-300/50'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{memoryTimeLeft}s</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
                    {memoryCards.map((card) => {
                      const isMatched = matchedPairIds.includes(card.pairId);
                      const isFlipped = isMatched || flippedUids.includes(card.uid);
                      const isJustMatched = justMatchedPairId === card.pairId;
                      const isShaking = mismatchShakeUids.includes(card.uid);
                      const badgeStyle = getMemoryBadgeStyle(card.badge);

                      return (
                        <motion.div
                          key={card.uid}
                          style={{ perspective: 800 }}
                          whileHover={!isFlipped && !memoryLocked ? { y: -3 } : undefined}
                          animate={
                            isShaking
                              ? { x: [0, -6, 6, -4, 4, 0], scale: 1 }
                              : isJustMatched
                              ? { scale: [1, 1.07, 1], x: 0 }
                              : { x: 0, scale: 1 }
                          }
                          transition={{ duration: 0.28 }}
                          className="h-[82px] sm:h-[90px]"
                        >
                          <button
                            type="button"
                            disabled={isMatched || memoryLocked}
                            onClick={() => handleFlipMemoryCard(card)}
                            aria-label={isFlipped ? `${card.badge}: ${card.text}` : 'Kartani ochish'}
                            className="w-full h-full relative cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl"
                          >
                            <motion.div
                              initial={false}
                              animate={{ rotateY: isFlipped ? 180 : 0 }}
                              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                              style={{ transformStyle: 'preserve-3d' }}
                              className="w-full h-full relative"
                            >
                              {/* CARD BACK (Face Down) */}
                              <div
                                style={{
                                  backfaceVisibility: 'hidden',
                                  WebkitBackfaceVisibility: 'hidden',
                                }}
                                className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-700 to-indigo-900 border-2 border-indigo-400/70 border-b-4 border-b-indigo-950 shadow-lg flex flex-col items-center justify-center p-2 overflow-hidden"
                              >
                                <div className="w-10 h-10 rounded-xl bg-white/10 border border-amber-300/40 flex items-center justify-center">
                                  <Star className="w-5 h-5 text-amber-300 fill-amber-300" />
                                </div>
                              </div>

                              {/* CARD FRONT (Face Up, rotated 180deg) */}
                              <div
                                style={{
                                  backfaceVisibility: 'hidden',
                                  WebkitBackfaceVisibility: 'hidden',
                                  transform: 'rotateY(180deg)',
                                }}
                                className={`absolute inset-0 rounded-2xl border-2 border-b-4 px-2 py-1.5 flex flex-col items-center justify-center text-center shadow-lg ${
                                  isMatched
                                    ? 'bg-emerald-50 border-emerald-400 border-b-emerald-600 text-emerald-950 ring-2 ring-emerald-300/60'
                                    : isShaking
                                    ? 'bg-rose-50 border-rose-400 border-b-rose-600 text-rose-950'
                                    : badgeStyle.card
                                }`}
                              >
                                <span
                                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide ${
                                    isMatched ? 'bg-emerald-200/80 text-emerald-900' : badgeStyle.tag
                                  }`}
                                >
                                  {card.badge}
                                </span>
                                <span className="font-display font-extrabold text-xs sm:text-sm leading-tight mt-1 line-clamp-2">
                                  {card.text}
                                </span>
                              </div>
                            </motion.div>
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* CELEBRATORY VICTORY / TIME-UP SCREEN — MEMORY */
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22 }}
                  className="py-4 px-2 text-center space-y-4"
                >
                  {memoryFinished === 'won' && (
                    <div className="flex items-center justify-center gap-3">
                      {[1, 2, 3].map((starIdx) => {
                        const earned = starIdx <= memoryStars;
                        return (
                          <motion.div
                            key={starIdx}
                            initial={{ scale: 0, rotate: -25 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                              delay: 0.08 * starIdx,
                              type: 'spring',
                              stiffness: 360,
                              damping: 18,
                            }}
                            className={starIdx === 2 ? '-mt-3' : ''}
                          >
                            <Star
                              className={`w-10 h-10 sm:w-11 sm:h-11 ${
                                earned
                                  ? 'text-yellow-300 fill-yellow-300 drop-shadow-[0_2px_10px_rgba(250,204,21,0.55)]'
                                  : 'text-slate-600 fill-slate-700'
                              }`}
                            />
                          </motion.div>
                        );
                      })}
                    </div>
                  )}

                  <div
                    className={`w-16 h-16 mx-auto rounded-2xl border-2 shadow-xl flex items-center justify-center ${
                      memoryFinished === 'won'
                        ? 'bg-gradient-to-br from-emerald-400 to-teal-500 border-emerald-200 text-emerald-950'
                        : 'bg-gradient-to-br from-rose-500 to-orange-500 border-rose-200 text-white'
                    }`}
                  >
                    {memoryFinished === 'won' ? (
                      <Trophy className="w-9 h-9" />
                    ) : (
                      <Clock className="w-9 h-9" />
                    )}
                  </div>

                  <div>
                    <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                      {memoryFinished === 'won'
                        ? 'Barcha juftliklar topildi!'
                        : 'Vaqt tugadi!'}
                    </h3>
                    <p className="text-xs sm:text-sm text-indigo-200 mt-1 font-mono-num">
                      Topildi: {matchedPairIds.length}/6 · Xato urinishlar: {memoryMismatches}
                    </p>
                  </div>

                  {memoryFinished === 'won' ? (
                    memoryRewardResult?.awarded ? (
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 border-b-4 border-amber-600 font-display font-extrabold text-sm font-mono-num shadow-md">
                          <Coins className="w-4 h-4" />
                          <span>+{memoryRewardResult.coins} Tanga</span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-400 text-emerald-950 border-b-4 border-emerald-600 font-display font-extrabold text-sm font-mono-num shadow-md">
                          <Sparkles className="w-4 h-4" />
                          <span>+{memoryRewardResult.xp} XP</span>
                        </div>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 border border-white/20 text-indigo-100 font-display font-bold text-xs sm:text-sm">
                        {memoryRewardResult?.reason || 'Mashq rejimi (mukofot keyingi tanaffusda)'}
                      </div>
                    )
                  ) : (
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-500/20 border border-rose-300/40 text-rose-100 font-display font-bold text-xs sm:text-sm">
                      60 soniya ichida 6 juftlikni topishga urinib ko&apos;ring
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={startMemoryGame}
                      className="h-11 px-5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-400 hover:to-indigo-400 border-b-4 border-indigo-800 text-white font-display font-extrabold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Qayta o&apos;ynash</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('hub')}
                      className="h-11 px-5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 border-b-4 border-b-white/30 text-white font-display font-extrabold text-xs sm:text-sm cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2"
                    >
                      Menyuga qaytish
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="h-11 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 border-b-4 border-sky-700 text-white font-display font-extrabold text-xs sm:text-sm cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2"
                    >
                      Yopish
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
          </div>
        </motion.div>
      </AutoFitModal>
    </MotionConfig>
  );
};
