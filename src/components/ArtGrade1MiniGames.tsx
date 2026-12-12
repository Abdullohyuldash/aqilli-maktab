import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Eraser,
  Lightbulb,
  Minus,
  Paintbrush,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Snowflake,
  Sun,
  Undo2,
} from 'lucide-react';
import type { ArtGameType, ArtRound } from '../data/curriculum';
import { soundEngine } from '../utils/sound';

export interface ArtGrade1StageProps {
  round: ArtRound;
  solved: boolean;
  onSolve: () => void;
  onStepSuccess?: (message?: string) => void;
  onStepMistake?: (teacherHint: string) => void;
}

export const ART_GAME_TITLES: Record<ArtGameType, string> = {
  canvas_draw: 'Chizish va sehrli bo‘yoq',
  proportion_scale: 'Mutanosiblik va shakllar',
  color_temp_sort: 'Iliq, sovuq va hosila ranglar',
  stamp_collage: 'Muhrlar va kollaj ustaxonasi',
  ornament_pattern: 'Yo‘lsimon naqsh ustasi',
  shape_to_art: 'Shakllardan qishki manzara',
  pixel_grid: 'Katakchalar bo‘ylab rasm',
  symmetry_mirror: 'Ko‘zgu (Monotipiya) taxtasi',
};

export interface CheckpointPoint {
  x: number;
  y: number;
}

export interface SunSectorCheckpoints {
  circleSectors: CheckpointPoint[][]; // 8 sectors around circle perimeter
  rays: CheckpointPoint[][]; // 10 rays radiating from circle
}

export interface DrawingMatchOptions {
  mode: 'contour' | 'splatter';
  corridorRadiusPx?: number;
  minPixels?: number;
  minCoveragePct?: number;
  minOnTargetPct?: number;
  minCenterPct?: number;
  checkpoints?: CheckpointPoint[];
  sunCheckpoints?: SunSectorCheckpoints;
  minCircleSectors?: number;
  minRays?: number;
  usedColorCount?: number;
  strokeCount?: number;
  targetStrokes?: number;
}

export interface DrawingMatchResult {
  drawnPixels: number;
  coveragePct: number;
  onTargetPct: number;
  centerPct: number;
  circleSectorsHit: number;
  circleSectorsTotal: number;
  raysHit: number;
  raysTotal: number;
  readinessPct: number;
  isReady: boolean;
}

const EMPTY_DRAWING_MATCH: DrawingMatchResult = {
  drawnPixels: 0,
  coveragePct: 0,
  onTargetPct: 0,
  centerPct: 0,
  circleSectorsHit: 0,
  circleSectorsTotal: 0,
  raysHit: 0,
  raysTotal: 0,
  readinessPct: 0,
  isReady: false,
};

function hasDrawnPixelNear(
  drawData: Uint8ClampedArray,
  w: number,
  h: number,
  cx: number,
  cy: number,
  radius: number
): boolean {
  const rCeil = Math.ceil(radius);
  const rSq = radius * radius;
  const x0 = Math.max(0, Math.floor(cx - rCeil));
  const x1 = Math.min(w - 1, Math.ceil(cx + rCeil));
  const y0 = Math.max(0, Math.floor(cy - rCeil));
  const y1 = Math.min(h - 1, Math.ceil(cy + rCeil));

  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    const dySq = dy * dy;
    const rowOffset = y * w;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      if (dx * dx + dySq <= rSq && drawData[(rowOffset + x) * 4 + 3] > 20) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Evaluates a child's drawing against a clean template mask canvas (without dot grids or fold axes)
 * using a ~15px soft corridor and distributed contour checkpoints / sectors.
 */
export function evaluateDrawingMatch(
  drawCanvas: HTMLCanvasElement | null,
  maskCanvas: HTMLCanvasElement | null,
  options: DrawingMatchOptions
): DrawingMatchResult {
  if (!drawCanvas || !maskCanvas) return EMPTY_DRAWING_MATCH;
  const drawCtx = drawCanvas.getContext('2d');
  const maskCtx = maskCanvas.getContext('2d');
  if (!drawCtx || !maskCtx) return EMPTY_DRAWING_MATCH;

  const w = drawCanvas.width;
  const h = drawCanvas.height;
  if (w === 0 || h === 0) return EMPTY_DRAWING_MATCH;

  const corridorRadiusPx = options.corridorRadiusPx ?? 15;
  const cellSize = 3;
  const softRadiusCells = Math.max(1, Math.round(corridorRadiusPx / cellSize));
  const minPixels = options.minPixels ?? (options.mode === 'splatter' ? 450 : 350);
  const minCoveragePct = options.minCoveragePct ?? 65;
  const minOnTargetPct = options.minOnTargetPct ?? 58;
  const minCenterPct = options.minCenterPct ?? 40;
  const minCircleSectors = options.minCircleSectors ?? 6;
  const minRays = options.minRays ?? 5;

  const cols = Math.ceil(w / cellSize);
  const rows = Math.ceil(h / cellSize);
  const totalCells = cols * rows;

  const maskData = maskCtx.getImageData(0, 0, w, h).data;
  const drawData = drawCtx.getImageData(0, 0, w, h).data;

  const maskCells = new Uint8Array(totalCells);
  const softZoneCells = new Uint8Array(totalCells);

  // 1. Scan clean mask canvas (pure template contour pixels only)
  if (options.mode === 'contour') {
    for (let y = 0; y < h; y++) {
      const gy = Math.floor(y / cellSize);
      const rowOffset = y * w;
      for (let x = 0; x < w; x++) {
        if (maskData[(rowOffset + x) * 4 + 3] > 20) {
          maskCells[gy * cols + Math.floor(x / cellSize)] = 1;
        }
      }
    }

    // 2. Dilate mask into a ~15px Euclidean soft corridor
    const maxDistSq = softRadiusCells * softRadiusCells;
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        if (maskCells[gy * cols + gx] === 0) continue;
        for (let dy = -softRadiusCells; dy <= softRadiusCells; dy++) {
          const ny = gy + dy;
          if (ny < 0 || ny >= rows) continue;
          for (let dx = -softRadiusCells; dx <= softRadiusCells; dx++) {
            const nx = gx + dx;
            if (nx < 0 || nx >= cols) continue;
            if (dx * dx + dy * dy <= maxDistSq) {
              softZoneCells[ny * cols + nx] = 1;
            }
          }
        }
      }
    }
  }

  // 3. Scan user-drawn pixels
  const minCx = w * 0.14;
  const maxCx = w * 0.86;
  const minCy = h * 0.12;
  const maxCy = h * 0.88;

  let drawnPixels = 0;
  let onTargetPixels = 0;
  let centerPixels = 0;

  for (let y = 0; y < h; y++) {
    const gy = Math.floor(y / cellSize);
    const rowOffset = y * w;
    const inCy = y >= minCy && y <= maxCy;
    for (let x = 0; x < w; x++) {
      if (drawData[(rowOffset + x) * 4 + 3] <= 20) continue;

      drawnPixels++;
      const cIdx = gy * cols + Math.floor(x / cellSize);
      if (softZoneCells[cIdx] === 1) {
        onTargetPixels++;
      }
      if (inCy && x >= minCx && x <= maxCx) {
        centerPixels++;
      }
    }
  }

  const centerPct = drawnPixels > 0 ? Math.round((centerPixels / drawnPixels) * 100) : 0;

  if (options.mode === 'splatter') {
    const usedColorCount = options.usedColorCount ?? 0;
    const strokeCount = options.strokeCount ?? 0;
    const targetStrokes = options.targetStrokes ?? 5;
    const enoughColorsOrDrops = usedColorCount >= 2 || strokeCount >= targetStrokes;
    const isReady =
      drawnPixels >= minPixels && centerPct >= minCenterPct && enoughColorsOrDrops;

    const pxProgress = Math.min(1, drawnPixels / minPixels);
    const varietyProgress = Math.min(
      1,
      Math.max(usedColorCount / 2, strokeCount / Math.max(1, targetStrokes))
    );
    const rawReadiness = Math.round((pxProgress * 0.55 + varietyProgress * 0.45) * 100);
    const readinessPct =
      drawnPixels === 0
        ? 0
        : centerPct < minCenterPct && drawnPixels >= 150
        ? Math.min(40, rawReadiness)
        : isReady
        ? Math.max(80, Math.min(100, rawReadiness))
        : Math.min(75, rawReadiness);

    return {
      drawnPixels,
      coveragePct: centerPct,
      onTargetPct: centerPct,
      centerPct,
      circleSectorsHit: 0,
      circleSectorsTotal: 0,
      raysHit: 0,
      raysTotal: 0,
      readinessPct,
      isReady,
    };
  }

  const onTargetPct = drawnPixels > 0 ? Math.round((onTargetPixels / drawnPixels) * 100) : 0;
  const isOnTarget = drawnPixels < 120 || onTargetPct >= minOnTargetPct;

  // 4A. Sun sector + ray checkpoint evaluation
  if (options.sunCheckpoints) {
    const { circleSectors, rays } = options.sunCheckpoints;
    let circleSectorsHit = 0;
    for (const sectorPts of circleSectors) {
      let ptsHit = 0;
      for (const pt of sectorPts) {
        if (hasDrawnPixelNear(drawData, w, h, pt.x, pt.y, corridorRadiusPx)) {
          ptsHit++;
        }
      }
      if (ptsHit >= 2) circleSectorsHit++;
    }

    let raysHit = 0;
    for (const rayPts of rays) {
      let allHit = true;
      for (const pt of rayPts) {
        if (!hasDrawnPixelNear(drawData, w, h, pt.x, pt.y, corridorRadiusPx)) {
          allHit = false;
          break;
        }
      }
      if (allHit) raysHit++;
    }

    const totalParts = circleSectors.length + rays.length;
    const coveragePct =
      totalParts > 0 ? Math.round(((circleSectorsHit + raysHit) / totalParts) * 100) : 0;

    const isReady =
      drawnPixels >= minPixels &&
      onTargetPct >= minOnTargetPct &&
      circleSectorsHit >= minCircleSectors &&
      raysHit >= minRays;

    const sectorProg = Math.min(1, circleSectorsHit / minCircleSectors);
    const rayProg = Math.min(1, raysHit / minRays);
    const pxProg = Math.min(1, drawnPixels / minPixels);
    const rawReadiness = Math.round((sectorProg * 0.45 + rayProg * 0.45 + pxProg * 0.1) * 100);
    const readinessPct =
      drawnPixels === 0
        ? 0
        : !isOnTarget
        ? Math.min(55, rawReadiness)
        : isReady
        ? 100
        : Math.min(95, rawReadiness);

    return {
      drawnPixels,
      coveragePct,
      onTargetPct,
      centerPct,
      circleSectorsHit,
      circleSectorsTotal: circleSectors.length,
      raysHit,
      raysTotal: rays.length,
      readinessPct,
      isReady,
    };
  }

  // 4B. General contour checkpoint evaluation (waves, butterfly, rocket)
  const checkpoints = options.checkpoints ?? [];
  let coveredCheckpoints = 0;
  for (const pt of checkpoints) {
    if (hasDrawnPixelNear(drawData, w, h, pt.x, pt.y, corridorRadiusPx)) {
      coveredCheckpoints++;
    }
  }

  const coveragePct =
    checkpoints.length > 0 ? Math.round((coveredCheckpoints / checkpoints.length) * 100) : 100;

  const isReady =
    drawnPixels >= minPixels &&
    coveragePct >= minCoveragePct &&
    onTargetPct >= minOnTargetPct;

  const covProg = Math.min(1, coveragePct / minCoveragePct);
  const pxProg = Math.min(1, drawnPixels / minPixels);
  const rawReadiness = Math.round((covProg * 0.9 + pxProg * 0.1) * 100);
  const readinessPct =
    drawnPixels === 0
      ? 0
      : !isOnTarget
      ? Math.min(55, rawReadiness)
      : isReady
      ? 100
      : Math.min(95, rawReadiness);

  return {
    drawnPixels,
    coveragePct,
    onTargetPct,
    centerPct,
    circleSectorsHit: 0,
    circleSectorsTotal: 0,
    raysHit: 0,
    raysTotal: 0,
    readinessPct,
    isReady,
  };
}

