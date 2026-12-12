import React, { useEffect, useMemo, useState } from 'react';
import {
  Backpack,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Scissors,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  OnaTiliGameType,
  OnaTiliRound,
  OqishGameType,
  OqishRound,
  RusTiliGameType,
  RusTiliRound,
} from '../data/curriculum';
import { soundEngine, speakRussian, speakUzbek, stopSpeaking } from '../utils/sound';

const POINTS_PER_CORRECT = 20;

export const ONA_TILI_GAME_TITLES: Record<OnaTiliGameType, string> = {
  syllable_split: "Bo'g'in va Tutuq belgisi",
  capital_fix: 'Bosh harf tuzatish',
  basket_sort: 'Kim? Nima? savatlari',
  adjective_pick: 'Qanday? Qanaqa? (Sifat)',
  verb_tap: 'Harakat so‘zini topish',
  punctuation_end: 'Tinish belgilari (. ? !)',
};

export const OQISH_GAME_TITLES: Record<OqishGameType, string> = {
  proverb_match: 'Maqolni davom ettir',
  story_order: 'Ertak voqealari tartibi',
  poem_rhyme: 'She’r qofiyasini top',
  comprehension: 'Matn va tushunish',
  riddle_chest: 'Topishmoqlar sandig‘i',
};

export const RUS_TILI_GAME_TITLES: Record<RusTiliGameType, string> = {
  dialogue_pair: 'Ruscha suhbat juftlash',
  count_numbers: 'Sanash (Цифры 1–10)',
  picture_word_match: 'So‘z va rasm juftlash',
  backpack_pack: 'Maktab sumkasini yig‘ish',
  color_animal_play: 'Ranglar va hayvonlar',
};

