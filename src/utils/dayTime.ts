export type DayTimePhase = 'morning' | 'day' | 'evening';

export function getDayTimePhase(dayLessonsCompleted: number): DayTimePhase {
  if (!Number.isFinite(dayLessonsCompleted) || dayLessonsCompleted <= 0) return 'morning';
  if (dayLessonsCompleted < 3) return 'day';
  return 'evening';
}

export const DAY_TIME_META: Record<
  DayTimePhase,
  { emoji: string; label: string; hint: string }
> = {
  morning: {
    emoji: '🌅',
    label: 'Tong',
    hint: 'Musaffo tong · 0/3 dars',
  },
  day: {
    emoji: '☀️',
    label: 'Kunduz',
    hint: 'Yorqin kunduz · Darslar davom etmoqda',
  },
  evening: {
    emoji: '🌇',
    label: 'Shom',
    hint: 'Iliq oltin shom · Uyga qaytish vaqti!',
  },
};

export interface OutdoorLightingPreset {
  skyBg: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunColor: string;
  sunIntensity: number;
  sunPos: readonly [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  fillColor: string;
  fillIntensity: number;
  fillPos: readonly [number, number, number];
  domeTop: string;
  domeMid: string;
  domeHorizon: string;
  sunDiscPos: readonly [number, number, number];
  sunDiscColor: string;
  starOpacity: number;
  lampEmissive: number;
  lampHaloOpacity: number;
  headlightEmissive: number;
  windowGlow: number;
}

export const OUTDOOR_LIGHTING: Record<DayTimePhase, OutdoorLightingPreset> = {
  morning: {
    skyBg: '#FBD8B8',
    fogColor: '#FDE6CF',
    fogNear: 54,
    fogFar: 128,
    sunColor: '#FFE0A3',
    sunIntensity: 0.98,
    sunPos: [28, 12, 14],
    hemiSky: '#DBEAFE',
    hemiGround: '#FDE68A',
    hemiIntensity: 0.58,
    ambientColor: '#FFF7ED',
    ambientIntensity: 0.3,
    fillColor: '#BFDBFE',
    fillIntensity: 0.36,
    fillPos: [-18, 12, -12],
    domeTop: '#60A5FA',
    domeMid: '#FBCFE8',
    domeHorizon: '#FED7AA',
    sunDiscPos: [48, 20, -58],
    sunDiscColor: '#FFE0A3',
    starOpacity: 0,
    lampEmissive: 0.45,
    lampHaloOpacity: 0.14,
    headlightEmissive: 0.65,
    windowGlow: 0.18,
  },
  day: {
    skyBg: '#7DD3FC',
    fogColor: '#BAE6FD',
    fogNear: 62,
    fogFar: 136,
    sunColor: '#FFFBEB',
    sunIntensity: 1.18,
    sunPos: [12, 28, 15],
    hemiSky: '#E0F2FE',
    hemiGround: '#DCFCE7',
    hemiIntensity: 0.62,
    ambientColor: '#FFFFFF',
    ambientIntensity: 0.28,
    fillColor: '#BAE6FD',
    fillIntensity: 0.34,
    fillPos: [-14, 14, -10],
    domeTop: '#38BDF8',
    domeMid: '#7DD3FC',
    domeHorizon: '#E0F2FE',
    sunDiscPos: [14, 46, -58],
    sunDiscColor: '#FFF7CC',
    starOpacity: 0,
    lampEmissive: 0.08,
    lampHaloOpacity: 0,
    headlightEmissive: 0.25,
    windowGlow: 0.04,
  },
  evening: {
    skyBg: '#E8927C',
    fogColor: '#F2A77D',
    fogNear: 50,
    fogFar: 120,
    sunColor: '#FFA45B',
    sunIntensity: 1.08,
    sunPos: [-28, 10, 14],
    hemiSky: '#C4B5FD',
    hemiGround: '#92400E',
    hemiIntensity: 0.54,
    ambientColor: '#FDE6C4',
    ambientIntensity: 0.34,
    fillColor: '#818CF8',
    fillIntensity: 0.44,
    fillPos: [18, 12, -12],
    domeTop: '#312E81',
    domeMid: '#BE185D',
    domeHorizon: '#FDBA74',
    sunDiscPos: [-48, 15, -58],
    sunDiscColor: '#FF9E44',
    starOpacity: 0.8,
    lampEmissive: 2.2,
    lampHaloOpacity: 0.62,
    headlightEmissive: 2.1,
    windowGlow: 0.75,
  },
};

export interface IndoorTintPreset {
  bgTint: string;
  sunTint: string;
  hemiSkyTint: string;
  hemiGroundTint: string;
  mix: number;
  sunIntensity: number;
  hemiIntensity: number;
  ambientIntensity: number;
  fillIntensity: number;
}

/**
 * Subtle 15–22% warm/cool indoor mood tint so classrooms, library, cafeteria,
 * and gym stay bright and crisp at every hour while hinting at the time outside.
 */
export const INDOOR_TINT: Record<DayTimePhase, IndoorTintPreset> = {
  morning: {
    bgTint: '#FFE8D0',
    sunTint: '#FFE4B5',
    hemiSkyTint: '#DBEAFE',
    hemiGroundTint: '#FDE68A',
    mix: 0.16,
    sunIntensity: 1.02,
    hemiIntensity: 0.56,
    ambientIntensity: 0.27,
    fillIntensity: 0.32,
  },
  day: {
    bgTint: '#E0F2FE',
    sunTint: '#FFFBEB',
    hemiSkyTint: '#E0F2FE',
    hemiGroundTint: '#FEF3C7',
    mix: 0.12,
    sunIntensity: 1.08,
    hemiIntensity: 0.56,
    ambientIntensity: 0.26,
    fillIntensity: 0.32,
  },
  evening: {
    bgTint: '#F5C6A5',
    sunTint: '#FFBE7B',
    hemiSkyTint: '#DDD6FE',
    hemiGroundTint: '#FCD34D',
    mix: 0.2,
    sunIntensity: 1.0,
    hemiIntensity: 0.54,
    ambientIntensity: 0.28,
    fillIntensity: 0.34,
  },
};
