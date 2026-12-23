export type SubjectId =
  | 'alifbe'
  | 'ona_tili'
  | 'oqish'
  | 'math'
  | 'english'
  | 'rus_tili'
  | 'pe'
  | 'tarbiya'
  | 'art'
  | 'tarix'
  | 'cs'
  | 'science'
  | 'technology'
  | 'fizika'
  | 'kimyo';

export type DifficultyTier = 'elementary' | 'middle' | 'high';

export type PlayerGender = 'boy' | 'girl';
export type GenderRestriction = 'boy' | 'girl' | 'both';

export type ShopCategory = 'outfit' | 'hat' | 'bag' | 'accessory';

export type ShopItemId =
  // Boy outfits (existing 3 + new 8 = 11 boy-only)
  | 'white_shirt_tie'
  | 'school_vest'
  | 'formal_blazer'
  | 'boy_beqasam_yaktak'
  | 'boy_adras_vest'
  | 'boy_zardozi_kamzul'
  | 'boy_classic_cardigan'
  | 'boy_bordo_academy'
  | 'boy_green_academy'
  | 'boy_navruz_royal'
  | 'boy_lab_coat'
  // Girl outfits (existing 3 + new 8 = 11 girl-only)
  | 'girl_blouse_skirt'
  | 'girl_vest_skirt'
  | 'girl_apron_uniform'
  | 'girl_xon_atlas'
  | 'girl_adras_vest'
  | 'girl_zardozi_kamzul'
  | 'girl_classic_cardigan'
  | 'girl_navruz_royal'
  | 'girl_bordo_academy'
  | 'girl_spring_sarafan'
  | 'girl_lab_coat'
  // Universal student outfits (both boy & girl)
  | 'sport_uniform'
  | 'ceremonial_uniform'
  // Hats / Headwear
  | 'chust_doppi'
  | 'girl_white_bows'
  | 'iroqi_doppi'
  | 'scholar_cap'
  | 'margilon_atlas_doppi'
  | 'zardozi_bukhara_doppi'
  | 'poshsho_doppi'
  | 'girl_atlas_bows'
  | 'school_sport_cap'
  | 'classic_beret'
  | 'winter_knit_hat'
  | 'olympiad_crown'
  | 'royal_champion_crown'
  | 'tech_visor_headband'
  // Bags
  | 'basic_backpack'
  | 'classic_satchel'
  | 'gold_backpack'
  | 'eco_green_backpack'
  | 'floral_pink_backpack'
  | 'sport_gym_bag'
  | 'xon_atlas_backpack'
  | 'adras_blue_backpack'
  | 'math_cube_backpack'
  | 'cosmos_star_backpack'
  | 'chess_logic_satchel'
  | 'velvet_zardozi_bag'
  | 'emerald_gem_bag'
  | 'rainbow_holo_bag'
  | 'shimmering_gold_gradient_bag'
  // Accessories
  | 'school_watch'
  | 'digital_sport_watch'
  | 'silver_national_watch'
  | 'gold_academic_watch'
  | 'smart_student_watch'
  | 'honor_medal'
  | 'bronze_effort_medal'
  | 'silver_olympiad_medal'
  | 'diamond_honor_order'
  | 'scholar_book'
  | 'encyclopedia_book'
  | 'navoiy_literature_book'
  | 'english_dictionary_book'
  | 'math_drawing_folder'
  | 'student_tablet'
  | 'champion_gold_trophy'
  | 'junior_silver_trophy'
  | 'scholar_glasses';

export type AccessorySlot =
  | 'outfit'
  | 'hat'
  | 'bag'
  | 'watch'
  | 'medal'
  | 'book'
  | 'trophy'
  | 'glasses';

export interface ShopUnlockRequirement {
  kind: 'subjects_any' | 'total_lessons' | 'level' | 'streak' | 'gold_award';
  subjectIds?: SubjectId[];
  target: number;
  label: string;
}

