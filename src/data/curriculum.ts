import { DifficultyTier, FloorNumber, SubjectId, WorldZone } from '../types';
import { getDifficultyTier } from '../utils/storage';
import { MATH_GRADE_1_LESSONS } from './mathGrade1';
import { ENGLISH_GRADE_1_LESSONS } from './englishGrade1';
import { CS_GRADE_1_LESSONS } from './csGrade1';
import { SCIENCE_GRADE_1_LESSONS } from './scienceGrade1';
import { ALIFBE_GRADE_1_LESSONS } from './alifbeGrade1';
import { PE_GRADE_1_LESSONS } from './peGrade1';
import { ART_GRADE_1_LESSONS } from './artGrade1';
import { ONA_TILI_GRADE_2_LESSONS } from './onaTiliGrade2';
import { OQISH_GRADE_2_LESSONS } from './oqishGrade2';
import { RUS_TILI_GRADE_2_LESSONS } from './rusTiliGrade2';
import { EXTRA_SUBJECT_LESSONS } from './extraSubjects';

export interface FloorMeta {
  floor: FloorNumber;
  title: string;
  subtitle: string;
  roomsSummary: string;
  accentColor: string;
  accentHexNum: number;
  wallColorNum: number;
  wainscotColorNum: number;
  lockerColorNum: number;
  lockerVentColorNum: number;
  floorLightHex: string;
  floorDarkHex: string;
  medallionBgHex: string;
  medallionRingHex: string;
  medallionSubLabel: string;
}

export const FLOOR_META: Record<FloorNumber, FloorMeta> = {
  1: {
    floor: 1,
    title: '1-qavat',
    subtitle: 'Asosiy qavat',
    roomsSummary: "Alifbe, Matematika, Do'kon, Jadval",
    accentColor: '#2563EB',
    accentHexNum: 0x3b82f6,
    wallColorNum: 0xf8fafc,
    wainscotColorNum: 0xe2e8f0,
    lockerColorNum: 0x3b82f6,
    lockerVentColorNum: 0x1e3a8a,
    floorLightHex: '#F8FAFC',
    floorDarkHex: '#CBD5E1',
    medallionBgHex: '#EFF6FF',
    medallionRingHex: '#3B82F6',
    medallionSubLabel: '1-QAVAT • ASOSIY',
  },
  2: {
    floor: 2,
    title: '2-qavat',
    subtitle: 'Tillar, O‘qish, Sport va San’at',
    roomsSummary: "Ingliz tili, Rus tili, Sport zali, Tarbiya, San'at, O'qish, Tarix, Do'kon, Jadval",
    accentColor: '#059669',
    accentHexNum: 0x10b981,
    wallColorNum: 0xf6fbf8,
    wainscotColorNum: 0xd1fae5,
    lockerColorNum: 0x10b981,
    lockerVentColorNum: 0x065f46,
    floorLightHex: '#F7FEF9',
    floorDarkHex: '#D1FAE5',
    medallionBgHex: '#ECFDF5',
    medallionRingHex: '#10B981',
    medallionSubLabel: '2-QAVAT • TILLAR & SPORT',
  },
  3: {
    floor: 3,
    title: '3-qavat',
    subtitle: 'Aniq, Tabiiy va Texnologik fanlar',
    roomsSummary: "Informatika, Tabiiy fanlar, Texnologiya, Fizika, Kimyo, Do'kon, Jadval",
    accentColor: '#7C3AED',
    accentHexNum: 0x7c3aed,
    wallColorNum: 0xf5f7ff,
    wainscotColorNum: 0xe0e7ff,
    lockerColorNum: 0x6366f1,
    lockerVentColorNum: 0x312e81,
    floorLightHex: '#F8F7FF',
    floorDarkHex: '#E0E7FF',
    medallionBgHex: '#F5F3FF',
    medallionRingHex: '#7C3AED',
    medallionSubLabel: '3-QAVAT • FANLAR',
  },
};

export interface SubjectMeta {
  id: SubjectId;
  floor: FloorNumber;
  minGrade: number;
  maxGrade: number;
  name: string;
  roomName: string;
  teacherName: string;
  teacherTitle: string;
  teacherGender: 'boy' | 'girl';
  color: string;
  bgTint: string;
  borderTint: string;
  notificationText: string;
}

export const SUBJECT_META: Record<SubjectId, SubjectMeta> = {
  alifbe: {
    id: 'alifbe',
    floor: 1,
    minGrade: 1,
    maxGrade: 1,
    name: 'Alifbe',
    roomName: 'Alifbe xonasi',
    teacherName: 'Ustoz Dilnoza',
    teacherTitle: 'Alifbe o‘qituvchisi',
    teacherGender: 'girl',
    color: '#E11D48',
    bgTint: '#FFF1F2',
    borderTint: '#FECDD3',
    notificationText: 'Hozir Alifbe darsi! Alifbe xonasiga kiring!',
  },
  ona_tili: {
    id: 'ona_tili',
    floor: 1,
    minGrade: 2,
    maxGrade: 11,
    name: 'Ona tili',
    roomName: 'Ona tili xonasi',
    teacherName: 'Ustoz Nigora',
    teacherTitle: 'Ona tili o‘qituvchisi',
    teacherGender: 'girl',
    color: '#0891B2',
    bgTint: '#ECFEFF',
    borderTint: '#A5F3FC',
    notificationText: 'Hozir Ona tili darsi! Ona tili xonasiga kiring!',
  },
  oqish: {
    id: 'oqish',
    floor: 2,
    minGrade: 2,
    maxGrade: 4,
    name: "O'qish savodxonligi",
    roomName: "O'qish savodxonligi",
    teacherName: 'Ustoz Malika',
    teacherTitle: "O'qish savodxonligi o‘qituvchisi",
    teacherGender: 'girl',
    color: '#D97706',
    bgTint: '#FFFBEB',
    borderTint: '#FDE68A',
    notificationText: "Hozir O'qish savodxonligi darsi! O'qish savodxonligi xonasiga kiring!",
  },
  math: {
    id: 'math',
    floor: 1,
    minGrade: 1,
    maxGrade: 11,
    name: 'Matematika',
    roomName: 'Matematika xonasi',
    teacherName: 'Ustoz Aziza',
    teacherTitle: 'Matematika o‘qituvchisi',
    teacherGender: 'girl',
    color: '#2563EB',
    bgTint: '#EFF6FF',
    borderTint: '#BFDBFE',
    notificationText: 'Hozir Matematika darsi! Matematika xonasiga kiring!',
  },
  english: {
    id: 'english',
    floor: 2,
    minGrade: 1,
    maxGrade: 11,
    name: 'Ingliz tili',
    roomName: 'Ingliz tili xonasi',
    teacherName: 'Teacher Malika',
    teacherTitle: 'Ingliz tili o‘qituvchisi',
    teacherGender: 'girl',
    color: '#16A34A',
    bgTint: '#F0FDF4',
    borderTint: '#BBF7D0',
    notificationText: 'Hozir Ingliz tili darsi! Ingliz tili xonasiga kiring!',
  },
  rus_tili: {
    id: 'rus_tili',
    floor: 2,
    minGrade: 2,
    maxGrade: 11,
    name: 'Rus tili',
    roomName: 'Rus tili xonasi',
    teacherName: 'Ustoz Yelena',
    teacherTitle: 'Rus tili o‘qituvchisi',
    teacherGender: 'girl',
    color: '#4F46E5',
    bgTint: '#EEF2FF',
    borderTint: '#C7D2FE',
    notificationText: 'Hozir Rus tili darsi! Rus tili xonasiga kiring!',
  },
  pe: {
    id: 'pe',
    floor: 2,
    minGrade: 1,
    maxGrade: 11,
    name: 'Jismoniy tarbiya',
    roomName: 'Sport zali',
    teacherName: 'Ustoz Rustam',
    teacherTitle: 'Jismoniy tarbiya o‘qituvchisi',
    teacherGender: 'boy',
    color: '#0284C7',
    bgTint: '#F0F9FF',
    borderTint: '#BAE6FD',
    notificationText: 'Hozir Jismoniy tarbiya darsi! Sport zaliga kiring!',
  },
  tarbiya: {
    id: 'tarbiya',
    floor: 2,
    minGrade: 1,
    maxGrade: 11,
    name: 'Tarbiya',
    roomName: 'Tarbiya xonasi',
    teacherName: 'Ustoz Barno',
    teacherTitle: 'Tarbiya fani o‘qituvchisi',
    teacherGender: 'girl',
    color: '#EC4899',
    bgTint: '#FDF2F8',
    borderTint: '#FBCFE8',
    notificationText: 'Hozir Tarbiya darsi! Tarbiya xonasiga kiring!',
  },
  art: {
    id: 'art',
    floor: 2,
    minGrade: 1,
    maxGrade: 7,
    name: "Tasviriy san'at",
    roomName: "Tasviriy san'at xonasi",
    teacherName: 'Ustoz Kamola',
    teacherTitle: "Tasviriy san'at o'qituvchisi",
    teacherGender: 'girl',
    color: '#9333EA',
    bgTint: '#FAF5FF',
    borderTint: '#E9D5FF',
    notificationText: "Hozir Tasviriy san'at darsi! Tasviriy san'at xonasiga kiring!",
  },
  tarix: {
    id: 'tarix',
    floor: 2,
    minGrade: 5,
    maxGrade: 11,
    name: 'Tarix',
    roomName: 'Tarix xonasi',
    teacherName: 'Ustoz Javohir',
    teacherTitle: 'Tarix fani o‘qituvchisi',
    teacherGender: 'boy',
    color: '#B45309',
    bgTint: '#FFFBEB',
    borderTint: '#FDE68A',
    notificationText: 'Hozir Tarix darsi! Tarix xonasiga kiring!',
  },
  cs: {
    id: 'cs',
    floor: 3,
    minGrade: 1,
    maxGrade: 11,
    name: 'Informatika',
    roomName: 'Informatika xonasi',
    teacherName: 'Ustoz Sardor',
    teacherTitle: 'Informatika o‘qituvchisi',
    teacherGender: 'boy',
    color: '#7C3AED',
    bgTint: '#F5F3FF',
    borderTint: '#DDD6FE',
    notificationText: 'Hozir Informatika darsi! Informatika xonasiga kiring!',
  },
  science: {
    id: 'science',
    floor: 3,
    minGrade: 1,
    maxGrade: 6,
    name: 'Tabiiy fanlar',
    roomName: 'Tabiiy fanlar xonasi',
    teacherName: 'Ustoz Nodir',
    teacherTitle: 'Tabiiy fanlar o‘qituvchisi',
    teacherGender: 'boy',
    color: '#EA580C',
    bgTint: '#FFF7ED',
    borderTint: '#FED7AA',
    notificationText: 'Hozir Tabiiy fanlar darsi! Tabiiy fanlar xonasiga kiring!',
  },
  technology: {
    id: 'technology',
    floor: 3,
    minGrade: 1,
    maxGrade: 9,
    name: "Texnologiya / Mohir qo'llar",
    roomName: 'Texnologiya xonasi',
    teacherName: 'Ustoz Temur',
    teacherTitle: 'Texnologiya fani o‘qituvchisi',
    teacherGender: 'boy',
    color: '#CA8A04',
    bgTint: '#FEFCE8',
    borderTint: '#FEF08A',
    notificationText: 'Hozir Texnologiya darsi! Texnologiya xonasiga kiring!',
  },
  fizika: {
    id: 'fizika',
    floor: 3,
    minGrade: 6,
    maxGrade: 11,
    name: 'Fizika',
    roomName: 'Fizika laboratoriyasi',
    teacherName: 'Ustoz Farrux',
    teacherTitle: 'Fizika o‘qituvchisi',
    teacherGender: 'boy',
    color: '#0369A1',
    bgTint: '#F0F9FF',
    borderTint: '#BAE6FD',
    notificationText: 'Hozir Fizika darsi! Fizika laboratoriyasiga kiring!',
  },
  kimyo: {
    id: 'kimyo',
    floor: 3,
    minGrade: 7,
    maxGrade: 11,
    name: 'Kimyo va Biologiya',
    roomName: 'Kimyo/Biologiya laboratoriyasi',
    teacherName: 'Ustoz Nilufar',
    teacherTitle: 'Kimyo va biologiya o‘qituvchisi',
    teacherGender: 'girl',
    color: '#059669',
    bgTint: '#ECFDF5',
    borderTint: '#A7F3D0',
    notificationText: 'Hozir Kimyo va Biologiya darsi! Laboratoriyaga kiring!',
  },
};

export const ELEVATOR_TRIGGER = {
  x: 0,
  z: -13.0,
  triggerX: 0,
  triggerZ: -9.85,
  triggerRadius: 2.35,
  spawnX: 0,
  spawnZ: -6.4,
};

