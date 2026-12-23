import React, { useEffect } from 'react';
import { Award, Camera, Images, X } from 'lucide-react';
import { MAX_ALBUM_PHOTOS } from '../utils/photoAlbum';
import { AutoFitModal } from './AutoFitModal';

interface PhotoStudioModalProps {
  albumCount: number;
  onStartPhotoMode: () => void;
  onOpenCertificate: () => void;
  onOpenAlbum: () => void;
  onClose: () => void;
}

export const PhotoStudioModal: React.FC<PhotoStudioModalProps> = ({
  albumCount,
  onStartPhotoMode,
  onOpenCertificate,
  onOpenAlbum,
  onClose,
}) => {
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

  return (
    <AutoFitModal overlayClassName="bg-slate-900/55 z-50" widthRatio={0.94} heightRatio={0.92}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-studio-title"
        className="w-[560px] max-w-[calc(100vw-24px)] bg-white border border-slate-200 rounded-3xl shadow-2xl p-5 sm:p-6 text-slate-900"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <h2
              id="photo-studio-title"
              className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight"
            >
              Foto Studiya
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
              3D surat, sertifikat va esdalik albomi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="min-w-[40px] min-h-[40px] w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={onStartPhotoMode}
            className="group rounded-2xl border border-sky-200 bg-sky-50/85 hover:bg-sky-100/90 active:scale-[0.98] p-4 text-left sm:text-center flex sm:flex-col items-center gap-3 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <span className="w-12 h-12 rounded-2xl bg-sky-600 text-white shadow-sm flex items-center justify-center shrink-0">
              <Camera className="w-6 h-6" />
            </span>
            <span className="min-w-0">
              <span className="block font-display font-extrabold text-sm sm:text-base text-sky-950">
                📸 3D Foto
              </span>
              <span className="block text-xs font-medium text-sky-800 mt-0.5">
                Poza va ramka bilan surat
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCertificate}
            className="group rounded-2xl border border-amber-200 bg-amber-50/85 hover:bg-amber-100/90 active:scale-[0.98] p-4 text-left sm:text-center flex sm:flex-col items-center gap-3 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <span className="w-12 h-12 rounded-2xl bg-amber-500 text-white shadow-sm flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </span>
            <span className="min-w-0">
              <span className="block font-display font-extrabold text-sm sm:text-base text-amber-950">
                🏅 Faxriy Sertifikat
              </span>
              <span className="block text-xs font-medium text-amber-800 mt-0.5">
                1200×800 PNG yutuq varag&apos;i
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAlbum}
            className="group rounded-2xl border border-emerald-200 bg-emerald-50/85 hover:bg-emerald-100/90 active:scale-[0.98] p-4 text-left sm:text-center flex sm:flex-col items-center gap-3 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <span className="w-12 h-12 rounded-2xl bg-emerald-600 text-white shadow-sm flex items-center justify-center shrink-0">
              <Images className="w-6 h-6" />
            </span>
            <span className="min-w-0">
              <span className="block font-display font-extrabold text-sm sm:text-base text-emerald-950">
                🖼️ Maktab Albomi
              </span>
              <span className="block text-xs font-mono-num font-bold text-emerald-800 mt-0.5">
                {albumCount} / {MAX_ALBUM_PHOTOS} rasm
              </span>
            </span>
          </button>
        </div>
      </div>
    </AutoFitModal>
  );
};