export interface ShopItem {
  id: ShopItemId;
  category: ShopCategory;
  genderRestriction: GenderRestriction;
  name: string;
  description: string;
  price: number;
  slot: AccessorySlot;
  accentColor: string;
  perkLabel?: string;
  unlockRequirement?: ShopUnlockRequirement;
}

export interface EquippedAccessories {
  outfit?:
    | 'white_shirt_tie'
    | 'school_vest'
    | 'formal_blazer'
    | 'boy_beqasam_yaktak'
    | 'boy_adras_vest'
    | 'boy_zardozi_kamzul'
    | 'boy_classic_cardigan'
    | 'boy_bordo_academy'
    | 'boy_green_academy'
    | 'boy_navruz_royal'
    | 'boy_lab_coat'
    | 'girl_blouse_skirt'
    | 'girl_vest_skirt'
    | 'girl_apron_uniform'
    | 'girl_xon_atlas'
    | 'girl_adras_vest'
    | 'girl_zardozi_kamzul'
    | 'girl_classic_cardigan'
    | 'girl_navruz_royal'
    | 'girl_bordo_academy'
    | 'girl_spring_sarafan'
    | 'girl_lab_coat'
    | 'sport_uniform'
    | 'ceremonial_uniform';
  hat?:
    | 'chust_doppi'
    | 'girl_white_bows'
    | 'iroqi_doppi'
    | 'scholar_cap'
    | 'margilon_atlas_doppi'
    | 'zardozi_bukhara_doppi'
    | 'poshsho_doppi'
    | 'girl_atlas_bows'
    | 'school_sport_cap'
    | 'classic_beret'
    | 'winter_knit_hat'
    | 'olympiad_crown'
    | 'royal_champion_crown'
    | 'tech_visor_headband';
  bag?:
    | 'basic_backpack'
    | 'classic_satchel'
    | 'gold_backpack'
    | 'eco_green_backpack'
    | 'floral_pink_backpack'
    | 'sport_gym_bag'
    | 'xon_atlas_backpack'
    | 'adras_blue_backpack'
    | 'math_cube_backpack'
    | 'cosmos_star_backpack'
    | 'chess_logic_satchel'
    | 'velvet_zardozi_bag'
    | 'emerald_gem_bag'
    | 'rainbow_holo_bag'
    | 'shimmering_gold_gradient_bag';
  watch?:
    | 'school_watch'
    | 'digital_sport_watch'
    | 'silver_national_watch'
    | 'gold_academic_watch'
    | 'smart_student_watch';
  medal?:
    | 'honor_medal'
    | 'bronze_effort_medal'
    | 'silver_olympiad_medal'
    | 'diamond_honor_order';
  book?:
    | 'scholar_book'
    | 'encyclopedia_book'
    | 'navoiy_literature_book'
    | 'english_dictionary_book'
    | 'math_drawing_folder'
    | 'student_tablet';
  trophy?: 'champion_gold_trophy' | 'junior_silver_trophy';
  glasses?: 'scholar_glasses';
}

export type AwardCategoryId = 'cleanliness' | 'greeting' | 'math' | 'language' | 'sport';
export type AwardTier = 'bronze' | 'silver' | 'gold';

export interface PlayerStats {
  trashCollected: number;
  greetingsGiven: number;
  mathCompleted: number;
  languageCompleted: number;
  sportCompleted: number;
}

export interface AwardDefinition {
  id: string;
  category: AwardCategoryId;
  tier: AwardTier;
  title: string;
  targetCount: number;
  rewardCoins: number;
  unitLabel: string;
}

export type DailyQuestId = 'daily_sport' | 'daily_greet' | 'daily_lesson';

export interface DailyQuestState {
  id: DailyQuestId;
  title: string;
  emoji: string;
  progress: number;
  target: number;
  rewardCoins: number;
  rewardXp: number;
  claimed: boolean;
}

export type LeaderboardCategory = 'xp' | 'sport' | 'etiquette';

export interface LeaderboardRow {
  id: string;
  name: string;
  isPlayer: boolean;
  gender: PlayerGender;
  grade: number;
  xp: number;
  level: number;
  levelTitle: string;
  levelEmoji: string;
  sportCompleted: number;
  etiquetteScore: number;
  streakDays: number;
  accentColor: string;
}

