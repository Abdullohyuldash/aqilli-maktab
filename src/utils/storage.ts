import {
  DailyActivityStat,
  EquippedAccessories,
  PlayerGender,
  PlayerProfile,
  PlayerStats,
  ShirtColorOption,
  ShopItem,
  ShopItemId,
  SubjectAccuracyStat,
  SubjectId,
} from '../types';
import { VALID_AWARD_IDS } from '../data/awards';
import {
  createDefaultDailyQuests,
  getLocalDateKey,
  sanitizeDailyQuests,
  syncProfileDailyState,
} from '../data/gamification';

export const ALL_SUBJECTS: SubjectId[] = [
  'alifbe',
  'ona_tili',
  'oqish',
  'math',
  'english',
  'rus_tili',
  'tarbiya',
  'art',
  'tarix',
  'cs',
  'science',
  'technology',
  'fizika',
  'kimyo',
  'pe',
];

const SUBJECT_GRADE_BOUNDS: Record<SubjectId, [number, number]> = {
  alifbe: [1, 1],
  ona_tili: [2, 11],
  oqish: [2, 4],
  math: [1, 11],
  english: [1, 11],
  rus_tili: [2, 11],
  tarbiya: [1, 11],
  art: [1, 7],
  tarix: [5, 11],
  cs: [1, 11],
  science: [1, 6],
  technology: [1, 9],
  fizika: [6, 11],
  kimyo: [7, 11],
  pe: [1, 11],
};

export function getSubjectOrderForGrade(grade: number): SubjectId[] {
  const safeGrade = Number.isFinite(grade) ? Math.max(1, Math.min(11, Math.round(grade))) : 5;
  return ALL_SUBJECTS.filter((id) => {
    const [min, max] = SUBJECT_GRADE_BOUNDS[id];
    return safeGrade >= min && safeGrade <= max;
  });
}

export const SHIRT_COLORS: ShirtColorOption[] = [
  { id: 'cobalt', name: "Ko'k", hex: '#2563EB', accentHex: '#1D4ED8' },
  { id: 'crimson', name: 'Qizil', hex: '#E11D48', accentHex: '#BE123C' },
  { id: 'emerald', name: 'Yashil', hex: '#10B981', accentHex: '#047857' },
  { id: 'amber', name: "To'q sariq", hex: '#F97316', accentHex: '#C2410C' },
  { id: 'violet', name: 'Binafsha', hex: '#7C3AED', accentHex: '#5B21B6' },
  { id: 'teal', name: 'Moviy', hex: '#0891B2', accentHex: '#0E7490' },
];

