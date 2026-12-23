import { PhotoAlbumItem } from '../types';

export const MAX_ALBUM_PHOTOS = 6;
const ALBUM_KEY_PREFIX = 'bilimlar_album_v1_';

export function getAlbumStorageKey(profileId: string): string {
  const safeId = (profileId || 'default').trim() || 'default';
  return `${ALBUM_KEY_PREFIX}${safeId}`;
}

export function formatUzbekDate(date = new Date()): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = String(date.getFullYear());
  return `${dd}.${mm}.${yyyy}`;
}

export function loadAlbum(profileId: string): PhotoAlbumItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getAlbumStorageKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is PhotoAlbumItem =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          (item.kind === 'photo' || item.kind === 'certificate') &&
          typeof item.title === 'string' &&
          typeof item.createdAt === 'string' &&
          typeof item.dataUrl === 'string' &&
          item.dataUrl.startsWith('data:image/')
      )
      .slice(0, MAX_ALBUM_PHOTOS);
  } catch {
    return [];
  }
}

export function saveAlbum(profileId: string, items: PhotoAlbumItem[]): PhotoAlbumItem[] {
  if (typeof window === 'undefined') return items.slice(0, MAX_ALBUM_PHOTOS);
  const key = getAlbumStorageKey(profileId);
  let next = items.slice(0, MAX_ALBUM_PHOTOS);

  while (next.length >= 0) {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
      return next;
    } catch {
      if (next.length <= 1) {
        try {
          window.localStorage.removeItem(key);
        } catch {
          // Ignore storage removal errors
        }
        return [];
      }
      // Drop oldest entry (last in newest-first array) to recover from QuotaExceededError
      next = next.slice(0, next.length - 1);
    }
  }
  return next;
}

export function compressDataUrlForAlbum(
  sourceDataUrl: string,
  maxWidth = 640,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const origW = img.naturalWidth || img.width || maxWidth;
      const origH = img.naturalHeight || img.height || Math.round(maxWidth * 0.66);
      const scale = Math.min(1, maxWidth / origW);
      const targetW = Math.max(1, Math.round(origW * scale));
      const targetH = Math.max(1, Math.round(origH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(sourceDataUrl);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      let compressed = '';
      try {
        compressed = canvas.toDataURL('image/webp', quality);
        if (!compressed.startsWith('data:image/webp')) {
          compressed = canvas.toDataURL('image/jpeg', quality);
        }
      } catch {
        try {
          compressed = canvas.toDataURL('image/jpeg', quality);
        } catch {
          compressed = sourceDataUrl;
        }
      }

      // If still large (> ~80KB base64), do one tighter JPEG pass targeting < 60KB
      if (compressed.length > 82_000) {
        try {
          compressed = canvas.toDataURL('image/jpeg', 0.62);
        } catch {
          // keep previous compressed string
        }
      }

      resolve(compressed || sourceDataUrl);
    };
    img.onerror = () => resolve(sourceDataUrl);
    img.src = sourceDataUrl;
  });
}

export async function addAlbumPhoto(
  profileId: string,
  entry: { kind: 'photo' | 'certificate'; title: string; dataUrl: string }
): Promise<PhotoAlbumItem[]> {
  const compactDataUrl = await compressDataUrlForAlbum(entry.dataUrl, 640, 0.78);
  const existing = loadAlbum(profileId);
  const newItem: PhotoAlbumItem = {
    id: `alb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    kind: entry.kind,
    title: entry.title,
    createdAt: formatUzbekDate(new Date()),
    dataUrl: compactDataUrl,
  };
  const updated = [newItem, ...existing].slice(0, MAX_ALBUM_PHOTOS);
  return saveAlbum(profileId, updated);
}

export function deleteAlbumPhoto(profileId: string, itemId: string): PhotoAlbumItem[] {
  const existing = loadAlbum(profileId);
  const updated = existing.filter((item) => item.id !== itemId);
  return saveAlbum(profileId, updated);
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const parts = dataUrl.split(',');
    if (parts.length !== 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export function canShareFiles(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

export async function shareDataUrl(
  dataUrl: string,
  filename: string,
  title: string
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const blob = dataUrlToBlob(dataUrl);
      if (blob) {
        const file = new File([blob], filename, { type: blob.type || 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title, files: [file] });
          return 'shared';
        }
      }
      await navigator.share({ title, text: title });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }
  downloadDataUrl(dataUrl, filename);
  return 'downloaded';
}
