import {
  DAILY_PLAYTIME_LIMIT_SEC,
  DailyQuestId,
  DailyQuestState,
  LeaderboardCategory,
  LeaderboardRow,
  PlayerGender,
  PlayerProfile,
} from '../types';
import { syncBreakGameStateDaily } from './breakGames';
import { ALL_AWARDS } from './awards';

export interface LevelDefinition {
  level: number;
  minXp: number;
  title: string;
  emoji: string;
}

export const LEVEL_DEFINITIONS: LevelDefinition[] = [
  { level: 1, minXp: 0, title: "Qiziquvchan o'quvchi", emoji: '🌱' },
  { level: 2, minXp: 100, title: 'Chaqqon shogird', emoji: '🚀' },
  { level: 3, minXp: 250, title: 'Tirishqoq bilimdon', emoji: '📘' },
  { level: 4, minXp: 450, title: 'Zukko tadqiqotchi', emoji: '🔭' },
  { level: 5, minXp: 700, title: 'Odob va bilim yulduzi', emoji: '⭐' },
  { level: 6, minXp: 1000, title: 'Maktab faxri', emoji: '🏆' },
  { level: 7, minXp: 1400, title: 'Yosh Al-Xorazmiy', emoji: '👑' },
  { level: 8, minXp: 2000, title: 'Maktab akademigi', emoji: '🎓' },
];

export interface LevelProgressInfo {
  level: number;
  title: string;
  emoji: string;
  currentXp: number;
  levelStartXp: number;
  nextLevelXp: number | null;
  progressPct: number;
}

export function getLevelProgress(xp: number): LevelProgressInfo {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let currentDef = LEVEL_DEFINITIONS[0];
  let nextDef: LevelDefinition | null = LEVEL_DEFINITIONS[1] ?? null;

  for (let i = 0; i < LEVEL_DEFINITIONS.length; i++) {
    if (safeXp >= LEVEL_DEFINITIONS[i].minXp) {
      currentDef = LEVEL_DEFINITIONS[i];
      nextDef = LEVEL_DEFINITIONS[i + 1] ?? null;
    } else {
      break;
    }
  }

  if (!nextDef) {
    return {
      level: currentDef.level,
      title: currentDef.title,
      emoji: currentDef.emoji,
      currentXp: safeXp,
      levelStartXp: currentDef.minXp,
      nextLevelXp: null,
      progressPct: 100,
    };
  }

  const span = Math.max(1, nextDef.minXp - currentDef.minXp);
  const gained = Math.max(0, safeXp - currentDef.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    level: currentDef.level,
    title: currentDef.title,
    emoji: currentDef.emoji,
    currentXp: safeXp,
    levelStartXp: currentDef.minXp,
    nextLevelXp: nextDef.minXp,
    progressPct,
  };
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

export const DAILY_QUEST_TEMPLATES: Omit<DailyQuestState, 'progress' | 'claimed'>[] = [
  {
    id: 'daily_sport',
    title: 'Bugun 1 ta sport mashqi bajar',
    emoji: '🏃',
    target: 1,
    rewardCoins: 25,
    rewardXp: 40,
  },
  {
    id: 'daily_greet',
    title: '2 ta ustozga salom ber',
    emoji: '👋',
    target: 2,
    rewardCoins: 20,
    rewardXp: 30,
  },
  {
    id: 'daily_lesson',
    title: '1 ta darsni muvaffaqiyatli tugat',
    emoji: '📚',
    target: 1,
    rewardCoins: 25,
    rewardXp: 40,
  },
];

export function createDefaultDailyQuests(): DailyQuestState[] {
  return DAILY_QUEST_TEMPLATES.map((tpl) => ({
    ...tpl,
    progress: 0,
    claimed: false,
  }));
}

export function sanitizeDailyQuests(raw: unknown): DailyQuestState[] {
  const byId = new Map<string, Partial<DailyQuestState>>();
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (item && typeof item === 'object' && typeof (item as DailyQuestState).id === 'string') {
        byId.set((item as DailyQuestState).id, item as Partial<DailyQuestState>);
      }
    }
  }

  return DAILY_QUEST_TEMPLATES.map((tpl) => {
    const saved = byId.get(tpl.id);
    const rawProg =
      saved && typeof saved.progress === 'number' && Number.isFinite(saved.progress)
        ? Math.floor(saved.progress)
        : 0;
    return {
      ...tpl,
      progress: Math.max(0, Math.min(tpl.target, rawProg)),
      claimed: Boolean(saved?.claimed),
    };
  });
}

export interface StreakGiftReward {
  coins: number;
  xp: number;
}

const STREAK_DAY_COINS = [10, 15, 20, 25, 35, 40, 50];

export function getStreakGiftReward(streakDays: number): StreakGiftReward {
  const idx = Math.min(STREAK_DAY_COINS.length - 1, Math.max(0, Math.floor(streakDays) - 1));
  return {
    coins: STREAK_DAY_COINS[idx],
    xp: 20,
  };
}

