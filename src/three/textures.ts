import * as THREE from 'three';
import { LeaderboardRow } from '../types';
import type { WallPosterInfo } from '../data/wallPosters';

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

export type SignboardIconKind = 'lift' | 'schedule' | 'trophy' | 'sport' | 'exit' | 'library';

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
  } else if (kind === 'library') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx - 26, cy - 22);
    ctx.lineTo(cx - 26, cy + 18);
    ctx.lineTo(cx, cy + 24);
    ctx.lineTo(cx + 26, cy + 18);
    ctx.lineTo(cx + 26, cy - 22);
    ctx.closePath();
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx, cy + 24);
    ctx.stroke();
  }
  ctx.restore();
}

export function createSignboardTexture(
  title: string,
  subtitle?: string,
  accentColor = '#2563EB',
  maxAnisotropy = 1,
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
    drawSignboardVectorIcon(ctx, iconKind, 126, canvas.height / 2, accentColor);
  }

  const cleanSubtitle = subtitle?.trim() ?? '';
  const textCenterX = iconKind ? 576 : 530;
  const maxTextW = iconKind ? 780 : 880;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (!cleanSubtitle) {
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 68px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.fillText(title, textCenterX, canvas.height / 2, maxTextW);
  } else {
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 62px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.fillText(title, textCenterX, 104, maxTextW);

    ctx.fillStyle = accentColor;
    ctx.font = `700 32px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.fillText(cleanSubtitle, textCenterX, 178, maxTextW);
  }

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

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawGirihCorner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-10, -10, 20, 20);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();
}

const portraitImageCache = new Map<string, HTMLImageElement>();

function loadCachedPortraitImage(src: string, onReady: () => void): HTMLImageElement | null {
  let img = portraitImageCache.get(src);
  if (!img) {
    img = new Image();
    img.decoding = 'async';
    img.src = src;
    portraitImageCache.set(src, img);
  }
  if (img.complete && img.naturalWidth > 0) {
    return img;
  }
  if (!img.complete) {
    img.addEventListener('load', onReady, { once: true });
  }
  return null;
}

function drawPortraitMedallion(
  ctx: CanvasRenderingContext2D,
  imgSrc: string,
  fallbackInitial: string,
  cx: number,
  cy: number,
  radius: number,
  accentHex: string,
  onReady: () => void
): void {
  ctx.save();

  // Outer gold medallion ring & subject accent rim
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 9, 0, Math.PI * 2);
  ctx.fillStyle = '#D97706';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.fillStyle = accentHex;
  ctx.fill();

  const bgGrad = ctx.createRadialGradient(cx, cy - radius * 0.2, radius * 0.15, cx, cy, radius);
  bgGrad.addColorStop(0, '#FFFDF5');
  bgGrad.addColorStop(1, '#FDE68A');
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Clip real oil portrait cleanly inside medallion circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 1.5, 0, Math.PI * 2);
  ctx.clip();

  const img = loadCachedPortraitImage(imgSrc, onReady);
  if (img) {
    const diam = radius * 2;
    const scale = Math.max(diam / img.naturalWidth, diam / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  } else {
    // Offline / pre-load warm academic monogram fallback
    ctx.fillStyle = '#92400E';
    ctx.font = `800 ${Math.round(radius * 0.78)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fallbackInitial.toUpperCase(), cx, cy + 4);
  }
  ctx.restore();

  // Subtle gold inner bevel highlight
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 1.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.72)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.restore();
}

function drawPosterPortraits(
  ctx: CanvasRenderingContext2D,
  poster: WallPosterInfo,
  onReady: () => void
): void {
  const initial = poster.scholarName.charAt(0) || 'A';
  if (poster.secondaryPortraitImage) {
    drawPortraitMedallion(
      ctx,
      poster.secondaryPortraitImage,
      initial,
      286,
      214,
      84,
      poster.accentHex,
      onReady
    );
    drawPortraitMedallion(
      ctx,
      poster.portraitImage,
      initial,
      150,
      198,
      88,
      poster.accentHex,
      onReady
    );
  } else {
    drawPortraitMedallion(
      ctx,
      poster.portraitImage,
      initial,
      218,
      206,
      126,
      poster.accentHex,
      onReady
    );
  }
}