export const SHOP_ITEMS: ShopItem[] = [
  // =========================================================================
  // A) KIYIMLAR (outfit) — O'g'il bolalar (3 ta) va Qiz bolalar (3 ta)
  // =========================================================================
  {
    id: 'white_shirt_tie',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "Oq Ko'ylak va Galstuk",
    description: "Ozoda oq maktab ko'ylagi, galstuk va tartibli maktab shimi.",
    price: 60,
    slot: 'outfit',
    accentColor: '#1D4ED8',
  },
  {
    id: 'school_vest',
    category: 'outfit',
    genderRestriction: 'boy',
    name: 'Klassik Maktab Nimchasi',
    description: "Oq ko'ylak, to'q ko'k nimcha, galstuk va shim — odobli o'quvchi uslubi.",
    price: 110,
    slot: 'outfit',
    accentColor: '#1E3A8A',
  },
  {
    id: 'formal_blazer',
    category: 'outfit',
    genderRestriction: 'boy',
    name: 'Bayramona Maktab Kostyumi',
    description: "Rasmiy maktab pidjagi, oq ko'ylak, galstuk, oltin tugmachalar va shim.",
    price: 200,
    slot: 'outfit',
    accentColor: '#0F172A',
  },
  {
    id: 'girl_blouse_skirt',
    category: 'outfit',
    genderRestriction: 'girl',
    name: 'Oq Bluzka va Yubka',
    description: "Ozoda oq maktab bluzkasi, chiroyli yoqa va to'q ko'k maktab yubkasi.",
    price: 60,
    slot: 'outfit',
    accentColor: '#1D4ED8',
  },
  {
    id: 'girl_vest_skirt',
    category: 'outfit',
    genderRestriction: 'girl',
    name: 'Maktab Nimchasi va Yubka',
    description: "Oq bluzka ustidan to'q ko'k klassik maktab nimchasi va to'q ko'k yubka.",
    price: 110,
    slot: 'outfit',
    accentColor: '#1E3A8A',
  },
  {
    id: 'girl_apron_uniform',
    category: 'outfit',
    genderRestriction: 'girl',
    name: 'Bayramona Oq Fartukli Forma',
    description: "Bayramona maktab ko'ylagi ustidan zarif oq fartuk — bayram va tadbirlar uchun.",
    price: 200,
    slot: 'outfit',
    accentColor: '#0F172A',
  },
  {
    id: 'sport_uniform',
    category: 'outfit',
    genderRestriction: 'both',
    name: 'Sport Maktab Formasi',
    description: "Jismoniy tarbiya va faol mashg'ulotlar uchun ko'k sportivka, oq chiziqli shim va krossovka.",
    price: 90,
    slot: 'outfit',
    accentColor: '#0284C7',
  },
  {
    id: 'ceremonial_uniform',
    category: 'outfit',
    genderRestriction: 'both',
    name: 'Tantanali Maktab Formasi',
    description: "Oltin yelka bezakli oq parad libosi va uch rangli faxriy lenta — tantanali marosimlar uchun.",
    price: 240,
    slot: 'outfit',
    accentColor: '#B45309',
  },

  // =========================================================================
  // B) BOSH KIYIMLAR (hat) — Chust (boy), Oq bantik & Iroqi (girl), Qalpoqcha (both)
  // =========================================================================
  {
    id: 'chust_doppi',
    category: 'hat',
    genderRestriction: 'boy',
    name: "Milliy Chust Do'ppisi",
    description: "Qora baxmal va 4 tomonida oq bodom naqshli o'zbek milliy Chust do'ppisi.",
    price: 80,
    slot: 'hat',
    accentColor: '#0F172A',
  },
  {
    id: 'girl_white_bows',
    category: 'hat',
    genderRestriction: 'girl',
    name: 'Oq Maktab Bantigi',
    description: "Qiz bola sochining ikki yonida chiroyli ko'rinadigan 3D oq maktab bantiklari.",
    price: 40,
    slot: 'hat',
    accentColor: '#EC4899',
  },
  {
    id: 'iroqi_doppi',
    category: 'hat',
    genderRestriction: 'girl',
    name: "Bayramona Iroqi Do'ppi",
    description: "Qizlarga mos naqshli, ko'k va tilla kashtalar bilan bezatilgan milliy do'ppi.",
    price: 140,
    slot: 'hat',
    accentColor: '#0284C7',
  },
  {
    id: 'scholar_cap',
    category: 'hat',
    genderRestriction: 'both',
    name: 'Bilimdon Qalpoqchasi',
    description: "A'lochi va yosh olimlar kiyadigan, oltin popukli 3D akademik qalpoq.",
    price: 220,
    slot: 'hat',
    accentColor: '#4338CA',
  },

  // =========================================================================
  // C) SUMKALAR (bag) — Ikkala jins uchun umumiy
  // =========================================================================
  {
    id: 'basic_backpack',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Oddiy Maktab Sumkasi',
    description: "Darsliklar va daftarlarni tartibli olib yurish uchun qulay ko'k-qizil 3D ryukzak.",
    price: 50,
    slot: 'bag',
    accentColor: '#2563EB',
  },
  {
    id: 'classic_satchel',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Zamonaviy Maktab Portfeli',
    description: "Klassik jigarrang-ko'k, oltin qulfchali mustahkam 3D maktab portfeli.",
    price: 120,
    slot: 'bag',
    accentColor: '#92400E',
  },
  {
    id: 'gold_backpack',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Oltin Bilimdon Sumkasi',
    description: "Yaltiroq oltin korpusli va moviy bezakli eng faol bilimdonlar sumkasi.",
    price: 180,
    slot: 'bag',
    accentColor: '#D97706',
  },

  // =========================================================================
  // D) AKSESSUARLAR (watch, medal, book) — Ikkala jins uchun umumiy
  // =========================================================================
  {
    id: 'school_watch',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Maktab Qo'l Soati",
    description: "Chap bilakda turadigan 3D qo'l soati — vaqtni qadrlash va darsga kechikmaslik ramzi.",
    price: 70,
    slot: 'watch',
    accentColor: '#0D9488',
  },
  {
    id: 'honor_medal',
    category: 'accessory',
    genderRestriction: 'both',
    name: "A'lochi Oltin Medali",
    description: "Ko'krakda qizil-ko'k lenta bilan porlab turadigan yaltiroq 3D a'lochi medali.",
    price: 160,
    slot: 'medal',
    accentColor: '#EAB308',
  },
  {
    id: 'scholar_book',
    category: 'accessory',
    genderRestriction: 'both',
    name: 'Yosh Olim Kitobi',
    description: "O'ng qo'lda olib yuriladigan zarhal muqovali 3D kitob — kitobxonlik va ilm ramzi.",
    price: 190,
    slot: 'book',
    accentColor: '#059669',
  },
];

