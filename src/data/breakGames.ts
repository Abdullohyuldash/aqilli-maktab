import { BreakGameId, BreakGameState } from '../types';

function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const BREAK_GAME_COOLDOWN_MS = 180_000; // 3 minutes

export const BREAK_GAME_DAILY_CAPS: Record<BreakGameId, number> = {
  blitz: 5,
  memory: 5,
  bookHunt: 5,
  gymFree: 3,
};

export interface BreakGameStatusInfo {
  gameId: BreakGameId;
  cooldownRemainingMs: number;
  isOnCooldown: boolean;
  dailyUsed: number;
  dailyCap: number;
  isDailyCapped: boolean;
  canEarnReward: boolean;
}

export function createDefaultBreakGameState(dateKey = getTodayDateKey()): BreakGameState {
  return {
    lastPlayedAt: {},
    dailyDate: dateKey,
    dailyRewardsCount: {
      blitz: 0,
      memory: 0,
      bookHunt: 0,
      gymFree: 0,
    },
    gymBestBallScore: 0,
    gymShashkaWins: 0,
  };
}

function sanitizeNonNeg(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function syncBreakGameStateDaily(
  raw: unknown,
  dateKey = getTodayDateKey()
): BreakGameState {
  const base = createDefaultBreakGameState(dateKey);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }

  const obj = raw as Record<string, unknown>;
  const rawLast =
    obj.lastPlayedAt && typeof obj.lastPlayedAt === 'object'
      ? (obj.lastPlayedAt as Record<string, unknown>)
      : {};

  const lastPlayedAt: Partial<Record<BreakGameId, number>> = {};
  const gameIds: BreakGameId[] = ['blitz', 'memory', 'bookHunt', 'gymFree'];
  for (const id of gameIds) {
    const ts = rawLast[id];
    if (typeof ts === 'number' && Number.isFinite(ts) && ts > 0) {
      lastPlayedAt[id] = Math.floor(ts);
    }
  }

  const savedDate =
    typeof obj.dailyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.dailyDate)
      ? obj.dailyDate
      : '';
  const isSameDay = savedDate === dateKey;

  const rawCounts =
    isSameDay && obj.dailyRewardsCount && typeof obj.dailyRewardsCount === 'object'
      ? (obj.dailyRewardsCount as Record<string, unknown>)
      : {};

  return {
    lastPlayedAt,
    dailyDate: dateKey,
    dailyRewardsCount: {
      blitz: Math.min(BREAK_GAME_DAILY_CAPS.blitz, sanitizeNonNeg(rawCounts.blitz)),
      memory: Math.min(BREAK_GAME_DAILY_CAPS.memory, sanitizeNonNeg(rawCounts.memory)),
      bookHunt: Math.min(BREAK_GAME_DAILY_CAPS.bookHunt, sanitizeNonNeg(rawCounts.bookHunt)),
      gymFree: Math.min(BREAK_GAME_DAILY_CAPS.gymFree, sanitizeNonNeg(rawCounts.gymFree)),
    },
    gymBestBallScore: sanitizeNonNeg(obj.gymBestBallScore),
    gymShashkaWins: sanitizeNonNeg(obj.gymShashkaWins),
  };
}

export function getBreakGameStatus(
  state: BreakGameState | undefined,
  gameId: BreakGameId,
  nowMs = Date.now(),
  dateKey = getTodayDateKey()
): BreakGameStatusInfo {
  const synced = syncBreakGameStateDaily(state, dateKey);
  const lastAt = synced.lastPlayedAt[gameId] ?? 0;
  const elapsed = lastAt > 0 ? Math.max(0, nowMs - lastAt) : BREAK_GAME_COOLDOWN_MS;
  const cooldownRemainingMs = Math.max(0, BREAK_GAME_COOLDOWN_MS - elapsed);
  const isOnCooldown = cooldownRemainingMs > 0;
  const dailyUsed = synced.dailyRewardsCount[gameId] ?? 0;
  const dailyCap = BREAK_GAME_DAILY_CAPS[gameId];
  const isDailyCapped = dailyUsed >= dailyCap;

  return {
    gameId,
    cooldownRemainingMs,
    isOnCooldown,
    dailyUsed,
    dailyCap,
    isDailyCapped,
    canEarnReward: !isOnCooldown && !isDailyCapped,
  };
}

