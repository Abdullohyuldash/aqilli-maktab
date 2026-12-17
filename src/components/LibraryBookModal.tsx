import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, HelpCircle, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { DifficultyTier } from '../types';
import { LIBRARY_STORIES, LibraryStory } from '../data/libraryStories';
import { getDifficultyTier } from '../utils/storage';
import { soundEngine, speakUzbek, stopSpeaking, subscribeSpeechState } from '../utils/sound';
import { AutoFitModal } from './AutoFitModal';

interface LibraryBookModalProps {
  grade: number;
  readStoryIds: string[];
  onCompleteStory: (story: LibraryStory) => { firstTime: boolean };
  onClose: () => void;
}

type TierFilter = DifficultyTier | 'all';

const TIER_TABS: { id: TierFilter; label: string }[] = [
  { id: 'elementary', label: '1–4-sinf' },
  { id: 'middle', label: '5–8-sinf' },
  { id: 'high', label: '9–11-sinf' },
  { id: 'all', label: 'Barchasi' },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const LibraryBookModal: React.FC<LibraryBookModalProps> = ({
  grade,
  readStoryIds,
  onCompleteStory,
  onClose,
}) => {
  const recommendedTier = useMemo(() => getDifficultyTier(grade), [grade]);
  const [tierFilter, setTierFilter] = useState<TierFilter>(recommendedTier);
  const [selectedStory, setSelectedStory] = useState<LibraryStory | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [completionInfo, setCompletionInfo] = useState<{ firstTime: boolean } | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState(false);

  const readSet = useMemo(() => new Set(readStoryIds), [readStoryIds]);

  const visibleStories = useMemo(() => {
    if (tierFilter === 'all') {
      // Put recommended tier stories first when viewing All
      return [...LIBRARY_STORIES].sort((a, b) => {
        const aRec = a.tier === recommendedTier ? 0 : 1;
        const bRec = b.tier === recommendedTier ? 0 : 1;
        return aRec - bRec;
      });
    }
    return LIBRARY_STORIES.filter((s) => s.tier === tierFilter);
  }, [tierFilter, recommendedTier]);

  useEffect(() => {
    const unsub = subscribeSpeechState((state) => {
      setIsReadingAloud(state.isSpeaking);
    });
    return () => {
      unsub();
      stopSpeaking();
    };
  }, []);

  const stopAudio = () => {
    stopSpeaking();
    setIsReadingAloud(false);
  };

  const handleOpenStory = (story: LibraryStory) => {
    stopAudio();
    soundEngine.playEquip();
    setSelectedStory(story);
    setPageIdx(0);
    setShowQuiz(false);
    setSelectedOption(null);
    setCompletionInfo(null);
  };

  const handleBackToShelf = () => {
    stopAudio();
    soundEngine.playEquip();
    setSelectedStory(null);
    setPageIdx(0);
    setShowQuiz(false);
    setSelectedOption(null);
    setCompletionInfo(null);
  };

  const handlePageChange = (nextIdx: number) => {
    if (!selectedStory) return;
    stopAudio();
    soundEngine.playEquip();
    setPageIdx(Math.max(0, Math.min(selectedStory.pages.length - 1, nextIdx)));
  };

  const handleToggleSpeak = () => {
    if (!selectedStory) return;
    if (isReadingAloud) {
      stopAudio();
      return;
    }
    const text = showQuiz
      ? selectedStory.quiz.question
      : selectedStory.pages[pageIdx] ?? '';
    if (!text) return;
    speakUzbek(text, { styleHint: 'default' });
  };

  const handleAnswerSelect = (optIdx: number) => {
    if (!selectedStory || selectedOption !== null) return;
    stopAudio();
    setSelectedOption(optIdx);

    const isCorrect = optIdx === selectedStory.quiz.correctIndex;
    if (isCorrect) {
      soundEngine.playCorrect();
      const result = onCompleteStory(selectedStory);
      setCompletionInfo(result);
    } else {
      soundEngine.playWrong();
    }
  };

  const handleRetryQuiz = () => {
    soundEngine.playEquip();
    setSelectedOption(null);
    setCompletionInfo(null);
  };

  return (
    <AutoFitModal overlayClassName="bg-slate-950/70 z-50 p-2 sm:p-4">
      <div className="w-[min(780px,95vw)] max-h-[90dvh] flex flex-col rounded-2xl sm:rounded-3xl bg-[#FFFDF7] border border-amber-200/90 shadow-2xl overflow-hidden text-stone-900 select-none">
        {/* Top Library Header */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6 sm:py-4 bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-amber-50 border-b border-amber-700/60 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            {selectedStory ? (
              <button
                type="button"
                onClick={handleBackToShelf}
                className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/45 hover:bg-amber-950/70 border border-amber-400/25 text-xs font-bold text-amber-100 whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Kitoblar ro‘yxati</span>
                <span className="sm:hidden">Ro‘yxat</span>
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-300/30 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-amber-200" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white truncate">
                {selectedStory ? selectedStory.title : 'Maktab Kutubxonasi'}
              </h2>
              <p className="text-xs font-medium text-amber-200/90 truncate">
                {selectedStory
                  ? `${selectedStory.category} · ${selectedStory.author}`
                  : `${grade}-sinf uchun saralangan hikoyalar · ${readSet.size}/${LIBRARY_STORIES.length} o‘qilgan`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {selectedStory && (
              <button
                type="button"
                onClick={handleToggleSpeak}
                className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                  isReadingAloud
                    ? 'bg-emerald-500 text-white border-emerald-400'
                    : 'bg-amber-950/45 hover:bg-amber-950/70 text-amber-100 border-amber-400/25'
                }`}
              >
                {isReadingAloud ? (
                  <VolumeX className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{isReadingAloud ? "To'xtatish" : 'Tinglash'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopAudio();
                onClose();
              }}
              aria-label="Kutubxona oynasini yopish"
              className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] w-11 h-11 sm:w-9 sm:h-9 rounded-xl bg-amber-950/40 hover:bg-amber-950/70 border border-amber-300/20 flex items-center justify-center text-amber-100 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        {!selectedStory ? (
          <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-6 bg-[#FFFDF7]">
            {/* Tier Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 mb-4 sm:mb-5">
              <div className="flex flex-wrap p-1 rounded-2xl bg-amber-100/80 border border-amber-200/80 gap-1">
                {TIER_TABS.map((tab) => {
                  const active = tierFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playEquip();
                        setTierFilter(tab.id);
                      }}
                      className={`min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        active
                          ? 'bg-amber-800 text-white shadow-sm'
                          : 'text-amber-900/75 hover:text-amber-950'
                      }`}
                    >
                      {tab.label}
                      {tab.id === recommendedTier && ' ★'}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs font-semibold text-stone-500">
                Har bir yangi asar uchun +20 tanga va +20 XP
              </p>
            </div>

            {/* Book Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {visibleStories.map((story) => {
                const isRead = readSet.has(story.id);
                const isRecommended = story.tier === recommendedTier;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => handleOpenStory(story)}
                    className={`group text-left rounded-2xl p-3.5 sm:p-4 border transition flex flex-col justify-between bg-[#FEF9EA] hover:bg-amber-50 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isRead
                        ? 'border-emerald-300/90'
                        : isRecommended
                        ? 'border-amber-300'
                        : 'border-stone-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="w-12 h-12 rounded-2xl bg-white border border-amber-200/80 shadow-xs flex items-center justify-center text-2xl shrink-0">
                          {story.emoji}
                        </div>
                        {isRead ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>O‘qilgan</span>
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-amber-700 whitespace-nowrap">
                            ~{story.readMinutes} daq
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-black text-stone-900 leading-snug mb-1 group-hover:text-amber-900">
                        {story.title}
                      </h3>
                      <p className="text-[11px] font-medium text-stone-500 leading-relaxed">
                        {story.category} · {story.pages.length} sahifa
                      </p>
                    </div>

                    <div className="mt-3 sm:mt-4 pt-2.5 border-t border-amber-200/60 flex items-center justify-between text-xs font-extrabold text-amber-800">
                      <span>{isRead ? 'Qayta o‘qish' : 'Mutolaani boshlash'}</span>
                      <span>→</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : !showQuiz ? (
          /* OPEN-BOOK READER SPREAD */
          <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-6 bg-[#FBF4E2]">
            <div className="flex flex-col md:flex-row rounded-2xl overflow-hidden border border-amber-300/80 shadow-lg bg-[#FFFDF7]">
              {/* Left Cover / Chapter Spine Page */}
              <div className="w-full md:w-60 shrink-0 bg-gradient-to-b from-amber-100/90 to-amber-50/90 border-b md:border-b-0 md:border-r border-amber-200 p-4 sm:p-5 flex flex-col items-center justify-between text-center gap-3">
                <div className="w-full flex flex-row md:flex-col items-center gap-3 md:gap-0 text-left md:text-center">
                  <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-3xl bg-white border border-amber-200 shadow-sm flex items-center justify-center text-3xl md:text-5xl md:mb-4 md:mt-2 shrink-0">
                    {selectedStory.emoji}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-black text-stone-900 leading-snug mb-0.5 md:mb-1.5">
                      {selectedStory.title}
                    </h3>
                    <p className="text-xs font-semibold text-amber-900/75">
                      {selectedStory.author}
                    </p>
                  </div>
                </div>

                <div className="w-full pt-3 md:pt-4 border-t border-amber-200/80">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-600 tabular-nums mb-1.5">
                    <span>Sahifa</span>
                    <span>
                      {pageIdx + 1} / {selectedStory.pages.length}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-amber-200/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-700 transition-all duration-300"
                      style={{
                        width: `${((pageIdx + 1) / selectedStory.pages.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Right Parchment Reading Page */}
              <div className="flex-1 p-4 sm:p-7 flex flex-col justify-between min-h-[220px] sm:min-h-[300px] bg-[#FFFDF7]">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 mb-2.5 sm:mb-3">
                    {pageIdx + 1}-sahifa · Mutolaa
                  </p>
                  <p className="text-[15px] sm:text-[17px] leading-[1.72] sm:leading-[1.78] font-medium text-stone-800 first-letter:text-3xl sm:first-letter:text-4xl first-letter:font-black first-letter:text-amber-800 first-letter:mr-1 first-letter:float-left first-letter:leading-none">
                    {selectedStory.pages[pageIdx]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-amber-100">
                  <button
                    type="button"
                    disabled={pageIdx === 0}
                    onClick={() => handlePageChange(pageIdx - 1)}
                    className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl border border-stone-200 bg-white text-xs font-extrabold text-stone-700 hover:bg-stone-50 disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    ← Oldingi sahifa
                  </button>

                  {pageIdx < selectedStory.pages.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => handlePageChange(pageIdx + 1)}
                      className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-xs font-extrabold text-white whitespace-nowrap shadow-sm transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      Keyingi sahifa →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        soundEngine.playEquip();
                        setShowQuiz(true);
                      }}
                      className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold text-white whitespace-nowrap shadow-sm transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      Savolga javob berish →
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* COMPREHENSION QUIZ */
          <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-6 bg-[#FFFDF7]">
            <div className="rounded-2xl border border-amber-200 bg-[#FEF9EA] p-4 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800 uppercase tracking-wider mb-2">
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>O‘qib tushunish savoli</span>
              </div>

              <h3 className="text-base sm:text-lg font-black text-stone-900 leading-snug mb-4 sm:mb-5">
                {selectedStory.quiz.question}
              </h3>

              <div className="grid grid-cols-1 gap-2.5">
                {selectedStory.quiz.options.map((opt, idx) => {
                  const isPicked = selectedOption === idx;
                  const isRightOption = idx === selectedStory.quiz.correctIndex;
                  const answered = selectedOption !== null;

                  let btnStyle =
                    'bg-white border-stone-200 hover:border-amber-400 hover:bg-amber-50/70 text-stone-800';
                  if (answered) {
                    if (isRightOption) {
                      btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                    } else if (isPicked) {
                      btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                    } else {
                      btnStyle = 'bg-white/60 border-stone-200 text-stone-400';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswerSelect(idx)}
                      className={`min-h-[48px] w-full text-left px-3.5 sm:px-4 py-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-3 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${btnStyle}`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-900 font-black text-xs flex items-center justify-center shrink-0">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="mt-5 pt-4 border-t border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div className="min-w-0">
                    {selectedOption === selectedStory.quiz.correctIndex ? (
                      <>
                        <p className="text-sm font-black text-emerald-700 mb-0.5">
                          {completionInfo?.firstTime
                            ? "Barakalla! +20 tanga va +20 XP qo‘shildi!"
                            : "To‘g‘ri javob! Qayta mutolaa uchun rahmat!"}
                        </p>
                        <p className="text-xs font-medium text-stone-600">
                          {selectedStory.quiz.explanation}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-black text-rose-700 mb-0.5">
                          Javob to‘liq emas — matnga tayanib qayta urinib ko‘ring!
                        </p>
                        <p className="text-xs font-medium text-stone-600">
                          Istasangiz kitob sahifalariga qaytib tekshirishingiz mumkin.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {selectedOption !== selectedStory.quiz.correctIndex ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playEquip();
                            setShowQuiz(false);
                            setSelectedOption(null);
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-300 bg-white text-xs font-extrabold text-amber-900 whitespace-nowrap hover:bg-amber-50 cursor-pointer"
                        >
                          Kitobga qaytish
                        </button>
                        <button
                          type="button"
                          onClick={handleRetryQuiz}
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-xs font-extrabold text-white whitespace-nowrap cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Qayta urinish</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleBackToShelf}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-xs font-extrabold text-white whitespace-nowrap shadow-sm cursor-pointer"
                      >
                        Boshqa kitob tanlash
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AutoFitModal>
  );
};