const SHOP_ITEM_BY_ID = new Map<string, ShopItem>(SHOP_ITEMS.map((item) => [item.id, item]));
const VALID_ITEM_IDS = new Set<string>(SHOP_ITEMS.map((i) => i.id));
const VALID_OUTFITS = new Set<string>([
  'white_shirt_tie',
  'school_vest',
  'formal_blazer',
  'girl_blouse_skirt',
  'girl_vest_skirt',
  'girl_apron_uniform',
  'sport_uniform',
  'ceremonial_uniform',
]);
const VALID_HATS = new Set<string>(['chust_doppi', 'girl_white_bows', 'iroqi_doppi', 'scholar_cap']);
const VALID_BAGS = new Set<string>(['basic_backpack', 'classic_satchel', 'gold_backpack']);

export function isItemAllowedForGender(itemId: string, gender: PlayerGender): boolean {
  const item = SHOP_ITEM_BY_ID.get(itemId);
  if (!item) return false;
  return item.genderRestriction === 'both' || item.genderRestriction === gender;
}

/**
 * Removes any equipped items that do not match the given gender without touching ownedItems.
 */
export function filterEquippedForGender(
  equipped: EquippedAccessories,
  gender: PlayerGender
): EquippedAccessories {
  const next: EquippedAccessories = {};

  if (equipped.outfit && isItemAllowedForGender(equipped.outfit, gender)) {
    next.outfit = equipped.outfit;
  }
  if (equipped.hat && isItemAllowedForGender(equipped.hat, gender)) {
    next.hat = equipped.hat;
  }
  if (equipped.bag && isItemAllowedForGender(equipped.bag, gender)) {
    next.bag = equipped.bag;
  }
  if (equipped.watch && isItemAllowedForGender(equipped.watch, gender)) {
    next.watch = equipped.watch;
  }
  if (equipped.medal && isItemAllowedForGender(equipped.medal, gender)) {
    next.medal = equipped.medal;
  }
  if (equipped.book && isItemAllowedForGender(equipped.book, gender)) {
    next.book = equipped.book;
  }

  return next;
}

function sanitizeEquipped(raw: unknown, gender: PlayerGender): EquippedAccessories {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const clean: EquippedAccessories = {};

  if (typeof obj.outfit === 'string' && VALID_OUTFITS.has(obj.outfit)) {
    clean.outfit = obj.outfit as EquippedAccessories['outfit'];
  }
  if (typeof obj.hat === 'string' && VALID_HATS.has(obj.hat)) {
    clean.hat = obj.hat as EquippedAccessories['hat'];
  }

  // Gracefully migrate legacy `back` bag slot to `bag`, dropping removed items silently
  const bagCandidate =
    typeof obj.bag === 'string' ? obj.bag : typeof obj.back === 'string' ? obj.back : undefined;
  if (bagCandidate && VALID_BAGS.has(bagCandidate)) {
    clean.bag = bagCandidate as EquippedAccessories['bag'];
  }

  if (obj.watch === 'school_watch') {
    clean.watch = 'school_watch';
  }
  if (obj.medal === 'honor_medal') {
    clean.medal = 'honor_medal';
  }
  if (obj.book === 'scholar_book') {
    clean.book = 'scholar_book';
  }

  return filterEquippedForGender(clean, gender);
}

