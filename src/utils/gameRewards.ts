import {
  ActiveFoodBuff,
  AwardDefinition,
  BreakGameId,
  BreakGameState,
  DailyQuestId,
  PlayerProfile,
  SubjectId,
} from '../types';
import { evaluateNewlyUnlockedAwards } from '../data/awards';
import { recordBreakGameRewardClaim } from '../data/breakGames';
import { incrementDailyQuest, syncProfileDailyState } from '../data/gamification';
import { recordDailyHistory } from './storage';

export function getLiveFoodBuff(
  activeBuff: ActiveFoodBuff | null | undefined,
  nowMs = Date.now()
): ActiveFoodBuff | null {
  return activeBuff && nowMs < activeBuff.expiresAt ? activeBuff : null;
}

export function applyFoodBuffMultipliers(
  baseCoins: number,
  baseXp: number,
  activeBuff: ActiveFoodBuff | null | undefined,
  nowMs = Date.now()
): { finalCoins: number; gainedXp: number } {
  const liveBuff = getLiveFoodBuff(activeBuff, nowMs);
  if (!liveBuff) {
    return { finalCoins: baseCoins, gainedXp: baseXp };
  }
  return {
    finalCoins: Math.round(baseCoins * liveBuff.coinMultiplier),
    gainedXp: Math.round(baseXp * liveBuff.xpMultiplier),
  };
}

export function applyEtiquettePenalty(
  profile: PlayerProfile,
  coinPenalty: number
): PlayerProfile {
  return {
    ...profile,
    coins: Math.max(0, profile.coins - Math.max(0, coinPenalty)),
    etiquettePenalties: (profile.etiquettePenalties || 0) + 1,
  };
}

export interface LessonEvaluation {
  safeTotal: number;
  safeCorrect: number;
  isPerfect: boolean;
  isGreat: boolean;
  countsForMath: boolean;
  countsForLanguage: boolean;
  countsForSport: boolean;
  baseXp: number;
}

export function evaluateLessonPerformance(
  subject: SubjectId,
  correctCount: number,
  totalRounds: number
): LessonEvaluation {
  const safeTotal = Math.max(1, Math.floor(totalRounds));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.floor(correctCount)));
  const isPerfect = safeCorrect >= safeTotal;
  const isGreat = safeCorrect >= Math.max(1, Math.ceil(safeTotal * 0.75));

  return {
    safeTotal,
    safeCorrect,
    isPerfect,
    isGreat,
    countsForMath: isGreat && (subject === 'math' || subject === 'cs' || subject === 'fizika'),
    countsForLanguage:
      isGreat &&
      (subject === 'alifbe' ||
        subject === 'ona_tili' ||
        subject === 'oqish' ||
        subject === 'english' ||
        subject === 'rus_tili' ||
        subject === 'tarix'),
    countsForSport: isGreat && subject === 'pe',
    baseXp: 35 + (isPerfect ? 15 : 0),
  };
}

export interface GrantRewardOptions {
  coins?: number;
  xp?: number;
  syncDaily?: boolean;
  statDeltas?: Partial<PlayerProfile['stats']>;
  questIds?: DailyQuestId[];
  evaluateAwards?: boolean;
  completedLessonsDelta?: number;
  subjectCompletions?: PlayerProfile['subjectCompletions'];
  subjectStats?: PlayerProfile['subjectStats'];
  activeSubjectIndex?: number;
  lessonHistory?: { lessons: number; correct: number; wrong: number };
  readStoryId?: string;
  claimedQuestId?: DailyQuestId;
  streakBonusClaimDate?: string;
  breakGameClaim?: {
    gameId: BreakGameId;
    nowMs: number;
    baseBreakState?: BreakGameState;
  };
}

export interface GrantRewardResult {
  updated: PlayerProfile;
  completedQuestTitle: string | null;
  newlyEarned: AwardDefinition[];
}

