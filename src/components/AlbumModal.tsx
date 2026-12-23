import React, { useEffect, useState } from 'react';
import { Download, Images, Share2, Trash2, X } from 'lucide-react';
import { PhotoAlbumItem } from '../types';
import {
  deleteAlbumPhoto,
  downloadDataUrl,
  loadAlbum,
  MAX_ALBUM_PHOTOS,
  shareDataUrl,
} from '../utils/photoAlbum';
import { soundEngine } from '../utils/sound';

interface AlbumModalProps {
  profileId: string;
  onAlbumUpdated?: (count: number) => void;
  onOpenPhotoStudio?: () => void;
  onClose: () => void;
}

export const AlbumModal: React.FC<AlbumModalProps> = ({
  profileId,
  onAlbumUpdated,
  onOpenPhotoStudio,
  onClose,
}) => {
  const [items, setItems] = useState<PhotoAlbumItem[]>(() => loadAlbum(profileId));
  const [selected, setSelected] = useState<PhotoAlbumItem | null>(null);

  useEffect(() => {
    const next = loadAlbum(profileId);
    setItems(next);
    onAlbumUpdated?.(next.length);
  }, [profileId, onAlbumUpdated]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (selected) setSelected(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, onClose]);

  const handleDelete = (item: PhotoAlbumItem) => {
    soundEngine.playEquip();
    const updated = deleteAlbumPhoto(profileId, item.id);
    setItems(updated);
    onAlbumUpdated?.(updated.length);
    if (selected?.id === item.id) {
      setSelected(null);
    }
  };

  const getFilename = (item: PhotoAlbumItem) => {
    const ext = item.dataUrl.startsWith('data:image/webp')
      ? 'webp'
      : item.dataUrl.startsWith('data:image/jpeg')
      ? 'jpg'
      : 'png';
    return `${item.kind}-${item.id}.${ext}`;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="album-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 sm:p-4"
    >
      <div className="w-[820px] max-w-full max-h-[90dvh] overflow-y-auto bg-white border border-slate-200 rounded-3xl shadow-2xl p-4 sm:p-6 text-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Images className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="album-modal-title"
                className="font-display font-extrabold text-lg sm:text-2xl text-slate-900 tracking-tight truncate"
              >
                Maktab Albomi
              </h2>
              <p className="text-xs font-mono-num font-bold text-emerald-700 mt-0.5">
                {items.length} / {MAX_ALBUM_PHOTOS} rasm
              </p>
            </div>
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

        {/* Lightbox Preview */}
        {selected ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center max-h-[56dvh]">
              <img
                src={selected.dataUrl}
                alt={selected.title}
                className="max-h-[56dvh] w-full object-contain"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
                  {selected.title}
                </div>
                <div className="text-xs font-medium text-slate-500 font-mono-num">
                  {selected.kind === 'certificate' ? 'Faxriy sertifikat' : '3D surat'} ·{' '}
                  {selected.createdAt}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playEquip();
                    downloadDataUrl(selected.dataUrl, getFilename(selected));
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Yuklab olish</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    soundEngine.playEquip();
                    await shareDataUrl(selected.dataUrl, getFilename(selected), selected.title);
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Ulashish</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(selected)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>O&apos;chirish</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                >
                  Orqaga
                </button>
              </div>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">
            <div className="text-4xl mb-2" aria-hidden="true">
              🖼️
            </div>
            <p className="font-display font-bold text-sm sm:text-base text-slate-700">
              Albom bo&apos;sh — birinchi esdalik rasmingizni oling!
            </p>
            {onOpenPhotoStudio && (
              <button
                type="button"
                onClick={onOpenPhotoStudio}
                className="mt-4 min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-sm transition cursor-pointer"
              >
                📸 3D Foto boshlash
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="group rounded-2xl border border-slate-200 bg-slate-50 hover:border-emerald-400 hover:shadow-md overflow-hidden text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <div className="aspect-[4/3] w-full bg-slate-200 overflow-hidden">
                  <img
                    src={item.dataUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </div>
                <div className="p-2.5">
                  <div className="font-display font-bold text-xs text-slate-900 truncate">
                    {item.title}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 font-mono-num mt-0.5 truncate">
                    {item.kind === 'certificate' ? 'Sertifikat' : 'Surat'} · {item.createdAt}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