const LEGACY_STORAGE_KEY = 'bilimlar_maktabi_3d_profile_v1';
export const ACCOUNTS_STORAGE_KEY = 'bilimlar_accounts_v1';
export const ACTIVE_ACCOUNT_ID_KEY = 'bilimlar_active_account_id';
const BACKUP_CODE_PREFIX = 'BM3D1:';
const BACKUP_SCHEMA_FORMAT = 'bilimlar_maktabi_profile_v1';

export const DEFAULT_STATS: PlayerStats = {
  trashCollected: 0,
  greetingsGiven: 0,
  mathCompleted: 0,
  languageCompleted: 0,
  sportCompleted: 0,
};

export function createEmptySubjectStats(): Record<SubjectId, SubjectAccuracyStat> {
  const stats = {} as Record<SubjectId, SubjectAccuracyStat>;
  for (const subj of ALL_SUBJECTS) {
    stats[subj] = { completed: 0, correct: 0, totalQuestions: 0 };
  }
  return stats;
}

export function createEmptySubjectCompletions(): Record<SubjectId, number> {
  const completions = {} as Record<SubjectId, number>;
  for (const subj of ALL_SUBJECTS) {
    completions[subj] = 0;
  }
  return completions;
}

export const DEFAULT_PROFILE: PlayerProfile = {
  id: '',
  username: '',
  lastName: '',
  phone: '',
  passwordHash: '',
  name: '',
  gender: 'boy',
  grade: 5,
  shirtColor: SHIRT_COLORS[0].hex,
  coins: 0,
  xp: 0,
  streakDays: 1,
  lastVisitDate: '',
  streakBonusClaimedDate: '',
  questsDate: '',
  dailyQuests: createDefaultDailyQuests(),
  ownedItems: [],
  equipped: {},
  completedLessons: 0,
  subjectCompletions: createEmptySubjectCompletions(),
  subjectStats: createEmptySubjectStats(),
  dailyHistory: {},
  etiquettePenalties: 0,
  activeSubjectIndex: 0,
  stats: { ...DEFAULT_STATS },
  unlockedAwards: [],
};

function sanitizeNonNegInt(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function generateProfileId(): string {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return `acc_${window.crypto.randomUUID()}`;
  }
  return `acc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

// Pure-JS SHA-256 fallback for environments without window.crypto.subtle
function sha256FallbackHex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

export async function hashPassword(password: string): Promise<string> {
  const salted = `bilimlar_v1:${password}`;
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(salted);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return `sha256:${hex}`;
    }
  } catch {
    // Fall through to pure-JS SHA-256
  }
  return `sha256:${sha256FallbackHex(salted)}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!storedHash) return false;
  const candidate = await hashPassword(password);
  return candidate === storedHash;
}

function sanitizeSubjectStats(
  rawStats: unknown,
  completions: Record<SubjectId, number>
): Record<SubjectId, SubjectAccuracyStat> {
  const base = createEmptySubjectStats();
  const obj = rawStats && typeof rawStats === 'object' ? (rawStats as Record<string, unknown>) : {};

  for (const subj of ALL_SUBJECTS) {
    const legacyArtEntry = subj === 'art' ? obj['art_music'] : undefined;
    const entry = obj[subj] ?? legacyArtEntry;
    const fallbackCompleted = sanitizeNonNegInt(completions[subj]);
    if (entry && typeof entry === 'object') {
      const e = entry as Record<string, unknown>;
      const completed = Math.max(fallbackCompleted, sanitizeNonNegInt(e.completed));
      const totalQuestions = sanitizeNonNegInt(e.totalQuestions);
      const correct = Math.min(totalQuestions, sanitizeNonNegInt(e.correct));
      base[subj] = { completed, correct, totalQuestions };
    } else {
      base[subj] = { completed: fallbackCompleted, correct: 0, totalQuestions: 0 };
    }
  }
  return base;
}