function buildSunCheckpoints(w: number, h: number): SunSectorCheckpoints {
  const cx = w / 2;
  const cy = h / 2;
  const r = 56;

  const circleSectors: CheckpointPoint[][] = [];
  for (let s = 0; s < 8; s++) {
    const startAng = (s / 8) * Math.PI * 2;
    const step = (Math.PI * 2) / 8;
    circleSectors.push([
      { x: cx + Math.cos(startAng + step * 0.25) * r, y: cy + Math.sin(startAng + step * 0.25) * r },
      { x: cx + Math.cos(startAng + step * 0.5) * r, y: cy + Math.sin(startAng + step * 0.5) * r },
      { x: cx + Math.cos(startAng + step * 0.75) * r, y: cy + Math.sin(startAng + step * 0.75) * r },
    ]);
  }

  const rays: CheckpointPoint[][] = [];
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    rays.push([
      { x: cx + Math.cos(ang) * (r + 20), y: cy + Math.sin(ang) * (r + 20) },
      { x: cx + Math.cos(ang) * (r + 38), y: cy + Math.sin(ang) * (r + 38) },
    ]);
  }

  return { circleSectors, rays };
}

function buildWaveCheckpoints(w: number): CheckpointPoint[] {
  const pts: CheckpointPoint[] = [];
  const xStart = 48;
  const xEnd = w - 48;
  const samples = 18;

  [95, 145, 195].forEach((yBase) => {
    for (let i = 0; i < samples; i++) {
      const x = xStart + ((xEnd - xStart) * i) / (samples - 1);
      const y = yBase + Math.sin((x - 40) * 0.045) * 18;
      pts.push({ x, y });
    }
  });

  const arcSamples = 14;
  for (let i = 0; i < arcSamples; i++) {
    const ang = Math.PI + (Math.PI * i) / (arcSamples - 1);
    pts.push({
      x: w / 2 + Math.cos(ang) * 105,
      y: 130 + Math.sin(ang) * 105,
    });
  }

  return pts;
}

function buildSymmetryCheckpoints(mode: 'butterfly' | 'rocket', w: number, h: number): CheckpointPoint[] {
  const pts: CheckpointPoint[] = [];

  if (mode === 'butterfly') {
    // Body ellipse perimeter
    for (let i = 0; i < 10; i++) {
      const t = (i / 10) * Math.PI * 2;
      pts.push({ x: w / 2 + Math.cos(t) * 8, y: h / 2 + 4 + Math.sin(t) * 48 });
    }
    // Left & right wings (rotated ellipses)
    [-1, 1].forEach((dir) => {
      const uCx = w / 2 + dir * 68;
      const uCy = h / 2 - 28;
      const uRot = dir * -0.25;
      for (let i = 0; i < 16; i++) {
        const t = (i / 16) * Math.PI * 2;
        const lx = Math.cos(t) * 54;
        const ly = Math.sin(t) * 42;
        pts.push({
          x: uCx + lx * Math.cos(uRot) - ly * Math.sin(uRot),
          y: uCy + lx * Math.sin(uRot) + ly * Math.cos(uRot),
        });
      }

      const lCx = w / 2 + dir * 50;
      const lCy = h / 2 + 42;
      const lRot = dir * 0.2;
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        const lx = Math.cos(t) * 36;
        const ly = Math.sin(t) * 30;
        pts.push({
          x: lCx + lx * Math.cos(lRot) - ly * Math.sin(lRot),
          y: lCy + lx * Math.sin(lRot) + ly * Math.cos(lRot),
        });
      }
    });
    return pts;
  }

  // Rocket checkpoints (both mirrored sides + center window)
  [-1, 1].forEach((dir) => {
    const p0 = { x: w / 2, y: 28 };
    const p1 = { x: w / 2 + dir * 48, y: 95 };
    const p2 = { x: w / 2 + dir * 36, y: 178 };
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const mt = 1 - t;
      pts.push({
        x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
        y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
      });
    }
    // Bottom hull line
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      pts.push({ x: w / 2 + dir * 36 * (1 - t), y: 178 });
    }
    // Fin triangle edges
    const f0 = { x: w / 2 + dir * 36, y: 142 };
    const f1 = { x: w / 2 + dir * 66, y: 188 };
    const f2 = { x: w / 2 + dir * 36, y: 178 };
    for (let i = 0; i < 4; i++) {
      const t = (i + 0.5) / 4;
      pts.push({ x: f0.x + (f1.x - f0.x) * t, y: f0.y + (f1.y - f0.y) * t });
      pts.push({ x: f1.x + (f2.x - f1.x) * t, y: f1.y + (f2.y - f1.y) * t });
    }
  });

  // Center window
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2;
    pts.push({ x: w / 2 + Math.cos(t) * 16, y: 108 + Math.sin(t) * 16 });
  }

  return pts;
}