export function hasAnyReadyBreakGame(
  state: BreakGameState | undefined,
  nowMs = Date.now(),
  dateKey = getTodayDateKey()
): boolean {
  const ids: BreakGameId[] = ['blitz', 'memory', 'bookHunt', 'gymFree'];
  return ids.some((id) => getBreakGameStatus(state, id, nowMs, dateKey).canEarnReward);
}

export function formatCooldownMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function recordBreakGameRewardClaim(
  state: BreakGameState | undefined,
  gameId: BreakGameId,
  nowMs = Date.now(),
  dateKey = getTodayDateKey()
): BreakGameState {
  const synced = syncBreakGameStateDaily(state, dateKey);
  return {
    ...synced,
    lastPlayedAt: {
      ...synced.lastPlayedAt,
      [gameId]: nowMs,
    },
    dailyRewardsCount: {
      ...synced.dailyRewardsCount,
      [gameId]: Math.min(BREAK_GAME_DAILY_CAPS[gameId], (synced.dailyRewardsCount[gameId] ?? 0) + 1),
    },
  };
}

// =========================================================================
// GRADE-ADAPTIVE MINI-GAME QUESTIONS & MEMORY PAIRS (1–11 SINF)
// =========================================================================

export interface BlitzQuestion {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface MemoryPair {
  id: string;
  leftText: string;
  rightText: string;
  badge: string;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const ELEMENTARY_BLITZ_POOL: BlitzQuestion[] = [
  {
    id: 'el_b1',
    subject: 'Matematika',
    question: '7 + 8 nechaga teng?',
    options: ['14', '15', '16', '13'],
    correctIndex: 1,
  },
  {
    id: 'el_b2',
    subject: 'Matematika',
    question: '25 - 9 nechaga teng?',
    options: ['16', '15', '17', '14'],
    correctIndex: 0,
  },
  {
    id: 'el_b3',
    subject: 'Matematika',
    question: '4 ta olma savatda, yana 3 ta qo‘shildi. Jami nechta olma?',
    options: ['6', '8', '7', '9'],
    correctIndex: 2,
  },
  {
    id: 'el_b4',
    subject: 'Ingliz tili',
    question: '"Apple" so‘zining o‘zbekcha ma’nosi nima?',
    options: ['Nok', 'Olma', 'Uzum', 'Anor'],
    correctIndex: 1,
  },
  {
    id: 'el_b5',
    subject: 'Ingliz tili',
    question: '"Book" so‘zi nimani anglatadi?',
    options: ['Daftar', 'Qalam', 'Kitob', 'Maktab'],
    correctIndex: 2,
  },
  {
    id: 'el_b6',
    subject: 'Rus tili',
    question: '"Привет" so‘zining tarjimasi qaysi?',
    options: ['Xayr', 'Salom', 'Rahmat', 'Iltimos'],
    correctIndex: 1,
  },
  {
    id: 'el_b7',
    subject: 'Ona tili',
    question: 'Qaysi so‘z to‘g‘ri yozilgan?',
    options: ['Maktap', 'Maktab', 'Maqtab', 'Maktob'],
    correctIndex: 1,
  },
  {
    id: 'el_b8',
    subject: 'Ona tili',
    question: '"Quyosh" so‘zida nechta unli harf bor?',
    options: ['1 ta', '2 ta', '3 ta', '4 ta'],
    correctIndex: 1,
  },
  {
    id: 'el_b9',
    subject: 'Tabiat',
    question: 'O‘simliklar o‘sishi uchun eng zarur narsalar qaysi?',
    options: ['Suv va quyosh nuri', 'Tosh va qum', 'Faqat shamol', 'Qorong‘ilik'],
    correctIndex: 0,
  },
  {
    id: 'el_b10',
    subject: 'Mantiq',
    question: 'Ketma-ketlikni davom ettiring: 2, 4, 6, 8, ...',
    options: ['9', '10', '11', '12'],
    correctIndex: 1,
  },
  {
    id: 'el_b11',
    subject: 'Matematika',
    question: '3 × 5 nechaga teng?',
    options: ['12', '15', '18', '10'],
    correctIndex: 1,
  },
  {
    id: 'el_b12',
    subject: 'Odobnoma',
    question: 'Ustozni ko‘rganda birinchi bo‘lib nima qilish kerak?',
    options: ['Yugurib ketish', 'Salom berish', 'Jim turish', 'Orqaga qarash'],
    correctIndex: 1,
  },
];

const MIDDLE_BLITZ_POOL: BlitzQuestion[] = [
  {
    id: 'md_b1',
    subject: 'Matematika',
    question: '3x = 27 tenglamadan x ni toping:',
    options: ['7', '8', '9', '10'],
    correctIndex: 2,
  },
  {
    id: 'md_b2',
    subject: 'Matematika',
    question: 'Tomonlari 6 sm va 4 sm bo‘lgan to‘g‘ri to‘rtburchak perimetri nechchi sm?',
    options: ['20 sm', '24 sm', '10 sm', '16 sm'],
    correctIndex: 0,
  },
  {
    id: 'md_b3',
    subject: 'Fizika',
    question: 'Tezlikni topish formulasi qaysi?',
    options: ['v = s / t', 'v = s × t', 'v = m × g', 'v = F / m'],
    correctIndex: 0,
  },
  {
    id: 'md_b4',
    subject: 'Ingliz tili',
    question: '"Yesterday I ___ to school" bo‘sh joyga mos so‘zni tanlang:',
    options: ['go', 'went', 'will go', 'going'],
    correctIndex: 1,
  },
  {
    id: 'md_b5',
    subject: 'Rus tili',
    question: '"Спасибо большое" iborasi nimani anglatadi?',
    options: ['Katta rahmat', 'Xayrli tong', 'Kechirasiz', 'Yaxshi kun'],
    correctIndex: 0,
  },
  {
    id: 'md_b6',
    subject: 'Ona tili',
    question: '"Besh" so‘zi qaysi so‘z turkumiga kiradi?',
    options: ['Ot', 'Sifat', 'Son', 'Fe’l'],
    correctIndex: 2,
  },
  {
    id: 'md_b7',
    subject: 'Tabiiy fanlar',
    question: 'Fotosintez jarayonida o‘simliklar qaysi gazni yutadi?',
    options: ['Kislorod', 'Karbonat angidrid', 'Azot', 'Vodorod'],
    correctIndex: 1,
  },
  {
    id: 'md_b8',
    subject: 'Tarix',
    question: 'Buyuk Ipak yo‘li qaysi qit’alarni bog‘lagan?',
    options: ['Osiyo va Yevropa', 'Afrika va Avstraliya', 'Amerika va Osiyo', 'Faqat Yevropa'],
    correctIndex: 0,
  },
  {
    id: 'md_b9',
    subject: 'Informatika',
    question: '1 bayt necha bitdan iborat?',
    options: ['4 bit', '8 bit', '16 bit', '10 bit'],
    correctIndex: 1,
  },
  {
    id: 'md_b10',
    subject: 'Mantiq',
    question: 'Ketma-ketlikni toping: 1, 4, 9, 16, ...',
    options: ['20', '24', '25', '36'],
    correctIndex: 2,
  },
  {
    id: 'md_b11',
    subject: 'Kimyo',
    question: 'Suvning kimyoviy formulasi qaysi?',
    options: ['CO₂', 'H₂O', 'O₂', 'NaCl'],
    correctIndex: 1,
  },
  {
    id: 'md_b12',
    subject: 'Matematika',
    question: '120 ning 25% i nechaga teng?',
    options: ['25', '30', '40', '20'],
    correctIndex: 1,
  },
];

const HIGH_BLITZ_POOL: BlitzQuestion[] = [
  {
    id: 'hi_b1',
    subject: 'Algebra',
    question: 'x² - 16 = 0 tenglamaning musbat ildizi nechaga teng?',
    options: ['2', '4', '8', '16'],
    correctIndex: 1,
  },
  {
    id: 'hi_b2',
    subject: 'Geometriya',
    question: 'Katetlari 6 va 8 bo‘lgan to‘g‘ri burchakli uchburchak gipotenuzasi?',
    options: ['10', '12', '14', '9'],
    correctIndex: 0,
  },
  {
    id: 'hi_b3',
    subject: 'Fizika',
    question: 'Nyutonning ikkinchi qonuni formulasi qaysi?',
    options: ['F = m · a', 'A = F · s', 'P = m · g', 'E = m · c²'],
    correctIndex: 0,
  },
  {
    id: 'hi_b4',
    subject: 'Kimyo',
    question: 'Mendeleyev davriy jadvalida Kislorodning (O) tartib raqami nechchi?',
    options: ['6', '7', '8', '16'],
    correctIndex: 2,
  },
  {
    id: 'hi_b5',
    subject: 'Ingliz tili',
    question: 'Qaysi jumla to‘g‘ri "Second Conditional" tuzilmasida?',
    options: [
      'If I had time, I would read.',
      'If I have time, I would read.',
      'If I had time, I will read.',
      'If I has time, I read.',
    ],
    correctIndex: 0,
  },
  {
    id: 'hi_b6',
    subject: 'Rus tili',
    question: '"Знание — сила" maqolining o‘zbekcha ma’nosi?',
    options: ['Bilim — kuch', 'Vaqt — oltin', 'Mehnat — baxt', 'Kitob — do‘st'],
    correctIndex: 0,
  },
  {
    id: 'hi_b7',
    subject: 'Ona tili',
    question: 'Qaysi gapda kesim ot bilan ifodalangan?',
    options: [
      'Men ertaga maktabga boraman.',
      'Ilm — insonning eng buyuk boyligi.',
      'Yomg‘ir sekin yog‘moqda.',
      'Bolalar maydonda o‘ynashdi.',
    ],
    correctIndex: 1,
  },
  {
    id: 'hi_b8',
    subject: 'Informatika',
    question: 'Ikkilik sanoq tizimidagi 1010₂ soni o‘nlikda nechaga teng?',
    options: ['8', '10', '12', '14'],
    correctIndex: 1,
  },
  {
    id: 'hi_b9',
    subject: 'Biologiya',
    question: 'Irsiy axborotni saqlovchi molekula qaysi?',
    options: ['DNK', 'ATP', 'Glyukoza', 'Kraxmal'],
    correctIndex: 0,
  },
  {
    id: 'hi_b10',
    subject: 'Tarix',
    question: 'Al-Xorazmiy qaysi fanning asoschisi sifatida dunyoga tanilgan?',
    options: ['Algebra', 'Astronomiya tarixi', 'Geologiya', 'Botanika'],
    correctIndex: 0,
  },
  {
    id: 'hi_b11',
    subject: 'Mantiq',
    question: 'Fibonachchi ketma-ketligini davom ettiring: 2, 3, 5, 8, 13, ...',
    options: ['18', '20', '21', '24'],
    correctIndex: 2,
  },
  {
    id: 'hi_b12',
    subject: 'Matematika',
    question: 'log₂(32) ning qiymati nechaga teng?',
    options: ['4', '5', '6', '16'],
    correctIndex: 1,
  },
];

export function getBlitzQuestions(grade: number): BlitzQuestion[] {
  const pool =
    grade <= 4
      ? ELEMENTARY_BLITZ_POOL
      : grade <= 8
      ? MIDDLE_BLITZ_POOL
      : HIGH_BLITZ_POOL;
  return shuffleArray(pool).slice(0, 5);
}

const ELEMENTARY_MEMORY_PAIRS: MemoryPair[] = [
  { id: 'el_m1', leftText: 'Sun', rightText: 'Quyosh', badge: 'EN-UZ' },
  { id: 'el_m2', leftText: 'Book', rightText: 'Kitob', badge: 'EN-UZ' },
  { id: 'el_m3', leftText: 'Привет', rightText: 'Salom', badge: 'RU-UZ' },
  { id: 'el_m4', leftText: 'Школа', rightText: 'Maktab', badge: 'RU-UZ' },
  { id: 'el_m5', leftText: '6 + 7', rightText: '13', badge: 'Math' },
  { id: 'el_m6', leftText: '3 × 4', rightText: '12', badge: 'Math' },
  { id: 'el_m7', leftText: 'Water', rightText: 'Suv', badge: 'EN-UZ' },
  { id: 'el_m8', leftText: 'Спасибо', rightText: 'Rahmat', badge: 'RU-UZ' },
  { id: 'el_m9', leftText: '20 - 5', rightText: '15', badge: 'Math' },
];

const MIDDLE_MEMORY_PAIRS: MemoryPair[] = [
  { id: 'md_m1', leftText: 'H₂O', rightText: 'Suv', badge: 'Kimyo' },
  { id: 'md_m2', leftText: 'v = s / t', rightText: 'Tezlik', badge: 'Fizika' },
  { id: 'md_m3', leftText: 'Knowledge', rightText: 'Bilim', badge: 'EN-UZ' },
  { id: 'md_m4', leftText: 'Учебник', rightText: 'Darslik', badge: 'RU-UZ' },
  { id: 'md_m5', leftText: '15 × 4', rightText: '60', badge: 'Math' },
  { id: 'md_m6', leftText: '√81', rightText: '9', badge: 'Math' },
  { id: 'md_m7', leftText: '1 bayt', rightText: '8 bit', badge: 'IT' },
  { id: 'md_m8', leftText: 'Library', rightText: 'Kutubxona', badge: 'EN-UZ' },
  { id: 'md_m9', leftText: 'Дружба', rightText: 'Do‘stlik', badge: 'RU-UZ' },
];

const HIGH_MEMORY_PAIRS: MemoryPair[] = [
  { id: 'hi_m1', leftText: 'F = m · a', rightText: 'Nyuton II', badge: 'Fizika' },
  { id: 'hi_m2', leftText: 'NaCl', rightText: 'Osh tuzi', badge: 'Kimyo' },
  { id: 'hi_m3', leftText: 'DNK', rightText: 'Irsiy kod', badge: 'Bio' },
  { id: 'hi_m4', leftText: 'log₂(16)', rightText: '4', badge: 'Algebra' },
  { id: 'hi_m5', leftText: 'sin(30°)', rightText: '0.5', badge: 'Trigo' },
  { id: 'hi_m6', leftText: 'Opportunity', rightText: 'Imkoniyat', badge: 'EN-UZ' },
  { id: 'hi_m7', leftText: 'Наука', rightText: 'Fan / Ilm', badge: 'RU-UZ' },
  { id: 'hi_m8', leftText: 'U = I · R', rightText: 'Om qonuni', badge: 'Fizika' },
  { id: 'hi_m9', leftText: '1111₂', rightText: '15', badge: 'IT' },
];

export function getMemoryPairs(grade: number): MemoryPair[] {
  const pool =
    grade <= 4
      ? ELEMENTARY_MEMORY_PAIRS
      : grade <= 8
      ? MIDDLE_MEMORY_PAIRS
      : HIGH_MEMORY_PAIRS;
  return shuffleArray(pool).slice(0, 6);
}