function sanitizeDailyHistory(raw: unknown): Record<string, DailyActivityStat> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const entries = Object.entries(raw as Record<string, unknown>)
    .filter(([key]) => /^\d{4}-\d{2}-\d{2}$/.test(key))
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 120);

  const clean: Record<string, DailyActivityStat> = {};
  for (const [dateKey, val] of entries) {
    if (!val || typeof val !== 'object') continue;
    const v = val as Record<string, unknown>;
    clean[dateKey] = {
      lessons: sanitizeNonNegInt(v.lessons),
      correct: sanitizeNonNegInt(v.correct),
      wrong: sanitizeNonNegInt(v.wrong),
      coinsEarned: sanitizeNonNegInt(v.coinsEarned),
    };
  }
  return clean;
}

export function sanitizeProfile(raw: unknown): PlayerProfile | null {
  try {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const parsed = raw as Partial<PlayerProfile>;

    const cleanGender: PlayerGender = parsed.gender === 'girl' ? 'girl' : 'boy';

    const cleanOwned: ShopItemId[] = Array.isArray(parsed.ownedItems)
      ? parsed.ownedItems.filter(
          (id): id is ShopItemId => typeof id === 'string' && VALID_ITEM_IDS.has(id)
        )
      : [];

    const cleanEquipped = sanitizeEquipped(parsed.equipped, cleanGender);

    const rawStats = parsed.stats as Partial<PlayerStats> | undefined;
    const cleanStats: PlayerStats = {
      trashCollected: sanitizeNonNegInt(rawStats?.trashCollected),
      greetingsGiven: sanitizeNonNegInt(rawStats?.greetingsGiven),
      mathCompleted: sanitizeNonNegInt(rawStats?.mathCompleted),
      languageCompleted: sanitizeNonNegInt(rawStats?.languageCompleted),
      sportCompleted: sanitizeNonNegInt(rawStats?.sportCompleted),
    };

    const cleanUnlockedAwards: string[] = Array.from(
      new Set(
        Array.isArray(parsed.unlockedAwards)
          ? parsed.unlockedAwards.filter(
              (id): id is string => typeof id === 'string' && VALID_AWARD_IDS.has(id)
            )
          : []
      )
    );

    const rawCompletions = parsed.subjectCompletions as Record<string, unknown> | undefined;
    const cleanSubjectCompletions = createEmptySubjectCompletions();
    for (const subj of ALL_SUBJECTS) {
      const val = sanitizeNonNegInt(rawCompletions?.[subj]);
      if (subj === 'art') {
        cleanSubjectCompletions[subj] = Math.max(val, sanitizeNonNegInt(rawCompletions?.['art_music']));
      } else {
        cleanSubjectCompletions[subj] = val;
      }
    }

    const cleanCompletedLessons =
      typeof parsed.completedLessons === 'number' && Number.isFinite(parsed.completedLessons)
        ? Math.max(0, Math.floor(parsed.completedLessons))
        : 0;

    const cleanXp =
      typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) && parsed.xp >= 0
        ? Math.floor(parsed.xp)
        : cleanCompletedLessons * 35 +
          cleanStats.greetingsGiven * 10 +
          cleanStats.trashCollected * 10 +
          cleanStats.sportCompleted * 25;

    const cleanStreakDays =
      typeof parsed.streakDays === 'number' &&
      Number.isFinite(parsed.streakDays) &&
      parsed.streakDays >= 1
        ? Math.floor(parsed.streakDays)
        : 1;

    const cleanDateStr = (val: unknown): string =>
      typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : '';

    const rawName = typeof parsed.name === 'string' ? parsed.name.trim() : '';
    const rawUsername = typeof parsed.username === 'string' ? parsed.username.trim() : '';
    const resolvedUsername = rawUsername || rawName;
    const resolvedName = rawName || rawUsername;
    const resolvedId =
      typeof parsed.id === 'string' && parsed.id.trim().length > 0
        ? parsed.id.trim()
        : resolvedUsername
        ? generateProfileId()
        : '';

    const hydrated: PlayerProfile = {
      id: resolvedId,
      username: resolvedUsername,
      lastName: typeof parsed.lastName === 'string' ? parsed.lastName.trim() : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone.trim() : '',
      passwordHash: typeof parsed.passwordHash === 'string' ? parsed.passwordHash : '',
      name: resolvedName,
      gender: cleanGender,
      grade:
        typeof parsed.grade === 'number' && parsed.grade >= 1 && parsed.grade <= 11
          ? Math.round(parsed.grade)
          : 5,
      shirtColor:
        typeof parsed.shirtColor === 'string' && parsed.shirtColor.startsWith('#')
          ? parsed.shirtColor
          : SHIRT_COLORS[0].hex,
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : 0,
      xp: cleanXp,
      streakDays: cleanStreakDays,
      lastVisitDate: cleanDateStr(parsed.lastVisitDate),
      streakBonusClaimedDate: cleanDateStr(parsed.streakBonusClaimedDate),
      questsDate: cleanDateStr(parsed.questsDate),
      dailyQuests: sanitizeDailyQuests(parsed.dailyQuests),
      ownedItems: cleanOwned,
      equipped: cleanEquipped,
      completedLessons: cleanCompletedLessons,
      subjectCompletions: cleanSubjectCompletions,
      subjectStats: sanitizeSubjectStats(parsed.subjectStats, cleanSubjectCompletions),
      dailyHistory: sanitizeDailyHistory(parsed.dailyHistory),
      etiquettePenalties: sanitizeNonNegInt(parsed.etiquettePenalties),
      activeSubjectIndex:
        typeof parsed.activeSubjectIndex === 'number'
          ? Math.max(0, Math.floor(parsed.activeSubjectIndex))
          : 0,
      stats: cleanStats,
      unlockedAwards: cleanUnlockedAwards,
    };

    return syncProfileDailyState(hydrated);
  } catch {
    return null;
  }
}