export function syncProfileDailyState(profile: PlayerProfile, now = new Date()): PlayerProfile {
  const todayStr = getLocalDateKey(now);
  const yesterdayStr = getYesterdayDateKey(now);

  let nextStreak = Math.max(1, Math.floor(profile.streakDays || 1));
  if (profile.lastVisitDate === todayStr) {
    nextStreak = Math.max(1, nextStreak);
  } else if (profile.lastVisitDate === yesterdayStr) {
    nextStreak = Math.max(1, nextStreak) + 1;
  } else {
    nextStreak = 1;
  }

  const shouldResetQuests =
    profile.questsDate !== todayStr ||
    !Array.isArray(profile.dailyQuests) ||
    profile.dailyQuests.length !== DAILY_QUEST_TEMPLATES.length;

  const nextQuests = shouldResetQuests
    ? createDefaultDailyQuests()
    : sanitizeDailyQuests(profile.dailyQuests);

  const shouldSyncBreakState =
    !profile.breakGameState || profile.breakGameState.dailyDate !== todayStr;
  const nextBreakState = syncBreakGameStateDaily(profile.breakGameState, todayStr);

  const shouldResetPlaytime = profile.playtimeDate !== todayStr;
  const rawPlaytimeSec =
    typeof profile.playtimeSecondsToday === 'number' &&
    Number.isFinite(profile.playtimeSecondsToday) &&
    profile.playtimeSecondsToday > 0
      ? Math.floor(profile.playtimeSecondsToday)
      : 0;
  const nextPlaytimeSec = shouldResetPlaytime
    ? 0
    : Math.min(DAILY_PLAYTIME_LIMIT_SEC, rawPlaytimeSec);

  if (
    profile.lastVisitDate === todayStr &&
    profile.streakDays === nextStreak &&
    profile.questsDate === todayStr &&
    !shouldResetQuests &&
    !shouldSyncBreakState &&
    !shouldResetPlaytime &&
    profile.playtimeSecondsToday === nextPlaytimeSec
  ) {
    return profile;
  }

  return {
    ...profile,
    streakDays: nextStreak,
    lastVisitDate: todayStr,
    questsDate: todayStr,
    dailyQuests: nextQuests,
    breakGameState: nextBreakState,
    playtimeDate: todayStr,
    playtimeSecondsToday: nextPlaytimeSec,
  };
}

export function incrementDailyQuest(
  quests: DailyQuestState[],
  questId: DailyQuestId,
  amount = 1
): { nextQuests: DailyQuestState[]; justCompletedQuest: DailyQuestState | null } {
  let justCompletedQuest: DailyQuestState | null = null;
  const baseQuests =
    Array.isArray(quests) && quests.length === DAILY_QUEST_TEMPLATES.length
      ? quests
      : createDefaultDailyQuests();

  const nextQuests = baseQuests.map((q) => {
    if (q.id !== questId) return q;
    const prevProg = q.progress;
    const nextProg = Math.min(q.target, prevProg + amount);
    const updated: DailyQuestState = { ...q, progress: nextProg };
    if (prevProg < q.target && nextProg >= q.target && !q.claimed) {
      justCompletedQuest = updated;
    }
    return updated;
  });

  return { nextQuests, justCompletedQuest };
}

export function getClaimableRewardsCount(
  profile: PlayerProfile,
  todayStr = getLocalDateKey()
): number {
  const questsReady = (profile.dailyQuests || []).filter(
    (q) => q.progress >= q.target && !q.claimed
  ).length;
  const streakReady = profile.streakBonusClaimedDate !== todayStr ? 1 : 0;
  return questsReady + streakReady;
}

interface ClassmateSeed {
  id: string;
  name: string;
  gender: PlayerGender;
  grade: number;
  xp: number;
  sportCompleted: number;
  etiquetteScore: number;
  streakDays: number;
  accentColor: string;
}

const CLASSMATE_LEADERBOARD_SEEDS: ClassmateSeed[] = [
  {
    id: 'npc_malika',
    name: 'Malika',
    gender: 'girl',
    grade: 3,
    xp: 560,
    sportCompleted: 11,
    etiquetteScore: 18,
    streakDays: 7,
    accentColor: '#EC4899',
  },
  {
    id: 'npc_aziz',
    name: 'Aziz',
    gender: 'boy',
    grade: 4,
    xp: 410,
    sportCompleted: 14,
    etiquetteScore: 13,
    streakDays: 5,
    accentColor: '#2563EB',
  },
  {
    id: 'npc_jasur',
    name: 'Jasur',
    gender: 'boy',
    grade: 2,
    xp: 270,
    sportCompleted: 9,
    etiquetteScore: 10,
    streakDays: 4,
    accentColor: '#16A34A',
  },
  {
    id: 'npc_madina',
    name: 'Madina',
    gender: 'girl',
    grade: 2,
    xp: 145,
    sportCompleted: 6,
    etiquetteScore: 14,
    streakDays: 3,
    accentColor: '#8B5CF6',
  },
  {
    id: 'npc_sardor',
    name: 'Sardor',
    gender: 'boy',
    grade: 1,
    xp: 60,
    sportCompleted: 4,
    etiquetteScore: 7,
    streakDays: 2,
    accentColor: '#0891B2',
  },
  {
    id: 'npc_zilola',
    name: 'Zilola',
    gender: 'girl',
    grade: 1,
    xp: 0,
    sportCompleted: 0,
    etiquetteScore: 0,
    streakDays: 1,
    accentColor: '#38BDF8',
  },
  {
    id: 'npc_bekzod',
    name: 'Bekzod',
    gender: 'boy',
    grade: 1,
    xp: 0,
    sportCompleted: 0,
    etiquetteScore: 0,
    streakDays: 1,
    accentColor: '#EA580C',
  },
  {
    id: 'npc_dilshoda',
    name: 'Dilshoda',
    gender: 'girl',
    grade: 1,
    xp: 0,
    sportCompleted: 0,
    etiquetteScore: 0,
    streakDays: 1,
    accentColor: '#F59E0B',
  },
];