export const WORLD_ZONES: WorldZone[] = [
  // ==================== 1-QAVAT (Asosiy qavat) ====================
  {
    id: 'elevator',
    floor: 1,
    title: 'Lift (1-qavat)',
    shortTitle: 'Lift',
    color: '#0284C7',
    x: ELEVATOR_TRIGGER.x,
    z: ELEVATOR_TRIGGER.z,
    triggerX: ELEVATOR_TRIGGER.triggerX,
    triggerZ: ELEVATOR_TRIGGER.triggerZ,
    triggerRadius: ELEVATOR_TRIGGER.triggerRadius,
    facingAngle: 0,
  },
  {
    id: 'alifbe',
    floor: 1,
    minGrade: 1,
    maxGrade: 1,
    title: 'Alifbe xonasi',
    shortTitle: 'Alifbe',
    color: '#E11D48',
    x: -14.8,
    z: -2.2,
    triggerX: -12.0,
    triggerZ: -2.2,
    triggerRadius: 2.75,
    facingAngle: Math.PI / 2,
  },
  {
    id: 'ona_tili',
    floor: 1,
    minGrade: 2,
    maxGrade: 11,
    title: 'Ona tili xonasi',
    shortTitle: 'Ona tili',
    color: '#0891B2',
    x: -14.8,
    z: -2.2,
    triggerX: -12.0,
    triggerZ: -2.2,
    triggerRadius: 2.75,
    facingAngle: Math.PI / 2,
  },
  {
    id: 'math',
    floor: 1,
    minGrade: 1,
    maxGrade: 11,
    title: 'Matematika xonasi',
    shortTitle: 'Matematika',
    color: '#2563EB',
    x: 14.8,
    z: -2.2,
    triggerX: 12.0,
    triggerZ: -2.2,
    triggerRadius: 2.75,
    facingAngle: -Math.PI / 2,
  },
  {
    id: 'schedule',
    floor: 1,
    title: 'Dars jadvali',
    shortTitle: 'Jadval',
    color: '#0D9488',
    x: -8.0,
    z: -12.88,
    triggerX: -8.0,
    triggerZ: -10.1,
    triggerRadius: 2.35,
    facingAngle: 0,
  },
  {
    id: 'leaderboard',
    floor: 1,
    title: 'Eng faol o‘quvchilar',
    shortTitle: 'Reyting',
    color: '#D97706',
    x: -4.25,
    z: -12.88,
    triggerX: -4.25,
    triggerZ: -10.2,
    triggerRadius: 2.1,
    facingAngle: 0,
  },
  {
    id: 'shop',
    floor: 1,
    title: "Maktab Do'koni",
    shortTitle: "Do'kon",
    color: '#F59E0B',
    x: 8.0,
    z: -11.4,
    triggerX: 8.0,
    triggerZ: -8.3,
    triggerRadius: 2.75,
    facingAngle: 0,
  },
  {
    id: 'courtyard',
    floor: 1,
    title: 'Maktab Hovlisi',
    shortTitle: 'Hovli',
    color: '#16A34A',
    x: 0,
    z: 13.8,
    triggerX: 0,
    triggerZ: 11.4,
    triggerRadius: 2.35,
    facingAngle: Math.PI,
  },
  {
    id: 'library',
    floor: 1,
    title: 'Kutubxona',
    shortTitle: 'Kutubxona',
    color: '#B45309',
    x: -14.8,
    z: 6.8,
    triggerX: -12.0,
    triggerZ: 6.8,
    triggerRadius: 2.55,
    facingAngle: Math.PI / 2,
  },
  {
    id: 'cafeteria',
    floor: 1,
    title: 'Maktab Bufeti',
    shortTitle: 'Bufet',
    color: '#EA580C',
    x: 14.8,
    z: 6.8,
    triggerX: 11.8,
    triggerZ: 6.8,
    triggerRadius: 2.55,
    facingAngle: -Math.PI / 2,
  },

  // ==================== 2-QAVAT (Tillar, Sport, San'at va Ijtimoiy fanlar) ====================
  {
    id: 'elevator',
    floor: 2,
    title: 'Lift (2-qavat)',
    shortTitle: 'Lift',
    color: '#059669',
    x: ELEVATOR_TRIGGER.x,
    z: ELEVATOR_TRIGGER.z,
    triggerX: ELEVATOR_TRIGGER.triggerX,
    triggerZ: ELEVATOR_TRIGGER.triggerZ,
    triggerRadius: ELEVATOR_TRIGGER.triggerRadius,
    facingAngle: 0,
  },
  {
    id: 'schedule',
    floor: 2,
    title: 'Dars jadvali',
    shortTitle: 'Jadval',
    color: '#0D9488',
    x: -8.0,
    z: -12.88,
    triggerX: -8.0,
    triggerZ: -10.1,
    triggerRadius: 2.35,
    facingAngle: 0,
  },
  {
    id: 'leaderboard',
    floor: 2,
    title: 'Eng faol o‘quvchilar',
    shortTitle: 'Reyting',
    color: '#D97706',
    x: -4.25,
    z: -12.88,
    triggerX: -4.25,
    triggerZ: -10.2,
    triggerRadius: 2.1,
    facingAngle: 0,
  },
  {
    id: 'shop',
    floor: 2,
    title: "Maktab Do'koni",
    shortTitle: "Do'kon",
    color: '#F59E0B',
    x: 8.0,
    z: -11.4,
    triggerX: 8.0,
    triggerZ: -8.3,
    triggerRadius: 2.75,
    facingAngle: 0,
  },
  {
    id: 'english',
    floor: 2,
    minGrade: 1,
    maxGrade: 11,
    title: 'Ingliz tili xonasi',
    shortTitle: 'Ingliz tili',
    color: '#16A34A',
    x: -14.8,
    z: -6.8,
    triggerX: -12.0,
    triggerZ: -6.8,
    triggerRadius: 2.55,
    facingAngle: Math.PI / 2,
  },
  {
    id: 'rus_tili',
    floor: 2,
    minGrade: 2,
    maxGrade: 11,
    title: 'Rus tili xonasi',
    shortTitle: 'Rus tili',
    color: '#4F46E5',
    x: -14.8,
    z: 0.0,
    triggerX: -12.0,
    triggerZ: 0.0,
    triggerRadius: 2.55,
    facingAngle: Math.PI / 2,
  },
  {
    id: 'pe',
    floor: 2,
    minGrade: 1,
    maxGrade: 11,
    title: 'Sport zali',
    shortTitle: 'Sport zali',
    color: '#0284C7',
    x: -14.8,
    z: 6.8,
    triggerX: -12.0,
    triggerZ: 6.8,
    triggerRadius: 2.55,
    facingAngle: Math.PI / 2,
  },
  {
    id: 'tarbiya',
    floor: 2,
    minGrade: 1,
    maxGrade: 11,
    title: 'Tarbiya xonasi',
    shortTitle: 'Tarbiya',
    color: '#EC4899',
    x: 14.8,
    z: -6.8,
    triggerX: 12.0,
    triggerZ: -6.8,
    triggerRadius: 2.45,
    facingAngle: -Math.PI / 2,
  },
  {
    id: 'art',
    floor: 2,
    minGrade: 1,
    maxGrade: 7,
    title: "Tasviriy san'at xonasi",
    shortTitle: "Tasviriy san'at",
    color: '#9333EA',
    x: 14.8,
    z: 0.0,
    triggerX: 12.0,
    triggerZ: 0.0,
    triggerRadius: 2.45,
    facingAngle: -Math.PI / 2,
  },
  {
    id: 'oqish',
    floor: 2,
    minGrade: 2,
    maxGrade: 4,
    title: "O'qish savodxonligi",
    shortTitle: "O'qish",
    color: '#D97706',
    x: 14.8,
    z: 6.8,
    triggerX: 12.0,
    triggerZ: 6.8,
    triggerRadius: 2.45,
    facingAngle: -Math.PI / 2,
  },
  {
    id: 'tarix',
    floor: 2,
    minGrade: 5,
    maxGrade: 11,
    title: 'Tarix xonasi',
    shortTitle: 'Tarix',
    color: '#B45309',
    x: 14.8,
    z: 6.8,
    triggerX: 12.0,
    triggerZ: 6.8,
    triggerRadius: 2.45,
    facingAngle: -Math.PI / 2,
  },

  // ==================== 3-QAVAT (Aniq, Tabiiy va Texnologik fanlar) ====================
  {
    id: 'elevator',
    floor: 3,
    title: 'Lift (3-qavat)',
    shortTitle: 'Lift',
    color: '#7C3AED',
    x: ELEVATOR_TRIGGER.x,
    z: ELEVATOR_TRIGGER.z,
    triggerX: ELEVATOR_TRIGGER.triggerX,
    triggerZ: ELEVATOR_TRIGGER.triggerZ,
    triggerRadius: ELEVATOR_TRIGGER.triggerRadius,
    facingAngle: 0,
  },
  {
    id: 'schedule',
    floor: 3,
    title: 'Dars jadvali',
    shortTitle: 'Jadval',
    color: '#0D9488',
    x: -8.0,
    z: -12.88,
    triggerX: -8.0,
    triggerZ: -10.1,
    triggerRadius: 2.35,
    facingAngle: 0,
  },
  {
    id: 'leaderboard',
    floor: 3,
    title: 'Eng faol o‘quvchilar',
    shortTitle: 'Reyting',
    color: '#D97706',
    x: -4.25,
    z: -12.88,
    triggerX: -4.25,
    triggerZ: -10.2,
    triggerRadius: 2.1,
    facingAngle: 0,
  },
  {
    id: 'shop',
    floor: 3,
    title: "Maktab Do'koni",
    shortTitle: "Do'kon",
    color: '#F59E0B',
    x: 8.0,
    z: -11.4,
    triggerX: 8.0,
    triggerZ: -8.3,
    triggerRadius: 2.75,
    facingAngle: 0,
  },
  {
    id: 'cs',
    floor: 3,
    minGrade: 1,
    maxGrade: 11,
    title: 'Informatika xonasi',
    shortTitle: 'Informatika',
    color: '#7C3AED',
    x: -14.8,
    z: -5.4,
    triggerX: -12.0,
    triggerZ: -5.4,
    triggerRadius: 2.75,
    facingAngle: Math.PI / 2,
  },
  {
    id: 'fizika',
    floor: 3,
    minGrade: 6,
    maxGrade: 11,
    title: 'Fizika laboratoriyasi',
    shortTitle: 'Fizika',
    color: '#0369A1',
    x: -14.8,
    z: 5.4,
    triggerX: -12.0,
    triggerZ: 5.4,
    triggerRadius: 2.65,
    facingAngle: Math.PI / 2,
  },
  {
    id: 'science',
    floor: 3,
    minGrade: 1,
    maxGrade: 6,
    title: 'Tabiiy fanlar xonasi',
    shortTitle: 'Tabiiy fanlar',
    color: '#EA580C',
    x: 14.8,
    z: -5.4,
    triggerX: 12.0,
    triggerZ: -5.4,
    triggerRadius: 2.75,
    facingAngle: -Math.PI / 2,
  },
  {
    id: 'kimyo',
    floor: 3,
    minGrade: 7,
    maxGrade: 11,
    title: 'Kimyo va Biologiya',
    shortTitle: 'Kimyo/Biologiya',
    color: '#059669',
    x: 14.8,
    z: -5.4,
    triggerX: 12.0,
    triggerZ: -5.4,
    triggerRadius: 2.65,
    facingAngle: -Math.PI / 2,
  },
  {
    id: 'technology',
    floor: 3,
    minGrade: 1,
    maxGrade: 9,
    title: "Texnologiya / Mohir qo'llar",
    shortTitle: 'Texnologiya',
    color: '#CA8A04',
    x: 14.8,
    z: 5.4,
    triggerX: 12.0,
    triggerZ: 5.4,
    triggerRadius: 2.65,
    facingAngle: -Math.PI / 2,
  },
];

export function isZoneAvailableForGrade(zone: WorldZone, grade: number): boolean {
  if (zone.minGrade !== undefined && grade < zone.minGrade) return false;
  if (zone.maxGrade !== undefined && grade > zone.maxGrade) return false;
  return true;
}

export function getZonesForFloor(floor: FloorNumber, grade?: number): WorldZone[] {
  return WORLD_ZONES.filter((z) => {
    if (z.floor !== floor) return false;
    if (grade !== undefined) {
      return isZoneAvailableForGrade(z, grade);
    }
    return true;
  });
}

export function getFloorSummaryForGrade(floor: FloorNumber, grade: number): string {
  const zones = getZonesForFloor(floor, grade).filter((z) => z.id !== 'elevator');
  return zones.map((z) => z.shortTitle).join(', ');
}

// --- Mini-game Round Schemas ---

export type MathGameType =
  | 'room_sort'
  | 'croc_compare'
  | 'tangram'
  | 'fruit_basket'
  | 'scale_balance'
  | 'two_pockets'
  | 'train_tens'
  | 'magic_lock'
  | 'bridge_tens'
  | 'bank_tens'
  | 'tower_blocks'
  | 'magic_chain';

export type MathRoundKind = MathGameType | 'moving_blocks';