export interface SubjectAccuracyStat {
  completed: number;
  correct: number;
  totalQuestions: number;
}

export interface DailyActivityStat {
  lessons: number;
  correct: number;
  wrong: number;
  coinsEarned: number;
}

export type BreakGameId = 'blitz' | 'memory' | 'bookHunt' | 'gymFree';

export interface BreakGameState {
  lastPlayedAt: Partial<Record<BreakGameId, number>>;
  dailyDate: string; // YYYY-MM-DD
  dailyRewardsCount: Record<BreakGameId, number>;
  gymBestBallScore?: number;
  gymShashkaWins?: number;
}

export interface BookHuntHudState {
  active: boolean;
  collected: number;
  total: number;
  timeRemainingSec: number;
  nearbyBookId: string | null;
}

export interface PlayerProfile {
  id: string;
  username: string;
  lastName?: string;
  phone?: string;
  passwordHash: string;
  name: string;
  gender: PlayerGender;
  grade: number; // 1 to 11
  shirtColor: string;
  coins: number;
  xp: number;
  streakDays: number;
  lastVisitDate: string;
  streakBonusClaimedDate: string;
  questsDate: string;
  dailyQuests: DailyQuestState[];
  ownedItems: ShopItemId[];
  equipped: EquippedAccessories;
  completedLessons: number;
  subjectCompletions: Record<SubjectId, number>;
  subjectStats: Record<SubjectId, SubjectAccuracyStat>;
  dailyHistory: Record<string, DailyActivityStat>;
  etiquettePenalties: number;
  activeSubjectIndex: number; // 0..3 cycling through SUBJECT_ORDER
  stats: PlayerStats;
  unlockedAwards: string[];
  breakGameState: BreakGameState;
  gameDay?: number;
  dayLessonsCompleted?: number;
  needsCrosswalkEntry?: boolean;
  playtimeDate?: string;
  playtimeSecondsToday?: number;
  perfectDayBonusDate?: string;
  roadViolations?: number;
  roadViolationsDate?: string;
  readStoryIds?: string[];
  showRobotCompanion?: boolean;
  onboardingCompleted?: boolean;
}

export const DAILY_PLAYTIME_LIMIT_SEC = 3 * 60 * 60; // 3 hours (10,800s)
export const MANDATORY_LESSONS_PER_DAY = 3;

export interface ShirtColorOption {
  id: string;
  name: string;
  hex: string;
  accentHex: string;
}

export type FloorNumber = 1 | 2 | 3;

export type ZoneId =
  | SubjectId
  | 'shop'
  | 'schedule'
  | 'elevator'
  | 'leaderboard'
  | 'exit_gym'
  | 'courtyard'
  | 'exit_courtyard'
  | 'library'
  | 'exit_library'
  | 'cafeteria'
  | 'exit_cafeteria';

export type CampusBuildingId = 'school' | 'gym' | 'library' | 'cafeteria';

export type TrafficLightPhase = 'red' | 'yellow' | 'green';

export interface CourtyardTrafficState {
  pedPhase: TrafficLightPhase;
  remainingSec: number;
  canRequestGreen: boolean;
  nearRequestPost: boolean;
}

export interface WorldZone {
  id: ZoneId;
  floor: FloorNumber;
  minGrade?: number;
  maxGrade?: number;
  title: string;
  shortTitle: string;
  color: string;
  x: number;
  z: number;
  triggerX: number;
  triggerZ: number;
  triggerRadius: number;
  facingAngle: number;
  comingSoon?: boolean;
}

export interface VirtualControlsState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  jump: boolean;
}

export type AvatarEmote =
  | 'salom'
  | 'qarsak'
  | 'quvonch'
  | 'milliy_raqs'
  | 'urm_warmup'
  | 'somersault'
  | 'bar_hang'
  | 'ladder_climb'
  | 'throw_ball';

export interface EmoteRequest {
  emote: AvatarEmote;
  durationSec?: number;
  token: number;
}

