import React, { useEffect, useState } from 'react';
import { Camera, Check, Download, RotateCcw, Save, Share2, X } from 'lucide-react';
import {
  PhotoAspectRatio,
  PhotoCaptureOptions,
  PhotoFrameStyle,
  PhotoLocationId,
  PhotoPoseId,
  PlayerProfile,
} from '../types';
import { getLevelProgress } from '../data/gamification';
import {
  addAlbumPhoto,
  downloadDataUrl,
  formatUzbekDate,
  shareDataUrl,
} from '../utils/photoAlbum';
import { soundEngine } from '../utils/sound';

interface PhotoModeOverlayProps {
  profile: PlayerProfile;
  isSeated: boolean;
  activeLocation: PhotoLocationId;
  activePose: PhotoPoseId;
  captureRef: React.MutableRefObject<((opts: PhotoCaptureOptions) => string | null) | null>;
  onSelectLocation: (loc: PhotoLocationId) => void;
  onSelectPose: (pose: PhotoPoseId) => void;
  onAlbumUpdated?: (count: number) => void;
  onExit: () => void;
}

const LOCATION_OPTIONS: { id: PhotoLocationId; label: string }[] = [
  { id: 'current', label: 'Hozirgi joy' },
  { id: 'gate', label: 'Darvoza' },
  { id: 'courtyard', label: 'Hovli' },
  { id: 'floor1', label: '1-qavat' },
  { id: 'gym', label: 'Sport zali' },
  { id: 'library', label: 'Kutubxona' },
  { id: 'cafeteria', label: 'Oshxona' },
];

const POSE_OPTIONS: { id: PhotoPoseId; label: string }[] = [
  { id: 'idle', label: 'Tik' },
  { id: 'salom', label: 'Salom' },
  { id: 'qarsak', label: 'Qarsak' },
  { id: 'quvonch', label: 'Quvonch' },
  { id: 'milliy_raqs', label: 'Milliy raqs' },
];

const FRAME_OPTIONS: { id: PhotoFrameStyle; label: string }[] = [
  { id: 'clean', label: 'Toza' },
  { id: 'school', label: 'Maktab' },
  { id: 'gold', label: 'Oltin' },
];

const ASPECT_OPTIONS: { id: PhotoAspectRatio; label: string }[] = [
  { id: '16:9', label: '16:9' },
  { id: '1:1', label: '1:1' },
  { id: '4:5', label: '4:5' },
];

