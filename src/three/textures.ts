import * as THREE from 'three';
import { LeaderboardRow } from '../types';

export function createCheckerboardFloorTexture(
  maxAnisotropy: number,
  lightHex = '#F8FAFC',
  darkHex = '#CBD5E1'
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const tile = size / 4;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const isLight = (x + y) % 2 === 0;
      ctx.fillStyle = isLight ? lightHex : darkHex;
      ctx.fillRect(x * tile, y * tile, tile, tile);

      // Subtle grout seam
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.32)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x * tile + 1.5, y * tile + 1.5, tile - 3, tile - 3);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 7.5);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

const EMOJI_FALLBACK = '"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"';

export type SignboardIconKind = 'lift' | 'schedule' | 'trophy' | 'sport' | 'exit';

function drawSignboardVectorIcon(
  ctx: CanvasRenderingContext2D,
  kind: SignboardIconKind,
  cx: number,
  cy: number,
  accentColor: string
): void {
  ctx.save();
  ctx.fillStyle = accentColor;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'lift') {
    ctx.strokeRect(cx - 26, cy - 28, 52, 56);
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 6);
    ctx.lineTo(cx - 10, cy - 14);
    ctx.lineTo(cx - 18, cy - 6);
    ctx.moveTo(cx - 10, cy - 14);
    ctx.lineTo(cx - 2, cy - 6);
    ctx.moveTo(cx + 10, cy - 14);
    ctx.lineTo(cx + 10, cy + 6);
    ctx.lineTo(cx + 2, cy - 2);
    ctx.moveTo(cx + 10, cy + 6);
    ctx.lineTo(cx + 18, cy - 2);
    ctx.stroke();
  } else if (kind === 'schedule') {
    ctx.strokeRect(cx - 26, cy - 22, 52, 48);
    ctx.fillRect(cx - 26, cy - 22, 52, 14);
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 30);
    ctx.lineTo(cx - 14, cy - 16);
    ctx.moveTo(cx + 14, cy - 30);
    ctx.lineTo(cx + 14, cy - 16);
    ctx.stroke();
    ctx.fillRect(cx - 16, cy + 2, 10, 8);
    ctx.fillRect(cx + 6, cy + 2, 10, 8);
  } else if (kind === 'trophy') {
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 22);
    ctx.lineTo(cx + 18, cy - 22);
    ctx.lineTo(cx + 12, cy + 4);
    ctx.lineTo(cx - 12, cy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 5, cy + 4, 10, 14);
    ctx.fillRect(cx - 16, cy + 18, 32, 8);
  } else if (kind === 'sport') {
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 10);
    ctx.lineTo(cx - 2, cy - 8);
    ctx.lineTo(cx + 10, cy + 2);
    ctx.lineTo(cx + 18, cy - 12);
    ctx.stroke();
  } else if (kind === 'exit') {
    ctx.strokeRect(cx - 24, cy - 26, 30, 52);
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy);
    ctx.lineTo(cx + 26, cy);
    ctx.lineTo(cx + 16, cy - 10);
    ctx.moveTo(cx + 26, cy);
    ctx.lineTo(cx + 16, cy + 10);
    ctx.stroke();
  }
  ctx.restore();
}

