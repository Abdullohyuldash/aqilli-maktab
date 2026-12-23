import React, { useEffect, useState } from 'react';
import { Check, Download, Loader2, Share2, Save, X } from 'lucide-react';
import { PlayerProfile } from '../types';
import {
  CertificatePose,
  CertificateTheme,
  generateCertificatePng,
} from '../utils/certificateCanvas';
import {
  addAlbumPhoto,
  downloadDataUrl,
  formatUzbekDate,
  shareDataUrl,
} from '../utils/photoAlbum';
import { soundEngine } from '../utils/sound';

interface CertificateModalProps {
  profile: PlayerProfile;
  onAlbumUpdated?: (count: number) => void;
  onClose: () => void;
}

const POSE_OPTIONS: { id: CertificatePose; label: string }[] = [
  { id: 'idle', label: 'Tik' },
  { id: 'salom', label: 'Salom' },
  { id: 'quvonch', label: 'Quvonch' },
  { id: 'milliy_raqs', label: 'Milliy raqs' },
];

const THEME_OPTIONS: { id: CertificateTheme; label: string }[] = [
  { id: 'gold', label: 'Oltin Akademik' },
  { id: 'blue', label: 'Moviy Milliy' },
];

export const CertificateModal: React.FC<CertificateModalProps> = ({
  profile,
  onAlbumUpdated,
  onClose,
}) => {
  const [pose, setPose] = useState<CertificatePose>('quvonch');
  const [theme, setTheme] = useState<CertificateTheme>('gold');
  const [dataUrl, setDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSavedNotice(false);

    const timer = window.setTimeout(() => {
      generateCertificatePng(profile, { pose, theme })
        .then((url) => {
          if (!cancelled) {
            setDataUrl(url);
            setLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) setLoading(false);
        });
    }, 30);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [profile, pose, theme]);

  const safeName = (profile.name || 'oquvchi').toLowerCase().replace(/[^a-z0-9]+/gi, '-');
  const filename = `sertifikat-${safeName}-${formatUzbekDate().replace(/\./g, '-')}.png`;

  const handleSaveToAlbum = async () => {
    if (!dataUrl || saving) return;
    setSaving(true);
    try {
      const updated = await addAlbumPhoto(profile.id || 'default', {
        kind: 'certificate',
        title: `${profile.name} · Sertifikat`,
        dataUrl,
      });
      onAlbumUpdated?.(updated.length);
      soundEngine.playEquip();
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    if (!dataUrl) return;
    soundEngine.playEquip();
    downloadDataUrl(dataUrl, filename);
  };

  const handleShare = async () => {
    if (!dataUrl) return;
    soundEngine.playEquip();
    await shareDataUrl(dataUrl, filename, `3D Bilimlar Maktabi — ${profile.name} sertifikati`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 sm:p-4"
    >
      <div className="w-[920px] max-w-full max-h-[92dvh] overflow-y-auto bg-white border border-slate-200 rounded-3xl shadow-2xl p-4 sm:p-6 text-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <h2
              id="certificate-modal-title"
              className="font-display font-extrabold text-lg sm:text-2xl text-slate-900 tracking-tight truncate"
            >
              🏅 Faxriy Sertifikat
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              1200×800 PNG · 3D avatar va yutuqlar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="min-w-[40px] min-h-[40px] w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 mr-1">Poza:</span>
            {POSE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPose(opt.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  pose === opt.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 mr-1">Mavzu:</span>
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  theme === opt.id
                    ? opt.id === 'gold'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-blue-700 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Preview Stage */}
        <div className="relative w-full aspect-[3/2] rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center">
          {loading && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center gap-2 text-slate-700 font-display font-bold text-sm z-10">
              <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
              <span>Sertifikat tayyorlanmoqda...</span>
            </div>
          )}
          {dataUrl && (
            <img
              src={dataUrl}
              alt={`${profile.name} — Faxriy Sertifikat`}
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleSaveToAlbum}
            disabled={loading || !dataUrl || saving}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedNotice ? 'Albomga saqlandi!' : '💾 Albomga saqlash'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={loading || !dataUrl}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>⬇️ PNG Yuklab olish</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            disabled={loading || !dataUrl}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            <span>📤 Ulashish</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-xs sm:text-sm transition cursor-pointer whitespace-nowrap"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
};