export interface TeacherGreetingPrompt {
  teacherId: string;
  teacherName: string;
  timeRemainingSec: number;
  totalTimeSec: number;
}

export type TrashKind = 'paper' | 'juice' | 'bottle';

export interface TrashPickupPrompt {
  mode: 'pickup' | 'carrying' | 'dropoff';
  trashId: string;
  trashKind: TrashKind;
  trashLabel: string;
  timeRemainingSec: number;
  totalTimeSec: number;
}

export interface EthicsFeedbackToast {
  id: number;
  kind: 'reward' | 'penalty';
  deltaCoins: number;
  deltaXp?: number;
  title: string;
  subtitle: string;
}

export type GymModeKind =
  | 'saf_mashqlari'
  | 'number_reaction'
  | 'tag_chase'
  | 'urm_warmup'
  | 'relay_course'
  | 'kun_va_tun'
  | 'apparatus_acro'
  | 'jump_challenge'
  | 'ball_throw'
  | 'shashka_3d';

export interface GymGameSnapshot {
  lessonIndex: number; // 0..33
  mode: GymModeKind;
  step: number;
  totalSteps: number;
  score: number;
  completed: boolean;
  commandText: string;
  subHintText: string;
  timerSec: number | null;
  // Contextual 3D mechanic HUD indicators:
  actionPrompt: string | null; // e.g., "E — Turnikda mashq boshlash" or "E — Shashka stoliga o'tirish"
  dayNightPhase?: 'kun' | 'tun'; // Lesson 19
  timingActive?: boolean; // Apparatus / Jump power / Ball aim bar
  timingValue?: number; // 0..100
  timingSweetMin?: number; // 0..100
  timingSweetMax?: number; // 0..100
  timingLabel?: string; // e.g., "Space — Yashil zonada bosing!" or "Space bosib turing — Sakrash kuchi"
  aimAngleDeg?: number; // Ball throw aim angle (-35..35)
  shashkaActive?: boolean; // Seated at 3D Shashka board
  shashkaTurnHint?: string;
  freeMode?: boolean;
  freeStation?: 'explore' | 'ball' | 'shashka';
  freeBallSessionScore?: number;
  freeRoundEvent?: {
    seq: number;
    station: 'ball' | 'shashka';
    score: number;
  };
}

export interface LibraryPromptState {
  kind: 'study_table' | 'pickup_book' | 'return_shelf' | null;
  bookTitle?: string;
  shelvedCount: number;
  totalBooks: number;
  carryingBook: boolean;
}

export interface CafeteriaPromptState {
  kind: 'counter' | 'sink' | null;
}

export type SeatKind = 'bench' | 'cafeteria' | 'library';

export interface SeatAnchor {
  id: string;
  kind: SeatKind;
  label: string;
  x: number;
  z: number;
  seatTopY: number;
  facingYaw: number;
  standX: number;
  standZ: number;
  radius: number;
}

export interface ActiveFoodBuff {
  id: 'apple' | 'milk' | 'tea_bread' | 'walnut_honey';
  label: string;
  emoji: string;
  speedMultiplier: number;
  xpMultiplier: number;
  coinMultiplier: number;
  expiresAt: number;
}

export type PhotoAspectRatio = '16:9' | '1:1' | '4:5';
export type PhotoFrameStyle = 'clean' | 'school' | 'gold';
export type PhotoLocationId =
  | 'current'
  | 'gate'
  | 'courtyard'
  | 'floor1'
  | 'gym'
  | 'library'
  | 'cafeteria';
export type PhotoPoseId = 'idle' | 'salom' | 'qarsak' | 'quvonch' | 'milliy_raqs';

export interface PhotoCaptureOptions {
  aspect: PhotoAspectRatio;
  frame: PhotoFrameStyle;
  studentName: string;
  grade: number;
  level: number;
  dateLabel: string;
}

export interface PhotoAlbumItem {
  id: string;
  kind: 'photo' | 'certificate';
  title: string;
  createdAt: string;
  dataUrl: string;
}