export function grantProfileReward(
  profile: PlayerProfile,
  options: GrantRewardOptions
): GrantRewardResult {
  const base = options.syncDaily === false ? profile : syncProfileDailyState(profile);

  const nextStats = options.statDeltas
    ? {
        greetingsGiven: base.stats.greetingsGiven + (options.statDeltas.greetingsGiven ?? 0),
        trashCollected: base.stats.trashCollected + (options.statDeltas.trashCollected ?? 0),
        mathCompleted: base.stats.mathCompleted + (options.statDeltas.mathCompleted ?? 0),
        languageCompleted:
          base.stats.languageCompleted + (options.statDeltas.languageCompleted ?? 0),
        sportCompleted: base.stats.sportCompleted + (options.statDeltas.sportCompleted ?? 0),
      }
    : base.stats;

  let nextQuests = base.dailyQuests;
  let completedQuestTitle: string | null = null;
  if (options.questIds && options.questIds.length > 0) {
    for (const questId of options.questIds) {
      const res = incrementDailyQuest(nextQuests, questId, 1);
      nextQuests = res.nextQuests;
      if (res.justCompletedQuest && !completedQuestTitle) {
        completedQuestTitle = res.justCompletedQuest.title;
      }
    }
  }
  if (options.claimedQuestId) {
    nextQuests = nextQuests.map((q) =>
      q.id === options.claimedQuestId ? { ...q, claimed: true } : q
    );
  }

  const shouldEvalAwards = options.evaluateAwards ?? Boolean(options.statDeltas);
  const newlyEarned = shouldEvalAwards
    ? evaluateNewlyUnlockedAwards(nextStats, base.unlockedAwards)
    : [];
  const bonusCoins = newlyEarned.reduce((sum, a) => sum + a.rewardCoins, 0);

  const earnedCoins = Math.max(0, options.coins ?? 0);
  const earnedXp = Math.max(0, options.xp ?? 0);
  const totalAddedCoins = earnedCoins + bonusCoins;

  const nextDailyHistory =
    totalAddedCoins > 0 || options.lessonHistory
      ? recordDailyHistory(base.dailyHistory, {
          lessons: options.lessonHistory?.lessons,
          correct: options.lessonHistory?.correct,
          wrong: options.lessonHistory?.wrong,
          coinsEarned: totalAddedCoins,
        })
      : base.dailyHistory;

  const nextReadStoryIds =
    options.readStoryId && !(base.readStoryIds ?? []).includes(options.readStoryId)
      ? [...(base.readStoryIds ?? []), options.readStoryId]
      : base.readStoryIds;

  const nextBreakGameState = options.breakGameClaim
    ? recordBreakGameRewardClaim(
        options.breakGameClaim.baseBreakState ?? base.breakGameState,
        options.breakGameClaim.gameId,
        options.breakGameClaim.nowMs
      )
    : base.breakGameState;

  const updated: PlayerProfile = {
    ...base,
    coins: base.coins + totalAddedCoins,
    xp: base.xp + earnedXp,
    dailyQuests: nextQuests,
    completedLessons: base.completedLessons + (options.completedLessonsDelta ?? 0),
    dayLessonsCompleted: (base.dayLessonsCompleted || 0) + (options.completedLessonsDelta ?? 0),
    subjectCompletions: options.subjectCompletions ?? base.subjectCompletions,
    subjectStats: options.subjectStats ?? base.subjectStats,
    activeSubjectIndex: options.activeSubjectIndex ?? base.activeSubjectIndex,
    dailyHistory: nextDailyHistory,
    stats: nextStats,
    unlockedAwards:
      newlyEarned.length > 0
        ? [...base.unlockedAwards, ...newlyEarned.map((a) => a.id)]
        : base.unlockedAwards,
    ...(nextReadStoryIds ? { readStoryIds: nextReadStoryIds } : {}),
    ...(options.streakBonusClaimDate
      ? { streakBonusClaimedDate: options.streakBonusClaimDate }
      : {}),
    ...(options.breakGameClaim ? { breakGameState: nextBreakGameState } : {}),
  };

  return { updated, completedQuestTitle, newlyEarned };
}