function drawPosterMiniChart(
  ctx: CanvasRenderingContext2D,
  poster: WallPosterInfo,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  fillRoundedRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = poster.accentHex;
  ctx.stroke();

  // Mini chart header bar
  ctx.fillStyle = poster.accentHex;
  fillRoundedRect(ctx, x + 10, y + 10, w - 20, 40, 10);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 21px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(poster.chartTitle.toUpperCase(), x + w / 2, y + 31, w - 34);

  if (poster.subject === 'rus_tili') {
    const letters = 'А Б В Г Д Е Ё Ж З И К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ъ Ы Ь Э Ю Я'.split(' ');
    const cols = 8;
    const tileW = 34;
    const tileH = 34;
    const gap = 5;
    const sx = x + (w - (cols * tileW + (cols - 1) * gap)) / 2;
    const sy = y + 62;
    letters.forEach((ch, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const tx = sx + col * (tileW + gap);
      const ty = sy + row * (tileH + gap);
      const isVowel = 'АЕЁИОУЫЭЮЯ'.includes(ch);
      ctx.fillStyle = isVowel ? '#FEE2E2' : '#EEF2FF';
      fillRoundedRect(ctx, tx, ty, tileW, tileH, 6);
      ctx.fill();
      ctx.fillStyle = isVowel ? '#B91C1C' : '#312E81';
      ctx.font = `800 18px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, tx + tileW / 2, ty + tileH / 2 + 1);
    });
    ctx.restore();
    return;
  }

  // Graphic icon motif inside chart
  const iconCx = x + 64;
  const iconCy = y + 134;
  ctx.strokeStyle = poster.accentHex;
  ctx.fillStyle = poster.accentHex;
  ctx.lineWidth = 4;

  if (poster.subject === 'math') {
    // Coordinate grid + right triangle (Pythagoras)
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    for (let g = -24; g <= 24; g += 12) {
      ctx.beginPath();
      ctx.moveTo(iconCx + g, iconCy - 30);
      ctx.lineTo(iconCx + g, iconCy + 30);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(iconCx - 30, iconCy + g);
      ctx.lineTo(iconCx + 30, iconCy + g);
      ctx.stroke();
    }
    ctx.strokeStyle = poster.accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(iconCx - 26, iconCy + 24);
    ctx.lineTo(iconCx + 26, iconCy + 24);
    ctx.lineTo(iconCx - 26, iconCy - 24);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeRect(iconCx - 26, iconCy + 14, 10, 10);
  } else if (poster.subject === 'tarix') {
    // 8-pointed Timurid star + observatory arcs
    ctx.strokeRect(iconCx - 22, iconCy - 22, 44, 44);
    ctx.save();
    ctx.translate(iconCx, iconCy);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-22, -22, 44, 44);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(iconCx, iconCy, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stylized open book / chart lines
    ctx.beginPath();
    ctx.moveTo(iconCx - 28, iconCy - 18);
    ctx.lineTo(iconCx, iconCy - 10);
    ctx.lineTo(iconCx + 28, iconCy - 18);
    ctx.lineTo(iconCx + 28, iconCy + 20);
    ctx.lineTo(iconCx, iconCy + 26);
    ctx.lineTo(iconCx - 28, iconCy + 20);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(iconCx, iconCy - 10);
    ctx.lineTo(iconCx, iconCy + 26);
    ctx.stroke();
  }

  // Motif lines to the right of icon
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  poster.chartMotif.slice(0, 2).forEach((line, idx) => {
    const ly = y + 106 + idx * 54;
    ctx.fillStyle = '#F1F5F9';
    fillRoundedRect(ctx, x + 110, ly - 20, w - 126, 42, 10);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 20px "JetBrains Mono", Outfit, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.fillText(line, x + 122, ly + 1, w - 148);
  });

  ctx.restore();
}

function drawGearVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  teeth: number,
  fill: string,
  stroke: string,
  rotOffset = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotOffset);
  ctx.beginPath();
  const step = (Math.PI * 2) / (teeth * 2);
  for (let i = 0; i < teeth * 2; i++) {
    const a1 = i * step;
    const a2 = a1 + step * 0.52;
    const r = i % 2 === 0 ? outerR : innerR;
    if (i === 0) ctx.moveTo(Math.cos(a1) * r, Math.sin(a1) * r);
    else ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = stroke;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = '#EFF6FF';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawInfographicPosterContent(
  ctx: CanvasRenderingContext2D,
  poster: WallPosterInfo,
  W: number,
  H: number,
  onReady: () => void
): void {
  const left = 50;
  const innerW = W - 100;

  // Header badge + Bold Poster Title
  ctx.fillStyle = poster.accentHex;
  fillRoundedRect(ctx, left, 46, 300, 42, 12);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 19px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(poster.badgeLabel, left + 150, 68, 280);

  ctx.fillStyle = '#0F172A';
  ctx.font = `800 36px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(poster.posterTitle, left + 318, 68, innerW - 324);

  // Subtle horizontal divider
  ctx.fillStyle = poster.accentHex;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(left, 100, innerW, 3);
  ctx.globalAlpha = 1;

  // Main Infographic Body (y: 114 .. 536)
  const bodyY = 116;

  if (poster.subject === 'alifbe') {
    // 1. Vowels row (Unlilar)
    ctx.fillStyle = '#FFF1F2';
    fillRoundedRect(ctx, left, bodyY, innerW, 118, 18);
    ctx.fill();
    ctx.strokeStyle = '#FDA4AF';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#BE123C';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('UNLI TOVUSHLAR (6 TA):', left + 22, bodyY + 26);

    const vowels = ['A a', 'O o', 'I i', 'U u', 'E e', "O' o'"];
    const vW = 132;
    const vGap = 14;
    const vStartX = left + 22;
    vowels.forEach((v, i) => {
      const vx = vStartX + i * (vW + vGap);
      ctx.fillStyle = '#E11D48';
      fillRoundedRect(ctx, vx, bodyY + 46, vW, 56, 12);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 28px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(v, vx + vW / 2, bodyY + 76);
    });

    // 2. Consonants & Digraphs grid
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, left, bodyY + 132, innerW, 198, 18);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('UNDOSHLAR VA HARF BIRIKMALARI:', left + 22, bodyY + 156);

    const consonants = [
      'B', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q',
      'R', 'S', 'T', 'V', 'X', 'Y', 'Z', "G'", 'SH', 'CH', 'NG', 'ʼ',
    ];
    const cols = 12;
    const cW = 64;
    const cH = 56;
    const cGap = 9;
    const cStartX = left + (innerW - (cols * cW + (cols - 1) * cGap)) / 2;
    consonants.forEach((ch, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = cStartX + col * (cW + cGap);
      const cy = bodyY + 178 + row * (cH + 10);
      const isDigraph = ch.length > 1;
      ctx.fillStyle = isDigraph ? '#FEF3C7' : '#EFF6FF';
      fillRoundedRect(ctx, cx, cy, cW, cH, 10);
      ctx.fill();
      ctx.strokeStyle = isDigraph ? '#F59E0B' : '#93C5FD';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = isDigraph ? '#B45309' : '#1E3A8A';
      ctx.font = `800 24px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(ch, cx + cW / 2, cy + 30);
    });

    // 3. Example word badges row
    const examples = [
      { letter: 'A', word: 'Anor', color: '#E11D48' },
      { letter: 'K', word: 'Kitob', color: '#2563EB' },
      { letter: "O'", word: 'O‘zbekiston', color: '#059669' },
      { letter: 'M', word: 'Maktab', color: '#D97706' },
    ];
    const exW = (innerW - 36) / 4;
    examples.forEach((ex, idx) => {
      const exX = left + idx * (exW + 12);
      const exY = bodyY + 344;
      ctx.fillStyle = '#FFFFFF';
      fillRoundedRect(ctx, exX, exY, exW, 74, 14);
      ctx.fill();
      ctx.strokeStyle = ex.color;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = ex.color;
      fillRoundedRect(ctx, exX + 10, exY + 11, 52, 52, 10);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 26px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(ex.letter, exX + 36, exY + 39);

      ctx.fillStyle = '#0F172A';
      ctx.font = `800 22px Outfit, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(ex.word, exX + 74, exY + 39, exW - 84);
    });
  } else if (poster.subject === 'english') {
    // Stylized World Map Panel (Left) + Phrases & Compass (Right)
    const mapX = left;
    const mapY = bodyY;
    const mapW = 555;
    const mapH = 414;

    const oceanGrad = ctx.createLinearGradient(mapX, mapY, mapX, mapY + mapH);
    oceanGrad.addColorStop(0, '#0EA5E9');
    oceanGrad.addColorStop(1, '#0369A1');
    ctx.fillStyle = oceanGrad;
    fillRoundedRect(ctx, mapX, mapY, mapW, mapH, 20);
    ctx.fill();

    // Latitude / longitude gridlines
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    for (let gx = mapX + 70; gx < mapX + mapW; gx += 75) {
      ctx.beginPath();
      ctx.moveTo(gx, mapY + 12);
      ctx.lineTo(gx, mapY + mapH - 12);
      ctx.stroke();
    }
    for (let gy = mapY + 60; gy < mapY + mapH; gy += 65) {
      ctx.beginPath();
      ctx.moveTo(mapX + 12, gy);
      ctx.lineTo(mapX + mapW - 12, gy);
      ctx.stroke();
    }

    // Stylized Green Continents
    ctx.fillStyle = '#4ADE80';
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 3;
    const continents: { pts: [number, number][]; label: string; lx: number; ly: number }[] = [
      {
        pts: [
          [70, 95], [160, 75], [190, 140], [140, 205], [85, 175],
        ],
        label: 'N. America',
        lx: 128,
        ly: 138,
      },
      {
        pts: [
          [135, 225], [185, 240], [175, 345], [135, 365], [115, 285],
        ],
        label: 'S. America',
        lx: 152,
        ly: 292,
      },
      {
        pts: [
          [245, 78], [330, 72], [335, 132], [250, 142],
        ],
        label: 'Europe',
        lx: 290,
        ly: 108,
      },
      {
        pts: [
          [245, 165], [330, 160], [345, 265], [295, 335], [255, 260],
        ],
        label: 'Africa',
        lx: 295,
        ly: 232,
      },
      {
        pts: [
          [340, 72], [490, 82], [505, 190], [420, 225], [345, 165],
        ],
        label: 'Asia',
        lx: 422,
        ly: 145,
      },
      {
        pts: [
          [425, 275], [505, 270], [515, 345], [435, 340],
        ],
        label: 'Australia',
        lx: 470,
        ly: 308,
      },
    ];
    continents.forEach((c) => {
      ctx.beginPath();
      c.pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(mapX + px, mapY + py);
        else ctx.lineTo(mapX + px, mapY + py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Continent pins & labels
    continents.forEach((c) => {
      ctx.fillStyle = '#0F172A';
      ctx.font = `800 15px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(c.label, mapX + c.lx, mapY + c.ly);
    });

    // Compass rose in bottom-left of map
    const cpx = mapX + 62;
    const cpy = mapY + mapH - 58;
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.arc(cpx, cpy, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(cpx, cpy - 24);
    ctx.lineTo(cpx + 8, cpy);
    ctx.lineTo(cpx - 8, cpy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 14px Outfit, sans-serif`;
    ctx.fillText('N', cpx, cpy - 38);

    // Right column: Greeting Speech Bubbles & Vocabulary Cards
    const rx = mapX + mapW + 22;
    const rw = innerW - mapW - 22;
    const phrases = [
      { en: 'Hello, Knowledge!', uz: 'Salom, Bilim!', bg: '#DCFCE7', bd: '#16A34A' },
      { en: 'Good Morning!', uz: 'Xayrli tong!', bg: '#FEF9C3', bd: '#CA8A04' },
      { en: 'Thank You!', uz: 'Rahmat!', bg: '#E0F2FE', bd: '#0284C7' },
      { en: 'I Love Reading!', uz: 'Mutolaani sevaman!', bg: '#FCE7F3', bd: '#DB2777' },
    ];
    phrases.forEach((p, i) => {
      const py = bodyY + i * 106;
      ctx.fillStyle = p.bg;
      fillRoundedRect(ctx, rx, py, rw, 92, 16);
      ctx.fill();
      ctx.strokeStyle = p.bd;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = `800 25px Outfit, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(`“${p.en}”`, rx + 18, py + 32, rw - 36);
      ctx.fillStyle = '#475569';
      ctx.font = `700 20px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(p.uz, rx + 18, py + 66, rw - 36);
    });
  } else if (poster.subject === 'pe') {
    // 5 Interlaced Olympic Rings banner + 4 Healthy Lifestyle Pillars + Portrait Badge
    const ringPanelH = 198;
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, left, bodyY, innerW, ringPanelH, 20);
    ctx.fill();
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 3;
    ctx.stroke();

    const rings = [
      { cx: W / 2 - 148, cy: bodyY + 72, color: '#0284C7' },
      { cx: W / 2 - 74, cy: bodyY + 114, color: '#EAB308' },
      { cx: W / 2, cy: bodyY + 72, color: '#0F172A' },
      { cx: W / 2 + 74, cy: bodyY + 114, color: '#16A34A' },
      { cx: W / 2 + 148, cy: bodyY + 72, color: '#DC2626' },
    ];
    rings.forEach((r) => {
      ctx.beginPath();
      ctx.arc(r.cx, r.cy, 44, 0, Math.PI * 2);
      ctx.lineWidth = 11;
      ctx.strokeStyle = r.color;
      ctx.stroke();
    });
    ctx.fillStyle = '#0369A1';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OLIMPIYA SHIORI: TEZROQ • BALANDROQ • KUCHLIROQ', W / 2, bodyY + 174);

    // 4 Healthy Pillars
    const pillars = [
      { title: '1. BADANTARBIYA', desc: 'Har kuni 15 daqiqa mashq', color: '#0284C7', bg: '#E0F2FE' },
      { title: '2. TO‘G‘RI OVQAT', desc: 'Meva, sabzavot va toza suv', color: '#16A34A', bg: '#DCFCE7' },
      { title: '3. JAMOAVIY SPORT', desc: 'Futbol, basketbol, voleybol', color: '#D97706', bg: '#FEF3C7' },
      { title: '4. TOZA UYQU', desc: 'Kuniga 8–9 soat sog‘lom uyqu', color: '#7C3AED', bg: '#F3E8FF' },
    ];
    const pW = (innerW - 220) / 2;
    pillars.forEach((pl, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const px = left + col * (pW + 14);
      const py = bodyY + 214 + row * 102;
      ctx.fillStyle = pl.bg;
      fillRoundedRect(ctx, px, py, pW, 90, 14);
      ctx.fill();
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = pl.color;
      ctx.font = `800 20px Outfit, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(pl.title, px + 16, py + 32, pW - 32);
      ctx.fillStyle = '#1E293B';
      ctx.font = `700 18px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(pl.desc, px + 16, py + 62, pW - 32);
    });

    // Right Sport Champion medallion
    drawPortraitMedallion(
      ctx,
      poster.secondaryPortraitImage || poster.portraitImage,
      'C',
      left + innerW - 94,
      bodyY + 312,
      78,
      poster.accentHex,
      onReady
    );
  } else if (poster.subject === 'art') {
    // Authentic 12-segment Color Wheel + Mixing Formula Pills + Behzod medallion
    const wheelCx = left + 210;
    const wheelCy = bodyY + 206;
    const outerR = 176;
    const innerR = 62;
    const wheelColors = [
      '#EF4444', '#F97316', '#F59E0B', '#FACC15',
      '#84CC16', '#22C55E', '#14B8A6', '#06B6D4',
      '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899',
    ];
    const slice = (Math.PI * 2) / wheelColors.length;
    wheelColors.forEach((col, i) => {
      const a0 = -Math.PI / 2 + i * slice;
      const a1 = a0 + slice;
      ctx.beginPath();
      ctx.arc(wheelCx, wheelCy, outerR, a0, a1);
      ctx.arc(wheelCx, wheelCy, innerR, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(wheelCx, wheelCy, innerR - 2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 18px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('RANGLAR', wheelCx, wheelCy - 8);
    ctx.fillText('DOIRASI', wheelCx, wheelCy + 14);

    // Right side: Warm vs Cool + Mixing + Behzod medallion
    const rx = left + 444;
    const rw = innerW - 444;

    ctx.fillStyle = '#FFF7ED';
    fillRoundedRect(ctx, rx, bodyY, rw, 84, 16);
    ctx.fill();
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#C2410C';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('ISSIQ RANGLAR:', rx + 18, bodyY + 28);
    ctx.fillStyle = '#1E293B';
    ctx.font = `700 20px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText("Qizil • Zarg'aldoq • Sariq", rx + 18, bodyY + 58);

    ctx.fillStyle = '#EFF6FF';
    fillRoundedRect(ctx, rx, bodyY + 98, rw, 84, 16);
    ctx.fill();
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1D4ED8';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.fillText('SOVUQ RANGLAR:', rx + 18, bodyY + 126);
    ctx.fillStyle = '#1E293B';
    ctx.font = `700 20px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText("Ko'k • Moviy • Yashil • Binafsha", rx + 18, bodyY + 156);

    // Mixing card + Behzod portrait
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, rx, bodyY + 196, rw - 178, 214, 16);
    ctx.fill();
    ctx.strokeStyle = '#D8B4FE';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#6B21A8';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.fillText('RANG ARALASHTIRISH:', rx + 16, bodyY + 226);

    const mixes = [
      { a: '#EF4444', b: '#FACC15', res: '#F97316', label: 'Zarg‘aldoq' },
      { a: '#FACC15', b: '#3B82F6', res: '#22C55E', label: 'Yashil' },
      { a: '#EF4444', b: '#3B82F6', res: '#9333EA', label: 'Binafsha' },
    ];
    mixes.forEach((m, i) => {
      const my = bodyY + 266 + i * 50;
      [m.a, m.b, m.res].forEach((hex, ci) => {
        ctx.beginPath();
        ctx.arc(rx + 28 + ci * 48, my, 14, 0, Math.PI * 2);
        ctx.fillStyle = hex;
        ctx.fill();
      });
      ctx.fillStyle = '#0F172A';
      ctx.font = `800 18px Outfit, sans-serif`;
      ctx.fillText('+', rx + 52, my + 2);
      ctx.fillText('=', rx + 100, my + 2);
      ctx.fillText(m.label, rx + 150, my + 2);
    });

    drawPortraitMedallion(
      ctx,
      poster.portraitImage,
      'B',
      rx + rw - 82,
      bodyY + 302,
      74,
      poster.accentHex,
      onReady
    );
  } else if (poster.subject === 'cs') {
    // Binary header bar + Flowchart (left) + Computer Architecture (right)
    ctx.fillStyle = '#0F172A';
    fillRoundedRect(ctx, left, bodyY, innerW, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#34D399';
    ctx.font = `800 26px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('IKKILIK KOD:  01011001   11001010   00101101   10110001', W / 2, bodyY + 34);

    // Left: Flowchart
    const fx = left;
    const fw = 450;
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, fx, bodyY + 80, fw, 332, 18);
    ctx.fill();
    ctx.strokeStyle = '#DDD6FE';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#6D28D9';
    ctx.font = `800 21px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('ALGORITM BLOK-SXEMASI', fx + fw / 2, bodyY + 108);

    const fCx = fx + fw / 2;
    // Start oval
    ctx.fillStyle = '#10B981';
    fillRoundedRect(ctx, fCx - 95, bodyY + 132, 190, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.fillText('BOSHLASH', fCx, bodyY + 156);

    // Diamond condition
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(fCx, bodyY + 202);
    ctx.lineTo(fCx + 115, bodyY + 244);
    ctx.lineTo(fCx, bodyY + 286);
    ctx.lineTo(fCx - 115, bodyY + 244);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('SHART (IF)', fCx, bodyY + 245);

    // Action box
    ctx.fillStyle = '#7C3AED';
    fillRoundedRect(ctx, fCx - 125, bodyY + 312, 250, 48, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('BAJARISH · LOOP', fCx, bodyY + 338);

    // Down arrows
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    [
      [bodyY + 176, bodyY + 200],
      [bodyY + 286, bodyY + 310],
    ].forEach(([y1, y2]) => {
      ctx.beginPath();
      ctx.moveTo(fCx, y1);
      ctx.lineTo(fCx, y2);
      ctx.stroke();
    });

    // Right: Computer Architecture + Mini Portraits
    const rx = fx + fw + 22;
    const rw = innerW - fw - 22;
    const blocks = [
      { t: 'KIRISH (INPUT)', s: 'Klaviatura · Sichqoncha', c: '#2563EB', bg: '#EFF6FF' },
      { t: 'PROTSESSOR (CPU)', s: 'Mantiqiy hisoblash markazi', c: '#7C3AED', bg: '#F5F3FF' },
      { t: 'CHIQISH (OUTPUT)', s: 'Monitor · Printer · Ovoz', c: '#059669', bg: '#ECFDF5' },
    ];
    blocks.forEach((b, i) => {
      const by = bodyY + 80 + i * 82;
      ctx.fillStyle = b.bg;
      fillRoundedRect(ctx, rx, by, rw, 70, 14);
      ctx.fill();
      ctx.strokeStyle = b.c;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = b.c;
      ctx.font = `800 19px Outfit, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(b.t, rx + 18, by + 26);
      ctx.fillStyle = '#1E293B';
      ctx.font = `700 18px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(b.s, rx + 18, by + 52);
    });

    drawPortraitMedallion(
      ctx,
      poster.portraitImage,
      'A',
      rx + 64,
      bodyY + 372,
      46,
      poster.accentHex,
      onReady
    );
    drawPortraitMedallion(
      ctx,
      poster.secondaryPortraitImage || poster.portraitImage,
      'X',
      rx + 162,
      bodyY + 372,
      46,
      poster.accentHex,
      onReady
    );
    ctx.fillStyle = '#1E293B';
    ctx.font = `800 17px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('Ada Lovelace &', rx + 222, bodyY + 360);
    ctx.fillText('Al-Xorazmiy', rx + 222, bodyY + 384);
  } else if (poster.subject === 'science') {
    // Space Solar System Diagram (Top/Left) + Water Cycle + Ibn Sino
    const spaceW = 590;
    const spaceH = 412;
    const spaceGrad = ctx.createLinearGradient(left, bodyY, left + spaceW, bodyY + spaceH);
    spaceGrad.addColorStop(0, '#0F172A');
    spaceGrad.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = spaceGrad;
    fillRoundedRect(ctx, left, bodyY, spaceW, spaceH, 20);
    ctx.fill();

    // Starfield dots
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    [
      [75, 48], [160, 32], [290, 62], [430, 42], [520, 74], [540, 290], [95, 360], [340, 365],
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(left + sx, bodyY + sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sun on left
    const sunX = left + 56;
    const sunY = bodyY + 206;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Orbit arcs + 8 Planets
    const planets = [
      { name: 'Merkuriy', d: 92, r: 8, c: '#94A3B8', dy: -22 },
      { name: 'Venera', d: 144, r: 12, c: '#FDBA74', dy: 28 },
      { name: 'Yer', d: 204, r: 15, c: '#38BDF8', dy: -36 },
      { name: 'Mars', d: 262, r: 11, c: '#EF4444', dy: 34 },
      { name: 'Yupiter', d: 334, r: 26, c: '#D97706', dy: -24 },
      { name: 'Saturn', d: 412, r: 21, c: '#FDE047', dy: 38, ring: true },
      { name: 'Uran', d: 478, r: 15, c: '#67E8F9', dy: -34 },
      { name: 'Neptun', d: 534, r: 14, c: '#3B82F6', dy: 24 },
    ];
    planets.forEach((pl) => {
      ctx.beginPath();
      ctx.arc(sunX, sunY, pl.d, -0.58, 0.58);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const px = sunX + pl.d;
      const py = sunY + pl.dy;
      if (pl.ring) {
        ctx.beginPath();
        ctx.ellipse(px, py, pl.r * 1.65, pl.r * 0.45, -0.25, 0, Math.PI * 2);
        ctx.strokeStyle = '#FDE68A';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(px, py, pl.r, 0, Math.PI * 2);
      ctx.fillStyle = pl.c;
      ctx.fill();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = `700 14px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(pl.name, px, py + pl.r + 18);
    });

    ctx.fillStyle = '#FDE047';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('QUYOSH TIZIMI — 8 SAYYORA', left + 22, bodyY + 28);

    // Right column: Water Cycle + Ibn Sino Medallion
    const rx = left + spaceW + 20;
    const rw = innerW - spaceW - 20;
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, rx, bodyY, rw, 250, 18);
    ctx.fill();
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#C2410C';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('TABIATDA SUV AYLANISHI', rx + rw / 2, bodyY + 28);

    const cycle = [
      { label: '1. Quyosh isitadi', c: '#F59E0B', bg: '#FEF3C7' },
      { label: "2. Suv bug'lanadi", c: '#0EA5E9', bg: '#E0F2FE' },
      { label: '3. Bulutlar hosil', c: '#6366F1', bg: '#EEF2FF' },
      { label: "4. Yomg'ir yog'adi", c: '#10B981', bg: '#DCFCE7' },
    ];
    cycle.forEach((step, idx) => {
      const sy = bodyY + 54 + idx * 46;
      ctx.fillStyle = step.bg;
      fillRoundedRect(ctx, rx + 16, sy, rw - 32, 36, 10);
      ctx.fill();
      ctx.fillStyle = step.c;
      ctx.font = `800 18px Outfit, sans-serif`;
      ctx.fillText(step.label, rx + rw / 2, sy + 19);
    });

    drawPortraitMedallion(
      ctx,
      poster.portraitImage,
      'I',
      rx + 74,
      bodyY + 340,
      62,
      poster.accentHex,
      onReady
    );
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 19px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('Abu Ali ibn Sino', rx + 150, bodyY + 324, rw - 154);
    ctx.fillStyle = '#475569';
    ctx.font = `700 16px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('980–1037 · Tib Qonunlari', rx + 150, bodyY + 354, rw - 154);
  } else if (poster.subject === 'technology') {
    // Blueprint grid panel with interlocking Gears + Simple Machines + Farg'oniy
    const bpW = 540;
    const bpH = 412;
    ctx.fillStyle = '#1E3A8A';
    fillRoundedRect(ctx, left, bodyY, bpW, bpH, 20);
    ctx.fill();

    // Blueprint grid
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.22)';
    ctx.lineWidth = 1.5;
    for (let gx = left + 24; gx < left + bpW - 12; gx += 28) {
      ctx.beginPath();
      ctx.moveTo(gx, bodyY + 12);
      ctx.lineTo(gx, bodyY + bpH - 12);
      ctx.stroke();
    }
    for (let gy = bodyY + 24; gy < bodyY + bpH - 12; gy += 28) {
      ctx.beginPath();
      ctx.moveTo(left + 12, gy);
      ctx.lineTo(left + bpW - 12, gy);
      ctx.stroke();
    }

    ctx.fillStyle = '#FEF08A';
    ctx.font = `800 20px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('MUHANDISLIK CHIZMASI · MEXANIZMLAR', left + 22, bodyY + 30);

    // 3 Meshing Gears
    drawGearVector(ctx, left + 178, bodyY + 216, 94, 74, 12, '#FACC15', '#CA8A04', 0);
    drawGearVector(ctx, left + 332, bodyY + 162, 66, 50, 9, '#38BDF8', '#0284C7', 0.35);
    drawGearVector(ctx, left + 356, bodyY + 298, 74, 58, 10, '#34D399', '#059669', 0.18);

    ctx.fillStyle = '#E0F2FE';
    ctx.font = `700 18px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText("Tishli g'ildiraklar kuch va harakatni uzatadi", left + bpW / 2, bodyY + bpH - 26);

    // Right column: Simple Machines + Farg'oniy Medallion
    const rx = left + bpW + 22;
    const rw = innerW - bpW - 22;
    const machines = [
      { t: '1. RICHAG', d: "Og'ir yukni oson ko'taradi", c: '#CA8A04', bg: '#FEF9C3' },
      { t: '2. BLOK VA G‘ILDIRAK', d: "Yo'nalish va kuchni o'zgartiradi", c: '#0284C7', bg: '#E0F2FE' },
      { t: '3. NILOMER (861-Y.)', d: "Farg'oniyning suv o'lchagichi", c: '#059669', bg: '#DCFCE7' },
    ];
    machines.forEach((m, i) => {
      const my = bodyY + i * 92;
      ctx.fillStyle = m.bg;
      fillRoundedRect(ctx, rx, my, rw, 80, 14);
      ctx.fill();
      ctx.strokeStyle = m.c;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = m.c;
      ctx.font = `800 19px Outfit, sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(m.t, rx + 16, my + 28, rw - 32);
      ctx.fillStyle = '#1E293B';
      ctx.font = `700 17px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(m.d, rx + 16, my + 56, rw - 32);
    });

    drawPortraitMedallion(
      ctx,
      poster.portraitImage,
      'F',
      rx + 72,
      bodyY + 344,
      60,
      poster.accentHex,
      onReady
    );
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 19px Outfit, sans-serif`;
    ctx.fillText("Ahmad al-Farg'oniy", rx + 144, bodyY + 328, rw - 148);
    ctx.fillStyle = '#475569';
    ctx.font = `700 16px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('798–861 · Muhandis', rx + 144, bodyY + 356, rw - 148);
  } else if (poster.subject === 'fizika') {
    // Optical Prism Rainbow Dispersion (Left) + Atom/Circuit + Formulas + Newton/Beruniy (Right)
    const optW = 490;
    const optH = 266;
    ctx.fillStyle = '#0F172A';
    fillRoundedRect(ctx, left, bodyY, optW, optH, 18);
    ctx.fill();

    ctx.fillStyle = '#BAE6FD';
    ctx.font = `800 19px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText("YORUG'LIK PRIZMASI VA SPEKTR", left + 20, bodyY + 26);

    // Incoming white beam
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(left + 22, bodyY + 178);
    ctx.lineTo(left + 174, bodyY + 132);
    ctx.stroke();

    // Dispersed 7 rainbow beams
    const spectrum = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#06B6D4', '#3B82F6', '#8B5CF6'];
    spectrum.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(left + 258, bodyY + 124 + i * 4);
      ctx.lineTo(left + 468, bodyY + 74 + i * 24);
      ctx.stroke();
    });

    // Glass Triangle Prism
    ctx.beginPath();
    ctx.moveTo(left + 218, bodyY + 62);
    ctx.lineTo(left + 292, bodyY + 216);
    ctx.lineTo(left + 144, bodyY + 216);
    ctx.closePath();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.fill();
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Bottom Left: Bohr Atom + Electric Circuit cards
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, left, bodyY + 280, 238, 134, 16);
    ctx.fill();
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 3;
    ctx.stroke();
    const acx = left + 62;
    const acy = bodyY + 347;
    [0.4, -0.4, 1.57].forEach((ang) => {
      ctx.beginPath();
      ctx.ellipse(acx, acy, 38, 14, ang, 0, Math.PI * 2);
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(acx, acy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#EF4444';
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 18px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('ATOM', left + 114, bodyY + 332);
    ctx.fillText('TUZILISHI', left + 114, bodyY + 358);

    ctx.fillStyle = '#FEFCE8';
    fillRoundedRect(ctx, left + 252, bodyY + 280, 238, 134, 16);
    ctx.fill();
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Simple circuit loop + bulb
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.strokeRect(left + 276, bodyY + 318, 86, 68);
    ctx.beginPath();
    ctx.arc(left + 319, bodyY + 318, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 18px Outfit, sans-serif`;
    ctx.fillText('ELEKTR', left + 376, bodyY + 334);
    ctx.fillText('ZANJIRI', left + 376, bodyY + 360);

    // Right Column: Newton Formulas + Beruniy & Newton medallions
    const rx = left + optW + 22;
    const rw = innerW - optW - 22;
    const formulas = [
      { f: 'F = m · a', label: 'Nyutonning 2-qonuni', c: '#0369A1', bg: '#E0F2FE' },
      { f: 'v = s / t', label: 'Tezlik formulasi', c: '#0F766E', bg: '#CCFBF1' },
      { f: 'E = m · c²', label: 'Energiya va massa', c: '#7C3AED', bg: '#F3E8FF' },
    ];
    formulas.forEach((fm, idx) => {
      const fy = bodyY + idx * 88;
      ctx.fillStyle = fm.bg;
      fillRoundedRect(ctx, rx, fy, rw, 76, 14);
      ctx.fill();
      ctx.strokeStyle = fm.c;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = fm.c;
      ctx.font = `800 28px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(fm.f, rx + 18, fy + 30);
      ctx.fillStyle = '#1E293B';
      ctx.font = `700 17px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(fm.label, rx + 18, fy + 58);
    });

    drawPortraitMedallion(
      ctx,
      poster.portraitImage,
      'B',
      rx + 66,
      bodyY + 344,
      54,
      poster.accentHex,
      onReady
    );
    drawPortraitMedallion(
      ctx,
      poster.secondaryPortraitImage || poster.portraitImage,
      'N',
      rx + 182,
      bodyY + 344,
      54,
      poster.accentHex,
      onReady
    );
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 17px Outfit, sans-serif`;
    ctx.fillText('Beruniy &', rx + 252, bodyY + 332);
    ctx.fillText('I. Nyuton', rx + 252, bodyY + 356);
  } else if (poster.subject === 'kimyo') {
    // Full-width colorful Mendeleev Periodic Table + Flask & H2O + Portraits
    const tableX = left;
    const tableY = bodyY;
    const elems = [
      { n: '1', s: 'H', name: 'Vodorod', c: '#EF4444', col: 0, row: 0 },
      { n: '2', s: 'He', name: 'Geliy', c: '#0EA5E9', col: 7, row: 0 },
      { n: '3', s: 'Li', name: 'Litiy', c: '#F97316', col: 0, row: 1 },
      { n: '4', s: 'Be', name: 'Berilliy', c: '#F59E0B', col: 1, row: 1 },
      { n: '5', s: 'B', name: 'Bor', c: '#14B8A6', col: 2, row: 1 },
      { n: '6', s: 'C', name: 'Uglerod', c: '#10B981', col: 3, row: 1 },
      { n: '7', s: 'N', name: 'Azot', c: '#3B82F6', col: 4, row: 1 },
      { n: '8', s: 'O', name: 'Kislorod', c: '#06B6D4', col: 5, row: 1 },
      { n: '9', s: 'F', name: 'Ftor', c: '#8B5CF6', col: 6, row: 1 },
      { n: '10', s: 'Ne', name: 'Neon', c: '#0284C7', col: 7, row: 1 },
      { n: '11', s: 'Na', name: 'Natriy', c: '#EA580C', col: 0, row: 2 },
      { n: '12', s: 'Mg', name: 'Magniy', c: '#D97706', col: 1, row: 2 },
      { n: '13', s: 'Al', name: 'Alyuminiy', c: '#64748B', col: 2, row: 2 },
      { n: '14', s: 'Si', name: 'Kremniy', c: '#0D9488', col: 3, row: 2 },
      { n: '15', s: 'P', name: 'Fosfor', c: '#2563EB', col: 4, row: 2 },
      { n: '16', s: 'S', name: 'Oltingugurt', c: '#16A34A', col: 5, row: 2 },
      { n: '17', s: 'Cl', name: 'Xlor', c: '#7C3AED', col: 6, row: 2 },
      { n: '18', s: 'Ar', name: 'Argon', c: '#0369A1', col: 7, row: 2 },
    ];
    const tCols = 8;
    const tileW = 104;
    const tileH = 82;
    const gap = 10;
    const sx = tableX + (innerW - (tCols * tileW + (tCols - 1) * gap)) / 2;

    elems.forEach((el) => {
      const tx = sx + el.col * (tileW + gap);
      const ty = tableY + el.row * (tileH + gap);
      ctx.fillStyle = el.c;
      fillRoundedRect(ctx, tx, ty, tileW, tileH, 10);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = `700 14px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(el.n, tx + 9, ty + 16);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 28px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(el.s, tx + tileW / 2, ty + 42);

      ctx.font = `700 12px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(el.name, tx + tileW / 2, ty + 68, tileW - 10);
    });

    // Period 1 center title banner inside gap
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, sx + tileW + gap, tableY, 6 * tileW + 5 * gap, tileH, 12);
    ctx.fill();
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#065F46';
    ctx.font = `800 22px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('KIMYOVIY ELEMENTLAR DAVRIY QONUNI', W / 2, tableY + 32);
    ctx.fillStyle = '#047857';
    ctx.font = `700 17px "JetBrains Mono", monospace`;
    ctx.fillText('26 Fe (Temir) · 29 Cu (Mis) · 47 Ag (Kumush) · 79 Au (Oltin)', W / 2, tableY + 60);

    // Bottom Lab Flask + Molecule H2O + Portraits
    const botY = tableY + 278;
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, sx, botY, 530, 134, 16);
    ctx.fill();
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Erlenmeyer flask vector
    const flx = sx + 68;
    const fly = botY + 98;
    ctx.beginPath();
    ctx.moveTo(flx - 14, botY + 26);
    ctx.lineTo(flx + 14, botY + 26);
    ctx.lineTo(flx + 14, botY + 52);
    ctx.lineTo(flx + 40, fly);
    ctx.lineTo(flx - 40, fly);
    ctx.lineTo(flx - 14, botY + 52);
    ctx.closePath();
    ctx.fillStyle = '#D1FAE5';
    ctx.fill();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 3;
    ctx.stroke();

    // H2O molecule balls
    const mx = sx + 225;
    const my = botY + 62;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(mx - 38, my + 24);
    ctx.lineTo(mx, my - 10);
    ctx.lineTo(mx + 38, my + 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx, my - 10, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#EF4444';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 16px Outfit, sans-serif`;
    ctx.fillText('O', mx, my - 8);
    [mx - 38, mx + 38].forEach((hx) => {
      ctx.beginPath();
      ctx.arc(hx, my + 24, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#3B82F6';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('H', hx, my + 25);
    });
    ctx.fillStyle = '#0F172A';
    ctx.font = `800 20px Outfit, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('H₂O — Suv molekulasi', sx + 292, botY + 54);
    ctx.fillStyle = '#475569';
    ctx.font = `700 17px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('Tajriba va moddalar siri', sx + 292, botY + 86);

    // Mendeleev & Ibn Sino medallions
    drawPortraitMedallion(
      ctx,
      poster.portraitImage,
      'M',
      sx + 634,
      botY + 67,
      54,
      poster.accentHex,
      onReady
    );
    drawPortraitMedallion(
      ctx,
      poster.secondaryPortraitImage || poster.portraitImage,
      'I',
      sx + 762,
      botY + 67,
      54,
      poster.accentHex,
      onReady
    );
  }

  // Bottom Quote Strip (y: 544 .. 608)
  ctx.fillStyle = '#FFFFFF';
  fillRoundedRect(ctx, left, 542, innerW, 64, 14);
  ctx.fill();
  ctx.strokeStyle = poster.accentHex;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 23px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(poster.quote, W / 2, 575, innerW - 44);
}

export function createWallPosterTexture(
  poster: WallPosterInfo,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const W = 1024;
  const H = 680;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const paintPosterFrame = () => {
    ctx.fillStyle = poster.bgHex;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(28, 28, W - 56, H - 56);

    ctx.strokeStyle = poster.accentHex;
    ctx.lineWidth = 18;
    ctx.strokeRect(11, 11, W - 22, H - 22);

    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(27, 27, W - 54, H - 54);

    drawGirihCorner(ctx, 42, 42, poster.accentHex);
    drawGirihCorner(ctx, W - 42, 42, poster.accentHex);
    drawGirihCorner(ctx, 42, H - 42, poster.accentHex);
    drawGirihCorner(ctx, W - 42, H - 42, poster.accentHex);
  };

  const paintFooter = () => {
    ctx.fillStyle = '#475569';
    ctx.font = `700 18px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      "★  O'ZBEKISTON MAKTAB GALEREYASI  •  YAQINDAN O'QISH UCHUN [E]  ★",
      W / 2,
      H - 44,
      W - 120
    );
  };

  paintPosterFrame();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  let disposed = false;
  const origDispose = texture.dispose.bind(texture);
  texture.dispose = () => {
    disposed = true;
    origDispose();
  };

  if (poster.posterStyle === 'infographic') {
    const paintInfographicAll = () => {
      if (disposed) return;
      paintPosterFrame();
      drawInfographicPosterContent(ctx, poster, W, H, paintInfographicAll);
      paintFooter();
      texture.needsUpdate = true;
    };
    drawInfographicPosterContent(ctx, poster, W, H, paintInfographicAll);
    paintFooter();
  } else {
    const refreshPortraits = () => {
      if (disposed) return;
      drawPosterPortraits(ctx, poster, refreshPortraits);
      texture.needsUpdate = true;
    };
    drawPosterPortraits(ctx, poster, refreshPortraits);
    drawPosterMiniChart(ctx, poster, 50, 368, 336, 236);

    // Right Column: Subject Pill, Scholar Name, Years, Discovery, Quote
    const rightX = 414;
    const rightW = W - rightX - 52;

    // Subject badge pill
    ctx.fillStyle = poster.accentHex;
    fillRoundedRect(ctx, rightX, 54, rightW, 50, 14);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 24px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(poster.badgeLabel, rightX + rightW / 2, 80, rightW - 24);

    // Scholar Name (1 or 2 crisp lines)
    ctx.fillStyle = '#0F172A';
    const nameFontSize = poster.scholarName.length > 26 ? 38 : 46;
    ctx.font = `800 ${nameFontSize}px Outfit, system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const nameLines = wrapCanvasLines(ctx, poster.scholarName, rightW, 2);
    nameLines.forEach((line, idx) => {
      ctx.fillText(line, rightX, 124 + idx * (nameFontSize + 6), rightW);
    });

    // Years pill
    const yearsY = 124 + nameLines.length * (nameFontSize + 6) + 10;
    ctx.font = `800 22px "JetBrains Mono", monospace, ${EMOJI_FALLBACK}`;
    const yearsTextW = Math.min(rightW, ctx.measureText(poster.years).width + 36);
    ctx.fillStyle = '#FEF3C7';
    fillRoundedRect(ctx, rightX, yearsY, yearsTextW, 38, 12);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.textBaseline = 'middle';
    ctx.fillText(poster.years, rightX + 18, yearsY + 19);

    // Discovery subtitle with left accent bar
    const discY = yearsY + 56;
    ctx.fillStyle = poster.accentHex;
    ctx.fillRect(rightX, discY, 7, 68);
    ctx.fillStyle = '#1E293B';
    ctx.font = `700 24px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    ctx.textBaseline = 'top';
    const discLines = wrapCanvasLines(ctx, poster.discoveryTitle, rightW - 22, 2);
    discLines.forEach((line, idx) => {
      ctx.fillText(line, rightX + 20, discY + 2 + idx * 32, rightW - 22);
    });

    // Famous Quote Panel
    const quoteBoxY = Math.max(368, discY + 86);
    const quoteBoxH = 588 - quoteBoxY;
    ctx.fillStyle = '#FFFFFF';
    fillRoundedRect(ctx, rightX, quoteBoxY, rightW, quoteBoxH, 18);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = poster.accentHex;
    ctx.font = `800 62px Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('“', rightX + 18, quoteBoxY + 6);

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 27px "Plus Jakarta Sans", system-ui, sans-serif, ${EMOJI_FALLBACK}`;
    const quoteLines = wrapCanvasLines(ctx, poster.quote, rightW - 74, 3);
    const quoteBlockH = quoteLines.length * 36;
    const quoteStartY = quoteBoxY + Math.max(20, (quoteBoxH - quoteBlockH) / 2);
    quoteLines.forEach((line, idx) => {
      ctx.fillText(line, rightX + 54, quoteStartY + idx * 36, rightW - 72);
    });

    paintFooter();
  }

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