export const PhotoModeOverlay: React.FC<PhotoModeOverlayProps> = ({
  profile,
  isSeated,
  activeLocation,
  activePose,
  captureRef,
  onSelectLocation,
  onSelectPose,
  onAlbumUpdated,
  onExit,
}) => {
  const [frame, setFrame] = useState<PhotoFrameStyle>('school');
  const [aspect, setAspect] = useState<PhotoAspectRatio>('16:9');
  const [flashing, setFlashing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (previewUrl) setPreviewUrl(null);
        else onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewUrl, onExit]);

  const stopEvent = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const handleCapture = () => {
    if (!captureRef.current) return;
    const levelInfo = getLevelProgress(profile.xp);
    const fullName =
      (profile.lastName ? `${profile.name} ${profile.lastName}` : profile.name).trim() ||
      "O'quvchi";

    soundEngine.playCameraShutter();
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 300);

    const captured = captureRef.current({
      aspect,
      frame,
      studentName: fullName,
      grade: profile.grade,
      level: levelInfo.level,
      dateLabel: formatUzbekDate(new Date()),
    });

    if (captured) {
      setSavedNotice(false);
      setPreviewUrl(captured);
    }
  };

  const safeName = (profile.name || 'oquvchi').toLowerCase().replace(/[^a-z0-9]+/gi, '-');
  const filename = `bilimlar-foto-${safeName}-${Date.now()}.png`;

  const handleSave = async () => {
    if (!previewUrl || saving) return;
    setSaving(true);
    try {
      const locLabel =
        LOCATION_OPTIONS.find((l) => l.id === activeLocation)?.label ?? 'Maktab';
      const updated = await addAlbumPhoto(profile.id || 'default', {
        kind: 'photo',
        title: `${profile.name} · ${locLabel}`,
        dataUrl: previewUrl,
      });
      onAlbumUpdated?.(updated.length);
      soundEngine.playEquip();
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  const cropRatioStyle =
    aspect === '16:9'
      ? 'aspect-video w-[min(92vw,1080px)] max-h-[70dvh]'
      : aspect === '1:1'
      ? 'aspect-square h-[min(64dvh,78vw)]'
      : 'aspect-[4/5] h-[min(66dvh,92vw)]';

  return (
    <div className="fixed inset-0 z-40 pointer-events-none select-none">
      {/* Subtle Aspect Crop Guide (only while framing) */}
      {!previewUrl && (
        <div className="fixed inset-0 flex items-center justify-center pb-28 sm:pb-32 pointer-events-none">
          <div
            className={`${cropRatioStyle} border-2 border-white/85 rounded-2xl shadow-[0_0_0_9999px_rgba(15,23,42,0.34)] transition-all duration-200`}
          />
        </div>
      )}

      {/* Soft White Shutter Flash (opacity-only, 0.3s) */}
      <div
        className={`fixed inset-0 bg-white pointer-events-none transition-opacity duration-300 z-50 ${
          flashing ? 'opacity-90' : 'opacity-0'
        }`}
        style={{ willChange: 'opacity' }}
      />

      {/* Top Exit Bar */}
      <div
        onPointerDown={stopEvent}
        onWheel={stopEvent}
        className="fixed top-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-auto z-40"
      >
        <div className="bg-slate-900/85 text-white rounded-xl px-3.5 py-2 font-display font-extrabold text-xs sm:text-sm border border-white/15">
          📸 3D Foto · Kamerani barmoq/sichqoncha bilan burang
        </div>

        <button
          type="button"
          onClick={onExit}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-white/20 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <X className="w-4 h-4" />
          <span>✕ Chiqish (Esc)</span>
        </button>
      </div>

      {/* Bottom Controls OR Shot Preview */}
      {previewUrl ? (
        <div
          onPointerDown={stopEvent}
          onWheel={stopEvent}
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
        >
          <div className="w-[780px] max-w-full max-h-[92dvh] overflow-y-auto bg-white rounded-3xl border border-slate-200 shadow-2xl p-4 sm:p-5 text-slate-900">
            <div className="w-full max-h-[60dvh] rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
              <img
                src={previewUrl}
                alt="Olingan 3D surat"
                className="max-h-[60dvh] w-full object-contain"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{savedNotice ? 'Saqlandi!' : '💾 Albomga saqlash'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playEquip();
                  downloadDataUrl(previewUrl, filename);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>⬇️ PNG Yuklab olish</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  soundEngine.playEquip();
                  await shareDataUrl(
                    previewUrl,
                    filename,
                    `3D Bilimlar Maktabi — ${profile.name}`
                  );
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-4 h-4" />
                <span>📤 Ulashish</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>🔄 Qayta olish</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onPointerDown={stopEvent}
          onWheel={stopEvent}
          className="fixed bottom-3 inset-x-3 flex justify-center pointer-events-auto z-40"
        >
          <div className="w-full max-w-4xl bg-slate-900/90 border border-white/15 rounded-2xl p-2.5 sm:p-3 text-white shadow-2xl space-y-2">
            {/* Row 1: Location & Pose */}
            <div className="flex flex-col lg:flex-row lg:items-center gap-2 justify-between">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                <span className="text-[11px] font-bold text-slate-300 shrink-0 mr-1">Joy:</span>
                {LOCATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectLocation(opt.id)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                      activeLocation === opt.id
                        ? 'bg-sky-500 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                <span className="text-[11px] font-bold text-slate-300 shrink-0 mr-1">Poza:</span>
                {isSeated ? (
                  <span className="min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold bg-amber-500 text-slate-950 whitespace-nowrap shrink-0 flex items-center">
                    O&apos;tirish
                  </span>
                ) : (
                  POSE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectPose(opt.id)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                        activePose === opt.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-white/10 hover:bg-white/20 text-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Row 2: Frame, Aspect, Shutter */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-bold text-slate-300 mr-0.5">Ramka:</span>
                  {FRAME_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFrame(opt.id)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                        frame === opt.id
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-white/10 hover:bg-white/20 text-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-bold text-slate-300 mr-0.5">Format:</span>
                  {ASPECT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAspect(opt.id)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-mono-num font-bold transition cursor-pointer whitespace-nowrap ${
                        aspect === opt.id
                          ? 'bg-white text-slate-950'
                          : 'bg-white/10 hover:bg-white/20 text-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCapture}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-display font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-lg transition cursor-pointer whitespace-nowrap ml-auto"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>📸 Rasmga olish</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