export function getActiveAccountId(): string | null {
  try {
    const id = window.localStorage.getItem(ACTIVE_ACCOUNT_ID_KEY);
    return id && id.trim().length > 0 ? id.trim() : null;
  } catch {
    return null;
  }
}

export function setActiveAccountId(id: string | null): void {
  try {
    if (id && id.trim().length > 0) {
      window.localStorage.setItem(ACTIVE_ACCOUNT_ID_KEY, id.trim());
    } else {
      window.localStorage.removeItem(ACTIVE_ACCOUNT_ID_KEY);
    }
  } catch {
    // Ignore quota/private mode errors silently
  }
}

export function saveAccounts(accounts: PlayerProfile[]): void {
  try {
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore quota/private mode errors silently
  }
}

export function loadAccounts(): PlayerProfile[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleanList: PlayerProfile[] = [];
        const seenIds = new Set<string>();
        for (const item of parsed) {
          const clean = sanitizeProfile(item);
          if (clean && clean.id && (clean.username || clean.name) && !seenIds.has(clean.id)) {
            seenIds.add(clean.id);
            cleanList.push(clean);
          }
        }
        return cleanList;
      }
    }

    // One-time migration from legacy single-profile localStorage key
    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacyClean = sanitizeProfile(JSON.parse(legacyRaw));
      if (legacyClean && (legacyClean.username || legacyClean.name)) {
        if (!legacyClean.id) legacyClean.id = generateProfileId();
        saveAccounts([legacyClean]);
        setActiveAccountId(legacyClean.id);
        return [legacyClean];
      }
    }
    return [];
  } catch {
    return [];
  }
}