function shuffleDeterministically<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 31 + i * 17) % (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface RoundFooterProps {
  solved: boolean;
  retryMsg: string | null;
  fact: string;
  accentColor: string;
  onNext: () => void;
  isLast: boolean;
}

const RoundFooter: React.FC<RoundFooterProps> = ({
  solved,
  retryMsg,
  fact,
  accentColor,
  onNext,
  isLast,
}) => {
  if (solved) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-4 py-3 text-emerald-950 space-y-1">
          <div className="flex items-center gap-2 font-display font-extrabold text-sm sm:text-base">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Barakalla! +{POINTS_PER_CORRECT} ball</span>
          </div>
          <p className="text-xs sm:text-sm text-emerald-900 leading-snug">{fact}</p>
        </div>
        <button
          type="button"
          onClick={onNext}
          style={{ backgroundColor: accentColor }}
          className="w-full py-3.5 px-6 rounded-xl text-white font-display font-bold text-base shadow-md hover:opacity-95 transition-opacity cursor-pointer"
        >
          {isLast ? 'Natijani ko‘rish' : 'Keyingi topshiriq'}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[52px] rounded-2xl px-4 py-3 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
        retryMsg
          ? 'bg-rose-50 border-2 border-rose-300 text-rose-800'
          : 'bg-slate-50 border border-slate-200 text-slate-600 font-semibold'
      }`}
    >
      {retryMsg ? (
        <>
          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{retryMsg}</span>
        </>
      ) : (
        <span>Topshiriqni bajaring va davom eting</span>
      )}
    </div>
  );
};

// =========================================================================
// 1. ONA TILI MINI-GAME (2–11-SINF)
// =========================================================================

interface OnaTiliMiniGameProps {
  rounds: OnaTiliRound[];
  accentColor: string;
  onFinish: (correct: number) => void;
}

export const OnaTiliMiniGame: React.FC<OnaTiliMiniGameProps> = ({
  rounds,
  accentColor,
  onFinish,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [hadMistake, setHadMistake] = useState(false);
  const [solved, setSolved] = useState(false);
  const [retryMsg, setRetryMsg] = useState<string | null>(null);

  // Per-round interactive state
  const [splitCuts, setSplitCuts] = useState<number[]>([]);
  const [capitalToggled, setCapitalToggled] = useState<number[]>([]);
  const [selectedBasketItemIdx, setSelectedBasketItemIdx] = useState<number>(0);
  const [placedBuckets, setPlacedBuckets] = useState<Record<number, 'left' | 'right'>>({});
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [tappedTokenIdx, setTappedTokenIdx] = useState<number | null>(null);

  const round = rounds[roundIdx];

  useEffect(() => {
    setSolved(false);
    setRetryMsg(null);
    setHadMistake(false);
    setSplitCuts([]);
    setCapitalToggled([]);
    setSelectedBasketItemIdx(0);
    setPlacedBuckets({});
    setPickedOption(null);
    setTappedTokenIdx(null);
  }, [roundIdx]);

  const expectedCuts = useMemo(() => {
    const syl = round?.syllableData?.syllables;
    if (!syl || syl.length < 2) return [] as number[];
    const cuts: number[] = [];
    let acc = 0;
    for (let i = 0; i < syl.length - 1; i++) {
      acc += syl[i].length;
      cuts.push(acc - 1);
    }
    return cuts;
  }, [round]);

  if (!round) return null;

  const markSolved = () => {
    if (solved) return;
    soundEngine.playCorrect();
    setRetryMsg(null);
    setSolved(true);
    if (!hadMistake) {
      setCorrectTotal((prev) => prev + 1);
    }
  };

  const markMistake = (message: string) => {
    soundEngine.playWrong();
    setHadMistake(true);
    setRetryMsg(message);
  };

  const handleAdvance = () => {
    if (roundIdx + 1 >= rounds.length) {
      onFinish(correctTotal);
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>
          Topshiriq {roundIdx + 1} / {rounds.length}
        </span>
        <span className="font-mono-num">Ball: {correctTotal * POINTS_PER_CORRECT}</span>
      </div>

      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${((roundIdx + (solved ? 1 : 0)) / rounds.length) * 100}%`,
            backgroundColor: accentColor,
          }}
        />
      </div>

      <div className="rounded-2xl bg-cyan-50/70 border border-cyan-200 p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base sm:text-lg font-display font-extrabold text-slate-900 leading-snug">
            {round.prompt}
          </h3>
          <button
            type="button"
            onClick={() => speakUzbek(round.prompt)}
            className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-cyan-100 border border-cyan-200 text-cyan-800 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
            title="Topshiriqni eshitish"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Eshitish</span>
          </button>
        </div>
        {round.teacherHint && !solved && (
          <div className="flex items-center gap-1.5 text-xs text-cyan-900/80 font-medium">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{round.teacherHint}</span>
          </div>
        )}
      </div>

      {/* KIND 1A: Syllable Split */}
      {round.kind === 'syllable_split' && round.syllableData?.mode === 'split' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-center gap-3">
            {round.syllableData.emoji && (
              <span className="text-4xl leading-none">{round.syllableData.emoji}</span>
            )}
            <span className="text-xs font-semibold text-slate-500">
              Bo&apos;g&apos;in chegarasini tanlash uchun qaychini bosing:
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 py-2">
            {round.syllableData.word.split('').map((ch, idx, arr) => {
              const isCutAfter = splitCuts.includes(idx);
              return (
                <React.Fragment key={`${ch}-${idx}`}>
                  <span className="w-11 h-13 sm:w-12 sm:h-14 rounded-xl bg-slate-100 border-2 border-slate-300 flex items-center justify-center font-display font-extrabold text-2xl text-slate-900">
                    {ch}
                  </span>
                  {idx < arr.length - 1 && (
                    <button
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        soundEngine.playEquip();
                        setSplitCuts((prev) =>
                          prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                        );
                        setRetryMsg(null);
                      }}
                      className={`w-9 h-12 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                        isCutAfter
                          ? 'bg-cyan-600 border-cyan-700 text-white scale-105 shadow-sm'
                          : 'bg-white border-dashed border-slate-300 text-slate-400 hover:border-cyan-400 hover:text-cyan-600'
                      }`}
                      title="Bo'g'inga ajratish"
                    >
                      {isCutAfter ? (
                        <span className="font-display font-black text-xl">-</span>
                      ) : (
                        <Scissors className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="text-center text-sm font-bold text-slate-700">
            Natija:{' '}
            <span className="font-display text-lg text-cyan-700">
              {round.syllableData.word
                .split('')
                .map((ch, idx) => (splitCuts.includes(idx) ? `${ch}-` : ch))
                .join('')}
            </span>
          </div>

          {!solved && (
            <button
              type="button"
              onClick={() => {
                const sorted = [...splitCuts].sort((a, b) => a - b);
                const match =
                  sorted.length === expectedCuts.length &&
                  sorted.every((val, i) => val === expectedCuts[i]);
                if (match) {
                  markSolved();
                } else {
                  markMistake("Har bir bo'g'inda bitta unli bo'lishi kerak. Qayta urinib ko'ring!");
                }
              }}
              className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-display font-bold text-sm sm:text-base cursor-pointer"
            >
              Tekshirish
            </button>
          )}
        </div>
      )}

      {/* KIND 1B: Syllable / Tutuq Classify */}
      {round.kind === 'syllable_split' && round.syllableData?.mode === 'classify' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-center gap-4">
            {round.syllableData.emoji && (
              <span className="text-4xl leading-none">{round.syllableData.emoji}</span>
            )}
            <div className="font-display font-black text-3xl sm:text-4xl text-slate-900 tracking-wide">
              {round.syllableData.word}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(round.syllableData.options || []).map((opt) => {
              const isPicked = pickedOption === opt;
              const isCorrect = opt === round.syllableData?.correctAnswer;
              let cls = 'bg-white border-slate-200 hover:border-cyan-400 text-slate-800';
              if (solved && isCorrect) {
                cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
              } else if (isPicked && !isCorrect) {
                cls = 'bg-rose-50 border-rose-400 text-rose-800';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedOption(opt);
                    if (isCorrect) {
                      markSolved();
                    } else {
                      markMistake("Yana bir bor diqqat bilan o'ylab ko'ring!");
                    }
                  }}
                  className={`p-3.5 rounded-2xl border-2 border-b-4 font-display font-bold text-sm sm:text-base text-left transition-all cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 2: Capital Fix */}
      {round.kind === 'capital_fix' && round.capitalData && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="text-xs font-semibold text-slate-500">
            Kichik harf bilan yozilgan atoqli otlarning ustiga bosing:
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {round.capitalData.tokens.map((tok, idx) => {
              const toggled = capitalToggled.includes(idx);
              const displayed = toggled
                ? tok.text.charAt(0).toUpperCase() + tok.text.slice(1)
                : tok.text;
              const alreadyCapital = /^[A-Z]/.test(tok.text);

              return (
                <button
                  key={`${tok.text}-${idx}`}
                  type="button"
                  disabled={solved || alreadyCapital}
                  onClick={() => {
                    soundEngine.playEquip();
                    setCapitalToggled((prev) =>
                      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                    );
                    setRetryMsg(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl border-2 font-display font-bold text-base sm:text-lg transition-all ${
                    alreadyCapital
                      ? 'bg-slate-50 border-slate-200 text-slate-700 cursor-default'
                      : toggled
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-sm cursor-pointer'
                      : 'bg-amber-50/70 border-amber-300 text-slate-900 hover:bg-amber-100 cursor-pointer'
                  }`}
                >
                  {displayed}
                </button>
              );
            })}
          </div>

          {!solved && (
            <button
              type="button"
              onClick={() => {
                const tokens = round.capitalData!.tokens;
                const allCorrect = tokens.every((tok, idx) =>
                  tok.shouldCapitalize ? capitalToggled.includes(idx) : !capitalToggled.includes(idx)
                );
                if (allCorrect) {
                  markSolved();
                } else {
                  markMistake("Odam ismlari, shaharlar va hayvon laqablarini bosh harfga o'tkazing!");
                }
              }}
              className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-display font-bold text-sm sm:text-base cursor-pointer"
            >
              Tekshirish
            </button>
          )}
        </div>
      )}

      {/* KIND 3: Basket Sort (Kim? / Nima?) */}
      {round.kind === 'basket_sort' && round.basketData && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {round.basketData.items.map((item, idx) => {
              const placed = placedBuckets[idx];
              const isSelected = !placed && selectedBasketItemIdx === idx;
              return (
                <button
                  key={item.word}
                  type="button"
                  disabled={Boolean(placed) || solved}
                  onClick={() => {
                    soundEngine.playEquip();
                    setSelectedBasketItemIdx(idx);
                  }}
                  className={`p-3 rounded-2xl border-2 border-b-4 flex flex-col items-center gap-1 transition-all ${
                    placed
                      ? 'bg-emerald-50 border-emerald-300 opacity-60 cursor-default'
                      : isSelected
                      ? 'bg-amber-50 border-amber-500 scale-[1.03] shadow-sm cursor-pointer'
                      : 'bg-white border-slate-200 hover:border-cyan-400 cursor-pointer'
                  }`}
                >
                  <span className="text-3xl leading-none">{item.emoji}</span>
                  <span className="font-display font-bold text-sm text-slate-900">{item.word}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(['left', 'right'] as const).map((side) => {
              const label =
                side === 'left' ? round.basketData!.leftLabel : round.basketData!.rightLabel;
              const itemsInBucket = round.basketData!.items.filter(
                (_, idx) => placedBuckets[idx] === side
              );
              const handleDrop = () => {
                if (solved) return;
                const items = round.basketData!.items;
                const activeIdx =
                  !placedBuckets[selectedBasketItemIdx]
                    ? selectedBasketItemIdx
                    : items.findIndex((_, i) => !placedBuckets[i]);
                if (activeIdx < 0) return;
                const target = items[activeIdx];
                if (target.bucket === side) {
                  soundEngine.playCorrect();
                  const next = { ...placedBuckets, [activeIdx]: side };
                  setPlacedBuckets(next);
                  setRetryMsg(null);
                  const nextUnplaced = items.findIndex((_, i) => !next[i]);
                  if (nextUnplaced >= 0) {
                    setSelectedBasketItemIdx(nextUnplaced);
                  } else {
                    markSolved();
                  }
                } else {
                  markMistake(
                    target.bucket === 'left'
                      ? `«${target.word}» — shaxs (Kim?) savatiga tushadi!`
                      : `«${target.word}» — narsa yoki hayvon (Nima?) savatiga tushadi!`
                  );
                }
              };

              return (
                <button
                  key={side}
                  type="button"
                  disabled={solved}
                  onClick={handleDrop}
                  className={`min-h-[120px] rounded-2xl border-2 border-dashed p-3.5 flex flex-col items-center justify-between gap-2 transition-colors cursor-pointer ${
                    side === 'left'
                      ? 'bg-sky-50/70 border-sky-400 hover:bg-sky-100/70'
                      : 'bg-amber-50/70 border-amber-400 hover:bg-amber-100/70'
                  }`}
                >
                  <span className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                    {label}
                  </span>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {itemsInBucket.length === 0 ? (
                      <span className="text-xs text-slate-500">Shu yerga soling</span>
                    ) : (
                      itemsInBucket.map((it) => (
                        <span
                          key={it.word}
                          className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 inline-flex items-center gap-1"
                        >
                          <span>{it.emoji}</span>
                          <span>{it.word}</span>
                        </span>
                      ))
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 4: Adjective Pick */}
      {round.kind === 'adjective_pick' && round.adjectiveData && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-center gap-4">
            <span className="text-5xl leading-none">{round.adjectiveData.emoji}</span>
            <div>
              <div className="text-xs font-semibold text-slate-500">Qanday? Qanaqa?</div>
              <div className="font-display font-extrabold text-2xl text-slate-900">
                {round.adjectiveData.noun}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {round.adjectiveData.options.map((opt) => {
              const isPicked = pickedOption === opt;
              const isCorrect = opt === round.adjectiveData?.correctAnswer;
              let cls = 'bg-white border-slate-200 hover:border-cyan-400 text-slate-800';
              if (solved && isCorrect) {
                cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
              } else if (isPicked && !isCorrect) {
                cls = 'bg-rose-50 border-rose-400 text-rose-800';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedOption(opt);
                    if (isCorrect) markSolved();
                    else markMistake("Rasmga qarab narsaning haqiqiy belgisini tanlang!");
                  }}
                  className={`p-3.5 rounded-2xl border-2 border-b-4 font-display font-bold text-sm sm:text-base text-left transition-all cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 5: Verb Tap */}
      {round.kind === 'verb_tap' && round.verbData && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="text-xs font-semibold text-slate-500">
            Harakat bildiruvchi so&apos;zni topib bosing:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 py-2">
            {round.verbData.tokens.map((tok, idx) => {
              const isRight = idx === round.verbData?.correctTokenIndex;
              const isWrongPicked = tappedTokenIdx === idx && !isRight;
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setTappedTokenIdx(idx);
                    if (isRight) markSolved();
                    else markMistake("Bu so'z harakatni bildirmaydi. «Nima qildi?» deb so'rab ko'ring!");
                  }}
                  className={`px-4 py-2.5 rounded-2xl border-2 border-b-4 font-display font-bold text-base sm:text-lg transition-all cursor-pointer ${
                    solved && isRight
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 scale-105'
                      : isWrongPicked
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-slate-50 border-slate-300 text-slate-900 hover:border-cyan-500 hover:bg-cyan-50'
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 6: Punctuation End (. ? !) */}
      {round.kind === 'punctuation_end' && round.punctuationData && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
            <p className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 leading-relaxed">
              {round.punctuationData.sentenceWithoutMark}{' '}
              <span
                className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 align-middle ${
                  solved
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                    : 'bg-amber-50 border-amber-400 text-amber-700'
                }`}
              >
                {solved ? round.punctuationData.correctMark : '?/!'}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(
              [
                { mark: '.', label: 'Nuqta (Darak)' },
                { mark: '?', label: "So'roq (Savol)" },
                { mark: '!', label: 'Undov (Hayajon)' },
              ] as const
            ).map((opt) => {
              const isCorrect = opt.mark === round.punctuationData?.correctMark;
              const isPicked = pickedOption === opt.mark;
              return (
                <button
                  key={opt.mark}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedOption(opt.mark);
                    if (isCorrect) markSolved();
                    else markMistake("Gapning ma'nosi va ohangiga e'tibor bering!");
                  }}
                  className={`p-4 rounded-2xl border-2 border-b-4 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    solved && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isPicked && !isCorrect
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-white border-slate-200 hover:border-cyan-500 text-slate-900'
                  }`}
                >
                  <span className="font-display font-black text-3xl leading-none">{opt.mark}</span>
                  <span className="text-xs font-bold text-slate-600">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <RoundFooter
        solved={solved}
        retryMsg={retryMsg}
        fact={round.fact}
        accentColor={accentColor}
        onNext={handleAdvance}
        isLast={roundIdx + 1 >= rounds.length}
      />
    </div>
  );
};

// =========================================================================
// 2. O'QISH SAVODXONLIGI MINI-GAME (2–4-SINF)
// =========================================================================

interface OqishMiniGameProps {
  rounds: OqishRound[];
  accentColor: string;
  onFinish: (correct: number) => void;
}

export const OqishMiniGame: React.FC<OqishMiniGameProps> = ({
  rounds,
  accentColor,
  onFinish,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [hadMistake, setHadMistake] = useState(false);
  const [solved, setSolved] = useState(false);
  const [retryMsg, setRetryMsg] = useState<string | null>(null);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [orderedSteps, setOrderedSteps] = useState<string[]>([]);

  const round = rounds[roundIdx];

  useEffect(() => {
    setSolved(false);
    setRetryMsg(null);
    setHadMistake(false);
    setPickedOption(null);
    setOrderedSteps([]);
  }, [roundIdx]);

  const shuffledStorySteps = useMemo(() => {
    if (!round?.storyOrderData) return [];
    return shuffleDeterministically(round.storyOrderData.correctSteps, roundIdx * 7 + 5);
  }, [round, roundIdx]);

  if (!round) return null;

  const markSolved = () => {
    if (solved) return;
    soundEngine.playCorrect();
    setRetryMsg(null);
    setSolved(true);
    if (!hadMistake) {
      setCorrectTotal((prev) => prev + 1);
    }
  };

  const markMistake = (message: string) => {
    soundEngine.playWrong();
    setHadMistake(true);
    setRetryMsg(message);
  };

  const handleAdvance = () => {
    if (roundIdx + 1 >= rounds.length) {
      onFinish(correctTotal);
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>
          Topshiriq {roundIdx + 1} / {rounds.length}
        </span>
        <span className="font-mono-num">Ball: {correctTotal * POINTS_PER_CORRECT}</span>
      </div>

      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${((roundIdx + (solved ? 1 : 0)) / rounds.length) * 100}%`,
            backgroundColor: accentColor,
          }}
        />
      </div>

      <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base sm:text-lg font-display font-extrabold text-slate-900 leading-snug">
            {round.prompt}
          </h3>
          <button
            type="button"
            onClick={() => speakUzbek(round.prompt)}
            className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Eshitish</span>
          </button>
        </div>
        {round.teacherHint && !solved && (
          <div className="flex items-center gap-1.5 text-xs text-amber-900/80 font-medium">
            <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>{round.teacherHint}</span>
          </div>
        )}
      </div>

      {/* KIND 1: Proverb Match */}
      {round.kind === 'proverb_match' && round.proverbData && (
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-amber-300 bg-[#FFFDF7] p-5 text-center space-y-1">
            <div className="text-xs font-bold text-amber-700">Xalq maqoli</div>
            <div className="font-display font-extrabold text-xl sm:text-2xl text-slate-900">
              {round.proverbData.firstHalf}{' '}
              {solved && (
                <span className="text-emerald-700 underline decoration-2">
                  {round.proverbData.correctHalf}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {round.proverbData.options.map((opt) => {
              const isCorrect = opt === round.proverbData?.correctHalf;
              const isPicked = pickedOption === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedOption(opt);
                    if (isCorrect) markSolved();
                    else markMistake("Maqolning ma'nosini o'ylab boshqa davomini tanlang!");
                  }}
                  className={`p-3.5 rounded-2xl border-2 border-b-4 font-display font-bold text-sm sm:text-base text-left transition-all cursor-pointer ${
                    solved && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isPicked && !isCorrect
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 2: Story Order */}
      {round.kind === 'story_order' && round.storyOrderData && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 leading-relaxed flex items-start gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <span>{round.storyOrderData.storyExcerpt}</span>
          </div>

          {/* Progress slots */}
          <div className="space-y-1.5">
            {round.storyOrderData.correctSteps.map((_, idx) => {
              const filled = orderedSteps[idx];
              return (
                <div
                  key={idx}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2.5 ${
                    filled
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                  }`}
                >
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center text-xs shrink-0">
                    {idx + 1}
                  </span>
                  <span>{filled ?? 'Keyingi voqeani tanlang...'}</span>
                </div>
              );
            })}
          </div>

          {!solved && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {shuffledStorySteps.map((stepText) => {
                const alreadyPlaced = orderedSteps.includes(stepText);
                return (
                  <button
                    key={stepText}
                    type="button"
                    disabled={alreadyPlaced}
                    onClick={() => {
                      const expected = round.storyOrderData!.correctSteps[orderedSteps.length];
                      if (stepText === expected) {
                        const next = [...orderedSteps, stepText];
                        setOrderedSteps(next);
                        setRetryMsg(null);
                        if (next.length >= round.storyOrderData!.correctSteps.length) {
                          markSolved();
                        } else {
                          soundEngine.playEquip();
                        }
                      } else {
                        markMistake("Voqealar ketma-ketligiga e'tibor bering!");
                      }
                    }}
                    className={`p-3 rounded-2xl border-2 border-b-4 text-left font-bold text-xs sm:text-sm transition-all ${
                      alreadyPlaced
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-50 cursor-default'
                        : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800 cursor-pointer'
                    }`}
                  >
                    {stepText}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* KIND 3: Poem Rhyme */}
      {round.kind === 'poem_rhyme' && round.poemData && (
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-amber-200 bg-[#FFFDF7] p-5 space-y-1.5 text-center">
            {round.poemData.stanzaLines.map((line, i) => (
              <div key={i} className="font-display font-bold text-base sm:text-lg text-slate-900">
                {line.includes('___') ? (
                  <>
                    {line.split('___')[0]}
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-lg border mx-1 ${
                        solved
                          ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                          : 'bg-amber-100 border-amber-400 text-amber-900'
                      }`}
                    >
                      {solved ? round.poemData?.correctWord : '______'}
                    </span>
                    {line.split('___')[1]}
                  </>
                ) : (
                  line
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {round.poemData.options.map((opt) => {
              const isCorrect = opt === round.poemData?.correctWord;
              const isPicked = pickedOption === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedOption(opt);
                    if (isCorrect) markSolved();
                    else markMistake("Qofiyadosh — oxiri ohangdosh bo'lgan so'zni toping!");
                  }}
                  className={`p-3.5 rounded-2xl border-2 border-b-4 font-display font-bold text-base transition-all cursor-pointer ${
                    solved && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isPicked && !isCorrect
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 4: Comprehension */}
      {round.kind === 'comprehension' && round.comprehensionData && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
              {round.comprehensionData.passage}
            </p>
            <div className="pt-2 border-t border-slate-100 font-display font-extrabold text-sm sm:text-base text-slate-900">
              {round.comprehensionData.question}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {round.comprehensionData.options.map((opt) => {
              const isCorrect = opt === round.comprehensionData?.correctAnswer;
              const isPicked = pickedOption === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedOption(opt);
                    if (isCorrect) markSolved();
                    else markMistake("Matnni yana bir bor diqqat bilan o'qing!");
                  }}
                  className={`p-3.5 rounded-2xl border-2 border-b-4 font-bold text-sm sm:text-base text-left transition-all cursor-pointer ${
                    solved && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isPicked && !isCorrect
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 5: Riddle Chest */}
      {round.kind === 'riddle_chest' && round.riddleData && (
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 p-5 text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-800">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Topishmoq</span>
            </div>
            {round.riddleData.riddleLines.map((line, i) => (
              <div key={i} className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                {line}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {round.riddleData.options.map((opt) => {
              const isCorrect = opt.label === round.riddleData?.correctLabel;
              const isPicked = pickedOption === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedOption(opt.label);
                    if (isCorrect) markSolved();
                    else markMistake("Topishmoqning belgilariga qarab qayta o'ylang!");
                  }}
                  className={`p-4 rounded-2xl border-2 border-b-4 flex items-center justify-center gap-3 transition-all cursor-pointer ${
                    solved && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isPicked && !isCorrect
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-white border-slate-200 hover:border-amber-400 text-slate-900'
                  }`}
                >
                  <span className="text-3xl leading-none">{opt.emoji}</span>
                  <span className="font-display font-extrabold text-base">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <RoundFooter
        solved={solved}
        retryMsg={retryMsg}
        fact={round.fact}
        accentColor={accentColor}
        onNext={handleAdvance}
        isLast={roundIdx + 1 >= rounds.length}
      />
    </div>
  );
};

// =========================================================================
// 3. RUS TILI MINI-GAME (2–11-SINF, WITH ru-RU AUDIO)
// =========================================================================

interface RusTiliMiniGameProps {
  rounds: RusTiliRound[];
  accentColor: string;
  onFinish: (correct: number) => void;
}

export const RusTiliMiniGame: React.FC<RusTiliMiniGameProps> = ({
  rounds,
  accentColor,
  onFinish,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [hadMistake, setHadMistake] = useState(false);
  const [solved, setSolved] = useState(false);
  const [retryMsg, setRetryMsg] = useState<string | null>(null);

  const [selectedRu, setSelectedRu] = useState<string | null>(null);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [pickedRu, setPickedRu] = useState<string | null>(null);
  const [packedRuItems, setPackedRuItems] = useState<string[]>([]);

  const round = rounds[roundIdx];

  useEffect(() => {
    setSolved(false);
    setRetryMsg(null);
    setHadMistake(false);
    setSelectedRu(null);
    setMatchedKeys([]);
    setPickedRu(null);
    setPackedRuItems([]);
  }, [roundIdx]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const shuffledRightPairs = useMemo(() => {
    if (round?.dialogueData?.pairs) {
      return shuffleDeterministically(round.dialogueData.pairs, roundIdx + 3);
    }
    return [];
  }, [round, roundIdx]);

  const shuffledFamilyRight = useMemo(() => {
    if (round?.familyData?.pairs) {
      return shuffleDeterministically(round.familyData.pairs, roundIdx + 11);
    }
    return [];
  }, [round, roundIdx]);

  const shuffledColorAnimalRight = useMemo(() => {
    if (round?.colorAnimalData?.pairs) {
      return shuffleDeterministically(round.colorAnimalData.pairs, roundIdx + 19);
    }
    return [];
  }, [round, roundIdx]);

  if (!round) return null;

  const markSolved = () => {
    if (solved) return;
    soundEngine.playCorrect();
    setRetryMsg(null);
    setSolved(true);
    if (!hadMistake) {
      setCorrectTotal((prev) => prev + 1);
    }
  };

  const markMistake = (message: string) => {
    soundEngine.playWrong();
    setHadMistake(true);
    setRetryMsg(message);
  };

  const handleAdvance = () => {
    stopSpeaking();
    if (roundIdx + 1 >= rounds.length) {
      onFinish(correctTotal);
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>
          Topshiriq {roundIdx + 1} / {rounds.length}
        </span>
        <span className="font-mono-num">Ball: {correctTotal * POINTS_PER_CORRECT}</span>
      </div>

      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${((roundIdx + (solved ? 1 : 0)) / rounds.length) * 100}%`,
            backgroundColor: accentColor,
          }}
        />
      </div>

      <div className="rounded-2xl bg-indigo-50/80 border border-indigo-200 p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base sm:text-lg font-display font-extrabold text-slate-900 leading-snug">
            {round.prompt}
          </h3>
          <button
            type="button"
            onClick={() => speakRussian(round.speakRu)}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
            title="Ruscha talaffuzni eshitish"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Русский</span>
          </button>
        </div>
        {round.teacherHint && !solved && (
          <div className="flex items-center gap-1.5 text-xs text-indigo-900/85 font-medium">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{round.teacherHint}</span>
          </div>
        )}
      </div>

      {/* KIND 1A: Dialogue Pair */}
      {round.kind === 'dialogue_pair' && round.dialogueData?.mode === 'pair' && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            {(round.dialogueData.pairs || []).map((p) => {
              const matched = matchedKeys.includes(p.ru);
              const active = selectedRu === p.ru;
              return (
                <button
                  key={p.ru}
                  type="button"
                  disabled={matched || solved}
                  onClick={() => {
                    setSelectedRu(p.ru);
                    speakRussian(p.ru);
                  }}
                  className={`w-full p-3 rounded-2xl border-2 border-b-4 text-left font-display font-bold text-sm flex items-center justify-between gap-2 transition-all ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-75 cursor-default'
                      : active
                      ? 'bg-indigo-100 border-indigo-500 text-indigo-950 scale-[1.02] cursor-pointer'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900 cursor-pointer'
                  }`}
                >
                  <span>{p.ru}</span>
                  <Volume2 className="w-4 h-4 text-indigo-500 shrink-0" />
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            {shuffledRightPairs.map((p) => {
              const matched = matchedKeys.includes(p.ru);
              return (
                <button
                  key={p.uz}
                  type="button"
                  disabled={matched || solved}
                  onClick={() => {
                    if (!selectedRu) {
                      setRetryMsg("Avval chap tomondan ruscha iborani tanlang!");
                      return;
                    }
                    if (selectedRu === p.ru) {
                      const next = [...matchedKeys, p.ru];
                      setMatchedKeys(next);
                      setSelectedRu(null);
                      setRetryMsg(null);
                      if (next.length >= (round.dialogueData?.pairs?.length ?? 0)) {
                        markSolved();
                      } else {
                        soundEngine.playCorrect();
                      }
                    } else {
                      setSelectedRu(null);
                      markMistake("Mos tarjimani tanlang!");
                    }
                  }}
                  className={`w-full p-3 rounded-2xl border-2 border-b-4 text-left font-bold text-sm transition-all ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-75 cursor-default'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-800 cursor-pointer'
                  }`}
                >
                  {p.uz}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 1B: Dialogue Reply */}
      {round.kind === 'dialogue_pair' && round.dialogueData?.mode === 'reply' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-indigo-200 bg-white p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-display font-extrabold text-lg text-slate-900">
                {round.dialogueData.incomingRu}
              </div>
              {round.dialogueData.incomingUz && (
                <div className="text-xs font-semibold text-slate-500 mt-0.5">
                  {round.dialogueData.incomingUz}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => speakRussian(round.dialogueData?.incomingRu || round.speakRu)}
              className="w-10 h-10 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0 cursor-pointer"
              title="Savolni eshitish"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(round.dialogueData.options || []).map((opt) => {
              const isCorrect = opt.ru === round.dialogueData?.correctRu;
              const isPicked = pickedRu === opt.ru;
              return (
                <button
                  key={opt.ru}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedRu(opt.ru);
                    speakRussian(opt.ru);
                    if (isCorrect) markSolved();
                    else markMistake("Savolga mos ruscha javobni tanlang!");
                  }}
                  className={`p-3.5 rounded-2xl border-2 border-b-4 text-left transition-all cursor-pointer ${
                    solved && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isPicked && !isCorrect
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900'
                  }`}
                >
                  <div className="font-display font-extrabold text-sm sm:text-base">{opt.ru}</div>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">{opt.uz}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 2: Count Numbers 1-10 */}
      {round.kind === 'count_numbers' && round.countData && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col items-center gap-3">
            <div className="flex flex-wrap justify-center gap-2 max-w-md">
              {Array.from({ length: round.countData.count }).map((_, i) => (
                <span key={i} className="text-3xl sm:text-4xl leading-none select-none">
                  {round.countData?.emoji}
                </span>
              ))}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Nechta {round.countData.itemLabelUz}? Ruscha sonni tanlang
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {round.countData.options.map((opt) => {
              const isCorrect = opt.ru === round.countData?.correctRu;
              const isPicked = pickedRu === opt.ru;
              return (
                <button
                  key={opt.ru}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedRu(opt.ru);
                    speakRussian(opt.ru);
                    if (isCorrect) markSolved();
                    else markMistake("Buyumlarni yana bir bor sanab ko'ring!");
                  }}
                  className={`p-4 rounded-2xl border-2 border-b-4 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    solved && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isPicked && !isCorrect
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900'
                  }`}
                >
                  <span className="font-display font-extrabold text-lg">{opt.ru}</span>
                  {solved && isCorrect ? (
                    <span className="font-mono-num font-black text-base text-emerald-700">
                      {opt.num}
                    </span>
                  ) : (
                    <Volume2 className="w-4 h-4 text-indigo-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 3: Picture Word Match (Family / School terms) */}
      {round.kind === 'picture_word_match' && round.familyData && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            {round.familyData.pairs.map((p) => {
              const matched = matchedKeys.includes(p.ru);
              const active = selectedRu === p.ru;
              return (
                <button
                  key={p.ru}
                  type="button"
                  disabled={matched || solved}
                  onClick={() => {
                    setSelectedRu(p.ru);
                    speakRussian(p.ru);
                  }}
                  className={`w-full p-3.5 rounded-2xl border-2 border-b-4 flex items-center justify-between gap-2 font-display font-bold text-sm sm:text-base transition-all ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-75 cursor-default'
                      : active
                      ? 'bg-indigo-100 border-indigo-500 text-indigo-950 scale-[1.02] cursor-pointer'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900 cursor-pointer'
                  }`}
                >
                  <span>{p.ru}</span>
                  <Volume2 className="w-4 h-4 text-indigo-500 shrink-0" />
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            {shuffledFamilyRight.map((p) => {
              const matched = matchedKeys.includes(p.ru);
              return (
                <button
                  key={p.uz}
                  type="button"
                  disabled={matched || solved}
                  onClick={() => {
                    if (!selectedRu) {
                      setRetryMsg("Avval chap tomondagi ruscha so'zni tanlang!");
                      return;
                    }
                    if (selectedRu === p.ru) {
                      const next = [...matchedKeys, p.ru];
                      setMatchedKeys(next);
                      setSelectedRu(null);
                      setRetryMsg(null);
                      if (next.length >= (round.familyData?.pairs.length ?? 0)) {
                        markSolved();
                      } else {
                        soundEngine.playCorrect();
                      }
                    } else {
                      setSelectedRu(null);
                      markMistake("Rasmga mos ruscha so'zni toping!");
                    }
                  }}
                  className={`w-full p-3 rounded-2xl border-2 border-b-4 flex items-center gap-2.5 text-left transition-all ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-75 cursor-default'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900 cursor-pointer'
                  }`}
                >
                  <span className="text-2xl leading-none">{p.emoji}</span>
                  <span className="font-bold text-sm">{p.uz}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 4: Backpack Pack */}
      {round.kind === 'backpack_pack' && round.backpackData && (
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-indigo-300 bg-indigo-50/50 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Backpack className="w-6 h-6" />
              </div>
              <div>
                <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                  {round.backpackData.targetCategoryLabel}
                </div>
                <div className="text-xs text-slate-600 font-semibold">
                  Sumkada: {packedRuItems.length} /{' '}
                  {round.backpackData.items.filter((i) => i.isSchoolItem).length} ta o&apos;quv quroli
                </div>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-1.5">
              {packedRuItems.map((ru) => {
                const it = round.backpackData?.items.find((x) => x.ru === ru);
                return it ? (
                  <span
                    key={ru}
                    className="px-2 py-1 rounded-lg bg-white border border-indigo-200 text-xs font-bold text-indigo-900 inline-flex items-center gap-1"
                  >
                    <span>{it.emoji}</span>
                    <span>{it.ru}</span>
                  </span>
                ) : null;
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {round.backpackData.items.map((item) => {
              const packed = packedRuItems.includes(item.ru);
              return (
                <button
                  key={item.ru}
                  type="button"
                  disabled={packed || solved}
                  onClick={() => {
                    speakRussian(item.ru);
                    if (item.isSchoolItem) {
                      const next = [...packedRuItems, item.ru];
                      setPackedRuItems(next);
                      setRetryMsg(null);
                      const needed = round.backpackData!.items.filter((x) => x.isSchoolItem).length;
                      if (next.length >= needed) {
                        markSolved();
                      } else {
                        soundEngine.playCorrect();
                      }
                    } else {
                      markMistake(`«${item.ru}» (${item.uz}) maktab buyumi emas!`);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border-2 border-b-4 flex flex-col items-center gap-1 transition-all ${
                    packed
                      ? 'bg-emerald-50 border-emerald-400 opacity-65 cursor-default'
                      : 'bg-white border-slate-200 hover:border-indigo-400 cursor-pointer'
                  }`}
                >
                  <span className="text-3xl leading-none">{item.emoji}</span>
                  <span className="font-display font-extrabold text-sm text-slate-900">
                    {item.ru}
                  </span>
                  <span className="text-xs font-medium text-slate-500">{item.uz}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 5A: Color & Animal Match */}
      {round.kind === 'color_animal_play' && round.colorAnimalData?.mode === 'match' && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            {(round.colorAnimalData.pairs || []).map((p) => {
              const matched = matchedKeys.includes(p.ru);
              const active = selectedRu === p.ru;
              return (
                <button
                  key={p.ru}
                  type="button"
                  disabled={matched || solved}
                  onClick={() => {
                    setSelectedRu(p.ru);
                    speakRussian(p.ru);
                  }}
                  className={`w-full p-3.5 rounded-2xl border-2 border-b-4 flex items-center justify-between gap-2 font-display font-bold text-sm sm:text-base transition-all ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-75 cursor-default'
                      : active
                      ? 'bg-indigo-100 border-indigo-500 text-indigo-950 scale-[1.02] cursor-pointer'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900 cursor-pointer'
                  }`}
                >
                  <span>{p.ru}</span>
                  <Volume2 className="w-4 h-4 text-indigo-500 shrink-0" />
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            {shuffledColorAnimalRight.map((p) => {
              const matched = matchedKeys.includes(p.ru);
              return (
                <button
                  key={p.uz}
                  type="button"
                  disabled={matched || solved}
                  onClick={() => {
                    if (!selectedRu) {
                      setRetryMsg("Avval chapdagi ruscha so'zni bosing!");
                      return;
                    }
                    if (selectedRu === p.ru) {
                      const next = [...matchedKeys, p.ru];
                      setMatchedKeys(next);
                      setSelectedRu(null);
                      setRetryMsg(null);
                      if (next.length >= (round.colorAnimalData?.pairs?.length ?? 0)) {
                        markSolved();
                      } else {
                        soundEngine.playCorrect();
                      }
                    } else {
                      setSelectedRu(null);
                      markMistake("Mos rang yoki hayvonni tanlang!");
                    }
                  }}
                  className={`w-full p-3 rounded-2xl border-2 border-b-4 flex items-center gap-2.5 text-left transition-all ${
                    matched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 opacity-75 cursor-default'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900 cursor-pointer'
                  }`}
                >
                  {p.swatchHex ? (
                    <span
                      className="w-6 h-6 rounded-full border border-slate-300 shrink-0"
                      style={{ backgroundColor: p.swatchHex }}
                    />
                  ) : (
                    <span className="text-2xl leading-none">{p.emoji}</span>
                  )}
                  <span className="font-bold text-sm">{p.uz}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KIND 5B: Color & Animal Pick */}
      {round.kind === 'color_animal_play' && round.colorAnimalData?.mode === 'pick' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-center gap-4">
            {round.colorAnimalData.swatchHex && (
              <div
                className="w-12 h-12 rounded-2xl border-2 border-slate-300 shrink-0"
                style={{ backgroundColor: round.colorAnimalData.swatchHex }}
              />
            )}
            <span className="text-5xl leading-none">{round.colorAnimalData.visualEmoji}</span>
            <div>
              <div className="text-xs font-semibold text-slate-500">Rus tilida qanday aytiladi?</div>
              <div className="font-display font-extrabold text-xl text-slate-900">
                {round.colorAnimalData.clueUz}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(round.colorAnimalData.options || []).map((opt) => {
              const isCorrect = opt.ru === round.colorAnimalData?.correctRu;
              const isPicked = pickedRu === opt.ru;
              return (
                <button
                  key={opt.ru}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    setPickedRu(opt.ru);
                    speakRussian(opt.ru);
                    if (isCorrect) markSolved();
                    else markMistake("Rasmga mos ruscha iborani tanlang!");
                  }}
                  className={`p-3.5 rounded-2xl border-2 border-b-4 flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                    solved && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : isPicked && !isCorrect
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900'
                  }`}
                >
                  <div>
                    <div className="font-display font-extrabold text-sm sm:text-base">{opt.ru}</div>
                    {solved && (
                      <div className="text-xs font-medium text-slate-500">{opt.uz}</div>
                    )}
                  </div>
                  <Volume2 className="w-4 h-4 text-indigo-500 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <RoundFooter
        solved={solved}
        retryMsg={retryMsg}
        fact={round.fact}
        accentColor={accentColor}
        onNext={handleAdvance}
        isLast={roundIdx + 1 >= rounds.length}
      />
    </div>
  );
};