export function createSignboardTexture(
  title: string,
  subtitle: string,
  accentColor: string,
  maxAnisotropy: number,
  iconKind?: SignboardIconKind
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Rounded plaque body
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 1024, 256);

  // Colored top & bottom border accent
  ctx.fillStyle = accentColor;
  ctx.fillRect(14, 14, 996, 228);

  // Crisp inner card
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(28, 28, 968, 200);

  // Left color block bar
  ctx.fillStyle = accentColor;
  ctx.fillRect(28, 28, 36, 200);

  if (iconKind) {
    drawSignboardVectorIcon(ctx, iconKind, 126, 128, accentColor);
  }

  const textCenterX = iconKind ? 564 : 528;
  const maxTextW = iconKind ? 780 : 880;

  // Title text
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 62px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, textCenterX, 104, maxTextW);

  // Subtitle text
  ctx.fillStyle = accentColor;
  ctx.font = `700 32px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.fillText(subtitle, textCenterX, 178, maxTextW);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createElevatorLedTexture(
  floor: number,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0B1220';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 120);

  // Glowing floor indicators (1 · 2 · 3)
  [1, 2, 3].forEach((f, idx) => {
    const cx = 116 + idx * 140;
    const isActive = f === floor;

    ctx.beginPath();
    ctx.arc(cx, 64, 38, 0, Math.PI * 2);
    ctx.fillStyle = isActive ? accentColor : '#1E293B';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = isActive ? '#FEF08A' : '#334155';
    ctx.stroke();

    ctx.fillStyle = isActive ? '#FFFFFF' : '#64748B';
    ctx.font = `800 44px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${f}`, cx, 66);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createChalkboardTexture(
  formula: string,
  label: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1E4635';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle chalk smudge texture
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 256, 15 + Math.random() * 35, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#E2F5EA';
  ctx.font = `700 38px "JetBrains Mono", monospace, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(formula, 256, 106, 460);

  ctx.fillStyle = '#FDE68A';
  ctx.font = `600 26px "Plus Jakarta Sans", sans-serif, ${EMOJI_FALLBACK}`;
  ctx.fillText(label, 256, 176, 460);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createAwningTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const stripes = 8;
  const stripeWidth = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#F59E0B' : '#FFFBEB';
    ctx.fillRect(i * stripeWidth, 0, stripeWidth, 256);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createHallMedallionTexture(
  maxAnisotropy: number,
  bgHex = '#EFF6FF',
  ringHex = '#3B82F6',
  subLabel = '1-QAVAT • ASOSIY'
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Outer ring
  ctx.beginPath();
  ctx.arc(256, 256, 240, 0, Math.PI * 2);
  ctx.fillStyle = bgHex;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = ringHex;
  ctx.stroke();

  // Inner ring
  ctx.beginPath();
  ctx.arc(256, 256, 188, 0, Math.PI * 2);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Center text
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 38px Outfit, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BILIMLAR MAKTABI', 256, 224, 320);

  ctx.fillStyle = ringHex;
  ctx.font = `800 34px Outfit, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.fillText(subLabel, 256, 286, 320);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export interface ScheduleBoardRow {
  num: string;
  label: string;
  floor: string;
  color: string;
  bg: string;
}

const DEFAULT_SCHEDULE_ROWS: ScheduleBoardRow[] = [
  { num: '1-soat', label: 'Alifbe (1-sinf)', floor: '1-qavat', color: '#E11D48', bg: '#FFF1F2' },
  { num: '2-soat', label: 'Matematika', floor: '1-qavat', color: '#2563EB', bg: '#EFF6FF' },
  { num: '3-soat', label: 'Ingliz tili', floor: '2-qavat', color: '#16A34A', bg: '#F0FDF4' },
  { num: '4-soat', label: 'Informatika', floor: '3-qavat', color: '#7C3AED', bg: '#F5F3FF' },
  { num: '5-soat', label: 'Tabiiy fanlar', floor: '3-qavat', color: '#EA580C', bg: '#FFF7ED' },
];

export function createScheduleBoardTexture(
  maxAnisotropy: number,
  customRows?: ScheduleBoardRow[]
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;

  // Clean cork/ivory school display backing
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 1024, 680);

  // Inner subtle border
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 644);

  // Header band
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(28, 28, 968, 86);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 40px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BUGUNGI DARS JADVALI', 512, 72);

  const rows = customRows && customRows.length > 0 ? customRows : DEFAULT_SCHEDULE_ROWS;
  const startY = 128;
  const availH = 522;
  const pitch = Math.min(98, Math.floor(availH / rows.length));
  const rowH = Math.max(36, pitch - 7);
  const compact = rows.length > 6;
  const numFontSize = compact ? 20 : 28;
  const labelFontSize = compact ? 24 : 34;
  const floorFontSize = compact ? 21 : 26;

  rows.forEach((row, idx) => {
    const y = startY + idx * pitch;
    const midY = y + rowH / 2 + 1;
    ctx.fillStyle = row.bg;
    ctx.fillRect(46, y, 932, rowH);

    ctx.fillStyle = row.color;
    ctx.fillRect(46, y, 20, rowH);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(46, y, 932, rowH);

    const badgeH = Math.max(26, rowH - 12);
    const badgeY = y + (rowH - badgeH) / 2;
    ctx.fillStyle = row.color;
    ctx.fillRect(84, badgeY, 140, badgeH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${numFontSize}px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.num, 154, midY);

    ctx.fillStyle = '#0F172A';
    ctx.font = `800 ${labelFontSize}px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'left';
    ctx.fillText(row.label, 250, midY, 520);

    ctx.fillStyle = '#0D9488';
    ctx.font = `700 ${floorFontSize}px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'right';
    ctx.fillText(row.floor, 944, midY);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createWallPosterTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  bgHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 340);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 320);

  ctx.fillStyle = accentHex;
  ctx.fillRect(28, 28, 456, 72);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 32px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 65, 420);

  ctx.fillStyle = '#1E293B';
  ctx.font = `700 26px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.fillText(subtitle, 256, 200, 420);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function drawLeaderboardBoardCanvas(
  canvas: HTMLCanvasElement,
  entries: LeaderboardRow[]
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;

  // Warm parchment / ivory honor board background
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(0, 0, W, H);

  // Golden double border
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, W - 24, H - 24);

  ctx.strokeStyle = '#FCD34D';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Header band
  const headerGrad = ctx.createLinearGradient(32, 32, W - 32, 132);
  headerGrad.addColorStop(0, '#B45309');
  headerGrad.addColorStop(0.5, '#D97706');
  headerGrad.addColorStop(1, '#B45309');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(32, 32, W - 64, 98);

  // Vector trophy emblem on header left
  drawSignboardVectorIcon(ctx, 'trophy', 96, 80, '#FEF08A');

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 42px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ENG FAOL O‘QUVCHILAR', W / 2 + 18, 82, W - 160);

  const top5 = entries.slice(0, 5);
  const medalColors = ['#F59E0B', '#94A3B8', '#D97706'];

  if (top5.length === 0) {
    ctx.fillStyle = '#64748B';
    ctx.font = `700 30px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.fillText('Ma’lumotlar yuklanmoqda...', W / 2, H / 2);
    return;
  }

  top5.forEach((row, idx) => {
    const y = 150 + idx * 98;
    const isPlayer = row.isPlayer;

    ctx.fillStyle = isPlayer ? '#FEF08A' : idx === 0 ? '#FEF3C7' : '#FFFFFF';
    ctx.fillRect(46, y, W - 92, 82);

    ctx.strokeStyle = isPlayer ? '#D97706' : '#E2E8F0';
    ctx.lineWidth = isPlayer ? 5 : 3;
    ctx.strokeRect(46, y, W - 92, 82);

    // Left accent stripe
    ctx.fillStyle = isPlayer ? '#D97706' : row.accentColor;
    ctx.fillRect(46, y, 16, 82);

    // Vector Medal or Rank badge
    if (idx < 3) {
      ctx.beginPath();
      ctx.arc(102, y + 41, 22, 0, Math.PI * 2);
      ctx.fillStyle = medalColors[idx];
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 24px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${idx + 1}`, 102, y + 42);
    } else {
      ctx.fillStyle = isPlayer ? '#92400E' : '#0F172A';
      ctx.font = `800 30px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${idx + 1}.`, 102, y + 42);
    }

    // Name + level title
    ctx.fillStyle = isPlayer ? '#78350F' : '#0F172A';
    ctx.font = `800 32px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'left';
    ctx.fillText(row.name, 148, y + 32, 520);

    ctx.fillStyle = isPlayer ? '#B45309' : '#64748B';
    ctx.font = `700 22px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.fillText(`${row.level}-daraja · ${row.levelTitle}`, 148, y + 62, 540);

    // XP Pill on right
    ctx.fillStyle = isPlayer ? '#D97706' : '#0F172A';
    ctx.fillRect(W - 246, y + 15, 178, 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 28px "JetBrains Mono", monospace, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${row.xp} XP`, W - 157, y + 42, 164);
  });
}

export function createLeaderboardBoardTexture(
  entries: LeaderboardRow[],
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 680;
  drawLeaderboardBoardCanvas(canvas, entries);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}