export function sortLeaderboardRows(
  rows: LeaderboardRow[],
  category: LeaderboardCategory = 'xp'
): LeaderboardRow[] {
  return [...rows].sort((a, b) => {
    const primaryDiff =
      category === 'sport'
        ? b.sportCompleted - a.sportCompleted
        : category === 'etiquette'
        ? b.etiquetteScore - a.etiquetteScore
        : b.xp - a.xp;
    if (primaryDiff !== 0) return primaryDiff;

    const xpDiff = b.xp - a.xp;
    if (xpDiff !== 0) return xpDiff;

    if (a.isPlayer !== b.isPlayer) return a.isPlayer ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export function getSchoolLeaderboard(
  profile: PlayerProfile,
  category: LeaderboardCategory = 'xp'
): LeaderboardRow[] {
  const playerXp = Math.max(0, Math.floor(profile.xp || 0));
  const playerLevel = getLevelProgress(playerXp);
  const playerRow: LeaderboardRow = {
    id: 'player',
    name: profile.name.trim() ? `${profile.name.trim()} (Siz)` : 'Siz',
    isPlayer: true,
    gender: profile.gender,
    grade: profile.grade,
    xp: playerXp,
    level: playerLevel.level,
    levelTitle: playerLevel.title,
    levelEmoji: playerLevel.emoji,
    sportCompleted: profile.stats.sportCompleted,
    etiquetteScore: profile.stats.greetingsGiven + profile.stats.trashCollected,
    streakDays: Math.max(1, profile.streakDays || 1),
    accentColor: profile.shirtColor || '#2563EB',
  };

  const classmateRows: LeaderboardRow[] = CLASSMATE_LEADERBOARD_SEEDS.map((c) => {
    const lvl = getLevelProgress(c.xp);
    return {
      id: c.id,
      name: c.name,
      isPlayer: false,
      gender: c.gender,
      grade: c.grade,
      xp: c.xp,
      level: lvl.level,
      levelTitle: lvl.title,
      levelEmoji: lvl.emoji,
      sportCompleted: c.sportCompleted,
      etiquetteScore: c.etiquetteScore,
      streakDays: c.streakDays,
      accentColor: c.accentColor,
    };
  });

  return sortLeaderboardRows([playerRow, ...classmateRows], category);
}

export const ROBOT_COMPANION_REQUIREMENTS = {
  minXp: 2000,
  minLessons: 20,
  minGoldAwards: 1,
  mustBeRankOne: true,
} as const;

const GOLD_AWARD_ID_SET = new Set<string>(
  ALL_AWARDS.filter((award) => award.tier === 'gold').map((award) => award.id)
);

export interface RobotCompanionStatus {
  unlocked: boolean;
  rank: number;
  xp: number;
  lessons: number;
  goldAwards: number;
  req: typeof ROBOT_COMPANION_REQUIREMENTS;
}

export function evaluateRobotCompanionStatus(profile: PlayerProfile): RobotCompanionStatus {
  const xp = Math.max(0, Math.floor(profile.xp || 0));
  const lessons = Math.max(0, Math.floor(profile.completedLessons || 0));
  const unlockedAwardSet = new Set(profile.unlockedAwards || []);
  let goldAwards = 0;
  for (const id of unlockedAwardSet) {
    if (GOLD_AWARD_ID_SET.has(id)) {
      goldAwards += 1;
    }
  }
  const board = getSchoolLeaderboard(profile, 'xp');
  const rankIdx = board.findIndex((row) => row.isPlayer);
  const rank = rankIdx >= 0 ? rankIdx + 1 : board.length;
  const req = ROBOT_COMPANION_REQUIREMENTS;
  const unlocked =
    rank === 1 && xp >= req.minXp && lessons >= req.minLessons && goldAwards >= req.minGoldAwards;

  return {
    unlocked,
    rank,
    xp,
    lessons,
    goldAwards,
    req,
  };
}

