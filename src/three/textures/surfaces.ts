import * as THREE from 'three';
import { EMOJI_FALLBACK } from './canvasUtils';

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