export interface RoomSortZone {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoomSortData {
  itemEmoji: string;
  itemLabel: string;
  targetZoneId: string;
  zones: RoomSortZone[];
}

export interface CrocCompareData {
  leftCount: number;
  rightCount: number;
  itemEmoji?: string;
  itemLabel?: string;
  /** Group every N items into a bundle box (e.g., 10 for numbers > 12) */
  bundleSize?: number;
}

export type TangramShapeId = 'triangle' | 'square' | 'circle' | 'rectangle';

export interface TangramData {
  scene: 'house_roof' | 'house_window' | 'car_wheel' | 'boat_sail';
  targetShape: TangramShapeId;
  targetLabel: string;
}

export interface ScaleBalanceData {
  /** Known weight on the left pan (e.g., 8 shiny coins) */
  leftTotal: number;
  /** Known visible coins on the right pan beside the "?" mystery chest (e.g., 3 coins) */
  rightKnown: number;
  /** Hidden value needed in the "?" chest to balance the scale (leftTotal - rightKnown) */
  unknownValue: number;
  /** Kid-friendly equation shown above the scale, e.g. "? + 3 = 8" */
  equationLabel?: string;
  itemLabel?: string;
}

export interface FruitBasketData {
  mode: 'add' | 'subtract';
  /** In 'add': red fruits (a) + yellow fruits (b). In 'subtract': initial fruits (a) minus taken fruits (b). */
  a: number;
  b: number;
  subtractEffect?: 'bird' | 'wind';
}

export interface TwoPocketsData {
  leftCount: number;
  rightCount: number;
  itemEmoji?: string;
  itemLabel?: string;
}

export interface TrainTensData {
  targetNumber: number; // 11..20
}

export interface MagicLockData {
  /** Outer number before/after bracket */
  outerNum: number;
  outerOp: '+' | '-';
  /** Whether the locked bracket comes first: "(a op b) outerOp outerNum" vs "outerNum outerOp (a op b)" */
  bracketFirst?: boolean;
  innerA: number;
  innerB: number;
  innerOp: '+' | '-';
  innerResult: number;
  innerOptions: string[];
  finalResult: number;
}

export interface BridgeTensData {
  mode: 'add' | 'subtract';
  startNum: number; // e.g., 8 for 8+5, or 13 for 13-5
  deltaNum: number; // e.g., 5
  step1Target: number; // e.g., 2 (to reach 10 from 8) or 3 (to reach 10 from 13)
  step1Options: string[];
  step2Remainder: number; // e.g., 3 (5-2) or 2 (5-3)
  finalResult: number;
}

export interface BankTensData {
  itemEmoji: string;
  itemName: string;
  targetPrice: number; // multiple of 10: 20, 30, 40, 50, 60, 70, 80
}

export interface TowerBlocksData {
  mode: 'add' | 'subtract';
  startNum: number; // e.g., 24
  deltaNum: number; // e.g., 12
  targetNum: number; // e.g., 36
}

export interface MagicChainData {
  nums: [number, number, number]; // e.g., [7, 5, 3]
  pairIndices: [number, number]; // indices that sum to 10, e.g., [0, 2]
  remainingIndex: number; // e.g., 1
  finalResult: number; // e.g., 15
}

export interface MathRound {
  kind?: MathRoundKind;
  prompt: string;
  options: string[];
  correctAnswer: string;
  hint: string;
  timeLimitSec: number;
  roomData?: RoomSortData;
  crocData?: CrocCompareData;
  tangramData?: TangramData;
  scaleData?: ScaleBalanceData;
  fruitData?: FruitBasketData;
  pocketsData?: TwoPocketsData;
  trainData?: TrainTensData;
  lockData?: MagicLockData;
  bridgeData?: BridgeTensData;
  bankData?: BankTensData;
  towerData?: TowerBlocksData;
  chainData?: MagicChainData;
}

export type EnglishGameType =
  | 'greetings_club'
  | 'rainbow_paint'
  | 'backpack_pack'
  | 'toy_box'
  | 'family_album'
  | 'house_builder'
  | 'face_maker'
  | 'picnic_basket'
  | 'superhero_actions'
  | 'safari_animals';

export interface GreetingsClubData {
  mode: 'greeting_choice' | 'name_intro';
  scene: 'morning' | 'intro' | 'sunset' | 'gift';
  characterPromptEn: string;
  options?: {
    id: string;
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
    isCorrect: boolean;
  }[];
  nameTemplateEn?: string;
}

export interface RainbowPaintData {
  bands: {
    number: number;
    numberWord: string;
    colorId: string;
    colorNameEn: string;
    colorNameUz: string;
    hex: string;
    speakText: string;
  }[];
  palette: {
    colorId: string;
    colorNameEn: string;
    colorNameUz: string;
    hex: string;
    speakText: string;
  }[];
}

export interface BackpackPackData {
  targets: {
    id: string;
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
    commandEn: string;
  }[];
  distractors: {
    id: string;
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
  }[];
}

export interface ToyBoxData {
  toyId: 'ball' | 'car' | 'robot' | 'teddy';
  toyEmoji: string;
  answerEn: string;
  answerUz: string;
  actionCaptionEn: string;
  options: {
    id: string;
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
    isCorrect: boolean;
  }[];
}

export interface FamilyAlbumData {
  frames: {
    id: string;
    roleEn: string;
    roleUz: string;
    emoji: string;
    speakText: string;
    sentenceEn: string;
  }[];
  extraCards?: {
    id: string;
    roleEn: string;
    roleUz: string;
    emoji: string;
    speakText: string;
  }[];
}

export interface HouseBuilderData {
  slots: {
    id: 'roof' | 'window' | 'clock' | 'door' | 'lamp' | 'bed' | 'table' | 'sun' | 'tree';
    shapeEn: string;
    itemEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
    commandEn: string;
  }[];
  extraPieces: {
    id: string;
    shapeEn: string;
    itemEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
  }[];
}

export interface FaceMakerData {
  mode: 'build_face' | 'senses_tap' | 'wash_hands';
  parts?: {
    id: 'eyes' | 'nose' | 'mouth' | 'ears' | 'hair';
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
    commandEn: string;
  }[];
  extraParts?: {
    id: string;
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
  }[];
  senseTargets?: {
    id: 'eyes' | 'ears';
    commandEn: string;
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
  }[];
}

export interface PicnicBasketData {
  characterQuoteEn: string;
  characterQuoteUz: string;
  foods: {
    id: string;
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
    liked: boolean;
  }[];
}

export interface SuperheroActionsData {
  obstacles: {
    id: string;
    obstacleEmoji: string;
    obstacleLabelUz: string;
    actionId: string;
    actionEn: string;
    actionUz: string;
    actionEmoji: string;
    sentenceEn: string;
    speakText: string;
  }[];
  actionButtons: {
    id: string;
    labelEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
  }[];
}

export interface SafariAnimalsData {
  targetId: string;
  targetPhraseEn: string;
  targetPhraseUz: string;
  soundType: 'elephant' | 'lion' | 'cat' | 'dog' | 'bird' | 'fish';
  animals: {
    id: string;
    labelEn: string;
    adjectiveEn: string;
    labelUz: string;
    emoji: string;
    speakText: string;
    xPct: number;
    yPct: number;
    sizeClass: string;
    soundType: 'elephant' | 'lion' | 'cat' | 'dog' | 'bird' | 'fish';
  }[];
}

export interface EnglishInteractiveRound {
  kind: EnglishGameType;
  instruction: string;
  /** Clean English speech prompt for Web Speech API */
  speakText: string;
  /** Clean Uzbek phonetic cue for speakUzbek */
  speakUzbek?: string;
  translation: string;
  praiseText: string;
  /** Clean English praise without emojis */
  praiseSpeakText?: string;
  teacherHint?: string;
  greetingsData?: GreetingsClubData;
  rainbowData?: RainbowPaintData;
  backpackData?: BackpackPackData;
  toyBoxData?: ToyBoxData;
  familyData?: FamilyAlbumData;
  houseData?: HouseBuilderData;
  faceData?: FaceMakerData;
  picnicData?: PicnicBasketData;
  superheroData?: SuperheroActionsData;
  safariData?: SafariAnimalsData;
}

export interface EnglishMatchRound {
  kind: 'match';
  instruction: string;
  pairs: { uz: string; en: string }[];
}

export interface EnglishFillRound {
  kind: 'fill';
  instruction: string;
  sentence: string; // includes "___"
  translation: string;
  options: string[];
  correctAnswer: string;
}

export type EnglishRound = EnglishMatchRound | EnglishFillRound | EnglishInteractiveRound;

export interface CsOrderRound {
  kind: 'order';
  prompt: string;
  correctSteps: string[];
  explanation: string;
}

export interface CsChoiceRound {
  kind: 'choice';
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export type CsGameType =
  | 'senses_sorter'
  | 'taste_conveyor'
  | 'time_machine'
  | 'chef_algo'
  | 'cycle_carousel'
  | 'drone_flight'
  | 'short_path'
  | 'robot_maze'
  | 'pc_builder'
  | 'logic_detective';

export interface SensesSorterData {
  mode: 'audio' | 'visual';
  clueEmoji: string;
  clueTitle: string;
  clueSubtitle: string;
  soundKind?: 'bird' | 'bell' | 'melody';
  visualKind?: 'rainbow' | 'shapes';
  targetSense: 'ear' | 'eye';
}

export interface TasteConveyorData {
  itemEmoji: string;
  itemLabel: string;
  traitBadge: string;
  targetSense: 'tongue' | 'nose' | 'hand';
}

export interface TimeMachineData {
  beforeEmoji: string;
  beforeLabel: string;
  machineEmoji: string;
  machineLabel: string;
  afterChoices: { id: string; emoji: string; label: string; isCorrect: boolean }[];
}

export interface ChefAlgoData {
  recipeTitle: string;
  resultEmoji: string;
  resultLabel: string;
  steps: { id: string; emoji: string; label: string }[];
}

export interface CycleCarouselData {
  cycleTitle: string;
  steps: { id: string; emoji: string; label: string }[];
}

export interface DroneFlightData {
  gridSize: number;
  start: { x: number; y: number };
  target: { x: number; y: number };
  missionText: string;
}

export interface ShortPathData {
  pathASteps: { x: number; y: number }[];
  pathBSteps: { x: number; y: number }[];
  correctPath: 'A' | 'B';
}

export interface RobotMazeData {
  gridSize: number;
  start: { x: number; y: number; dir: 'up' | 'right' | 'down' | 'left' };
  flag: { x: number; y: number };
  walls: { x: number; y: number }[];
  hintFormula: string;
}

export interface PcBuilderData {
  mode: 'assemble_all' | 'find_part';
  targetPart?: 'monitor' | 'cpu' | 'keyboard' | 'mouse';
}

export interface LogicDetectiveData {
  illustrationEmoji: string;
  statement: string;
  isTrue: boolean;
}

export interface CsInteractiveRound {
  kind: CsGameType;
  prompt: string;
  explanation: string;
  teacherHint?: string;
  sensesData?: SensesSorterData;
  conveyorData?: TasteConveyorData;
  timeData?: TimeMachineData;
  chefData?: ChefAlgoData;
  carouselData?: CycleCarouselData;
  droneData?: DroneFlightData;
  shortPathData?: ShortPathData;
  mazeData?: RobotMazeData;
  pcData?: PcBuilderData;
  logicData?: LogicDetectiveData;
}

export type CsRound = CsOrderRound | CsChoiceRound | CsInteractiveRound;

export type ScienceGameType =
  | 'flag_map'
  | 'plant_lab'
  | 'animal_homes'
  | 'seasons_wheel'
  | 'water_states'
  | 'bread_chain'
  | 'safety_home'
  | 'traffic_light'
  | 'clean_hands'
  | 'eco_patrol';

export interface FlagMapData {
  mode: 'flag_builder' | 'school_map' | 'symbol_pick';
  /** For school_map: stop label on neighborhood map */
  mapScene?: 'neighbor' | 'school_gate' | 'uzbekistan_map';
  npcLabel?: string;
  npcEmoji?: string;
  choices?: { id: string; emoji: string; label: string; isCorrect: boolean }[];
}

export interface PlantLabData {
  mode: 'grow_seed' | 'bloom_flower' | 'save_wilted' | 'nature_spot';
  initialStage: 'seed' | 'sprout' | 'wilted';
  /** Required tool actions in any or specific order */
  requiredTools?: ('water' | 'sun')[];
  /** For nature_spot mode (forest vs meadow / root quiz visually) */
  spotOptions?: { id: string; emoji: string; label: string; subtitle: string; isCorrect: boolean }[];
}

export interface AnimalHomesData {
  animalEmoji: string;
  animalName: string;
  targetHabitatId: 'nest' | 'pond' | 'forest' | 'house';
}

export interface SeasonsWheelData {
  itemEmoji: string;
  itemLabel: string;
  targetSeason: 'spring' | 'summer' | 'autumn' | 'winter';
}

export interface WaterStatesData {
  startTemp: number; // -10 (ice), 22 (liquid), 100 (steam)
  targetState: 'ice' | 'liquid' | 'steam';
  taskHint: string;
}

export interface BreadChainData {
  mode: 'order_chain' | 'etiquette_pick';
  /** Ordered correct steps for order_chain */
  steps?: { id: string; emoji: string; label: string }[];
  /** Visual choice for etiquette_pick */
  etiquetteChoices?: { id: string; emoji: string; label: string; isCorrect: boolean }[];
}

export interface SafetyHomeData {
  mode: 'sort_hazard' | 'dial_phone';
  /** For sort_hazard */
  itemEmoji?: string;
  itemLabel?: string;
  isDangerous?: boolean;
  /** For dial_phone */
  emergencyEmoji?: string;
  emergencyLabel?: string;
  targetNumber?: string; // e.g., '101', '103'
}

export interface TrafficLightData {
  mode: 'signal_pick' | 'transport_lane';
  /** For signal_pick */
  targetLight?: 'red' | 'yellow' | 'green';
  scenarioLabel?: string;
  /** For transport_lane */
  vehicleEmoji?: string;
  vehicleLabel?: string;
  targetLane?: 'air' | 'water' | 'land';
}

export interface CleanHandsData {
  mode: 'wash_hands' | 'brush_teeth' | 'healthy_plate';
  /** For healthy_plate: items to pick/avoid */
  foods?: { id: string; emoji: string; label: string; healthy: boolean }[];
}

export interface EcoPatrolData {
  mode: 'recycle_sort' | 'plant_sapling';
  /** For recycle_sort */
  trashEmoji?: string;
  trashLabel?: string;
  targetBin?: 'paper' | 'plastic' | 'glass';
}

export interface ScienceRound {
  kind: 'true_false' | 'quiz' | ScienceGameType;
  icon: 'sun' | 'leaf' | 'atom' | 'droplet' | 'globe' | 'zap' | 'flame' | 'heart';
  statement: string;
  options: string[]; // For true_false: ["To'g'ri", "Noto'g'ri"]
  correctAnswer: string;
  fact: string;
  teacherHint?: string;
  flagData?: FlagMapData;
  plantData?: PlantLabData;
  animalData?: AnimalHomesData;
  seasonData?: SeasonsWheelData;
  waterData?: WaterStatesData;
  breadData?: BreadChainData;
  safetyData?: SafetyHomeData;
  trafficData?: TrafficLightData;
  cleanData?: CleanHandsData;
  ecoData?: EcoPatrolData;
}

export type PeGameType =
  | 'line_formation'
  | 'number_reaction'
  | 'train_route'
  | 'warmup_rhythm'
  | 'day_night_freeze'
  | 'tag_chase'
  | 'relay_race'
  | 'gymnastics_balance'
  | 'jump_power'
  | 'ball_throw'
  | 'checkers_intro';

export interface PeLineFormationData {
  mode: 'order_steps' | 'command_pick';
  steps?: { id: string; emoji: string; label: string }[];
  commandBadge?: string;
  choices?: { id: string; emoji: string; label: string; isCorrect: boolean }[];
}

export interface PeNumberReactionData {
  cues: {
    targetNumber: number;
    label: string;
    emoji: string;
    actionText: string;
  }[];
  buttons: { number: number; label: string; emoji: string }[];
}

export interface PeTrainRouteData {
  stations: { id: string; emoji: string; label: string }[];
  choices?: { id: string; emoji: string; label: string; isCorrect: boolean }[];
  mode: 'build_route' | 'steer_obstacle';
}

export interface PeWarmupRhythmData {
  poses: { id: string; emoji: string; label: string; countCue: string }[];
  mode: 'sequence' | 'rhythm_tap';
  targetTaps?: number;
}

export interface PeDayNightFreezeData {
  requiredCycles: number;
  dayCommand: string;
  nightCommand: string;
}

export interface PeTagChaseData {
  mode: 'escape_grid' | 'dodge_ball';
  targetSteps: number;
  chaserEmoji: string;
  chaserLabel: string;
  goalEmoji: string;
  goalLabel: string;
}

export interface PeRelayRaceData {
  mode: 'baton_pass' | 'hurdle_run' | 'shuttle_run' | 'ring_relay';
  runnerEmoji: string;
  itemEmoji: string;
  itemLabel: string;
  targetSteps: number;
}

export interface PeGymnasticsBalanceData {
  mode: 'beam_hold' | 'mat_sequence' | 'posture_pick';
  steps?: { id: string; emoji: string; label: string }[];
  choices?: { id: string; emoji: string; label: string; isCorrect: boolean }[];
  targetBalanceTicks?: number;
  poseLabel?: string;
}

export interface PeJumpPowerData {
  mode: 'power_meter' | 'rope_timing';
  sweetMin?: number;
  sweetMax?: number;
  targetJumps?: number;
  goalLabel: string;
  athleteEmoji: string;
}

export interface PeBallThrowData {
  mode: 'aim_timing' | 'angle_pick';
  targetLabel: string;
  targetEmoji: string;
  ballEmoji: string;
  choices?: { id: string; emoji: string; label: string; isCorrect: boolean }[];
}

export interface PeCheckersIntroData {
  mode: 'move_diagonal' | 'capture_jump' | 'rule_pick';
  playerPos?: { row: number; col: number };
  enemyPos?: { row: number; col: number };
  targetSquares?: { row: number; col: number }[];
  choices?: { id: string; emoji: string; label: string; isCorrect: boolean }[];
}

export interface PeRound {
  kind: PeGameType | 'quiz';
  prompt: string;
  options: string[];
  correctAnswer: string;
  fact: string;
  teacherHint?: string;
  lineData?: PeLineFormationData;
  reactionData?: PeNumberReactionData;
  trainData?: PeTrainRouteData;
  warmupData?: PeWarmupRhythmData;
  dayNightData?: PeDayNightFreezeData;
  tagData?: PeTagChaseData;
  relayData?: PeRelayRaceData;
  gymData?: PeGymnasticsBalanceData;
  jumpData?: PeJumpPowerData;
  throwData?: PeBallThrowData;
  checkersData?: PeCheckersIntroData;
}

export interface AlifbeCard {
  letter: string;
  emoji: string;
  word: string;
  /** Clean Uzbek phonetic pronunciation cue (e.g. "A, anor") */
  speakUzbek?: string;
}

export interface AlifbeFirstLetterRound {
  kind: 'first_letter';
  emoji: string;
  word: string;
  spokenPrompt: string;
  options: string[];
  correctAnswer: string;
}

export interface AlifbeBuildWordRound {
  kind: 'build_word';
  emoji: string;
  word: string;
  spokenPrompt: string;
  parts: string[];
}

export interface AlifbeLetterMatchRound {
  kind: 'letter_match';
  spokenPrompt: string;
  pairs: { letter: string; emoji: string; word: string }[];
}

export type AlifbeGameType =
  | 'balloon_pop'
  | 'basket_sort'
  | 'syllable_wheel'
  | 'train_builder'
  | 'missing_letter'
  | 'flower_garden'
  | 'twin_letters'
  | 'golden_reader';

export interface BalloonPopData {
  targetLetter: string;
  singSound: string;
  speakUzbek?: string;
  revealEmoji: string;
  revealWord: string;
  balloons: { id: string; letter: string; colorHex: string; xPct: number; delay: number }[];
}

export interface BasketSortData {
  baskets: { letter: string; colorHex: string; speakUzbek?: string }[];
  items: { id: string; emoji: string; word: string; targetLetter: string; speakUzbek?: string }[];
}

export interface SyllableWheelData {
  leftChoices: string[];
  rightChoices: string[];
  targetLeft: string;
  targetRight: string;
  syllableResult: string;
  /** Optional 2nd step suffix to complete a full word (e.g., NO + N = NON) */
  extraLetterChoices?: string[];
  targetExtra?: string;
  finalWord: string;
  finalEmoji: string;
  finalCaption: string;
  speakUzbek?: string;
}

export interface TrainBuilderData {
  emoji: string;
  word: string;
  targetSyllables: string[];
  deskSyllables: string[];
  speakUzbek?: string;
}

export interface MissingLetterData {
  emoji: string;
  word: string;
  /** Array of characters/digraphs with '_' for the missing slot */
  letters: string[];
  missingLetter: string;
  options: string[];
  speakUzbek?: string;
}

export interface FlowerGardenData {
  emoji: string;
  word: string;
  /** Letters in exact reading order (also rendered around the flower petals) */
  letters: string[];
  petalColor: string;
  speakUzbek?: string;
}

export interface TwinLettersData {
  leftLetter: string;
  rightLetter: string;
  mergedLetter: string;
  phoneticSound: string;
  speakUzbek?: string;
  word: string;
  emoji: string;
  distractorPairs?: { id: string; left: string; right: string; label: string }[];
}

export interface GoldenReaderData {
  sentence: string;
  speakUzbek?: string;
  emoji: string;
  subtitle: string;
  isFinalMedalRound?: boolean;
  /** Picture verification choice after karaoke reading */
  pictureChoices: { id: string; emoji: string; label: string; isCorrect: boolean }[];
}

export interface AlifbeInteractiveRound {
  kind: AlifbeGameType;
  spokenPrompt: string;
  /** Clean Uzbek phonetic prompt for speakUzbek */
  speakUzbek?: string;
  praiseText: string;
  /** Clean Uzbek phonetic praise cue */
  praiseSpeakUzbek?: string;
  teacherHint?: string;
  balloonData?: BalloonPopData;
  basketData?: BasketSortData;
  wheelData?: SyllableWheelData;
  trainData?: TrainBuilderData;
  missingData?: MissingLetterData;
  flowerData?: FlowerGardenData;
  twinData?: TwinLettersData;
  readerData?: GoldenReaderData;
}

export type AlifbeRound =
  | AlifbeFirstLetterRound
  | AlifbeBuildWordRound
  | AlifbeLetterMatchRound
  | AlifbeInteractiveRound;

export type ArtGameType =
  | 'canvas_draw'
  | 'proportion_scale'
  | 'color_temp_sort'
  | 'stamp_collage'
  | 'ornament_pattern'
  | 'shape_to_art'
  | 'pixel_grid'
  | 'symmetry_mirror';

export interface ArtCanvasDrawData {
  mode: 'trace_sun' | 'trace_waves' | 'splatter_art';
  guideLabel: string;
  palette: { id: string; label: string; hex: string }[];
  defaultColor: string;
  targetStrokes: number;
  subjectHint?: string;
}

export interface ArtProportionScaleData {
  mode: 'animal_scale' | 'shape_house';
  leftAnimal?: {
    emoji: string;
    label: string;
    initialScale: number;
    minTarget: number;
    maxTarget: number;
  };
  rightAnimal?: {
    emoji: string;
    label: string;
    initialScale: number;
    minTarget: number;
    maxTarget: number;
  };
  houseParts?: {
    id: 'roof' | 'wall' | 'window' | 'door';
    label: string;
    shapeName: string;
    colorHex: string;
    slotLabel: string;
  }[];
}

export interface ArtColorTempSortData {
  mode: 'temp_buckets' | 'color_mix';
  items?: {
    id: string;
    emoji: string;
    label: string;
    colorName: string;
    colorHex: string;
    temp: 'warm' | 'cool';
  }[];
  mixPuzzles?: {
    id: string;
    prompt: string;
    colorA: { id: string; name: string; hex: string };
    colorB: { id: string; name: string; hex: string };
    choices: { id: string; name: string; hex: string; isCorrect: boolean }[];
  }[];
}

export interface ArtStampCollageData {
  scene: 'autumn_tree' | 'autumn_forest' | 'spring_branch' | 'handprint_bird';
  stamps: { id: string; emoji: string; label: string; colorHex: string }[];
  targetCount: number;
}

export interface ArtOrnamentPatternData {
  title: string;
  sequence: {
    shape: 'circle' | 'triangle' | 'square' | 'diamond' | 'star';
    colorHex: string;
    label: string;
    missing?: boolean;
  }[];
  options: {
    id: string;
    shape: 'circle' | 'triangle' | 'square' | 'diamond' | 'star';
    colorHex: string;
    label: string;
    isCorrect: boolean;
  }[];
}

export interface ArtShapeToArtData {
  mode: 'snowman_build' | 'winter_scene';
  parts: { id: string; emoji: string; label: string; hint: string }[];
}

export interface ArtPixelGridData {
  title: string;
  gridSize: number;
  palette: { id: string; label: string; hex: string }[];
  targetGrid: string[][];
}

export interface ArtSymmetryMirrorData {
  mode: 'butterfly' | 'rocket';
  guideTitle: string;
  palette: { id: string; label: string; hex: string }[];
  defaultColor: string;
  targetStrokes: number;
}

export interface ArtRound {
  kind: ArtGameType;
  prompt: string;
  fact: string;
  teacherHint?: string;
  canvasData?: ArtCanvasDrawData;
  proportionData?: ArtProportionScaleData;
  colorSortData?: ArtColorTempSortData;
  stampData?: ArtStampCollageData;
  patternData?: ArtOrnamentPatternData;
  shapeData?: ArtShapeToArtData;
  pixelData?: ArtPixelGridData;
  mirrorData?: ArtSymmetryMirrorData;
}

export type OnaTiliGameType =
  | 'syllable_split'
  | 'capital_fix'
  | 'basket_sort'
  | 'adjective_pick'
  | 'verb_tap'
  | 'punctuation_end';

export interface OnaTiliRound {
  kind: OnaTiliGameType;
  prompt: string;
  fact: string;
  teacherHint?: string;
  syllableData?: {
    mode: 'split' | 'classify';
    word: string;
    emoji?: string;
    syllables?: string[];
    targetToken?: string;
    options?: string[];
    correctAnswer?: string;
  };
  capitalData?: {
    tokens: { text: string; shouldCapitalize: boolean }[];
  };
  basketData?: {
    leftLabel: string;
    rightLabel: string;
    items: { word: string; emoji: string; bucket: 'left' | 'right' }[];
  };
  adjectiveData?: {
    emoji: string;
    noun: string;
    options: string[];
    correctAnswer: string;
  };
  verbData?: {
    tokens: string[];
    correctTokenIndex: number;
  };
  punctuationData?: {
    sentenceWithoutMark: string;
    correctMark: '.' | '?' | '!';
  };
}

export type OqishGameType =
  | 'proverb_match'
  | 'story_order'
  | 'poem_rhyme'
  | 'comprehension'
  | 'riddle_chest';

export interface OqishRound {
  kind: OqishGameType;
  prompt: string;
  fact: string;
  teacherHint?: string;
  proverbData?: {
    firstHalf: string;
    options: string[];
    correctHalf: string;
  };
  storyOrderData?: {
    storyExcerpt: string;
    correctSteps: string[];
  };
  poemData?: {
    stanzaLines: string[];
    options: string[];
    correctWord: string;
  };
  comprehensionData?: {
    passage: string;
    question: string;
    options: string[];
    correctAnswer: string;
  };
  riddleData?: {
    riddleLines: string[];
    options: { label: string; emoji: string }[];
    correctLabel: string;
  };
}

export type RusTiliGameType =
  | 'dialogue_pair'
  | 'count_numbers'
  | 'picture_word_match'
  | 'backpack_pack'
  | 'color_animal_play';

export interface RusTiliRound {
  kind: RusTiliGameType;
  prompt: string;
  speakRu: string;
  fact: string;
  teacherHint?: string;
  dialogueData?: {
    mode: 'pair' | 'reply';
    pairs?: { ru: string; uz: string }[];
    incomingRu?: string;
    incomingUz?: string;
    options?: { ru: string; uz: string }[];
    correctRu?: string;
  };
  countData?: {
    emoji: string;
    count: number;
    itemLabelUz: string;
    options: { ru: string; num: number }[];
    correctRu: string;
  };
  familyData?: {
    pairs: { ru: string; uz: string; emoji: string }[];
  };
  backpackData?: {
    targetCategoryLabel: string;
    items: { ru: string; uz: string; emoji: string; isSchoolItem: boolean }[];
  };
  colorAnimalData?: {
    mode: 'pick' | 'match';
    visualEmoji?: string;
    swatchHex?: string;
    clueUz?: string;
    options?: { ru: string; uz: string; swatchHex?: string; emoji?: string }[];
    correctRu?: string;
    pairs?: { ru: string; uz: string; emoji: string; swatchHex?: string }[];
  };
}

export interface LessonPlan {
  subject: SubjectId;
  tier: DifficultyTier;
  grade?: number;
  gameType?: MathGameType;
  scienceGameType?: ScienceGameType;
  csGameType?: CsGameType;
  englishGameType?: EnglishGameType;
  alifbeGameType?: AlifbeGameType;
  peGameType?: PeGameType;
  artGameType?: ArtGameType;
  onaTiliGameType?: OnaTiliGameType;
  oqishGameType?: OqishGameType;
  rusTiliGameType?: RusTiliGameType;
  topicTitle: string;
  ruleTitle: string;
  explanation: string;
  /** Clean English/Russian audio summary for Web Speech API */
  speakText?: string;
  /** Clean Uzbek phonetic audio summary for speakUzbek */
  speakUzbek?: string;
  formulaOrRule: string;
  exampleProblem: string;
  exampleSolution: string;
  alifbeCards?: AlifbeCard[];
  alifbeRounds?: AlifbeRound[];
  mathRounds?: MathRound[];
  englishRounds?: EnglishRound[];
  csRounds?: CsRound[];
  scienceRounds?: ScienceRound[];
  peRounds?: PeRound[];
  artRounds?: ArtRound[];
  onaTiliRounds?: OnaTiliRound[];
  oqishRounds?: OqishRound[];
  rusTiliRounds?: RusTiliRound[];
}

const LESSONS: Record<SubjectId, Record<DifficultyTier, LessonPlan[]>> = {
  alifbe: {
    elementary: [...ALIFBE_GRADE_1_LESSONS],
    middle: [],
    high: [],
  },
  math: {
    elementary: [
      {
        subject: 'math',
        tier: 'elementary',
        topicTitle: "Tezkor Qo'shish va Ko'paytirish",
        ruleTitle: 'Qoida',
        explanation:
          "Ko'paytirish — bir xil sonlarni tez qo'shish usulidir. Avval qavs ichidagi yoki ko'paytirish amalini bajarish hisobni osonlashtiradi.",
        formulaOrRule: 'a × b = a ni b marta qo‘shish',
        exampleProblem: '4 × 5 + 6 = ?',
        exampleSolution: '4 × 5 = 20, keyin 20 + 6 = 26',
        mathRounds: [
          { prompt: '14 + 19 = ?', options: ['31', '33', '35', '29'], correctAnswer: '33', hint: '14 + 20 - 1', timeLimitSec: 16 },
          { prompt: '6 × 4 = ?', options: ['20', '24', '28', '18'], correctAnswer: '24', hint: '6 + 6 + 6 + 6', timeLimitSec: 16 },
          { prompt: '45 − 18 = ?', options: ['27', '25', '33', '29'], correctAnswer: '27', hint: '45 - 20 + 2', timeLimitSec: 16 },
          { prompt: '3 × 7 + 5 = ?', options: ['26', '24', '36', '21'], correctAnswer: '26', hint: 'Avval 3 × 7 = 21', timeLimitSec: 16 },
        ],
      },
      {
        subject: 'math',
        tier: 'elementary',
        topicTitle: "Bo'lish va Perimetr",
        ruleTitle: 'Kvadrat perimetri',
        explanation:
          "Kvadratning barcha 4 tomoni teng. Perimetrni topish uchun bitta tomon uzunligini 4 ga ko'paytiramiz.",
        formulaOrRule: 'P = 4 × a',
        exampleProblem: 'Tomoni 6 sm bo‘lgan kvadrat perimetri?',
        exampleSolution: 'P = 4 × 6 = 24 sm',
        mathRounds: [
          { prompt: '36 ÷ 4 = ?', options: ['8', '9', '7', '12'], correctAnswer: '9', hint: '4 × 9 = 36', timeLimitSec: 16 },
          { prompt: 'Tomoni 5 sm kvadrat perimetri?', options: ['20 sm', '25 sm', '15 sm', '10 sm'], correctAnswer: '20 sm', hint: '4 × 5', timeLimitSec: 16 },
          { prompt: '8 × 6 = ?', options: ['42', '48', '54', '46'], correctAnswer: '48', hint: '8 × 5 + 8', timeLimitSec: 16 },
          { prompt: '56 ÷ 7 = ?', options: ['6', '7', '8', '9'], correctAnswer: '8', hint: '7 × 8 = 56', timeLimitSec: 16 },
        ],
      },
    ],
    middle: [
      {
        subject: 'math',
        tier: 'middle',
        topicTitle: 'Chiziqli Tenglamalar va Foizlar',
        ruleTitle: 'Tenglama yechish',
        explanation:
          "Tenglamada noma'lum x ni topish uchun qo'shilgan sonni tenglikning narigi tomoniga qarama-qarshi ishora bilan o'tkazamiz.",
        formulaOrRule: 'a·x + b = c => x = (c − b) / a',
        exampleProblem: '3x + 7 = 22 bo‘lsa, x = ?',
        exampleSolution: '3x = 22 − 7 = 15, demak x = 15 ÷ 3 = 5',
        mathRounds: [
          { prompt: '2x + 6 = 18 => x = ?', options: ['5', '6', '7', '4'], correctAnswer: '6', hint: '2x = 12', timeLimitSec: 16 },
          { prompt: '200 ning 15% i nechaga teng?', options: ['25', '30', '35', '40'], correctAnswer: '30', hint: '200 × 0.15', timeLimitSec: 16 },
          { prompt: '4x − 5 = 19 => x = ?', options: ['6', '5', '7', '8'], correctAnswer: '6', hint: '4x = 24', timeLimitSec: 16 },
          { prompt: '3² + 4² = ?', options: ['25', '14', '49', '21'], correctAnswer: '25', hint: '9 + 16', timeLimitSec: 16 },
        ],
      },
      {
        subject: 'math',
        tier: 'middle',
        topicTitle: 'Kasrlar va Yuza Formulalari',
        ruleTitle: 'Uchburchak yuzi',
        explanation:
          "Uchburchakning yuzini topish uchun asosini balandligiga ko'paytirib, natijani 2 ga bo'lamiz.",
        formulaOrRule: 'S = (a × h) / 2',
        exampleProblem: 'Asosi 10 sm, balandligi 6 sm uchburchak yuzi?',
        exampleSolution: 'S = (10 × 6) / 2 = 30 sm²',
        mathRounds: [
          { prompt: 'Asosi 8 sm, balandligi 5 sm uchburchak yuzi?', options: ['20 sm²', '40 sm²', '13 sm²', '25 sm²'], correctAnswer: '20 sm²', hint: '(8 × 5) ÷ 2', timeLimitSec: 16 },
          { prompt: '3/4 + 5/4 = ?', options: ['2', '1.5', '8/8', '2.5'], correctAnswer: '2', hint: '8/4 = 2', timeLimitSec: 16 },
          { prompt: '√81 + √16 = ?', options: ['13', '15', '12', '14'], correctAnswer: '13', hint: '9 + 4', timeLimitSec: 16 },
          { prompt: '5(x − 2) = 25 => x = ?', options: ['7', '5', '3', '9'], correctAnswer: '7', hint: 'x - 2 = 5', timeLimitSec: 16 },
        ],
      },
    ],
    high: [
      {
        subject: 'math',
        tier: 'high',
        topicTitle: 'Kvadrat Tenglama va Logarifmlar',
        ruleTitle: 'Viyet teoremasi va logarifm',
        explanation:
          "x² + px + q = 0 kvadrat tenglama ildizlari yig'indisi −p ga, ko'paytmasi esa q ga teng. Logarifm esa daraja ko'rsatkichini topadi.",
        formulaOrRule: 'x₁ + x₂ = −p, x₁·x₂ = q | logₐ(aⁿ) = n',
        exampleProblem: 'log₂(32) = ?',
        exampleSolution: '2⁵ = 32 bo‘lgani uchun log₂(32) = 5',
        mathRounds: [
          { prompt: 'log₂(16) = ?', options: ['4', '3', '5', '8'], correctAnswer: '4', hint: '2⁴ = 16', timeLimitSec: 16 },
          { prompt: 'x² − 7x + 12 = 0 ildizlari yig‘indisi?', options: ['7', '-7', '12', '5'], correctAnswer: '7', hint: 'Viyet: −p = 7', timeLimitSec: 16 },
          { prompt: 'sin(30°) + cos(60°) = ?', options: ['1', '0.5', '√3', '1.5'], correctAnswer: '1', hint: '0.5 + 0.5', timeLimitSec: 16 },
          { prompt: '(x³)′ ning x = 2 dagi hosilasi?', options: ['12', '8', '6', '16'], correctAnswer: '12', hint: '3x² = 3 × 4', timeLimitSec: 16 },
        ],
      },
      {
        subject: 'math',
        tier: 'high',
        topicTitle: 'Progressiyalar va Trigonometriya',
        ruleTitle: 'Arifmetik progressiya',
        explanation:
          "Arifmetik progressiyaning n-hadi birinchi hadga (n−1) ta ayirmani qo'shish orqali topiladi.",
        formulaOrRule: 'aₙ = a₁ + (n − 1)·d',
        exampleProblem: 'a₁ = 3, d = 4 bo‘lsa, a₅ = ?',
        exampleSolution: 'a₅ = 3 + 4×4 = 19',
        mathRounds: [
          { prompt: 'a₁ = 2, d = 5 bo‘lsa, a₄ = ?', options: ['17', '15', '22', '12'], correctAnswer: '17', hint: '2 + 3×5', timeLimitSec: 16 },
          { prompt: 'log₃(27) = ?', options: ['3', '9', '2', '4'], correctAnswer: '3', hint: '3³ = 27', timeLimitSec: 16 },
          { prompt: 'cos(0°) + sin(90°) = ?', options: ['2', '1', '0', '√2'], correctAnswer: '2', hint: '1 + 1', timeLimitSec: 16 },
          { prompt: '2ˣ = 64 => x = ?', options: ['6', '5', '7', '8'], correctAnswer: '6', hint: '2⁶ = 64', timeLimitSec: 16 },
        ],
      },
    ],
  },

  english: {
    elementary: [
      {
        subject: 'english',
        tier: 'elementary',
        topicTitle: "Maktab va Kundalik So'zlar",
        ruleTitle: 'Asosiy lug‘at va "is / are"',
        explanation:
          "Ingliz tilida bitta narsa haqida gapirganda 'is', ko'p narsalar haqida gapirganda esa 'are' ishlatiladi.",
        formulaOrRule: 'It is a book (1 ta) | They are books (ko‘p)',
        exampleProblem: 'This ___ my red pen.',
        exampleSolution: 'This is my red pen. (Bu mening qizil ruchkam.)',
        englishRounds: [
          {
            kind: 'match',
            instruction: "O'zbekcha so'zlarni inglizcha tarjimasi bilan juftlang:",
            pairs: [
              { uz: 'Kitob', en: 'Book' },
              { uz: 'Qalam', en: 'Pencil' },
              { uz: 'Maktab', en: 'School' },
              { uz: 'Sumka', en: 'Bag' },
            ],
          },
          {
            kind: 'fill',
            instruction: "Bo'sh joyga mos so'zni tanlang:",
            sentence: 'The sun ___ bright today.',
            translation: 'Bugun quyosh yorqin.',
            options: ['is', 'are', 'am', 'be'],
            correctAnswer: 'is',
          },
          {
            kind: 'match',
            instruction: "Hayvonlar va ranglarni juftlang:",
            pairs: [
              { uz: 'Mushuk', en: 'Cat' },
              { uz: 'Olma', en: 'Apple' },
              { uz: "Ko'k", en: 'Blue' },
              { uz: 'Yashil', en: 'Green' },
            ],
          },
          {
            kind: 'fill',
            instruction: "Bo'sh joyni to'ldiring:",
            sentence: 'I ___ a student.',
            translation: 'Men o‘quvchiman.',
            options: ['am', 'is', 'are', 'has'],
            correctAnswer: 'am',
          },
        ],
      },
      ...ENGLISH_GRADE_1_LESSONS,
    ],
    middle: [
      {
        subject: 'english',
        tier: 'middle',
        topicTitle: 'Present Simple va O‘tgan Zamon',
        ruleTitle: 'He / She / It qoidasi',
        explanation:
          "Present Simple zamonida 'he, she, it' olmoshlari bilan fe'l oxiriga -s yoki -es qo'shiladi. O'tgan zamonda esa noto'g'ri fe'llar shakli o'zgaradi.",
        formulaOrRule: 'She reads every day | go -> went, see -> saw',
        exampleProblem: 'Aziz ___ football after school.',
        exampleSolution: 'Aziz plays football after school.',
        englishRounds: [
          {
            kind: 'match',
            instruction: "Fe'llarni tarjimasi bilan juftlang:",
            pairs: [
              { uz: 'O‘rganmoq', en: 'Learn' },
              { uz: 'Yozmoq', en: 'Write' },
              { uz: 'Yugurmoq', en: 'Run' },
              { uz: 'O‘ylamoq', en: 'Think' },
            ],
          },
          {
            kind: 'fill',
            instruction: "To'g'ri fe'l shaklini tanlang:",
            sentence: 'My sister ___ English very well.',
            translation: 'Mening opam ingliz tilini juda yaxshi biladi.',
            options: ['speaks', 'speak', 'speaking', 'spoke to'],
            correctAnswer: 'speaks',
          },
          {
            kind: 'match',
            instruction: "Maktab fanlarini juftlang:",
            pairs: [
              { uz: 'Tarix', en: 'History' },
              { uz: 'Fan', en: 'Science' },
              { uz: 'Kutubxona', en: 'Library' },
              { uz: 'Sinfxona', en: 'Classroom' },
            ],
          },
          {
            kind: 'fill',
            instruction: "O'tgan zamon (Past Simple) shaklini tanlang:",
            sentence: 'Yesterday we ___ to the museum.',
            translation: 'Kecha biz muzeyga bordik.',
            options: ['went', 'go', 'goes', 'going'],
            correctAnswer: 'went',
          },
        ],
      },
    ],
    high: [
      {
        subject: 'english',
        tier: 'high',
        topicTitle: 'Conditionals va Akademik Lug‘at',
        ruleTitle: 'First & Second Conditional',
        explanation:
          "Birinchi shart gapda (real kelajak) 'If + Present Simple, will + V1' ishlatiladi. Ikkinchi shart gapda (tasavvuriy holat) 'If + Past Simple, would + V1' ishlatiladi.",
        formulaOrRule: 'If you study hard, you will succeed.',
        exampleProblem: 'If it rains, we ___ stay at home.',
        exampleSolution: 'If it rains, we will stay at home.',
        englishRounds: [
          {
            kind: 'match',
            instruction: "Akademik atamalarni juftlang:",
            pairs: [
              { uz: 'Tadqiqot', en: 'Research' },
              { uz: 'Yechim', en: 'Solution' },
              { uz: 'Yutuq', en: 'Achievement' },
              { uz: 'Bilim', en: 'Knowledge' },
            ],
          },
          {
            kind: 'fill',
            instruction: "Shart gapni (Conditional) to'ldiring:",
            sentence: 'If she ___ earlier, she would catch the train.',
            translation: 'Agar u ertaroq chiqqanida, poyezdga ulgurar edi.',
            options: ['left', 'leaves', 'will leave', 'leaving'],
            correctAnswer: 'left',
          },
          {
            kind: 'match',
            instruction: "Sifatlar va ularning ma'nosini juftlang:",
            pairs: [
              { uz: 'Ishonchli', en: 'Reliable' },
              { uz: 'Samarali', en: 'Efficient' },
              { uz: 'Aniq', en: 'Accurate' },
              { uz: 'Ijodkor', en: 'Creative' },
            ],
          },
          {
            kind: 'fill',
            instruction: "Present Perfect zamonini tanlang:",
            sentence: 'They ___ already finished the robotics project.',
            translation: 'Ular robototexnika loyihasini allaqachon tugatishgan.',
            options: ['have', 'has', 'did', 'were'],
            correctAnswer: 'have',
          },
        ],
      },
    ],
  },

  cs: {
    elementary: [
      {
        subject: 'cs',
        tier: 'elementary',
        topicTitle: 'Algoritm — Qadamlar Ketma-ketligi',
        ruleTitle: 'Algoritm nima?',
        explanation:
          "Algoritm — biror vazifani bajarish uchun aniq tartibda berilgan buyruqlar ro'yxati. Kompyuter buyruqlarni ketma-ket bajaradi.",
        formulaOrRule: 'Boshlash -> 1-qadam -> 2-qadam -> Tugatish',
        exampleProblem: 'Choy damlash algoritmi tartibi?',
        exampleSolution: 'Suv qaynatish -> Choynakka choy solish -> Qaynoq suv quyish -> Damlash',
        csRounds: [
          {
            kind: 'order',
            prompt: "Robotni eshikdan chiqarish uchun buyruqlarni to'g'ri tartibda bosing:",
            correctSteps: ['Boshlash', 'Eshik oldiga borish', 'Eshikni ochish', 'Tashqariga chiqish'],
            explanation: 'Avval eshik oldiga borib, uni ochgachgina tashqariga chiqish mumkin.',
          },
          {
            kind: 'choice',
            prompt: "Qaysi qurilma kompyuterga matn kiritish uchun ishlatiladi?",
            options: ['Klaviatura', 'Monitor', 'Karnay (Kolonka)', 'Printer'],
            correctAnswer: 'Klaviatura',
            explanation: 'Klaviatura — asosiy kiritish (input) qurilmasi.',
          },
          {
            kind: 'order',
            prompt: "Maktabga tayyorlanish algoritmini to'g'ri tartibda tering:",
            correctSteps: ['Uyg‘onish', 'Yuz-qo‘lni yuvish', 'Kitoblarni sumkaga solish', 'Maktabga chiqish'],
            explanation: 'Har bir hayotiy ish ham aniq algoritm asosida bajariladi!',
          },
          {
            kind: 'choice',
            prompt: "Mantiqiy ketma-ketlikni davom ettiring: 2, 4, 6, 8, ...",
            codeSnippet: '2 -> 4 -> 6 -> 8 -> ?',
            options: ['10', '9', '12', '11'],
            correctAnswer: '10',
            explanation: 'Har bir keyingi son oldingisidan 2 taga katta (+2).',
          },
        ],
      },
      ...CS_GRADE_1_LESSONS,
    ],
    middle: [
      {
        subject: 'cs',
        tier: 'middle',
        topicTitle: 'Ikkilik Sanoq Sistemasi va Sikllar',
        ruleTitle: '0 va 1 — Kompyuter tili',
        explanation:
          "Kompyuter barcha ma'lumotlarni faqat 0 va 1 raqamlari (bitlar) yordamida saqlaydi. O'ngdan chapga har bir xona 1, 2, 4, 8 qiymatga ega.",
        formulaOrRule: '101₂ = 1×4 + 0×2 + 1×1 = 5₁₀',
        exampleProblem: '110₂ ikkilik soni o‘nlikda nechaga teng?',
        exampleSolution: '1×4 + 1×2 + 0×1 = 6',
        csRounds: [
          {
            kind: 'choice',
            prompt: "1010₂ ikkilik soni o'nlik sanoq sistemasida nechaga teng?",
            codeSnippet: '8 4 2 1\n1 0 1 0',
            options: ['10', '12', '8', '6'],
            correctAnswer: '10',
            explanation: '8 + 0 + 2 + 0 = 10.',
          },
          {
            kind: 'order',
            prompt: "Ikki sonning yig'indisini chiqaruvchi dastur bloklarini tartiblang:",
            correctSteps: ['a va b ni kiritish', 's = a + b ni hisoblash', 'Natija s ni ekranga chiqarish', 'Dasturni yakunlash'],
            explanation: 'Kiritish -> Qayta ishlash -> Chiqarish (IPO modeli).',
          },
          {
            kind: 'choice',
            prompt: "Quyidagi sikl necha marta 'Salom' so'zini chiqaradi?",
            codeSnippet: 'for i in range(4):\n print("Salom")',
            options: ['4 marta', '3 marta', '5 marta', '1 marta'],
            correctAnswer: '4 marta',
            explanation: 'range(4) qiymatlari: 0, 1, 2, 3 — jami 4 marta takrorlanadi.',
          },
          {
            kind: 'order',
            prompt: "Shart tekshirish (if) algoritmini mantiqiy tartibda tering:",
            correctSteps: ['Ballni o‘qish', 'Agar ball >= 60 bo‘lsa', '"O‘tdi" deb chiqarish', 'Aks holda "Qayta urining"'],
            explanation: 'Avval qiymat olinadi, so‘ng shart tekshirilib tarmoq tanlanadi.',
          },
        ],
      },
    ],
    high: [
      {
        subject: 'cs',
        tier: 'high',
        topicTitle: 'Mantiqiy Darvozalar va Saralash Algoritmlari',
        ruleTitle: 'Boolean Mantiq & Murakkablik',
        explanation:
          "AND (VA) amali faqat ikkala qiymat True bo'lganda True qaytaradi. OR (YOKI) esa kamida bittasi True bo'lsa yetarli. Binary Search saralangan massivda O(log n) tezlikda qidiradi.",
        formulaOrRule: '(True AND False) = False | (True OR False) = True',
        exampleProblem: 'NOT(False) AND (True OR False) = ?',
        exampleSolution: 'True AND True = True',
        csRounds: [
          {
            kind: 'choice',
            prompt: "Quyidagi mantiqiy ifoda natijasi nima?",
            codeSnippet: '(True and False) or (not False)',
            options: ['True', 'False', 'None', 'Error'],
            correctAnswer: 'True',
            explanation: 'False or True = True.',
          },
          {
            kind: 'order',
            prompt: "Binary Search (Ikkilik qidiruv) bosqichlarini to'g'ri tartibda tering:",
            correctSteps: [
              'Massiv saralanganini tekshirish',
              'O‘rta element (mid) ni topish',
              'Qiymatni mid bilan taqqoslash',
              'Keraksiz yarmini tashlab davom etish',
            ],
            explanation: 'Har qadamda qidiruv sohasi 2 barobar qisqaradi — O(log n).',
          },
          {
            kind: 'choice',
            prompt: "1111₂ ikkilik soni o'nlikda nechaga teng?",
            codeSnippet: '8 + 4 + 2 + 1 = ?',
            options: ['15', '16', '14', '13'],
            correctAnswer: '15',
            explanation: '2⁴ − 1 = 15.',
          },
          {
            kind: 'choice',
            prompt: "Saralangan 1024 ta element ichidan Binary Search maksimal nechta qadamda topadi?",
            codeSnippet: 'log₂(1024) = ?',
            options: ['10 ta', '512 ta', '100 ta', '20 ta'],
            correctAnswer: '10 ta',
            explanation: '2¹⁰ = 1024, demak ko‘pi bilan 10 ta taqqoslash yetarli!',
          },
        ],
      },
    ],
  },

  science: {
    elementary: [
      {
        subject: 'science',
        tier: 'elementary',
        topicTitle: "Tabiat, Quyosh va O'simliklar",
        ruleTitle: "O'simliklar qanday oziqlanadi?",
        explanation:
          "O'simliklar quyosh nuri, suv va havo yordamida o'ziga ozuqa tayyorlaydi va biz nafas oladigan kislorodni chiqaradi.",
        formulaOrRule: 'Quyosh nuri + Suv + Havo -> Kislorod (O₂)',
        exampleProblem: "Yer sayyorasi qaysi yulduz atrofida aylanadi?",
        exampleSolution: 'Quyosh atrofida aylanadi!',
        scienceRounds: [
          {
            kind: 'true_false',
            icon: 'sun',
            statement: "Quyosh — Yer sayyorasiga eng yaqin yulduzdir.",
            options: ["To'g'ri", "Noto'g'ri"],
            correctAnswer: "To'g'ri",
            fact: "Quyosh ulkan yulduz bo'lib, Yerga issiqlik va yorug'lik beradi.",
          },
          {
            kind: 'quiz',
            icon: 'droplet',
            statement: "Suv qattiq holatga o'tganda nima deb ataladi?",
            options: ['Muz', 'Bug‘', 'Bulut', 'Shudring'],
            correctAnswer: 'Muz',
            fact: '0°C haroratda suyuq suv muzlab qattiq holatga o‘tadi.',
          },
          {
            kind: 'true_false',
            icon: 'leaf',
            statement: "O'simliklar yorug'likda havoga kislorod chiqaradi.",
            options: ["To'g'ri", "Noto'g'ri"],
            correctAnswer: "To'g'ri",
            fact: 'Fotosintez jarayonida yashil barglar kislorod ishlab chiqaradi.',
          },
          {
            kind: 'quiz',
            icon: 'globe',
            statement: "Yer o'z o'qi atrofida bir marta to'liq aylanishi qancha vaqt oladi?",
            options: ['24 soat (1 sutka)', '7 kun', '30 kun', '365 kun'],
            correctAnswer: '24 soat (1 sutka)',
            fact: 'Yerning o‘z o‘qi atrofida aylanishi kun va tun almashishiga sabab bo‘ladi.',
          },
        ],
      },
      ...SCIENCE_GRADE_1_LESSONS,
    ],
    middle: [
      {
        subject: 'science',
        tier: 'middle',
        topicTitle: 'Fizika, Kimyo va Biologiya Asoslari',
        ruleTitle: 'Moddalar va Energiya',
        explanation:
          "Suv molekulasi 2 ta vodorod va 1 ta kislorod atomidan (H₂O) tashkil topgan. Ovoz vakuumda tarqalmaydi, lekin yorug'lik tarqaladi.",
        formulaOrRule: 'Suv = H₂O | Tezlik: v = s / t',
        exampleProblem: 'Odam yuragi qanday vazifani bajaradi?',
        exampleSolution: 'Qonni butun organizm bo‘ylab haydab turadi.',
        scienceRounds: [
          {
            kind: 'quiz',
            icon: 'droplet',
            statement: 'Suvning kimyoviy formulasi qaysi?',
            options: ['H₂O', 'CO₂', 'O₂', 'NaCl'],
            correctAnswer: 'H₂O',
            fact: 'Har bir suv molekulasi 2 ta vodorod (H) va 1 ta kislorod (O) atomidan iborat.',
          },
          {
            kind: 'true_false',
            icon: 'zap',
            statement: "Yorug'lik tezligi tovush tezligidan ancha katta.",
            options: ["To'g'ri", "Noto'g'ri"],
            correctAnswer: "To'g'ri",
            fact: 'Shuning uchun chaqmoqni avval ko‘ramiz, momaqaldiroq ovozini esa keyinroq eshitamiz!',
          },
          {
            kind: 'quiz',
            icon: 'globe',
            statement: 'Quyosh tizimidagi eng katta sayyora qaysi?',
            options: ['Yupiter', 'Mars', 'Saturn', 'Yer'],
            correctAnswer: 'Yupiter',
            fact: 'Yupiter gaz giganti bo‘lib, uning ichiga 1300 dan ortiq Yer sig‘ishi mumkin.',
          },
          {
            kind: 'true_false',
            icon: 'heart',
            statement: "Odam tanasidagi eng katta a'zo — bu teri.",
            options: ["To'g'ri", "Noto'g'ri"],
            correctAnswer: "To'g'ri",
            fact: 'Teri organizmni tashqi ta’sirlardan himoya qiladi va haroratni me’yorida ushlaydi.',
          },
        ],
      },
    ],
    high: [
      {
        subject: 'science',
        tier: 'high',
        topicTitle: 'Nyuton Qonunlari, Atom va Genetika',
        ruleTitle: 'Kuch, DNK va Elementlar',
        explanation:
          "Nyutonning 2-qonuniga ko'ra kuch massa va tezlanish ko'paytmasiga teng (F = m·a). Tirik organizmlarning irsiy axboroti DNK molekulasida saqlanadi.",
        formulaOrRule: 'F = m · a | Oltin = Au | Temir = Fe',
        exampleProblem: 'Massasi 4 kg jismga 3 m/s² tezlanish berish uchun qancha kuch kerak?',
        exampleSolution: 'F = 4 × 3 = 12 N (Nyuton)',
        scienceRounds: [
          {
            kind: 'quiz',
            icon: 'atom',
            statement: 'Mendeleyev jadvalida Oltin (Gold) elementining kimyoviy belgisi nima?',
            options: ['Au', 'Ag', 'Fe', 'Cu'],
            correctAnswer: 'Au',
            fact: 'Au lotincha "Aurum" (oltin) so‘zidan olingan. Ag esa kumush (Argentum).',
          },
          {
            kind: 'true_false',
            icon: 'zap',
            statement: "Elektr tokining Xalqaro birliklar tizimidagi (SI) o'lchov birligi — Amper (A).",
            options: ["To'g'ri", "Noto'g'ri"],
            correctAnswer: "To'g'ri",
            fact: 'Tok kuchi Amperda (A), kuchlanish esa Voltda (V) o‘lchanadi.',
          },
          {
            kind: 'quiz',
            icon: 'leaf',
            statement: "Hujayraning 'energiya stansiyasi' deb ataladigan organoid qaysi?",
            options: ['Mitoxondriya', 'Ribosoma', 'Vakuola', 'Yadro'],
            correctAnswer: 'Mitoxondriya',
            fact: 'Mitoxondriya hujayra uchun zarur bo‘lgan ATF energiya molekulalarini sintezlaydi.',
          },
          {
            kind: 'true_false',
            icon: 'flame',
            statement: "Atmosfera havosining eng katta qismini (taxminan 78%) kislorod tashkil qiladi.",
            options: ["To'g'ri", "Noto'g'ri"],
            correctAnswer: "Noto'g'ri",
            fact: 'Havoning 78% ini azot (N₂), taxminan 21% ini esa kislorod (O₂) tashkil qiladi!',
          },
        ],
      },
    ],
  },
  pe: {
    elementary: [
      {
        subject: 'pe',
        tier: 'elementary',
        peGameType: 'warmup_rhythm',
        topicTitle: "Ertalabki Chiniqish va Chaqqonlik",
        ruleTitle: 'Badantarbiya va harakat madaniyati',
        explanation:
          "Har bir mashg‘ulot badan qizdirish bilan boshlanadi: bosh, yelka, qo‘l va oyoq mashqlaridan so‘ng estafeta va sakrash o‘yinlari bajariladi.",
        formulaOrRule: '🏃 Isinish -> 🏃 Muvozanat -> 🏆 Estafeta',
        exampleProblem: 'Mashqlarni bajarishdan oldin nima qilishimiz kerak?',
        exampleSolution: 'Avval yengil badantarbiya qilib mushaklarni qizdiramiz!',
        peRounds: [
          {
            kind: 'warmup_rhythm',
            prompt: 'Badantarbiya bosqichlarini tartib bilan bajar!',
            options: ['Bajarildi!'],
            correctAnswer: 'Bajarildi!',
            fact: 'To‘g‘ri qizdirilgan mushaklar bilan yugurish va sakrash oson va xavfsiz bo‘ladi.',
            teacherHint: 'Avval bosh va yelka, keyin gavda, oxirida oyoqlarni qizdir!',
            warmupData: {
              mode: 'sequence',
              poses: [
                { id: 'e1', emoji: '🙆', label: 'Bosh va yelka mashqi', countCue: '1-2' },
                { id: 'e2', emoji: '🏃', label: 'Gavda egilishi', countCue: '3-4' },
                { id: 'e3', emoji: '🏃', label: 'O‘tirib-turish', countCue: '5-6' },
              ],
            },
          },
          {
            kind: 'relay_race',
            prompt: 'Estafeta tayoqchasi bilan marraga tez yugur!',
            options: ['Marraga yetdim!'],
            correctAnswer: 'Marraga yetdim!',
            fact: 'Estafeta jamoaviy birdamlik va tezkorlikni oshiradi.',
            teacherHint: 'Chap va o‘ng oyoq tugmalarini tez-tez bosing!',
            relayData: {
              mode: 'baton_pass',
              runnerEmoji: '🏃',
              itemEmoji: '🚩',
              itemLabel: 'Estafeta tayoqchasi',
              targetSteps: 6,
            },
          },
          {
            kind: 'jump_power',
            prompt: 'Kuch shkalasini yashil zonada ushlab uzunlikka sakra!',
            options: ['Uzoqqa sakradim!'],
            correctAnswer: 'Uzoqqa sakradim!',
            fact: 'Sakrash oyoq kuchini va chaqqonlikni rivojlantiradi.',
            teacherHint: 'Yashil zonaga kelganda «SAKRA!» tugmasini bosing!',
            jumpData: {
              mode: 'power_meter',
              sweetMin: 40,
              sweetMax: 78,
              goalLabel: 'Qum maydonchasi',
              athleteEmoji: '🏃',
            },
          },
        ],
      },
      ...PE_GRADE_1_LESSONS,
    ],
    middle: [
      {
        subject: 'pe',
        tier: 'middle',
        peGameType: 'relay_race',
        topicTitle: 'Yengil Atletika, Muvozanat va Sport O‘yinlari',
        ruleTitle: 'Tezkorlik, chidamlilik va aniqlik',
        explanation:
          "5–8-sinflarda qisqa masofaga start texnikasi, estafeta uzatish zonasi, muvozanat va basketbol savatiga aniq tashlash ko‘nikmalari takomillashtiriladi.",
        formulaOrRule: '💥 Tez start · 🏀 Aniq tashlash · 🎯 Muvozanat',
        exampleProblem: 'Basketbol to‘pini savatga otishda qanday trayektoriya samarali?',
        exampleSolution: 'Yuqoriga yo‘naltirilgan yumshoq yoy trayektoriyasi!',
        peRounds: [
          {
            kind: 'relay_race',
            prompt: 'Mokisimon yugurishda 7 qadamda marraga yetib kel!',
            options: ['Marraga yetdim!'],
            correctAnswer: 'Marraga yetdim!',
            fact: 'Mokisimon yugurish start tezkorligi va burilish texnikasini o‘lchaydi.',
            teacherHint: 'Chap va o‘ng tugmalarni navbatma-navbat tez bos!',
            relayData: {
              mode: 'shuttle_run',
              runnerEmoji: '🏃',
              itemEmoji: '🏁',
              itemLabel: 'Finish chizig‘i',
              targetSteps: 7,
            },
          },
          {
            kind: 'ball_throw',
            prompt: 'Mo‘ljal markazga kelganda basketbol to‘pini savatga tashla!',
            options: ['Savatga tushdi!'],
            correctAnswer: 'Savatga tushdi!',
            fact: 'To‘pni bilak harakati bilan yoy shaklida tashlash aniqlikni oshiradi.',
            teacherHint: 'Yashil markazda «OTISH!» tugmasini bos!',
            throwData: {
              mode: 'aim_timing',
              targetLabel: 'Basketbol savati',
              targetEmoji: '🏀',
              ballEmoji: '🏀',
            },
          },
          {
            kind: 'gymnastics_balance',
            prompt: 'Gimnastika muvozanat ko‘rsatkichini yashil zonada ushla!',
            options: ['Muvozanat saqlandi!'],
            correctAnswer: 'Muvozanat saqlandi!',
            fact: 'Muvozanat mashqlari tana koordinatsiyasini kuchaytiradi.',
            teacherHint: 'Chap va O‘ng tugmalar bilan strelkani markazda tut!',
            gymData: {
              mode: 'beam_hold',
              targetBalanceTicks: 7,
              poseLabel: 'Sport muvozanati',
            },
          },
        ],
      },
    ],
    high: [
      {
        subject: 'pe',
        tier: 'high',
        peGameType: 'jump_power',
        topicTitle: 'Atletika, Taktika va Jismoniy Tayyorgarlik',
        ruleTitle: 'Kuch, reaksiya va strategiya',
        explanation:
          "Yuqori sinflarda tezkor reaksiya, portlovchi sakrash kuchi, sport o‘yinlari taktikasi hamda intellektual shashka fikrlashi uyg‘unlashtiriladi.",
        formulaOrRule: '💥 Reaksiya · 💥 Portlovchi kuch · 🎯 Taktika',
        exampleProblem: 'Sakrash natijasini yaxshilash uchun qaysi omillar muhim?',
        exampleSolution: 'Oyoq itarilish kuchi, qo‘l siltash tezligi va to‘g‘ri burchak!',
        peRounds: [
          {
            kind: 'jump_power',
            prompt: 'Portlovchi kuch: ko‘rsatkichni yashil pik zonasida to‘xtatib rekord sakra!',
            options: ['Rekord sakrash!'],
            correctAnswer: 'Rekord sakrash!',
            fact: '45 daraja atrofidagi uchish burchagi uzunlikka sakrashda eng uzoq masofani beradi.',
            teacherHint: 'Yashil pik zonani nishonga oling!',
            jumpData: {
              mode: 'power_meter',
              sweetMin: 46,
              sweetMax: 74,
              goalLabel: 'Chempionlik marrasi',
              athleteEmoji: '🏆',
            },
          },
          {
            kind: 'ball_throw',
            prompt: 'Nishonga aniq zarba ber!',
            options: ['Nishonga tegdi!'],
            correctAnswer: 'Nishonga tegdi!',
            fact: 'Sportda diqqatni jamlash va nafasni boshqarish aniqlik garovidir.',
            teacherHint: 'Nishon markazga kelganda bos!',
            throwData: {
              mode: 'aim_timing',
              targetLabel: 'Sport nishoni',
              targetEmoji: '🎯',
              ballEmoji: '🏀',
            },
          },
          {
            kind: 'checkers_intro',
            prompt: 'Taktik kombinatsiya: raqib donasi ustidan sakrab urib ol!',
            options: ['Dona urib olindi!'],
            correctAnswer: 'Dona urib olindi!',
            fact: 'Aqliy sport va jismoniy tarbiya birgalikda mukammal sportchini shakllantiradi.',
            teacherHint: 'Raqib donasi ortidagi bo‘sh qora katakni tanla!',
            checkersData: {
              mode: 'capture_jump',
              playerPos: { row: 2, col: 1 },
              enemyPos: { row: 1, col: 2 },
              targetSquares: [{ row: 0, col: 3 }],
            },
          },
        ],
      },
    ],
  },
  ...EXTRA_SUBJECT_LESSONS,
  ona_tili: {
    elementary: [...ONA_TILI_GRADE_2_LESSONS, ...EXTRA_SUBJECT_LESSONS.ona_tili.elementary],
    middle: [...EXTRA_SUBJECT_LESSONS.ona_tili.middle],
    high: [...EXTRA_SUBJECT_LESSONS.ona_tili.high],
  },
  oqish: {
    elementary: [
      ...OQISH_GRADE_2_LESSONS,
      {
        subject: 'oqish',
        tier: 'elementary',
        oqishGameType: 'comprehension',
        topicTitle: "Ifodali O'qish, Maqol va Hikoyalar",
        ruleTitle: 'Matn mazmuni va asosiy g‘oya',
        explanation:
          "Boshlang'ich sinfda hikoya, ertak va she'rlarni ifodali o'qib, bosh qahramonlarning xatti-harakatidan to'g'ri xulosa chiqaramiz.",
        formulaOrRule: 'O‘qish -> Tushunish -> Xulosa va Odob',
        exampleProblem: '«Kitob — bilim bulog‘i» hikmati nimani anglatadi?',
        exampleSolution: 'Ko‘p kitob o‘qigan inson bilimli va dono bo‘ladi.',
        oqishRounds: [
          {
            kind: 'proverb_match',
            prompt: 'Maqolni to‘g‘ri yakunlang:',
            fact: 'Kitob — insonning eng sadoqatli do‘sti va bilim manbai.',
            proverbData: {
              firstHalf: 'Kitob — bilim ...',
              options: ['bulog‘i.', 'toshidir.', 'soyasi.', 'eshigi.'],
              correctHalf: 'bulog‘i.',
            },
          },
          {
            kind: 'comprehension',
            prompt: 'Matnni o‘qib savolga javob bering:',
            fact: 'Tabiatga g‘amxo‘rlik qilish har bir o‘quvchining burchidir.',
            comprehensionData: {
              passage:
                'Bahorda sinfdoshlar maktab hovlisiga 10 tup mevali ko‘chat ekishdi va har kuni navbat bilan sug‘orishdi.',
              question: 'Bolalar ko‘chatlarni nima uchun sug‘orishdi?',
              options: [
                'Daraxtlar ko‘karib, soya va meva berishi uchun',
                'Yo‘lakni ho‘llash uchun',
                'Qor eritish uchun',
                'Darsdan chiqish uchun',
              ],
              correctAnswer: 'Daraxtlar ko‘karib, soya va meva berishi uchun',
            },
          },
          {
            kind: 'poem_rhyme',
            prompt: 'She’rga mos qofiyadosh so‘zni tanlang:',
            fact: '«kuladi» va «to‘ladi» so‘zlari misralarni ohangdor qiladi.',
            poemData: {
              stanzaLines: [
                'Yurtim uzra tong otib kuladi,',
                'Qalbimiz quvonchga ___.',
              ],
              options: ['to‘ladi', 'qoladi', 'ketadi', 'tugaydi'],
              correctWord: 'to‘ladi',
            },
          },
          {
            kind: 'riddle_chest',
            prompt: 'Xalq topishmog‘ini toping:',
            fact: 'Qalam — oq qog‘ozga iz qoldirib yozish va chizish vositasi.',
            riddleData: {
              riddleLines: ['O‘zi kichik, izi chiziq,', 'Oq dalada yurar qiziq.'],
              options: [
                { label: 'Qalam', emoji: '✏️' },
                { label: 'Olma', emoji: '🍎' },
                { label: 'Koptok', emoji: '⚽' },
                { label: 'Soat', emoji: '⏰' },
              ],
              correctLabel: 'Qalam',
            },
          },
        ],
      },
    ],
    middle: [],
    high: [],
  },
  rus_tili: {
    elementary: [
      ...RUS_TILI_GRADE_2_LESSONS,
      {
        subject: 'rus_tili',
        tier: 'elementary',
        rusTiliGameType: 'dialogue_pair',
        topicTitle: 'Повседневный русский язык (Kundalik muloqot)',
        ruleTitle: 'Salomlashish, fasllar va maktab so‘zlari',
        explanation:
          '3–4-sinflarda rus tilida kundalik suhbat, fasllar (Весна, Лето, Осень, Зима) va maktab haqida qisqa gaplar tuzishni mashq qilamiz.',
        speakText: 'Доброе утро! Я люблю читать книги.',
        formulaOrRule: 'Доброе утро = Xayrli tong | Я учусь в школе = Men maktabda o‘qiyman',
        exampleProblem: '«Xayrli tong!» ruscha qanday aytiladi?',
        exampleSolution: 'Доброе утро!',
        rusTiliRounds: [
          {
            kind: 'dialogue_pair',
            prompt: 'Kundalik iboralarni juftlang:',
            speakRu: 'Доброе утро! Спасибо! Пожалуйста!',
            fact: '«Пожалуйста» — «Marhamat / Arzimaydi» degani.',
            dialogueData: {
              mode: 'pair',
              pairs: [
                { ru: 'Доброе утро!', uz: 'Xayrli tong!' },
                { ru: 'Спасибо!', uz: 'Rahmat!' },
                { ru: 'Пожалуйста!', uz: 'Marhamat!' },
                { ru: 'Спокойной ночи!', uz: 'Xayrli tun!' },
              ],
            },
          },
          {
            kind: 'color_animal_play',
            prompt: 'Fasllarni ruscha nomlari bilan juftlang:',
            speakRu: 'Весна, Лето, Осень, Зима',
            fact: 'Весна — bahor, Лето — yoz, Осень — kuz, Зима — qish.',
            colorAnimalData: {
              mode: 'match',
              pairs: [
                { ru: 'Весна', uz: 'Bahor', emoji: '🌸' },
                { ru: 'Лето', uz: 'Yoz', emoji: '☀️' },
                { ru: 'Осень', uz: 'Kuz', emoji: '🍂' },
                { ru: 'Зима', uz: 'Qish', emoji: '❄️' },
              ],
            },
          },
          {
            kind: 'count_numbers',
            prompt: 'Yulduzchalarni sanab ruscha sonni tanlang:',
            speakRu: 'Шесть',
            fact: '6 — Шесть (Shest).',
            countData: {
              emoji: '🌟',
              count: 6,
              itemLabelUz: 'yulduzcha',
              options: [
                { ru: 'Пять', num: 5 },
                { ru: 'Шесть', num: 6 },
                { ru: 'Семь', num: 7 },
                { ru: 'Восемь', num: 8 },
              ],
              correctRu: 'Шесть',
            },
          },
          {
            kind: 'dialogue_pair',
            prompt: 'Savolga to‘g‘ri javob bering: «Где ты учишься?» (Qayerda o‘qiysan?)',
            speakRu: 'Я учусь в школе.',
            fact: '«Я учусь в школе» — «Men maktabda o‘qiyman».',
            dialogueData: {
              mode: 'reply',
              incomingRu: 'Где ты учишься?',
              incomingUz: 'Qayerda o‘qiysan?',
              options: [
                { ru: 'Я учусь в школе.', uz: 'Men maktabda o‘qiyman.' },
                { ru: 'Это красный мяч.', uz: 'Bu qizil koptok.' },
                { ru: 'Спокойной ночи!', uz: 'Xayrli tun!' },
                { ru: 'У меня есть кот.', uz: 'Mening mushugim bor.' },
              ],
              correctRu: 'Я учусь в школе.',
            },
          },
        ],
      },
    ],
    middle: [
      {
        subject: 'rus_tili',
        tier: 'middle',
        rusTiliGameType: 'dialogue_pair',
        topicTitle: 'Грамматика и диалоги (Ot jinslari va muloqot)',
        ruleTitle: 'Мужской, женский va средний род',
        explanation:
          "5–8-sinflarda rus tilida otlarning jinsi (он — мой, она — моя, оно — моё) va kundalik muloqot iboralari o'rganiladi.",
        speakText: 'Мой друг, моя школа, моё окно.',
        formulaOrRule: 'мой (м.р.) · моя (ж.р.) · моё (ср.р.)',
        exampleProblem: '«Mening maktabim» ruscha qanday bo‘ladi?',
        exampleSolution: 'Моя школа (школа — женский род).',
        rusTiliRounds: [
          {
            kind: 'dialogue_pair',
            prompt: 'So‘z birikmalarini tarjimasi bilan juftlang:',
            speakRu: 'Мой город, моя страна, моё письмо',
            fact: '«Город» (м.р.) -> мой, «Страна» (ж.р.) -> моя, «Письмо» (ср.р.) -> моё.',
            dialogueData: {
              mode: 'pair',
              pairs: [
                { ru: 'Мой город', uz: 'Mening shahrim' },
                { ru: 'Моя страна', uz: 'Mening mamlakatim' },
                { ru: 'Моё письмо', uz: 'Mening xatim' },
                { ru: 'Наши друзья', uz: 'Bizning do‘stlarimiz' },
              ],
            },
          },
          {
            kind: 'dialogue_pair',
            prompt: '«Какой твой любимый предмет?» savoliga mos javobni tanlang:',
            speakRu: 'Мой любимый предмет — математика.',
            fact: '«Любимый предмет» — «Sevimli fan».',
            dialogueData: {
              mode: 'reply',
              incomingRu: 'Какой твой любимый предмет?',
              incomingUz: 'Sevimli faning qaysi?',
              options: [
                { ru: 'Мой любимый предмет — математика.', uz: 'Mening sevimli fanim — matematika.' },
                { ru: 'Сегодня солнечная погода.', uz: 'Bugun quyoshli ob-havo.' },
                { ru: 'Я живу в Ташкенте.', uz: 'Men Toshkentda yashayman.' },
                { ru: 'До завтра!', uz: 'Ertagacha!' },
              ],
              correctRu: 'Мой любимый предмет — математика.',
            },
          },
          {
            kind: 'picture_word_match',
            prompt: 'Maktab va fan atamalarini juftlang:',
            speakRu: 'Библиотека, Учитель, Урок, Знание',
            fact: 'Знание — bilim, Библиотека — kutubxona.',
            familyData: {
              pairs: [
                { ru: 'Библиотека', uz: 'Kutubxona', emoji: '🏛️' },
                { ru: 'Учитель', uz: 'O‘qituvchi', emoji: '👨‍🏫' },
                { ru: 'Урок', uz: 'Dars', emoji: '📝' },
                { ru: 'Знание', uz: 'Bilim', emoji: '💡' },
              ],
            },
          },
          {
            kind: 'dialogue_pair',
            prompt: '«Откуда ты приехал?» savoliga mos javob:',
            speakRu: 'Я из Узбекистана.',
            fact: '«Я из Узбекистана» — «Men O‘zbekistondanman».',
            dialogueData: {
              mode: 'reply',
              incomingRu: 'Откуда ты?',
              incomingUz: 'Qayerdansan?',
              options: [
                { ru: 'Я из Узбекистана.', uz: 'Men O‘zbekistondanman.' },
                { ru: 'Это зелёное дерево.', uz: 'Bu yashil daraxt.' },
                { ru: 'Один, два, три.', uz: 'Bir, ikki, uch.' },
                { ru: 'Спасибо за помощь!', uz: 'Yordam uchun rahmat!' },
              ],
              correctRu: 'Я из Узбекистана.',
            },
          },
        ],
      },
    ],
    high: [
      {
        subject: 'rus_tili',
        tier: 'high',
        rusTiliGameType: 'dialogue_pair',
        topicTitle: 'Культура речи и стилистика (Nutq madaniyati)',
        ruleTitle: 'Akademik va rasmiy muloqot uslubi',
        explanation:
          "9–11-sinflarda rus tilida rasmiy-ishbilarmonlik iboralari, murakkab gaplar va ma'naviy-madaniy atamalar mukammallashtiriladi.",
        speakText: 'Образование открывает путь к успеху и науке.',
        formulaOrRule: 'Успех (Muvaffaqiyat) · Наука (Fan) · Будущее (Kelajak)',
        exampleProblem: '«Ilm muvaffaqiyatga yo‘l ochadi» ruscha qanday bo‘ladi?',
        exampleSolution: 'Знание открывает путь к успеху.',
        rusTiliRounds: [
          {
            kind: 'dialogue_pair',
            prompt: 'Akademik va madaniy atamalarni juftlang:',
            speakRu: 'Образование, Искусство, Достижение, Успех',
            fact: 'Образование — ta’lim, Искусство — san’at, Достижение — yutuq, Успех — muvaffaqiyat.',
            dialogueData: {
              mode: 'pair',
              pairs: [
                { ru: 'Образование', uz: 'Ta’lim' },
                { ru: 'Искусство', uz: 'San’at' },
                { ru: 'Достижение', uz: 'Yutuq' },
                { ru: 'Успех', uz: 'Muvaffaqiyat' },
              ],
            },
          },
          {
            kind: 'dialogue_pair',
            prompt: 'Rasmiy minnatdorchilik va murojaat javobini tanlang:',
            speakRu: 'Благодарю вас за внимание!',
            fact: '«Благодарю вас за внимание!» — rasmiy chiqishlar yakunida aytiladigan hurmat iborasi.',
            dialogueData: {
              mode: 'reply',
              incomingRu: 'Вы отлично выступили с проектом!',
              incomingUz: 'Loyihani a’lo darajada taqdim etdingiz!',
              options: [
                { ru: 'Благодарю вас за внимание и поддержку!', uz: 'E’tiboringiz va qo‘llab-quvvatlashingiz uchun tashakkur!' },
                { ru: 'У меня есть красный карандаш.', uz: 'Menda qizil qalam bor.' },
                { ru: 'Сегодня зима.', uz: 'Bugun qish.' },
                { ru: 'Привет, друг!', uz: 'Salom, do‘st!' },
              ],
              correctRu: 'Благодарю вас за внимание и поддержку!',
            },
          },
          {
            kind: 'picture_word_match',
            prompt: 'Kasblar va kelajak tushunchalarini juftlang:',
            speakRu: 'Профессия, Исследование, Технология, Будущее',
            fact: 'Исследование — tadqiqot, Будущее — kelajak.',
            familyData: {
              pairs: [
                { ru: 'Профессия', uz: 'Kasb', emoji: '💼' },
                { ru: 'Исследование', uz: 'Tadqiqot', emoji: '🔬' },
                { ru: 'Технология', uz: 'Texnologiya', emoji: '💻' },
                { ru: 'Будущее', uz: 'Kelajak', emoji: '🚀' },
              ],
            },
          },
          {
            kind: 'dialogue_pair',
            prompt: '«Какие цели вы ставите на будущее?» savoliga mantiqiy javob:',
            speakRu: 'Я хочу стать программистом и приносить пользу обществу.',
            fact: '«Приносить пользу обществу» — «Jamiyatga foyda keltirish».',
            dialogueData: {
              mode: 'reply',
              incomingRu: 'Какие цели вы ставите на будущее?',
              incomingUz: 'Kelajakda qanday maqsadlaringiz bor?',
              options: [
                { ru: 'Я хочу освоить науку и приносить пользу стране.', uz: 'Ilm egallab, yurtga foyda keltirmoqchiman.' },
                { ru: 'Моя тетрадь на столе.', uz: 'Daftarim stol ustida.' },
                { ru: 'В саду растут яблоки.', uz: 'Bog‘da olmalar o‘sadi.' },
                { ru: 'Спокойной ночи!', uz: 'Xayrli tun!' },
              ],
              correctRu: 'Я хочу освоить науку и приносить пользу стране.',
            },
          },
        ],
      },
    ],
  },
  art: {
    elementary: [...ART_GRADE_1_LESSONS, ...EXTRA_SUBJECT_LESSONS.art.elementary],
    middle: [...EXTRA_SUBJECT_LESSONS.art.middle],
    high: [...EXTRA_SUBJECT_LESSONS.art.high],
  },
};

const GRADE_SPECIFIC_LESSONS: Partial<Record<SubjectId, LessonPlan[]>> = {
  math: [...MATH_GRADE_1_LESSONS],
};

export function getLessonForPlayer(
  subject: SubjectId,
  playerGrade: number,
  completionCount: number
): LessonPlan {
  // 1. Collect all exact grade-specific lessons for this subject (from LESSONS tiers + GRADE_SPECIFIC_LESSONS)
  const subjectTiers = LESSONS[subject];
  const allSubjectLessons: LessonPlan[] = [
    ...(GRADE_SPECIFIC_LESSONS[subject] || []),
    ...subjectTiers.elementary,
    ...subjectTiers.middle,
    ...subjectTiers.high,
  ];
  const gradePool = allSubjectLessons.filter((lesson) => lesson.grade === playerGrade);
  if (gradePool.length > 0) {
    const index = completionCount % gradePool.length;
    return gradePool[index];
  }

  // 2. Fallback to difficulty tier (elementary / middle / high) for grades without grade-specific lessons
  const tier = getDifficultyTier(playerGrade);
  const tierList = subjectTiers[tier];
  const generalTierList = tierList.filter((lesson) => lesson.grade === undefined);
  const pool =
    generalTierList.length > 0
      ? generalTierList
      : tierList.length > 0
      ? tierList
      : subjectTiers.elementary;
  const index = completionCount % pool.length;
  return pool[index];
}

export function getAllLessonsBySubject(subject: SubjectId): LessonPlan[] {
  const subjectTiers = LESSONS[subject];
  const combined: LessonPlan[] = [
    ...(GRADE_SPECIFIC_LESSONS[subject] || []),
    ...subjectTiers.elementary,
    ...subjectTiers.middle,
    ...subjectTiers.high,
  ];

  // Sort: exact grade-specific lessons (e.g., grade 1) first in curriculum order,
  // then general elementary (2-4), middle (5-8), high (9-11)
  const tierWeight: Record<DifficultyTier, number> = {
    elementary: 1,
    middle: 2,
    high: 3,
  };

  return combined.sort((a, b) => {
    const aHasGrade = a.grade !== undefined;
    const bHasGrade = b.grade !== undefined;
    if (aHasGrade && !bHasGrade) return -1;
    if (!aHasGrade && bHasGrade) return 1;
    if (aHasGrade && bHasGrade && a.grade !== b.grade) {
      return (a.grade || 0) - (b.grade || 0);
    }
    return tierWeight[a.tier] - tierWeight[b.tier];
  });
}

