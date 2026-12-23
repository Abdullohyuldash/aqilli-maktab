export type GraphicsQuality = 'high' | 'fast';

export const GRAPHICS_QUALITY_KEY = 'bilimlar_graphics_quality_v1';

export function loadGraphicsQuality(): GraphicsQuality {
  try {
    const raw = window.localStorage.getItem(GRAPHICS_QUALITY_KEY);
    if (raw === 'fast' || raw === 'high') {
      return raw;
    }
  } catch {
    // Ignore storage access errors in private/restricted iframes
  }
  return 'high';
}

export function saveGraphicsQuality(quality: GraphicsQuality): void {
  try {
    window.localStorage.setItem(GRAPHICS_QUALITY_KEY, quality);
  } catch {
    // Ignore storage quota/access errors
  }
}
