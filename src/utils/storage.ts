import {
  DAILY_PLAYTIME_LIMIT_SEC,
  DailyActivityStat,
  EquippedAccessories,
  MANDATORY_LESSONS_PER_DAY,
  PlayerGender,
  PlayerProfile,
  PlayerStats,
  ShirtColorOption,
  ShopItem,
  ShopItemId,
  SubjectAccuracyStat,
  SubjectId,
} from '../types';

export { DAILY_PLAYTIME_LIMIT_SEC, MANDATORY_LESSONS_PER_DAY };
import { ALL_AWARDS, VALID_AWARD_IDS } from '../data/awards';
import {
  createDefaultDailyQuests,
  getLevelProgress,
  getLocalDateKey,
  sanitizeDailyQuests,
  syncProfileDailyState,
} from '../data/gamification';
import { createDefaultBreakGameState, syncBreakGameStateDaily } from '../data/breakGames';

export const DEV_UNLIMITED_COINS = false;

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

  // --- Yangi Qizlar liboslari (8 ta) ---
  {
    id: 'girl_xon_atlas',
    category: 'outfit',
    genderRestriction: 'girl',
    name: "Xon-Atlas Bayramona Ko'ylak",
    description: "Tizzadan past, kamtarona fasonli, oq yoqali va an'anaviy qizil-sariq-yashil xon-atlas naqshli ko'ylak.",
    price: 180,
    slot: 'outfit',
    accentColor: '#DC2626',
    unlockRequirement: {
      kind: 'subjects_any',
      subjectIds: ['alifbe', 'ona_tili', 'oqish', 'tarbiya'],
      target: 3,
      label: "Til yoki Tarbiya fanlaridan 3 ta dars tugating",
    },
  },
  {
    id: 'girl_adras_vest',
    category: 'outfit',
    genderRestriction: 'girl',
    name: "Ko'k Adras Nimcha va Yubka",
    description: "Oq bluzka ustidan o'zbekona ko'k-oq adras naqshli nimcha va to'q ko'k uzun maktab yubkasi.",
    price: 150,
    slot: 'outfit',
    accentColor: '#0284C7',
  },
  {
    id: 'girl_zardozi_kamzul',
    category: 'outfit',
    genderRestriction: 'girl',
    name: "Zardo'zi Maktab Kamzuli",
    description: "To'q ko'k forma ustidan yengil tillarang zardo'zi naqshli zamonaviy milliy kamzul.",
    price: 220,
    slot: 'outfit',
    accentColor: '#B45309',
  },
  {
    id: 'girl_classic_cardigan',
    category: 'outfit',
    genderRestriction: 'girl',
    name: "Kuzgi Klassik Kardigan",
    description: "Oq ko'ylak, bo'yinbog' (bantik), to'q yashil trikotaj kardigan va pliseli yubka.",
    price: 130,
    slot: 'outfit',
    accentColor: '#047857',
  },
  {
    id: 'girl_navruz_royal',
    category: 'outfit',
    genderRestriction: 'girl',
    name: "Shohona Oq-Ko'k Tadbir Formasi",
    description: "Navro'z va Mustaqillik bayramlari uchun adras belbog'li oq-moviy maktab libosi.",
    price: 260,
    slot: 'outfit',
    accentColor: '#2563EB',
    unlockRequirement: {
      kind: 'total_lessons',
      target: 10,
      label: "Jami 10 ta darsni muvaffaqiyatli tugating",
    },
  },
  {
    id: 'girl_bordo_academy',
    category: 'outfit',
    genderRestriction: 'girl',
    name: "Bordo Akademik Forma",
    description: "Oq yoqali bordo (to'q qizil) rangli maktab pidjagi va katakli maktab yubkasi.",
    price: 170,
    slot: 'outfit',
    accentColor: '#881337',
  },
  {
    id: 'girl_spring_sarafan',
    category: 'outfit',
    genderRestriction: 'girl',
    name: "Bahorgi Yengil Maktab Sarafani",
    description: "Oq bluzka ustidan kulrang-ko'k maktab sarafani — kundalik darslar uchun qulay.",
    price: 95,
    slot: 'outfit',
    accentColor: '#475569',
  },
  {
    id: 'girl_lab_coat',
    category: 'outfit',
    genderRestriction: 'girl',
    name: "Yosh Olima Lab Xalati",
    description: "Maktab formasi ustidan kiyiladigan ozoda oq laboratoriya xalati — kimyo va tabiatshunoslik uchun.",
    price: 160,
    slot: 'outfit',
    accentColor: '#0EA5E9',
    unlockRequirement: {
      kind: 'subjects_any',
      subjectIds: ['science', 'fizika', 'kimyo'],
      target: 3,
      label: "Tabiiy fanlar, Fizika yoki Kimyodan 3 ta dars tugating",
    },
  },

  // --- Yangi O'g'il bolalar liboslari (8 ta) ---
  {
    id: 'boy_beqasam_yaktak',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "Milliy Beqasam Choponcha",
    description: "Oq ko'ylak va qora shim ustidan yashil-ko'k yo'l-yo'l beqasam yaktak-kamzul.",
    price: 180,
    slot: 'outfit',
    accentColor: '#059669',
    unlockRequirement: {
      kind: 'subjects_any',
      subjectIds: ['alifbe', 'ona_tili', 'oqish', 'tarbiya'],
      target: 3,
      label: "Til yoki Tarbiya fanlaridan 3 ta dars tugating",
    },
  },
  {
    id: 'boy_adras_vest',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "Adras Bezakli Maktab Nimchasi",
    description: "Oq ko'ylak, galstuk va yoqasi ko'k-oq adras naqshli to'q ko'k nimcha.",
    price: 150,
    slot: 'outfit',
    accentColor: '#0284C7',
  },
  {
    id: 'boy_zardozi_kamzul',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "Zardo'zi Bayramona Kamzul",
    description: "Oq ko'ylak va qora shim ustidan tillarang milliy naqshli to'q ko'k kamzul.",
    price: 220,
    slot: 'outfit',
    accentColor: '#B45309',
  },
  {
    id: 'boy_classic_cardigan',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "Kuzgi Klassik Kardigan",
    description: "Oq ko'ylak, galstuk va V-yoqali to'q yashil maktab kardigani.",
    price: 130,
    slot: 'outfit',
    accentColor: '#047857',
  },
  {
    id: 'boy_bordo_academy',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "Bordo Akademik Kostyum",
    description: "Oq ko'ylak, qora galstuk va to'q qizil (bordo) maktab pidjagi.",
    price: 170,
    slot: 'outfit',
    accentColor: '#881337',
  },
  {
    id: 'boy_green_academy',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "To'q Yashil Maktab Formasi",
    description: "Oq ko'ylak, tillarang gerbli to'q yashil pidjak va kulrang shim.",
    price: 160,
    slot: 'outfit',
    accentColor: '#065F46',
  },
  {
    id: 'boy_navruz_royal',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "Shohona Navro'z Libosi",
    description: "Oq ko'ylak ustidan moviy-tilla belbog'li zamonaviy milliy maktab formasi.",
    price: 260,
    slot: 'outfit',
    accentColor: '#2563EB',
    unlockRequirement: {
      kind: 'total_lessons',
      target: 10,
      label: "Jami 10 ta darsni muvaffaqiyatli tugating",
    },
  },
  {
    id: 'boy_lab_coat',
    category: 'outfit',
    genderRestriction: 'boy',
    name: "Yosh Olim Lab Xalati",
    description: "Maktab formasi ustidan kiyiladigan ozoda oq laboratoriya xalati — fizika va kimyo uchun.",
    price: 160,
    slot: 'outfit',
    accentColor: '#0EA5E9',
    unlockRequirement: {
      kind: 'subjects_any',
      subjectIds: ['science', 'fizika', 'kimyo'],
      target: 3,
      label: "Tabiiy fanlar, Fizika yoki Kimyodan 3 ta dars tugating",
    },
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
  {
    id: 'margilon_atlas_doppi',
    category: 'hat',
    genderRestriction: 'girl',
    name: "Marg'ilon Atlas Do'ppisi",
    description: "Yorqin rangli an'anaviy Marg'ilon xon-atlas naqshli milliy do'ppi.",
    price: 110,
    slot: 'hat',
    accentColor: '#EC4899',
  },
  {
    id: 'zardozi_bukhara_doppi',
    category: 'hat',
    genderRestriction: 'both',
    name: "Zardo'zi Buxoro Do'ppisi",
    description: "To'q baxmal ustiga tillarang ip bilan tikilgan bayramona Buxoro do'ppisi.",
    price: 170,
    slot: 'hat',
    accentColor: '#B45309',
  },
  {
    id: 'poshsho_doppi',
    category: 'hat',
    genderRestriction: 'girl',
    name: "Tilla Hoshiyali Poshsho Do'ppi",
    description: "Kamtarona milliy naqshli va mayin tilla hoshiyali nafis bosh kiyim.",
    price: 150,
    slot: 'hat',
    accentColor: '#D97706',
  },
  {
    id: 'girl_atlas_bows',
    category: 'hat',
    genderRestriction: 'girl',
    name: "Atlas Maktab Bantigi",
    description: "Ikki yoniga taqiladigan xon-atlas naqshli chiroyli 3D maktab bantiklari.",
    price: 75,
    slot: 'hat',
    accentColor: '#E11D48',
  },
  {
    id: 'school_sport_cap',
    category: 'hat',
    genderRestriction: 'both',
    name: "Maktab Sport Kepkasi",
    description: "Jismoniy tarbiya va sayrlar uchun ko'k-oq gerbli zamonaviy kepka.",
    price: 65,
    slot: 'hat',
    accentColor: '#0284C7',
  },
  {
    id: 'classic_beret',
    category: 'hat',
    genderRestriction: 'girl',
    name: "Klassik Maktab Bereti",
    description: "Kuz-qish fasliga mos to'q ko'k yoki bordo rangli nafis maktab bereti.",
    price: 95,
    slot: 'hat',
    accentColor: '#881337',
  },
  {
    id: 'winter_knit_hat',
    category: 'hat',
    genderRestriction: 'both',
    name: "Issiq Maktab Qalpoqchasi",
    description: "Qishki naqshli va yumshoq popukli iliq trikotaj bosh kiyim.",
    price: 85,
    slot: 'hat',
    accentColor: '#059669',
  },
  {
    id: 'olympiad_crown',
    category: 'hat',
    genderRestriction: 'both',
    name: "Olimpiada Nozik Toji",
    description: "Bilim va sport musobaqalari g'oliblari uchun nozik, nafis oltin halqa-toj.",
    price: 250,
    slot: 'hat',
    accentColor: '#EAB308',
    unlockRequirement: {
      kind: 'subjects_any',
      subjectIds: ['math', 'cs'],
      target: 4,
      label: "Matematika yoki Informatikadan 4 ta dars tugating",
    },
  },
  {
    id: 'royal_champion_crown',
    category: 'hat',
    genderRestriction: 'both',
    name: "Shohona Chempion Toji",
    description: "Tepaga cho'zilgan baland oltin uchlari va moviy-yoqut toshlari bor katta tantanali toj.",
    price: 320,
    slot: 'hat',
    accentColor: '#F59E0B',
    unlockRequirement: {
      kind: 'gold_award',
      target: 1,
      label: "Istalgan yo'nalishda kamida 1 ta Oltin mukofot oling",
    },
  },
  {
    id: 'tech_visor_headband',
    category: 'hat',
    genderRestriction: 'both',
    name: "Texno Ko'zoynakli Obodok",
    description: "Informatika va robototexnika darslari uchun zamonaviy ko'zoynak-obodok.",
    price: 120,
    slot: 'hat',
    accentColor: '#6366F1',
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
  {
    id: 'eco_green_backpack',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Yashil Ekologiya Ryukzagi',
    description: "Tabiatsevar o'quvchilar uchun barg belgili qulay yashil ryukzak.",
    price: 60,
    slot: 'bag',
    accentColor: '#16A34A',
  },
  {
    id: 'floral_pink_backpack',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Pushti Guldor Sumka',
    description: "Mayin pushti rangli va ozoda gul naqshli chiroyli maktab ryukzagi.",
    price: 75,
    slot: 'bag',
    accentColor: '#EC4899',
  },
  {
    id: 'sport_gym_bag',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Sportiv Gym Sumkasi',
    description: "Yelkaga osiladigan ixcham va yengil sport mashg'ulotlari ryukzagi.",
    price: 80,
    slot: 'bag',
    accentColor: '#0284C7',
  },
  {
    id: 'xon_atlas_backpack',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Xon-Atlas Milliy Sumka',
    description: "Old cho'ntagi yorqin xon-atlas naqshli zamonaviy maktab sumkasi.",
    price: 110,
    slot: 'bag',
    accentColor: '#DC2626',
  },
  {
    id: 'adras_blue_backpack',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Moviy Adras Ryukzak',
    description: "O'zbekona ko'k-oq adras bezakli mustahkam maktab ryukzagi.",
    price: 130,
    slot: 'bag',
    accentColor: '#2563EB',
  },
  {
    id: 'math_cube_backpack',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Matematika Kubik Ryukzagi',
    description: "Geometrik shakllar va raqamlar naqshi tushirilgan ko'k ryukzak.",
    price: 145,
    slot: 'bag',
    accentColor: '#4F46E5',
  },
  {
    id: 'cosmos_star_backpack',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Kosmos va Yulduzlar Sumkasi',
    description: "To'q binafsha rangli, yulduzcha va sayyora bezakli koinot ryukzagi.",
    price: 165,
    slot: 'bag',
    accentColor: '#7C3AED',
  },
  {
    id: 'chess_logic_satchel',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Shaxmat Mantiq Portfeli',
    description: "Oq-qora shaxmat katakli bezak va oltin qulfchali klassik maktab portfeli.",
    price: 190,
    slot: 'bag',
    accentColor: '#1E293B',
  },
  {
    id: 'velvet_zardozi_bag',
    category: 'bag',
    genderRestriction: 'both',
    name: "Qizil Baxmal Zardo'zi Sumka",
    description: "To'q qizil baxmal va oltin kashtalar bilan bezatilgan milliy sumka.",
    price: 220,
    slot: 'bag',
    accentColor: '#991B1B',
  },
  {
    id: 'emerald_gem_bag',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Zumrad Olmos Sumkasi',
    description: "Yaltiroq zumrad yashil rangli va kumush bezakli premium maktab portfeli.",
    price: 270,
    slot: 'bag',
    accentColor: '#059669',
  },
  {
    id: 'rainbow_holo_bag',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Kamalak Golografik Sumka',
    description: "Yorug'likda ranglari mayin o'zgarib turadigan golografik bilimdon ryukzagi.",
    price: 350,
    slot: 'bag',
    accentColor: '#8B5CF6',
    unlockRequirement: {
      kind: 'streak',
      target: 3,
      label: "3 kun ketma-ket maktabga kiring (Streak)",
    },
  },
  {
    id: 'shimmering_gold_gradient_bag',
    category: 'bag',
    genderRestriction: 'both',
    name: 'Tovlanadigan Gradient Tilla Sumka',
    description: "Eng oliy darajadagi hashamatli sumka — yorug'likda tovlanib turuvchi oltin-sariq-qahrabo gradient!",
    price: 500,
    slot: 'bag',
    accentColor: '#F59E0B',
    unlockRequirement: {
      kind: 'level',
      target: 5,
      label: "5-darajaga (Level 5) ko'tariling",
    },
  },

  // =========================================================================
  // D) AKSESSUARLAR (watch, medal, book, trophy, glasses) — Ikkala jins uchun umumiy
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
    id: 'digital_sport_watch',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Raqamli Sport Soati",
    description: "Jismoniy tarbiya va faol mashg'ulotlar uchun qora-ko'k elektron qo'l soati.",
    price: 85,
    slot: 'watch',
    accentColor: '#0284C7',
  },
  {
    id: 'silver_national_watch',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Kumush Klassik Soat",
    description: "Kumush korpusli va ko'k tasmali nafis maktab qo'l soati.",
    price: 130,
    slot: 'watch',
    accentColor: '#64748B',
  },
  {
    id: 'smart_student_watch',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Aqlli Smart-Soat",
    description: "Yorqin ekranli zamonaviy o'quvchi smart-soati.",
    price: 170,
    slot: 'watch',
    accentColor: '#6366F1',
  },
  {
    id: 'gold_academic_watch',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Tilla Akademik Soat",
    description: "Yaltiroq oltin korpusli tantanali maktab qo'l soati.",
    price: 210,
    slot: 'watch',
    accentColor: '#D97706',
  },
  {
    id: 'bronze_effort_medal',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Bronza Harakat Medali",
    description: "Boshlang'ich yutuqlar va tirishqoqlik uchun bronza medal.",
    price: 90,
    slot: 'medal',
    accentColor: '#B45309',
  },
  {
    id: 'silver_olympiad_medal',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Kumush Olimpiada Medali",
    description: "Fan olimpiadasi ishtirokchilari uchun yaltiroq kumush medal.",
    price: 130,
    slot: 'medal',
    accentColor: '#94A3B8',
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
    id: 'diamond_honor_order',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Olmos Faxriy Ordeni",
    description: "O'qish va odobda eng yuqori natija uchun ko'k-oltin yaltiroq orden.",
    price: 300,
    slot: 'medal',
    accentColor: '#0284C7',
    unlockRequirement: {
      kind: 'total_lessons',
      target: 15,
      label: "Jami 15 ta darsni muvaffaqiyatli tugating",
    },
  },
  {
    id: 'math_drawing_folder',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Matematika va Chizmachilik Jildi",
    description: "O'ng qo'lda tutiladigan chizg'ich va daftarlar solingan tartibli jild-papka.",
    price: 140,
    slot: 'book',
    accentColor: '#2563EB',
  },
  {
    id: 'english_dictionary_book',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Ingliz Tili Lug'ati",
    description: "Qizil-ko'k muqovali zamonaviy xorijiy til o'rganish kitobi.",
    price: 175,
    slot: 'book',
    accentColor: '#DC2626',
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
  {
    id: 'encyclopedia_book',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Qalin Bilimlar Ensiklopediyasi",
    description: "Ko'k-tilla muqovali katta va boy mazmunli ensiklopediya.",
    price: 210,
    slot: 'book',
    accentColor: '#1D4ED8',
  },
  {
    id: 'navoiy_literature_book',
    category: 'accessory',
    genderRestriction: 'both',
    name: "O'zbek Adabiyoti To'plami",
    description: "Milliy naqshli yashil-tilla muqovali nodir adabiyot kitobi.",
    price: 240,
    slot: 'book',
    accentColor: '#059669',
  },
  {
    id: 'student_tablet',
    category: 'accessory',
    genderRestriction: 'both',
    name: "O'quvchi Plansheti",
    description: "Raqamli darsliklar va elektron testlar uchun zamonaviy 3D planshet.",
    price: 260,
    slot: 'book',
    accentColor: '#0EA5E9',
  },
  {
    id: 'junior_silver_trophy',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Bilimdon Kumush Kubogi",
    description: "Chap qo'lda olib yuriladigan kumush musobaqa kubogi.",
    price: 220,
    slot: 'trophy',
    accentColor: '#64748B',
  },
  {
    id: 'champion_gold_trophy',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Maktab Chempioni Oltin Kubogi",
    description: "G'oliblar uchun yaltiroq 3D oltin chempionlik kubogi!",
    price: 320,
    slot: 'trophy',
    accentColor: '#EAB308',
    unlockRequirement: {
      kind: 'subjects_any',
      subjectIds: ['pe'],
      target: 5,
      label: "Sport zalida (Jismoniy tarbiya) 5 ta mashq tugating",
    },
  },
  {
    id: 'scholar_glasses',
    category: 'accessory',
    genderRestriction: 'both',
    name: "Aqlli O'quvchi Ko'zoynagi",
    description: "Ingichka ramkali klassik bilimdon ko'zoynagi.",
    price: 110,
    slot: 'glasses',
    accentColor: '#334155',
  },
];

const SHOP_ITEM_BY_ID = new Map<string, ShopItem>(SHOP_ITEMS.map((item) => [item.id, item]));
const GOLD_AWARD_IDS = new Set<string>(
  ALL_AWARDS.filter((award) => award.tier === 'gold').map((award) => award.id)
);

export function evaluateShopUnlock(
  item: ShopItem,
  profile: PlayerProfile
): { unlocked: boolean; current: number; target: number; label: string } {
  const req = item.unlockRequirement;
  if (!req) {
    return { unlocked: true, current: 1, target: 1, label: '' };
  }

  let current = 0;
  switch (req.kind) {
    case 'subjects_any':
      current = (req.subjectIds ?? []).reduce(
        (sum, id) => sum + (profile.subjectCompletions?.[id] || 0),
        0
      );
      break;
    case 'total_lessons':
      current = profile.completedLessons || 0;
      break;
    case 'level':
      current = getLevelProgress(profile.xp || 0).level;
      break;
    case 'streak':
      current = profile.streakDays || 1;
      break;
    case 'gold_award':
      current = (profile.unlockedAwards ?? []).filter((awardId) =>
        GOLD_AWARD_IDS.has(awardId)
      ).length;
      break;
  }

  return {
    unlocked: current >= req.target,
    current: Math.min(current, req.target),
    target: req.target,
    label: req.label,
  };
}

const VALID_ITEM_IDS = new Set<string>(SHOP_ITEMS.map((i) => i.id));
const VALID_OUTFITS = new Set<string>([
  'white_shirt_tie',
  'school_vest',
  'formal_blazer',
  'boy_beqasam_yaktak',
  'boy_adras_vest',
  'boy_zardozi_kamzul',
  'boy_classic_cardigan',
  'boy_bordo_academy',
  'boy_green_academy',
  'boy_navruz_royal',
  'boy_lab_coat',
  'girl_blouse_skirt',
  'girl_vest_skirt',
  'girl_apron_uniform',
  'girl_xon_atlas',
  'girl_adras_vest',
  'girl_zardozi_kamzul',
  'girl_classic_cardigan',
  'girl_navruz_royal',
  'girl_bordo_academy',
  'girl_spring_sarafan',
  'girl_lab_coat',
  'sport_uniform',
  'ceremonial_uniform',
]);
const VALID_HATS = new Set<string>([
  'chust_doppi',
  'girl_white_bows',
  'iroqi_doppi',
  'scholar_cap',
  'margilon_atlas_doppi',
  'zardozi_bukhara_doppi',
  'poshsho_doppi',
  'girl_atlas_bows',
  'school_sport_cap',
  'classic_beret',
  'winter_knit_hat',
  'olympiad_crown',
  'royal_champion_crown',
  'tech_visor_headband',
]);
const VALID_BAGS = new Set<string>([
  'basic_backpack',
  'classic_satchel',
  'gold_backpack',
  'eco_green_backpack',
  'floral_pink_backpack',
  'sport_gym_bag',
  'xon_atlas_backpack',
  'adras_blue_backpack',
  'math_cube_backpack',
  'cosmos_star_backpack',
  'chess_logic_satchel',
  'velvet_zardozi_bag',
  'emerald_gem_bag',
  'rainbow_holo_bag',
  'shimmering_gold_gradient_bag',
]);
const VALID_WATCHES = new Set<string>([
  'school_watch',
  'digital_sport_watch',
  'silver_national_watch',
  'gold_academic_watch',
  'smart_student_watch',
]);
const VALID_MEDALS = new Set<string>([
  'honor_medal',
  'bronze_effort_medal',
  'silver_olympiad_medal',
  'diamond_honor_order',
]);
const VALID_BOOKS = new Set<string>([
  'scholar_book',
  'encyclopedia_book',
  'navoiy_literature_book',
  'english_dictionary_book',
  'math_drawing_folder',
  'student_tablet',
]);
const VALID_TROPHIES = new Set<string>(['champion_gold_trophy', 'junior_silver_trophy']);
const VALID_GLASSES = new Set<string>(['scholar_glasses']);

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
  if (equipped.trophy && isItemAllowedForGender(equipped.trophy, gender)) {
    next.trophy = equipped.trophy;
  }
  if (equipped.glasses && isItemAllowedForGender(equipped.glasses, gender)) {
    next.glasses = equipped.glasses;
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

  if (typeof obj.watch === 'string' && VALID_WATCHES.has(obj.watch)) {
    clean.watch = obj.watch as EquippedAccessories['watch'];
  }
  if (typeof obj.medal === 'string' && VALID_MEDALS.has(obj.medal)) {
    clean.medal = obj.medal as EquippedAccessories['medal'];
  }
  if (typeof obj.book === 'string' && VALID_BOOKS.has(obj.book)) {
    clean.book = obj.book as EquippedAccessories['book'];
  }
  if (typeof obj.trophy === 'string' && VALID_TROPHIES.has(obj.trophy)) {
    clean.trophy = obj.trophy as EquippedAccessories['trophy'];
  }
  if (typeof obj.glasses === 'string' && VALID_GLASSES.has(obj.glasses)) {
    clean.glasses = obj.glasses as EquippedAccessories['glasses'];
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
  coins: DEV_UNLIMITED_COINS ? 999999 : 0,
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
  breakGameState: createDefaultBreakGameState(),
  gameDay: 1,
  dayLessonsCompleted: 0,
  needsCrosswalkEntry: true,
  playtimeDate: '',
  playtimeSecondsToday: 0,
  perfectDayBonusDate: '',
  roadViolations: 0,
  roadViolationsDate: '',
  readStoryIds: [],
  showRobotCompanion: true,
  onboardingCompleted: false,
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
      coins: (() => {
        const rawCoins =
          typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : 0;
        return DEV_UNLIMITED_COINS ? Math.max(999999, rawCoins) : rawCoins;
      })(),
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
      breakGameState: syncBreakGameStateDaily(parsed.breakGameState),
      gameDay:
        typeof parsed.gameDay === 'number' &&
        Number.isFinite(parsed.gameDay) &&
        parsed.gameDay >= 1
          ? Math.floor(parsed.gameDay)
          : 1,
      dayLessonsCompleted: sanitizeNonNegInt(parsed.dayLessonsCompleted),
      needsCrosswalkEntry:
        typeof parsed.needsCrosswalkEntry === 'boolean' ? parsed.needsCrosswalkEntry : true,
      playtimeDate: (() => {
        const todayKey = getLocalDateKey();
        const stored = cleanDateStr(parsed.playtimeDate);
        return stored === todayKey ? stored : todayKey;
      })(),
      playtimeSecondsToday: (() => {
        const todayKey = getLocalDateKey();
        const stored = cleanDateStr(parsed.playtimeDate);
        if (stored !== todayKey) return 0;
        return Math.min(DAILY_PLAYTIME_LIMIT_SEC, sanitizeNonNegInt(parsed.playtimeSecondsToday));
      })(),
      perfectDayBonusDate: cleanDateStr(parsed.perfectDayBonusDate),
      roadViolationsDate: (() => {
        const todayKey = getLocalDateKey();
        const stored = cleanDateStr(parsed.roadViolationsDate);
        return stored === todayKey ? stored : todayKey;
      })(),
      roadViolations: (() => {
        const todayKey = getLocalDateKey();
        const stored = cleanDateStr(parsed.roadViolationsDate);
        if (stored !== todayKey) return 0;
        return sanitizeNonNegInt(parsed.roadViolations);
      })(),
      readStoryIds: Array.from(
        new Set(
          Array.isArray(parsed.readStoryIds)
            ? parsed.readStoryIds.filter(
                (id): id is string => typeof id === 'string' && id.trim().length > 0
              )
            : []
        )
      ),
      showRobotCompanion:
        typeof parsed.showRobotCompanion === 'boolean' ? parsed.showRobotCompanion : true,
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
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
  const selected =
    (activeId ? accounts.find((acc) => acc.id === activeId) : undefined) || accounts[0];
  return DEV_UNLIMITED_COINS
    ? { ...selected, coins: Math.max(999999, selected.coins) }
    : selected;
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
    breakGameState: createDefaultBreakGameState(),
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