export function loadProfile(): PlayerProfile | null {
  const accounts = loadAccounts();
  if (accounts.length === 0) return null;
  const activeId = getActiveAccountId();
  if (activeId) {
    const found = accounts.find((acc) => acc.id === activeId);
    if (found) return found;
  }
  return accounts[0];
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    const resolvedUsername = (profile.username || profile.name).trim();
    if (!resolvedUsername) return;
    const nextProfile: PlayerProfile = {
      ...profile,
      id: profile.id || generateProfileId(),
      username: resolvedUsername,
      name: profile.name.trim() || resolvedUsername,
    };

    const accounts = loadAccounts();
    const idx = accounts.findIndex((acc) => acc.id === nextProfile.id);
    if (idx >= 0) {
      accounts[idx] = nextProfile;
    } else {
      accounts.push(nextProfile);
    }
    saveAccounts(accounts);
    setActiveAccountId(nextProfile.id);
  } catch {
    // Ignore quota/private mode errors silently
  }
}

export function isUsernameTaken(username: string, excludeId?: string): boolean {
  const needle = normalizeUsername(username);
  if (!needle) return false;
  return loadAccounts().some(
    (acc) => acc.id !== excludeId && normalizeUsername(acc.username || acc.name) === needle
  );
}

export async function registerAccount(params: {
  username: string;
  lastName?: string;
  phone?: string;
  password: string;
  grade: number;
  gender: PlayerGender;
  shirtColor: string;
}): Promise<{ ok: true; profile: PlayerProfile } | { ok: false; error: string }> {
  const cleanUsername = params.username.trim();
  if (cleanUsername.length < 2) {
    return { ok: false, error: "Ism yoki taxallus kamida 2 ta harfdan iborat bo'lishi kerak." };
  }
  if (params.password.length < 4) {
    return { ok: false, error: "Parol kamida 4 ta belgidan iborat bo'lishi kerak." };
  }
  if (isUsernameTaken(cleanUsername)) {
    return {
      ok: false,
      error: "Bu ism yoki taxallus bilan profil allaqachon mavjud. Boshqa nom tanlang yoki Kirish bo'limidan kiring.",
    };
  }

  const passwordHash = await hashPassword(params.password);
  const cleanGrade =
    Number.isFinite(params.grade) && params.grade >= 1 && params.grade <= 11
      ? Math.round(params.grade)
      : 5;

  const newProfile = syncProfileDailyState({
    ...DEFAULT_PROFILE,
    id: generateProfileId(),
    username: cleanUsername,
    lastName: params.lastName?.trim() || '',
    phone: params.phone?.trim() || '',
    passwordHash,
    name: cleanUsername,
    gender: params.gender,
    grade: cleanGrade,
    shirtColor: params.shirtColor || SHIRT_COLORS[0].hex,
    subjectStats: createEmptySubjectStats(),
    dailyHistory: {},
    etiquettePenalties: 0,
    stats: { ...DEFAULT_STATS },
  });

  saveProfile(newProfile);
  return { ok: true, profile: newProfile };
}

export async function authenticateAccount(
  username: string,
  password: string
): Promise<{ ok: true; profile: PlayerProfile } | { ok: false; error: string }> {
  const needle = normalizeUsername(username);
  if (!needle) {
    return { ok: false, error: 'Iltimos, ism yoki taxallusni kiriting.' };
  }
  const accounts = loadAccounts();
  const match = accounts.find(
    (acc) => normalizeUsername(acc.username || acc.name) === needle
  );
  if (!match) {
    return {
      ok: false,
      error: "Bunday foydalanuvchi topilmadi. Ism/taxallusni tekshiring yoki Ro'yxatdan o'tish bo'limiga o'ting.",
    };
  }

  // Migrated legacy accounts without a password can claim a 4+ char password on first login
  if (!match.passwordHash) {
    if (password.length < 4) {
      return {
        ok: false,
        error: "Eski profil uchun kamida 4 ta belgili yangi parol kiriting.",
      };
    }
    const claimedHash = await hashPassword(password);
    const updated = syncProfileDailyState({ ...match, passwordHash: claimedHash });
    saveProfile(updated);
    return { ok: true, profile: updated };
  }

  const valid = await verifyPassword(password, match.passwordHash);
  if (!valid) {
    return { ok: false, error: "Parol noto'g'ri! Iltimos, qayta urinib ko'ring." };
  }

  const synced = syncProfileDailyState(match);
  saveProfile(synced);
  return { ok: true, profile: synced };
}

