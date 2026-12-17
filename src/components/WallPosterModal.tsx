import React, { useEffect } from 'react';
import { Volume2, X } from 'lucide-react';
import { SubjectId } from '../types';
import { SCHOOL_WALL_POSTERS } from '../data/wallPosters';
import { soundEngine, speakUzbek, stopSpeaking } from '../utils/sound';

interface WallPosterModalProps {
  subject: SubjectId;
  onClose: () => void;
}

export const WallPosterModal: React.FC<WallPosterModalProps> = ({ subject, onClose }) => {
  const poster = SCHOOL_WALL_POSTERS[subject];

  useEffect(() => {
    stopSpeaking();
    return () => {
      stopSpeaking();
    };
  }, [subject]);

  const handleListen = () => {
    speakUzbek(`${poster.scholarName}. ${poster.summaryUz}`);
  };

  const handleClose = () => {
    stopSpeaking();
    soundEngine.playEquip();
    onClose();
  };

  const stopCanvasPropagation = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      className="fixed top-3 right-3 sm:top-4 sm:right-4 z-30 pointer-events-none flex flex-wrap justify-end items-center gap-2 max-w-[calc(100vw-24px)]"
      onPointerDown={stopCanvasPropagation}
      onWheel={stopCanvasPropagation}
    >
      <button
        type="button"
        onClick={handleListen}
        aria-label={`${poster.scholarName} haqida tinglash`}
        className="pointer-events-auto min-h-[44px] h-11 sm:h-10 px-3.5 sm:px-4 rounded-full bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white border border-sky-400/70 shadow-lg font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors touch-none select-none"
      >
        <Volume2 className="w-4 h-4 shrink-0" />
        <span>Tinglash</span>
      </button>

      <button
        type="button"
        onClick={handleClose}
        aria-label="Plakatni yopish"
        className="pointer-events-auto min-h-[44px] h-11 sm:h-10 px-3.5 sm:px-4 rounded-full bg-slate-900/95 hover:bg-slate-800 active:bg-slate-950 text-white border border-slate-600/80 shadow-lg font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors touch-none select-none"
      >
        <X className="w-4 h-4 shrink-0" />
        <span>Yopish (Esc)</span>
      </button>
    </div>
  );
};