// =========================================================================
// 1. CANVAS DRAW & SPLATTER ART (1-dars & 2-dars)
// =========================================================================
export const CanvasDrawStage: React.FC<ArtGrade1StageProps> = ({
  round,
  solved,
  onSolve,
  onStepSuccess,
  onStepMistake,
}) => {
  const data = round.canvasData ?? {
    mode: 'trace_sun',
    guideLabel: 'Quyoshcha',
    palette: [
      { id: 'yellow', label: 'Sariq', hex: '#FACC15' },
      { id: 'orange', label: "To'q sariq", hex: '#F97316' },
    ],
    defaultColor: '#FACC15',
    targetStrokes: 5,
  };

  const guideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const usedColorsRef = useRef<Set<string>>(new Set());
  const strokeCountRef = useRef(0);
  const lastEvalTimeRef = useRef(0);
  const notifiedReadyRef = useRef(false);

  const [selectedColor, setSelectedColor] = useState(data.defaultColor);
  const [brushRadius, setBrushRadius] = useState<number>(8);
  const [splatterMode, setSplatterMode] = useState(data.mode === 'splatter_art');
  const [matchState, setMatchState] = useState<DrawingMatchResult>(EMPTY_DRAWING_MATCH);

  const W = 520;
  const H = 270;

  const sunCheckpoints = useMemo(
    () => (data.mode === 'trace_sun' ? buildSunCheckpoints(W, H) : undefined),
    [data.mode]
  );
  const waveCheckpoints = useMemo(
    () => (data.mode === 'trace_waves' ? buildWaveCheckpoints(W) : undefined),
    [data.mode]
  );

  const getEvalOptions = useCallback(
    (): DrawingMatchOptions => ({
      mode: data.mode === 'splatter_art' ? 'splatter' : 'contour',
      corridorRadiusPx: 15,
      minCoveragePct: 65,
      minOnTargetPct: 58,
      sunCheckpoints,
      checkpoints: waveCheckpoints,
      minCircleSectors: 6,
      minRays: 5,
      usedColorCount: usedColorsRef.current.size,
      strokeCount: strokeCountRef.current,
      targetStrokes: data.targetStrokes,
    }),
    [data.mode, data.targetStrokes, sunCheckpoints, waveCheckpoints]
  );

  const runEvaluation = useCallback(
    (force = false) => {
      const now = performance.now();
      if (!force && now - lastEvalTimeRef.current < 110) return;
      lastEvalTimeRef.current = now;

      const result = evaluateDrawingMatch(
        drawCanvasRef.current,
        maskCanvasRef.current,
        getEvalOptions()
      );
      setMatchState(result);

      if (result.isReady && !notifiedReadyRef.current) {
        notifiedReadyRef.current = true;
        onStepSuccess?.("Ajoyib! Endi rasmni tugatish uchun «Tayyor!» tugmasini bosing.");
      }
    },
    [getEvalOptions, onStepSuccess]
  );

  // Reset drawing state when round changes
  useEffect(() => {
    setSelectedColor(data.defaultColor);
    setSplatterMode(data.mode === 'splatter_art');
    usedColorsRef.current = new Set();
    strokeCountRef.current = 0;
    notifiedReadyRef.current = false;
    setMatchState(EMPTY_DRAWING_MATCH);
    drawCanvasRef.current?.getContext('2d')?.clearRect(0, 0, W, H);
  }, [round, data.defaultColor, data.mode]);

  // Draw dashed guide on visual canvas AND solid pure contour onto separate maskCanvas
  useEffect(() => {
    const canvas = guideCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!maskCanvasRef.current) {
      const m = document.createElement('canvas');
      m.width = W;
      m.height = H;
      maskCanvasRef.current = m;
    }
    const maskCtx = maskCanvasRef.current.getContext('2d');

    ctx.clearRect(0, 0, W, H);
    maskCtx?.clearRect(0, 0, W, H);

    const drawTemplate = (targetCtx: CanvasRenderingContext2D, isMask: boolean) => {
      targetCtx.save();
      targetCtx.setLineDash(isMask ? [] : [7, 7]);
      targetCtx.lineWidth = isMask ? 4 : 3;
      targetCtx.strokeStyle = isMask ? '#000000' : '#94A3B8';

      if (data.mode === 'trace_sun') {
        const cx = W / 2;
        const cy = H / 2;
        const r = 56;
        targetCtx.beginPath();
        targetCtx.arc(cx, cy, r, 0, Math.PI * 2);
        targetCtx.stroke();

        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2;
          targetCtx.beginPath();
          targetCtx.moveTo(cx + Math.cos(ang) * (r + 12), cy + Math.sin(ang) * (r + 12));
          targetCtx.lineTo(cx + Math.cos(ang) * (r + 48), cy + Math.sin(ang) * (r + 48));
          targetCtx.stroke();
        }

        // Cute faint smile guide (included in soft corridor mask so tracing face doesn't count off-target)
        targetCtx.setLineDash([]);
        targetCtx.fillStyle = isMask ? '#000000' : '#CBD5E1';
        targetCtx.beginPath();
        targetCtx.arc(cx - 18, cy - 10, 4, 0, Math.PI * 2);
        targetCtx.arc(cx + 18, cy - 10, 4, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.beginPath();
        targetCtx.arc(cx, cy + 4, 22, 0.2, Math.PI - 0.2);
        targetCtx.strokeStyle = isMask ? '#000000' : '#CBD5E1';
        targetCtx.lineWidth = isMask ? 3.5 : 2.5;
        targetCtx.stroke();
      } else if (data.mode === 'trace_waves') {
        [95, 145, 195].forEach((yBase) => {
          targetCtx.beginPath();
          for (let x = 40; x <= W - 40; x += 4) {
            const y = yBase + Math.sin((x - 40) * 0.045) * 18;
            if (x === 40) targetCtx.moveTo(x, y);
            else targetCtx.lineTo(x, y);
          }
          targetCtx.stroke();
        });
        targetCtx.strokeStyle = isMask ? '#000000' : '#CBD5E1';
        targetCtx.beginPath();
        targetCtx.arc(W / 2, 130, 105, Math.PI, 0);
        targetCtx.stroke();
      } else if (!isMask) {
        // Splatter art: visual silhouette cue only
        targetCtx.strokeStyle = '#CBD5E1';
        targetCtx.lineWidth = 2;
        if (data.subjectHint === 'Qushcha') {
          targetCtx.beginPath();
          targetCtx.ellipse(W / 2, H / 2 + 10, 56, 38, -0.15, 0, Math.PI * 2);
          targetCtx.stroke();
          targetCtx.beginPath();
          targetCtx.arc(W / 2 + 52, H / 2 - 22, 22, 0, Math.PI * 2);
          targetCtx.stroke();
        } else {
          targetCtx.beginPath();
          targetCtx.arc(W / 2, H / 2 - 12, 22, 0, Math.PI * 2);
          targetCtx.stroke();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            targetCtx.beginPath();
            targetCtx.arc(W / 2 + Math.cos(a) * 44, H / 2 - 12 + Math.sin(a) * 44, 20, 0, Math.PI * 2);
            targetCtx.stroke();
          }
        }
      }
      targetCtx.restore();
    };

    drawTemplate(ctx, false);
    if (maskCtx) drawTemplate(maskCtx, true);
  }, [data.mode, data.subjectHint]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const paintSplatter = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string) => {
    ctx.save();
    ctx.fillStyle = color;
    const mainR = brushRadius * 1.65;
    ctx.beginPath();
    ctx.arc(x, y, mainR, 0, Math.PI * 2);
    ctx.fill();

    // Organic surrounding droplets
    const drops = 9;
    for (let i = 0; i < drops; i++) {
      const ang = (i / drops) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const dist = mainR + 5 + Math.random() * 20;
      const dr = 1.6 + Math.random() * (brushRadius * 0.65);
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, dr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (solved) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    drawingRef.current = true;
    lastPtRef.current = pt;
    usedColorsRef.current.add(selectedColor);
    strokeCountRef.current += 1;

    if (splatterMode) {
      paintSplatter(ctx, pt.x, pt.y, selectedColor);
      soundEngine.playEquip();
    } else {
      ctx.fillStyle = selectedColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushRadius / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    runEvaluation(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || solved) return;
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const pt = getCanvasPoint(e);
    const prev = lastPtRef.current ?? pt;

    ctx.save();
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = brushRadius;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    if (splatterMode && Math.hypot(pt.x - prev.x, pt.y - prev.y) > 18) {
      paintSplatter(ctx, pt.x, pt.y, selectedColor);
      strokeCountRef.current += 1;
    }

    lastPtRef.current = pt;
    runEvaluation(false);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    runEvaluation(true);
  };

  const handleClear = () => {
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    usedColorsRef.current = new Set();
    strokeCountRef.current = 0;
    notifiedReadyRef.current = false;
    setMatchState(EMPTY_DRAWING_MATCH);
    soundEngine.playEquip();
  };

  const handleFinish = () => {
    if (solved) return;
    const result = evaluateDrawingMatch(
      drawCanvasRef.current,
      maskCanvasRef.current,
      getEvalOptions()
    );
    setMatchState(result);

    if (data.mode === 'splatter_art') {
      if (result.drawnPixels < 450) {
        soundEngine.playWrong();
        onStepMistake?.("Rasm juda kichkina bo'lib qoldi, kontur bo'ylab ko'proq chizing!");
        return;
      }
      if (result.centerPct < 40) {
        soundEngine.playWrong();
        onStepMistake?.(
          "Bo'yoqlarni burchakka emas, markazdagi shakl atrofiga tushirib ko'ring!"
        );
        return;
      }
      if (usedColorsRef.current.size < 2 && strokeCountRef.current < data.targetStrokes) {
        soundEngine.playWrong();
        onStepMistake?.(
          "Yana bir nechta bo'yoq tomchisi qo'shing yoki ikkinchi rangdan ham foydalaning!"
        );
        return;
      }
      onSolve();
      return;
    }

    if (result.drawnPixels < 350) {
      soundEngine.playWrong();
      onStepMistake?.("Rasm juda kichkina bo'lib qoldi, kontur bo'ylab ko'proq chizing!");
      return;
    }
    if (result.onTargetPct < 58) {
      soundEngine.playWrong();
      onStepMistake?.(
        "Namuna tashqarisiga ortiqcha chiziqlar chizib yubordingiz. Ortiqchasini tozalab, kontur ustidan chizing!"
      );
      return;
    }
    if (data.mode === 'trace_sun') {
      if (result.circleSectorsHit < 6) {
        soundEngine.playWrong();
        onStepMistake?.(
          `Quyosh doirasi to'liq chizilmadi (${result.circleSectorsHit}/8) — aylana bo'ylab chizib tugating!`
        );
        return;
      }
      if (result.raysHit < 5) {
        soundEngine.playWrong();
        onStepMistake?.(
          `Quyosh nurlari kam chiqdi (${result.raysHit}/10) — kamida 5 ta nur ustidan chizing!`
        );
        return;
      }
    } else if (result.coveragePct < 65) {
      soundEngine.playWrong();
      onStepMistake?.(
        "Rasmingiz chala qoldi — shablonning qolgan qismlarini ham chizib tugating!"
      );
      return;
    }

    onSolve();
  };

  const isOffTarget =
    data.mode !== 'splatter_art' &&
    matchState.drawnPixels >= 120 &&
    matchState.onTargetPct < 58;

  return (
    <div className="space-y-3">
      {/* Toolbar: Palette + Brush Sizes + Clear + Live Readiness Meter */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {data.palette.map((c) => {
              const active = selectedColor === c.hex;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedColor(c.hex);
                    soundEngine.playEquip();
                  }}
                  title={c.label}
                  aria-label={`${c.label} rang`}
                  className={`w-9 h-9 rounded-xl border-2 transition-transform cursor-pointer flex items-center justify-center ${
                    active ? 'border-slate-900 scale-105 shadow-sm' : 'border-white shadow-xs hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {active && <Check className="w-4 h-4 text-white drop-shadow" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {data.mode === 'splatter_art' && (
              <button
                type="button"
                onClick={() => setSplatterMode((m) => !m)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors ${
                  splatterMode
                    ? 'bg-purple-600 border-purple-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{splatterMode ? 'Tomchi rejimi' : 'Mo‘yqalam'}</span>
              </button>
            )}

            {[
              { size: 5, label: 'Ingichka' },
              { size: 9, label: 'O‘rta' },
              { size: 15, label: 'Qalin' },
            ].map((b) => (
              <button
                key={b.size}
                type="button"
                onClick={() => setBrushRadius(b.size)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  brushRadius === b.size
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {b.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClear}
              disabled={solved}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tozalash</span>
            </button>
          </div>
        </div>

        {/* Soft Coverage Readiness Indicator */}
        <div className="flex items-center gap-3 pt-1 border-t border-slate-200/80">
          <span className="text-xs font-bold text-slate-700 shrink-0 font-mono-num tabular-nums">
            {data.mode === 'splatter_art'
              ? `Tayyorlik: ${matchState.readinessPct}%`
              : data.mode === 'trace_sun'
              ? `Doira: ${matchState.circleSectorsHit}/8 · Nurlar: ${matchState.raysHit}/10 · Tayyorlik: ${matchState.readinessPct}%`
              : `Moslik: ${matchState.coveragePct}% · Tayyorlik: ${matchState.readinessPct}%`}
          </span>
          <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                isOffTarget
                  ? 'bg-amber-500'
                  : matchState.isReady
                  ? 'bg-emerald-500'
                  : 'bg-purple-600'
              }`}
              style={{ width: `${matchState.readinessPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Layered Canvas Paper */}
      <div
        className="relative rounded-2xl border-2 border-purple-200 bg-white overflow-hidden shadow-inner"
        style={{
          backgroundImage: 'radial-gradient(#E2E8F0 1.25px, transparent 1.25px)',
          backgroundSize: '28px 28px',
          backgroundPosition: '10px 10px',
        }}
      >
        <canvas
          ref={guideCanvasRef}
          width={W}
          height={H}
          className="w-full h-[230px] sm:h-[260px] block pointer-events-none"
        />
        <canvas
          ref={drawCanvasRef}
          width={W}
          height={H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
        />
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-600">
          {matchState.isReady
            ? 'Rasm tayyor! «Tayyor!» tugmasini bosing.'
            : isOffTarget
            ? 'Markazdagi uzuq chiziqlar ustidan chizing'
            : data.mode === 'splatter_art'
            ? 'Markazga rang-barang bo‘yoq tomchilari tushiring'
            : 'Uzuq chiziqli namuna ustidan chizing'}
        </span>

        <button
          type="button"
          onClick={handleFinish}
          disabled={solved}
          className={`px-5 py-2.5 rounded-xl font-display font-bold text-sm transition-colors cursor-pointer flex items-center gap-2 ${
            matchState.isReady
              ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm'
              : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
          }`}
        >
          <Paintbrush className="w-4 h-4" />
          <span>Tayyor!</span>
        </button>
      </div>
    </div>
  );
};

// =========================================================================
// 2. PROPORTION SCALE & SHAPE HOUSE (3-dars)
// =========================================================================
export const ProportionScaleStage: React.FC<ArtGrade1StageProps> = ({
  round,
  solved,
  onSolve,
  onStepSuccess,
  onStepMistake,
}) => {
  const data = round.proportionData ?? { mode: 'animal_scale' };
  const [leftScale, setLeftScale] = useState(data.leftAnimal?.initialScale ?? 45);
  const [rightScale, setRightScale] = useState(data.rightAnimal?.initialScale ?? 75);
  const [placedHouseIds, setPlacedHouseIds] = useState<string[]>([]);

  useEffect(() => {
    setLeftScale(data.leftAnimal?.initialScale ?? 45);
    setRightScale(data.rightAnimal?.initialScale ?? 75);
    setPlacedHouseIds([]);
  }, [round]);

  if (data.mode === 'shape_house') {
    const parts = data.houseParts ?? [];
    const handlePickPart = (partId: string) => {
      if (solved || placedHouseIds.includes(partId)) return;
      const next = [...placedHouseIds, partId];
      setPlacedHouseIds(next);
      soundEngine.playEquip();
      if (next.length >= parts.length) {
        onSolve();
      } else {
        onStepSuccess?.(`Ajoyib! Qolgan shakllarni ham joylashtiring (${next.length}/${parts.length}).`);
      }
    };

    const hasWall = placedHouseIds.includes('wall');
    const hasRoof = placedHouseIds.includes('roof');
    const hasDoor = placedHouseIds.includes('door');
    const hasWindow = placedHouseIds.includes('window');

    return (
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* SVG House Blueprint */}
        <div className="sm:col-span-7 rounded-2xl border border-slate-200 bg-sky-50/70 p-4 flex items-center justify-center">
          <svg viewBox="0 0 260 220" className="w-full max-w-[260px] h-auto">
            {/* Ground */}
            <rect x="10" y="190" width="240" height="20" rx="8" fill="#86EFAC" />

            {/* Roof Triangle */}
            <polygon
              points="130,22 45,95 215,95"
              fill={hasRoof ? '#EF4444' : '#FFFFFF'}
              fillOpacity={hasRoof ? 1 : 0.7}
              stroke={hasRoof ? '#B91C1C' : '#94A3B8'}
              strokeWidth="3"
              strokeDasharray={hasRoof ? undefined : '6 5'}
            />

            {/* Wall Square */}
            <rect
              x="60"
              y="95"
              width="140"
              height="95"
              rx="4"
              fill={hasWall ? '#FDE68A' : '#FFFFFF'}
              fillOpacity={hasWall ? 1 : 0.7}
              stroke={hasWall ? '#D97706' : '#94A3B8'}
              strokeWidth="3"
              strokeDasharray={hasWall ? undefined : '6 5'}
            />

            {/* Door Rectangle */}
            <rect
              x="82"
              y="130"
              width="38"
              height="60"
              rx="4"
              fill={hasDoor ? '#92400E' : '#F1F5F9'}
              stroke={hasDoor ? '#78350F' : '#94A3B8'}
              strokeWidth="2.5"
              strokeDasharray={hasDoor ? undefined : '5 4'}
            />

            {/* Window Circle */}
            <circle
              cx="162"
              cy="138"
              r="22"
              fill={hasWindow ? '#38BDF8' : '#F1F5F9'}
              stroke={hasWindow ? '#0284C7' : '#94A3B8'}
              strokeWidth="2.5"
              strokeDasharray={hasWindow ? undefined : '5 4'}
            />
            {hasWindow && (
              <>
                <line x1="162" y1="116" x2="162" y2="160" stroke="#FFFFFF" strokeWidth="2.5" />
                <line x1="140" y1="138" x2="184" y2="138" stroke="#FFFFFF" strokeWidth="2.5" />
              </>
            )}
          </svg>
        </div>

        {/* Shape Buttons */}
        <div className="sm:col-span-5 space-y-2.5">
          <div className="text-xs font-bold text-slate-600">
            Shakllarni bosing ({placedHouseIds.length} / {parts.length}):
          </div>
          {parts.map((p) => {
            const placed = placedHouseIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={placed || solved}
                onClick={() => handlePickPart(p.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  placed
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-white border-slate-200 hover:border-purple-400 hover:bg-purple-50/40 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-5 h-5 rounded-md border border-black/10 shrink-0"
                    style={{ backgroundColor: p.colorHex }}
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-sm leading-tight">{p.shapeName}</div>
                    <div className="text-xs text-slate-500">{p.slotLabel}</div>
                  </div>
                </div>
                {placed && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const left = data.leftAnimal ?? { emoji: '🐘', label: 'Fil', initialScale: 45, minTarget: 75, maxTarget: 100 };
  const right = data.rightAnimal ?? { emoji: '🐭', label: 'Sichqoncha', initialScale: 75, minTarget: 15, maxTarget: 40 };

  const handleCheckScale = () => {
    if (solved) return;
    const leftOk = leftScale >= left.minTarget && leftScale <= left.maxTarget;
    const rightOk = rightScale >= right.minTarget && rightScale <= right.maxTarget;
    if (leftOk && rightOk) {
      onSolve();
      return;
    }
    soundEngine.playWrong();
    if (!leftOk) {
      onStepMistake?.(`${left.label} juda katta hayvon! Uni kattaroq qiling (${left.minTarget}% dan yuqori).`);
    } else {
      onStepMistake?.(`${right.label} juda kichkina! Uni kichraytiring (${right.maxTarget}% gacha).`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {[
          { item: left, val: leftScale, setVal: setLeftScale },
          { item: right, val: rightScale, setVal: setRightScale },
        ].map(({ item, val, setVal }) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col items-center gap-3"
          >
            <div className="h-28 w-full rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden">
              <span
                className="leading-none select-none transition-transform duration-150"
                style={{ fontSize: `${Math.round(22 + val * 0.68)}px` }}
                aria-hidden="true"
              >
                {item.emoji}
              </span>
            </div>

            <div className="w-full space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>{item.label}</span>
                <span className="font-mono-num tabular-nums text-purple-700">
                  O‘lcham: {val}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={solved}
                  onClick={() => setVal((v) => Math.max(15, v - 10))}
                  aria-label={`${item.label}ni kichraytirish`}
                  className="w-9 h-9 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Minus className="w-4 h-4 text-slate-700" />
                </button>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={val}
                  disabled={solved}
                  onChange={(e) => setVal(Number(e.target.value))}
                  aria-label={`${item.label} o'lchami`}
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <button
                  type="button"
                  disabled={solved}
                  onClick={() => setVal((v) => Math.min(100, v + 10))}
                  aria-label={`${item.label}ni kattalashtirish`}
                  className="w-9 h-9 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4 text-slate-700" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleCheckScale}
          disabled={solved}
          className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-display font-bold text-sm shadow-sm cursor-pointer"
        >
          Tekshirish
        </button>
      </div>
    </div>
  );
};

// =========================================================================
// 3. WARM / COOL COLOR SORT & COLOR MIXING LAB (4-dars)
// =========================================================================
export const ColorTempSortStage: React.FC<ArtGrade1StageProps> = ({
  round,
  solved,
  onSolve,
  onStepSuccess,
  onStepMistake,
}) => {
  const data = round.colorSortData ?? { mode: 'temp_buckets', items: [] };
  const [itemIdx, setItemIdx] = useState(0);
  const [mixIdx, setMixIdx] = useState(0);
  const [pickedMixId, setPickedMixId] = useState<string | null>(null);

  useEffect(() => {
    setItemIdx(0);
    setMixIdx(0);
    setPickedMixId(null);
  }, [round]);

  if (data.mode === 'color_mix') {
    const puzzles = data.mixPuzzles ?? [];
    const current = puzzles[mixIdx];
    if (!current) return null;

    const handlePickChoice = (choice: (typeof current.choices)[number]) => {
      if (solved || pickedMixId) return;
      if (choice.isCorrect) {
        setPickedMixId(choice.id);
        soundEngine.playCorrect();
        if (mixIdx + 1 < puzzles.length) {
          onStepSuccess?.(`${choice.name} hosil bo'ldi!`);
          window.setTimeout(() => {
            setMixIdx((i) => i + 1);
            setPickedMixId(null);
          }, 850);
        } else {
          onSolve();
        }
      } else {
        soundEngine.playWrong();
        onStepMistake?.(
          `${current.colorA.name} va ${current.colorB.name} qo'shilsa ${choice.name} chiqmaydi. Qayta o'ylab ko'ring!`
        );
      }
    };

    const matchedChoice = current.choices.find((c) => c.id === pickedMixId);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 font-mono-num tabular-nums">
          <span>Rang aralashtirish laboratoriyasi</span>
          <span>
            {mixIdx + 1} / {puzzles.length}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-wrap items-center justify-center gap-4">
          <div className="flex flex-col items-center gap-1.5">
            <div
              className="w-16 h-16 rounded-2xl border-2 border-white shadow-md"
              style={{ backgroundColor: current.colorA.hex }}
            />
            <span className="text-xs font-bold text-slate-700">{current.colorA.name}</span>
          </div>

          <span className="text-2xl font-display font-black text-slate-400">+</span>

          <div className="flex flex-col items-center gap-1.5">
            <div
              className="w-16 h-16 rounded-2xl border-2 border-white shadow-md"
              style={{ backgroundColor: current.colorB.hex }}
            />
            <span className="text-xs font-bold text-slate-700">{current.colorB.name}</span>
          </div>

          <span className="text-2xl font-display font-black text-slate-400">=</span>

          <div className="flex flex-col items-center gap-1.5">
            <div
              className="w-16 h-16 rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-center text-xl font-black text-slate-400 shadow-inner transition-colors"
              style={matchedChoice ? { backgroundColor: matchedChoice.hex, borderStyle: 'solid', borderColor: '#FFFFFF' } : undefined}
            >
              {!matchedChoice ? '?' : ''}
            </div>
            <span className="text-xs font-bold text-slate-700">
              {matchedChoice ? matchedChoice.name : 'Yangi rang'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {current.choices.map((ch) => (
            <button
              key={ch.id}
              type="button"
              disabled={solved || Boolean(pickedMixId)}
              onClick={() => handlePickChoice(ch)}
              className="p-3 rounded-2xl border-2 border-slate-200 bg-white hover:border-purple-400 hover:bg-purple-50/40 flex flex-col items-center gap-2 cursor-pointer transition-colors"
            >
              <span
                className="w-10 h-10 rounded-xl border border-black/10 shadow-xs"
                style={{ backgroundColor: ch.hex }}
              />
              <span className="font-display font-bold text-sm text-slate-800">{ch.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const items = data.items ?? [];
  const current = items[itemIdx];
  if (!current) return null;

  const handleSort = (bucket: 'warm' | 'cool') => {
    if (solved) return;
    if (current.temp === bucket) {
      soundEngine.playEquip();
      if (itemIdx + 1 < items.length) {
        onStepSuccess?.(`To'g'ri! ${current.label} ${bucket === 'warm' ? 'iliq' : 'sovuq'} rang.`);
        setItemIdx((i) => i + 1);
      } else {
        onSolve();
      }
    } else {
      soundEngine.playWrong();
      onStepMistake?.(
        `${current.colorName} rang ${current.temp === 'warm' ? 'quyoshni (iliq)' : 'suv va muzni (sovuq)'} eslatadi!`
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-xs font-semibold text-slate-500 text-center font-mono-num tabular-nums">
        Rasm {itemIdx + 1} / {items.length}
      </div>

      {/* Item Card */}
      <motion.div
        key={current.id}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mx-auto max-w-xs rounded-2xl border-2 border-slate-200 bg-white p-5 flex flex-col items-center gap-2 shadow-sm"
      >
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl border"
          style={{ backgroundColor: `${current.colorHex}20`, borderColor: `${current.colorHex}55` }}
        >
          {current.emoji}
        </div>
        <div className="font-display font-extrabold text-base text-slate-900">{current.label}</div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: current.colorHex }} />
          <span>{current.colorName}</span>
        </div>
      </motion.div>

      {/* Warm vs Cool Baskets */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={solved}
          onClick={() => handleSort('warm')}
          className="p-4 rounded-2xl border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 flex flex-col items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Sun className="w-7 h-7 text-amber-500" />
          <span className="font-display font-extrabold text-sm sm:text-base">Iliq ranglar</span>
          <span className="text-xs text-amber-800">Qizil, sariq, to‘q sariq</span>
        </button>

        <button
          type="button"
          disabled={solved}
          onClick={() => handleSort('cool')}
          className="p-4 rounded-2xl border-2 border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-950 flex flex-col items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Snowflake className="w-7 h-7 text-sky-500" />
          <span className="font-display font-extrabold text-sm sm:text-base">Sovuq ranglar</span>
          <span className="text-xs text-sky-800">Ko‘k, moviy, binafsha</span>
        </button>
      </div>
    </div>
  );
};

// =========================================================================
// 4. STAMP COLLAGE (5-dars: Barglar/O'rmon & 9-dars: Bahor/Kaft izi)
// =========================================================================
interface PlacedStamp {
  id: string;
  emoji: string;
  xPct: number;
  yPct: number;
  rotate: number;
}

export const StampCollageStage: React.FC<ArtGrade1StageProps> = ({
  round,
  solved,
  onSolve,
  onStepSuccess,
  onStepMistake,
}) => {
  const data = round.stampData ?? {
    scene: 'autumn_tree',
    stamps: [{ id: 'leaf', emoji: '🍂', label: 'Barg', colorHex: '#F59E0B' }],
    targetCount: 6,
  };

  const [selectedStamp, setSelectedStamp] = useState(data.stamps[0]);
  const [placed, setPlaced] = useState<PlacedStamp[]>([]);

  useEffect(() => {
    setSelectedStamp(data.stamps[0]);
    setPlaced([]);
  }, [round, data.stamps]);

  const handleBoardTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (solved || !selectedStamp) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(10, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));

    soundEngine.playEquip();
    const next: PlacedStamp[] = [
      ...placed,
      {
        id: `${Date.now()}-${Math.random()}`,
        emoji: selectedStamp.emoji,
        xPct,
        yPct,
        rotate: Math.round((Math.random() - 0.5) * 32),
      },
    ];
    setPlaced(next);
    if (next.length === data.targetCount) {
      onStepSuccess?.("Ajoyib bezadingiz! Endi «Tayyor!» tugmasini bosing.");
    }
  };

  const handleDone = () => {
    if (solved) return;
    if (placed.length < data.targetCount) {
      soundEngine.playWrong();
      onStepMistake?.(
        `Sahna ustiga kamida ${data.targetCount} ta muhr bosing (${placed.length}/${data.targetCount}).`
      );
      return;
    }
    onSolve();
  };

  return (
    <div className="space-y-3">
      {/* Stamp Picker */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {data.stamps.map((st) => {
            const active = selectedStamp?.id === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setSelectedStamp(st);
                  soundEngine.playEquip();
                }}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-purple-600 border-purple-700 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-lg leading-none">{st.emoji}</span>
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={placed.length === 0 || solved}
          onClick={() => setPlaced((p) => p.slice(0, -1))}
          className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-40"
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span>Orqaga</span>
        </button>
      </div>

      {/* Interactive Scenic Canvas */}
      <div
        onClick={handleBoardTap}
        role="button"
        tabIndex={0}
        aria-label="Muhr bosish maydoni"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!solved && selectedStamp) {
              soundEngine.playEquip();
              setPlaced((p) => [
                ...p,
                {
                  id: `${Date.now()}`,
                  emoji: selectedStamp.emoji,
                  xPct: 25 + Math.random() * 50,
                  yPct: 25 + Math.random() * 45,
                  rotate: 0,
                },
              ]);
            }
          }
        }}
        className="relative h-[240px] sm:h-[260px] rounded-2xl border-2 border-purple-200 overflow-hidden cursor-crosshair select-none bg-gradient-to-b from-sky-100 via-amber-50/40 to-emerald-100"
      >
        {/* Background SVG Illustration per Scene */}
        <svg viewBox="0 0 500 260" className="w-full h-full pointer-events-none" preserveAspectRatio="none">
          {data.scene === 'autumn_tree' && (
            <>
              <rect x="0" y="215" width="500" height="45" fill="#FDE68A" />
              {/* Trunk & Branches */}
              <path d="M235 225 L235 125 L175 75 M235 135 L295 72 M250 225 L250 110 L250 58" stroke="#78350F" strokeWidth="18" strokeLinecap="round" fill="none" />
              <path d="M240 120 L165 95 M245 105 L325 100" stroke="#78350F" strokeWidth="10" strokeLinecap="round" fill="none" />
            </>
          )}
          {data.scene === 'autumn_forest' && (
            <>
              <rect x="0" y="212" width="500" height="48" fill="#FCD34D" />
              {/* Two trees */}
              <path d="M145 220 L145 110 L100 65 M145 125 L195 75" stroke="#78350F" strokeWidth="14" strokeLinecap="round" fill="none" />
              <path d="M350 220 L350 100 L300 60 M350 120 L405 70" stroke="#78350F" strokeWidth="16" strokeLinecap="round" fill="none" />
            </>
          )}
          {data.scene === 'spring_branch' && (
            <>
              <rect x="0" y="0" width="500" height="260" fill="#EFF6FF" />
              <circle cx="430" cy="48" r="26" fill="#FDE047" />
              {/* Spring branch */}
              <path d="M35 195 Q180 120 445 95" stroke="#78350F" strokeWidth="14" strokeLinecap="round" fill="none" />
              <path d="M175 142 Q220 90 275 62" stroke="#78350F" strokeWidth="8" strokeLinecap="round" fill="none" />
              <path d="M295 118 Q340 148 390 155" stroke="#78350F" strokeWidth="7" strokeLinecap="round" fill="none" />
            </>
          )}
          {data.scene === 'handprint_bird' && (
            <>
              <rect x="0" y="0" width="500" height="260" fill="#FAF5FF" />
              {/* Handprint silhouette */}
              <g fill="#FDE68A" stroke="#D97706" strokeWidth="3">
                <ellipse cx="250" cy="170" rx="52" ry="44" />
                <rect x="165" y="128" width="24" height="58" rx="12" transform="rotate(-35 177 157)" />
                <rect x="200" y="82" width="24" height="72" rx="12" transform="rotate(-14 212 118)" />
                <rect x="238" y="68" width="24" height="78" rx="12" />
                <rect x="276" y="82" width="24" height="72" rx="12" transform="rotate(14 288 118)" />
                <rect x="308" y="106" width="22" height="62" rx="11" transform="rotate(28 319 137)" />
              </g>
              {/* Beak + eye */}
              <polygon points="152,140 135,148 156,154" fill="#EF4444" />
              <circle cx="164" cy="142" r="4" fill="#0F172A" />
            </>
          )}
        </svg>

        {/* Placed Stamps */}
        {placed.map((st) => (
          <motion.span
            key={st.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: st.rotate }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            style={{ left: `${st.xPct}%`, top: `${st.yPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl sm:text-4xl leading-none pointer-events-none drop-shadow-xs"
          >
            {st.emoji}
          </motion.span>
        ))}

        {placed.length === 0 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/90 border border-slate-200 text-xs font-semibold text-slate-600 pointer-events-none whitespace-nowrap">
            Muhr qo‘yish uchun sahna ustiga bosing!
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-600 font-mono-num tabular-nums">
          Qo‘yilgan muhrlar: {placed.length} / {data.targetCount}
        </span>

        <button
          type="button"
          onClick={handleDone}
          disabled={solved}
          className={`px-5 py-2.5 rounded-xl font-display font-bold text-sm transition-colors cursor-pointer flex items-center gap-2 ${
            placed.length >= data.targetCount
              ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm'
              : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Tayyor!</span>
        </button>
      </div>
    </div>
  );
};

// =========================================================================
// 5. ORNAMENT PATTERN (6-dars: Yo'lsimon naqsh)
// =========================================================================
const PatternShapeSvg: React.FC<{
  shape: 'circle' | 'triangle' | 'square' | 'diamond' | 'star';
  colorHex: string;
  size?: number;
}> = ({ shape, colorHex, size = 38 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    {shape === 'circle' && <circle cx="20" cy="20" r="15" fill={colorHex} />}
    {shape === 'square' && <rect x="6" y="6" width="28" height="28" rx="4" fill={colorHex} />}
    {shape === 'triangle' && <polygon points="20,5 35,34 5,34" fill={colorHex} />}
    {shape === 'diamond' && <polygon points="20,4 35,20 20,36 5,20" fill={colorHex} />}
    {shape === 'star' && (
      <polygon
        points="20,3 24.8,13.6 36.2,15 27.8,22.8 30,34.2 20,28.5 10,34.2 12.2,22.8 3.8,15 15.2,13.6"
        fill={colorHex}
      />
    )}
  </svg>
);

export const OrnamentPatternStage: React.FC<ArtGrade1StageProps> = ({
  round,
  solved,
  onSolve,
  onStepMistake,
}) => {
  const data = round.patternData;
  const [filledCorrect, setFilledCorrect] = useState(false);

  useEffect(() => {
    setFilledCorrect(false);
  }, [round]);

  if (!data) return null;

  const handleChoose = (opt: (typeof data.options)[number]) => {
    if (solved || filledCorrect) return;
    if (opt.isCorrect) {
      setFilledCorrect(true);
      onSolve();
    } else {
      soundEngine.playWrong();
      onStepMistake?.(`«${opt.label}» bu joyga mos kelmadi. Naqsh tartibini yana bir ko‘ring!`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-xs font-bold text-slate-600 text-center">{data.title}</div>

      {/* Ornamental Strip */}
      <div className="rounded-2xl border-2 border-purple-200 bg-purple-50/40 p-4 flex flex-wrap items-center justify-center gap-2.5">
        {data.sequence.map((item, idx) => (
          <div
            key={idx}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 ${
              item.missing && !filledCorrect
                ? 'bg-white border-dashed border-purple-500 text-purple-600 font-display font-black text-xl'
                : 'bg-white border-slate-200 shadow-xs'
            }`}
            title={item.label}
          >
            {item.missing && !filledCorrect ? (
              '?'
            ) : (
              <PatternShapeSvg shape={item.shape} colorHex={item.colorHex} />
            )}
          </div>
        ))}
      </div>

      {/* Options */}
      <div className="grid grid-cols-3 gap-3">
        {data.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            disabled={solved || filledCorrect}
            onClick={() => handleChoose(opt)}
            className="p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-purple-500 hover:bg-purple-50/40 flex flex-col items-center gap-2 cursor-pointer transition-colors"
          >
            <PatternShapeSvg shape={opt.shape} colorHex={opt.colorHex} size={42} />
            <span className="text-xs sm:text-sm font-bold text-slate-800 text-center">
              {opt.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

// =========================================================================
// 6. SHAPE TO ART: SNOWMAN & WINTER SCENE (7-dars)
// =========================================================================
export const ShapeToArtStage: React.FC<ArtGrade1StageProps> = ({
  round,
  solved,
  onSolve,
  onStepSuccess,
  onStepMistake,
}) => {
  const data = round.shapeData ?? { mode: 'snowman_build', parts: [] };
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [round]);

  const handleTapPart = (idx: number) => {
    if (solved || idx < step) return;
    if (idx === step) {
      soundEngine.playEquip();
      const next = step + 1;
      setStep(next);
      if (next >= data.parts.length) {
        onSolve();
      } else {
        onStepSuccess?.(`Ajoyib! Endi keyingi qismni qo‘shing (${next}/${data.parts.length}).`);
      }
    } else {
      soundEngine.playWrong();
      onStepMistake?.(data.parts[step]?.hint || 'Avval oldingi qismni joylashtiring!');
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
      {/* Winter Visual Canvas */}
      <div className="sm:col-span-6 rounded-2xl border-2 border-sky-200 bg-gradient-to-b from-sky-800 to-sky-500 p-4 flex items-center justify-center min-h-[220px]">
        <svg viewBox="0 0 220 200" className="w-full max-w-[220px] h-auto">
          {/* Snowy ground */}
          <rect x="0" y="170" width="220" height="30" rx="8" fill="#FFFFFF" />

          {data.mode === 'snowman_build' ? (
            <>
              {/* Base ball */}
              {step >= 1 && <circle cx="110" cy="145" r="34" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />}
              {/* Middle ball */}
              {step >= 2 && <circle cx="110" cy="100" r="25" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />}
              {/* Head + eyes */}
              {step >= 3 && (
                <>
                  <circle cx="110" cy="62" r="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                  <circle cx="104" cy="58" r="2.2" fill="#0F172A" />
                  <circle cx="116" cy="58" r="2.2" fill="#0F172A" />
                  <path d="M104 68 Q110 73 116 68" stroke="#0F172A" strokeWidth="2" fill="none" />
                </>
              )}
              {/* Carrot nose */}
              {step >= 4 && <polygon points="110,62 128,65 110,68" fill="#F97316" />}
              {/* Top hat & scarf */}
              {step >= 5 && (
                <>
                  <rect x="92" y="43" width="36" height="5" rx="2" fill="#1E293B" />
                  <rect x="98" y="25" width="24" height="19" rx="2" fill="#334155" />
                  <rect x="94" y="78" width="32" height="7" rx="3" fill="#EF4444" />
                </>
              )}
            </>
          ) : (
            <>
              {/* Pine Tree */}
              {step >= 1 && (
                <>
                  <rect x="102" y="148" width="16" height="24" fill="#78350F" />
                  <polygon points="110,55 62,152 158,152" fill="#16A34A" />
                  <polygon points="110,38 74,108 146,108" fill="#22C55E" />
                </>
              )}
              {step >= 2 && (
                <text x="40" y="55" fontSize="24">
                  ❄️
                </text>
              )}
              {step >= 3 && (
                <text x="165" y="75" fontSize="24">
                  ❄️
                </text>
              )}
              {step >= 4 && (
                <text x="160" y="42" fontSize="26">
                  🌙
                </text>
              )}
            </>
          )}
        </svg>
      </div>

      {/* Step Parts */}
      <div className="sm:col-span-6 space-y-2">
        <div className="text-xs font-bold text-slate-600">
          Qismlarni tartib bilan bosing ({step} / {data.parts.length}):
        </div>
        {data.parts.map((p, idx) => {
          const done = idx < step;
          return (
            <button
              key={p.id}
              type="button"
              disabled={done || solved}
              onClick={() => handleTapPart(idx)}
              className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                done
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 hover:border-purple-400 hover:bg-purple-50/40 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xl leading-none">{p.emoji}</span>
                <span className="font-bold text-sm">{p.label}</span>
              </div>
              {done && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// =========================================================================
// 7. PIXEL GRID DRAWING (8-dars: Svetofor, Mashina, Qasr)
// =========================================================================
export const PixelGridStage: React.FC<ArtGrade1StageProps> = ({
  round,
  solved,
  onSolve,
  onStepMistake,
}) => {
  const data = round.pixelData;
  const n = data?.gridSize ?? 8;

  const [grid, setGrid] = useState<string[][]>(() =>
    Array.from({ length: n }, () => Array.from({ length: n }, () => ''))
  );
  const [selectedColorId, setSelectedColorId] = useState<string>(data?.palette[0]?.id ?? '');
  const [isPainting, setIsPainting] = useState(false);
  const [hintCell, setHintCell] = useState<{ r: number; c: number } | null>(null);

  useEffect(() => {
    setGrid(Array.from({ length: n }, () => Array.from({ length: n }, () => '')));
    setSelectedColorId(data?.palette[0]?.id ?? '');
    setHintCell(null);
  }, [round, n, data?.palette]);

  useEffect(() => {
    const stopPaint = () => setIsPainting(false);
    window.addEventListener('pointerup', stopPaint);
    return () => window.removeEventListener('pointerup', stopPaint);
  }, []);

  const colorMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of data?.palette ?? []) {
      map.set(p.id, p.hex);
    }
    return map;
  }, [data?.palette]);

  const stats = useMemo(() => {
    if (!data) return { matched: 0, totalTargets: 0, wrongExtras: 0 };
    let matched = 0;
    let totalTargets = 0;
    let wrongExtras = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const expected = data.targetGrid[r]?.[c] ?? '';
        const actual = grid[r]?.[c] ?? '';
        if (expected) {
          totalTargets += 1;
          if (actual === expected) matched += 1;
        } else if (actual) {
          wrongExtras += 1;
        }
      }
    }
    return { matched, totalTargets, wrongExtras };
  }, [data, grid, n]);

  const paintCell = useCallback(
    (r: number, c: number, toggleIfSame = false) => {
      if (solved) return;
      setHintCell(null);
      setGrid((prev) => {
        const cur = prev[r][c];
        const nextVal = toggleIfSame && cur === selectedColorId ? '' : selectedColorId;
        if (cur === nextVal) return prev;
        const copy = prev.map((row) => [...row]);
        copy[r][c] = nextVal;
        return copy;
      });
    },
    [selectedColorId, solved]
  );

  // Auto-solve as soon as 100% of cells match cleanly
  useEffect(() => {
    if (!solved && data && stats.totalTargets > 0 && stats.matched === stats.totalTargets && stats.wrongExtras === 0) {
      onSolve();
    }
  }, [solved, data, stats, onSolve]);

  if (!data) return null;

  const handleCheck = () => {
    if (solved) return;
    if (stats.matched === stats.totalTargets && stats.wrongExtras === 0) {
      onSolve();
      return;
    }
    soundEngine.playWrong();
    if (stats.wrongExtras > 0) {
      onStepMistake?.("Ortiqcha bo'yalgan kataklar bor! O'chirg'ich bilan tozalab ko'ring.");
    } else {
      onStepMistake?.(
        `Hali ${stats.totalTargets - stats.matched} ta katak qoldi. Chapdagi namunaga qarang!`
      );
    }
  };

  const handleShowHint = () => {
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const exp = data.targetGrid[r]?.[c] ?? '';
        if ((grid[r]?.[c] ?? '') !== exp) {
          setHintCell({ r, c });
          if (exp) setSelectedColorId(exp);
          soundEngine.playEquip();
          return;
        }
      }
    }
  };

  return (
    <div className="space-y-3">
      {/* Palette & Tools */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {data.palette.map((p) => {
            const active = selectedColorId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedColorId(p.id);
                  soundEngine.playEquip();
                }}
                className={`px-2.5 py-1.5 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'border-slate-900 bg-white shadow-sm text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="w-4 h-4 rounded-md border border-black/15" style={{ backgroundColor: p.hex }} />
                <span>{p.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSelectedColorId('')}
            className={`px-2.5 py-1.5 rounded-xl border-2 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              selectedColorId === ''
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>O‘chirg‘ich</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShowHint}
            className="px-2.5 py-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Yordam</span>
          </button>
          <button
            type="button"
            onClick={() => setGrid(Array.from({ length: n }, () => Array.from({ length: n }, () => '')))}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tozalash</span>
          </button>
        </div>
      </div>

      {/* Reference vs Interactive 8x8 Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Left Reference */}
        <div className="sm:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-3 flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-slate-700">Namuna: {data.title}</div>
          <div
            className="grid gap-0.5 bg-slate-300 p-1 rounded-xl"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {data.targetGrid.map((row, r) =>
              row.map((cell, c) => (
                <div
                  key={`ref-${r}-${c}`}
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-[2px]"
                  style={{ backgroundColor: cell ? colorMap.get(cell) ?? '#CBD5E1' : '#FFFFFF' }}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Interactive Canvas Grid */}
        <div className="sm:col-span-7 rounded-2xl border-2 border-purple-200 bg-white p-3 flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-purple-800">Sizning daftaringiz (kataklarni bosing)</div>
          <div
            className="grid gap-1 bg-slate-200 p-1.5 rounded-xl touch-none select-none"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const isHint = hintCell?.r === r && hintCell?.c === c;
                return (
                  <button
                    key={`edit-${r}-${c}`}
                    type="button"
                    disabled={solved}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setIsPainting(true);
                      paintCell(r, c, true);
                    }}
                    onPointerEnter={() => {
                      if (isPainting) paintCell(r, c, false);
                    }}
                    aria-label={`${r + 1}-qator ${c + 1}-katak`}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-sm transition-transform cursor-pointer ${
                      isHint ? 'ring-4 ring-amber-400' : 'hover:scale-95'
                    }`}
                    style={{
                      backgroundColor: cell ? colorMap.get(cell) ?? '#FFFFFF' : '#FFFFFF',
                    }}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-600 font-mono-num tabular-nums">
          To‘g‘ri kataklar: {stats.matched} / {stats.totalTargets}
        </span>

        <button
          type="button"
          onClick={handleCheck}
          disabled={solved}
          className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-display font-bold text-sm cursor-pointer shadow-sm"
        >
          Tekshirish
        </button>
      </div>
    </div>
  );
};

// =========================================================================
// 8. SYMMETRY MIRROR BOARD / MONOTIPIYA (10-dars)
// =========================================================================
export const SymmetryMirrorStage: React.FC<ArtGrade1StageProps> = ({
  round,
  solved,
  onSolve,
  onStepSuccess,
  onStepMistake,
}) => {
  const data = round.mirrorData ?? {
    mode: 'butterfly',
    guideTitle: 'Monotipiya — Kapalak',
    palette: [{ id: 'purple', label: 'Binafsha', hex: '#9333EA' }],
    defaultColor: '#9333EA',
    targetStrokes: 4,
  };

  const guideRef = useRef<HTMLCanvasElement | null>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const lastEvalTimeRef = useRef(0);
  const notifiedReadyRef = useRef(false);

  const [selectedColor, setSelectedColor] = useState(data.defaultColor);
  const [matchState, setMatchState] = useState<DrawingMatchResult>(EMPTY_DRAWING_MATCH);

  const W = 520;
  const H = 260;

  const symmetryCheckpoints = useMemo(
    () => buildSymmetryCheckpoints(data.mode, W, H),
    [data.mode]
  );

  const getEvalOptions = useCallback(
    (): DrawingMatchOptions => ({
      mode: 'contour',
      corridorRadiusPx: 15,
      minCoveragePct: 65,
      minOnTargetPct: 58,
      checkpoints: symmetryCheckpoints,
    }),
    [symmetryCheckpoints]
  );

  const runEvaluation = useCallback(
    (force = false) => {
      const now = performance.now();
      if (!force && now - lastEvalTimeRef.current < 110) return;
      lastEvalTimeRef.current = now;

      const result = evaluateDrawingMatch(
        drawRef.current,
        maskRef.current,
        getEvalOptions()
      );
      setMatchState(result);

      if (result.isReady && !notifiedReadyRef.current) {
        notifiedReadyRef.current = true;
        onStepSuccess?.("Ko'zgu rasmi tayyor bo'ldi! «Tayyor!» tugmasini bosing.");
      }
    },
    [getEvalOptions, onStepSuccess]
  );

  useEffect(() => {
    setSelectedColor(data.defaultColor);
    notifiedReadyRef.current = false;
    setMatchState(EMPTY_DRAWING_MATCH);
    const dCtx = drawRef.current?.getContext('2d');
    dCtx?.clearRect(0, 0, W, H);
  }, [round, data.defaultColor]);

  // Draw symmetry fold axis & ghost guide on visual canvas + pure contours on maskRef
  useEffect(() => {
    const canvas = guideRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    if (!maskRef.current) {
      const m = document.createElement('canvas');
      m.width = W;
      m.height = H;
      maskRef.current = m;
    }
    const maskCtx = maskRef.current.getContext('2d');

    ctx.clearRect(0, 0, W, H);
    maskCtx?.clearRect(0, 0, W, H);

    // Visual-only center fold line
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = '#9333EA';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2, 14);
    ctx.lineTo(W / 2, H - 14);
    ctx.stroke();
    ctx.restore();

    const drawSymmetryContours = (targetCtx: CanvasRenderingContext2D, isMask: boolean) => {
      targetCtx.save();
      targetCtx.strokeStyle = isMask ? '#000000' : '#CBD5E1';
      targetCtx.lineWidth = isMask ? 4 : 2.5;
      if (data.mode === 'butterfly') {
        targetCtx.setLineDash([]);
        if (isMask) {
          targetCtx.beginPath();
          targetCtx.ellipse(W / 2, H / 2 + 4, 8, 48, 0, 0, Math.PI * 2);
          targetCtx.stroke();
        } else {
          targetCtx.fillStyle = '#E2E8F0';
          targetCtx.beginPath();
          targetCtx.ellipse(W / 2, H / 2 + 4, 8, 48, 0, 0, Math.PI * 2);
          targetCtx.fill();
        }

        targetCtx.setLineDash(isMask ? [] : [6, 6]);
        [-1, 1].forEach((dir) => {
          targetCtx.beginPath();
          targetCtx.ellipse(W / 2 + dir * 68, H / 2 - 28, 54, 42, dir * -0.25, 0, Math.PI * 2);
          targetCtx.stroke();
          targetCtx.beginPath();
          targetCtx.ellipse(W / 2 + dir * 50, H / 2 + 42, 36, 30, dir * 0.2, 0, Math.PI * 2);
          targetCtx.stroke();
        });
      } else {
        targetCtx.setLineDash(isMask ? [] : [6, 6]);
        [-1, 1].forEach((dir) => {
          targetCtx.beginPath();
          targetCtx.moveTo(W / 2, 28);
          targetCtx.quadraticCurveTo(W / 2 + dir * 48, 95, W / 2 + dir * 36, 178);
          targetCtx.lineTo(W / 2, 178);
          targetCtx.stroke();
          targetCtx.beginPath();
          targetCtx.moveTo(W / 2 + dir * 36, 142);
          targetCtx.lineTo(W / 2 + dir * 66, 188);
          targetCtx.lineTo(W / 2 + dir * 36, 178);
          targetCtx.stroke();
        });
        targetCtx.beginPath();
        targetCtx.arc(W / 2, 108, 16, 0, Math.PI * 2);
        targetCtx.stroke();
      }
      targetCtx.restore();
    };

    drawSymmetryContours(ctx, false);
    if (maskCtx) drawSymmetryContours(maskCtx, true);
  }, [data.mode]);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const drawMirroredDot = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = selectedColor;
    [x, W - x].forEach((px) => {
      ctx.beginPath();
      ctx.arc(px, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const drawMirroredLine = (
    ctx: CanvasRenderingContext2D,
    p1: { x: number; y: number },
    p2: { x: number; y: number }
  ) => {
    ctx.save();
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(W - p1.x, p1.y);
    ctx.lineTo(W - p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (solved) return;
    const canvas = drawRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPt(e);
    drawingRef.current = true;
    lastPtRef.current = pt;
    drawMirroredDot(ctx, pt.x, pt.y);
    runEvaluation(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || solved) return;
    const ctx = drawRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPt(e);
    const prev = lastPtRef.current ?? pt;
    drawMirroredLine(ctx, prev, pt);
    lastPtRef.current = pt;
    runEvaluation(false);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    runEvaluation(true);
  };

  const handleFinish = () => {
    if (solved) return;
    const result = evaluateDrawingMatch(
      drawRef.current,
      maskRef.current,
      getEvalOptions()
    );
    setMatchState(result);

    if (result.drawnPixels < 350) {
      soundEngine.playWrong();
      onStepMistake?.("Rasm juda kichkina bo'lib qoldi, kontur bo'ylab ko'proq chizing!");
      return;
    }
    if (result.onTargetPct < 58) {
      soundEngine.playWrong();
      onStepMistake?.(
        "Namuna tashqarisiga ortiqcha chiziqlar chizib yubordingiz. Ortiqchasini tozalab, kontur ustidan chizing!"
      );
      return;
    }
    if (result.coveragePct < 65) {
      soundEngine.playWrong();
      onStepMistake?.(
        "Rasmingiz chala qoldi — shablonning qolgan qismlarini ham chizib tugating!"
      );
      return;
    }

    onSolve();
  };

  const isOffTarget = matchState.drawnPixels >= 120 && matchState.onTargetPct < 58;

  return (
    <div className="space-y-3">
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {data.palette.map((c) => {
              const active = selectedColor === c.hex;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedColor(c.hex);
                    soundEngine.playEquip();
                  }}
                  aria-label={`${c.label} rang`}
                  className={`w-9 h-9 rounded-xl border-2 cursor-pointer flex items-center justify-center transition-transform ${
                    active ? 'border-slate-900 scale-105 shadow-sm' : 'border-white shadow-xs hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {active && <Check className="w-4 h-4 text-white drop-shadow" />}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-bold text-purple-800">
            Bir tomonga chizing — narigi tomoni o‘zi chiziladi!
          </span>

          <button
            type="button"
            disabled={solved}
            onClick={() => {
              drawRef.current?.getContext('2d')?.clearRect(0, 0, W, H);
              notifiedReadyRef.current = false;
              setMatchState(EMPTY_DRAWING_MATCH);
              soundEngine.playEquip();
            }}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tozalash</span>
          </button>
        </div>

        {/* Soft Coverage Readiness Indicator */}
        <div className="flex items-center gap-3 pt-1 border-t border-slate-200/80">
          <span className="text-xs font-bold text-slate-700 shrink-0 font-mono-num tabular-nums">
            Moslik: {matchState.coveragePct}% · Tayyorlik: {matchState.readinessPct}%
          </span>
          <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                isOffTarget
                  ? 'bg-amber-500'
                  : matchState.isReady
                  ? 'bg-emerald-500'
                  : 'bg-purple-600'
              }`}
              style={{ width: `${matchState.readinessPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="relative rounded-2xl border-2 border-purple-200 bg-white overflow-hidden shadow-inner">
        <canvas
          ref={guideRef}
          width={W}
          height={H}
          className="w-full h-[230px] sm:h-[260px] block pointer-events-none"
        />
        <canvas
          ref={drawRef}
          width={W}
          height={H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-600">
          {matchState.isReady
            ? 'Ko‘zgu rasmi tayyor! «Tayyor!» tugmasini bosing.'
            : isOffTarget
            ? 'Markazdagi uzuq chiziqlar ustidan chizing'
            : 'Bir tomondagi kontur ustidan chizing'}
        </span>

        <button
          type="button"
          onClick={handleFinish}
          disabled={solved}
          className={`px-5 py-2.5 rounded-xl font-display font-bold text-sm transition-colors cursor-pointer flex items-center gap-2 ${
            matchState.isReady
              ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm'
              : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Tayyor!</span>
        </button>
      </div>
    </div>
  );
};