export function recordDailyHistory(
  history: Record<string, DailyActivityStat> | undefined,
  delta: Partial<DailyActivityStat>,
  dateKey = getLocalDateKey()
): Record<string, DailyActivityStat> {
  const prev = history?.[dateKey] ?? { lessons: 0, correct: 0, wrong: 0, coinsEarned: 0 };
  return {
    ...(history || {}),
    [dateKey]: {
      lessons: prev.lessons + Math.max(0, Math.floor(delta.lessons ?? 0)),
      correct: prev.correct + Math.max(0, Math.floor(delta.correct ?? 0)),
      wrong: prev.wrong + Math.max(0, Math.floor(delta.wrong ?? 0)),
      coinsEarned: prev.coinsEarned + Math.max(0, Math.floor(delta.coinsEarned ?? 0)),
    },
  };
}

// =========================================================================
// EXPORT / IMPORT BACKUP UTILITIES (JSON & Portable Code, Cloud-Ready)
// =========================================================================

export function serializeProfile(profile: PlayerProfile): string {
  return JSON.stringify(
    {
      format: BACKUP_SCHEMA_FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
    },
    null,
    2
  );
}

export function encodeProfileBackupCode(profile: PlayerProfile): string {
  const compactJson = JSON.stringify({
    format: BACKUP_SCHEMA_FORMAT,
    version: 1,
    profile,
  });
  const bytes = new TextEncoder().encode(compactJson);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `${BACKUP_CODE_PREFIX}${window.btoa(binary)}`;
}

export function deserializeProfile(
  rawInput: string
): { ok: true; profile: PlayerProfile } | { ok: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: "Zaxira fayl yoki kod bo'sh." };
  }

  try {
    let jsonText = trimmed;
    if (trimmed.startsWith(BACKUP_CODE_PREFIX)) {
      const base64 = trimmed.slice(BACKUP_CODE_PREFIX.length).trim();
      const binary = window.atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonText = new TextDecoder().decode(bytes);
    }

    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: "Zaxira ma'lumoti noto'g'ri formatda." };
    }

    const candidate =
      parsed.format === BACKUP_SCHEMA_FORMAT && parsed.profile && typeof parsed.profile === 'object'
        ? parsed.profile
        : parsed;

    const clean = sanitizeProfile(candidate);
    if (!clean || !(clean.username || clean.name)) {
      return {
        ok: false,
        error: "Profil ma'lumotlari topilmadi yoki fayl shikastlangan.",
      };
    }

    if (!clean.id) {
      clean.id = generateProfileId();
    }
    return { ok: true, profile: clean };
  } catch {
    return {
      ok: false,
      error: "Zaxira kod yoki JSON faylni o'qib bo'lmadi. Formatni tekshiring.",
    };
  }
}

export function upsertImportedAccount(imported: PlayerProfile): PlayerProfile {
  const accounts = loadAccounts();
  const norm = normalizeUsername(imported.username || imported.name);
  const existingIdx = accounts.findIndex(
    (acc) => acc.id === imported.id || (norm && normalizeUsername(acc.username || acc.name) === norm)
  );

  const synced = syncProfileDailyState({
    ...imported,
    id: existingIdx >= 0 ? accounts[existingIdx].id : imported.id || generateProfileId(),
  });

  if (existingIdx >= 0) {
    accounts[existingIdx] = synced;
  } else {
    accounts.push(synced);
  }
  saveAccounts(accounts);
  setActiveAccountId(synced.id);
  return synced;
}

export function getDifficultyTier(grade: number): 'elementary' | 'middle' | 'high' {
  if (grade <= 4) return 'elementary';
  if (grade <= 8) return 'middle';
  return 'high';
}

export function getTierLabel(grade: number): string {
  if (grade === 1) return "1-sinf · Boshlang'ich (12 ta dars)";
  if (grade <= 4) return "Boshlang'ich daraja (1–4-sinf)";
  if (grade <= 8) return "O'rta daraja (5–8-sinf)";
  return 'Yuqori daraja (9–11-sinf)';
}
