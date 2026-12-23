import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  GraduationCap,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { DAILY_PLAYTIME_LIMIT_SEC, PlayerProfile, SubjectId } from '../types';
import { SUBJECT_META } from '../data/curriculum';
import { getLevelProgress, getLocalDateKey } from '../data/gamification';
import { getSubjectOrderForGrade } from '../utils/storage';
import { AutoFitModal } from './AutoFitModal';
import { ProfileBackupSection } from './ProfileBackupSection';

interface ParentReportModalProps {
  profile: PlayerProfile;
  livePlaytimeSec?: number;
  onRestoreProfile: (restored: PlayerProfile) => void;
  onOpenCertificate?: () => void;
  onClose: () => void;
}

interface EtiquetteSummary {
  label: string;
  tone: 'emerald' | 'blue' | 'amber' | 'rose';
  note: string;
}

function evaluateEtiquetteGrade(
  greetings: number,
  trash: number,
  penalties: number
): EtiquetteSummary {
  const positive = greetings + trash;
  const net = positive - penalties * 2;
  if (positive >= 5 && penalties === 0) {
    return {
      label: "A'lo daraja",
      tone: 'emerald',
      note: 'Ustozlarga hurmat va ozodalikda namunali.',
    };
  }
  if (net >= 3 && penalties <= 1) {
    return {
      label: 'Yaxshi',
      tone: 'blue',
      note: "Maktab qoidalariga muntazam rioya qilmoqda.",
    };
  }
  if (penalties >= 2 && net < 3) {
    return {
      label: "E'tibor zarur",
      tone: 'rose',
      note: "Salomlashish va ozodalik qoidalarini eslatish tavsiya etiladi.",
    };
  }
  return {
    label: 'Rivojlanmoqda',
    tone: 'amber',
    note: "Ko'proq salomlashish va tozalikda faollik rag'batlantiriladi.",
  };
}

export const ParentReportModal: React.FC<ParentReportModalProps> = ({
  profile,
  livePlaytimeSec,
  onRestoreProfile,
  onOpenCertificate,
  onClose,
}) => {
  const [challenge] = useState(() => {
    const a = 6 + Math.floor(Math.random() * 4); // 6..9
    const b = 6 + Math.floor(Math.random() * 4); // 6..9
    return { a, b, answer: a * b };
  });
  const [answerInput, setAnswerInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const todayKey = getLocalDateKey();
  const todayStats = profile.dailyHistory?.[todayKey] ?? {
    lessons: 0,
    correct: 0,
    wrong: 0,
    coinsEarned: 0,
  };
  const levelInfo = getLevelProgress(profile.xp);
  const rawPlaytimeSec =
    typeof livePlaytimeSec === 'number'
      ? livePlaytimeSec
      : profile.playtimeDate === todayKey
      ? profile.playtimeSecondsToday ?? 0
      : 0;
  const clampedPlaytimeSec = Math.max(0, Math.min(DAILY_PLAYTIME_LIMIT_SEC, Math.floor(rawPlaytimeSec)));
  const playedMinutes = Math.floor(clampedPlaytimeSec / 60);
  const playtimePct = Math.min(
    100,
    Math.round((clampedPlaytimeSec / DAILY_PLAYTIME_LIMIT_SEC) * 100)
  );

  const subjectRows = useMemo(() => {
    const gradeSubjects = getSubjectOrderForGrade(profile.grade);
    return gradeSubjects.map((subj: SubjectId) => {
      const meta = SUBJECT_META[subj];
      const stat = profile.subjectStats?.[subj] ?? {
        completed: profile.subjectCompletions?.[subj] ?? 0,
        correct: 0,
        totalQuestions: 0,
      };
      const completed = Math.max(stat.completed, profile.subjectCompletions?.[subj] ?? 0);
      const accuracyPct =
        stat.totalQuestions > 0
          ? Math.min(100, Math.round((stat.correct / stat.totalQuestions) * 100))
          : completed > 0
          ? 100
          : null;
      return {
        id: subj,
        name: meta.name,
        color: meta.color,
        completed,
        correct: stat.correct,
        totalQuestions: stat.totalQuestions,
        accuracyPct,
      };
    });
  }, [profile.grade, profile.subjectCompletions, profile.subjectStats]);

  // Highlight subjects that need attention: lowest accuracy among started subjects (< 80% or minimum) or unstarted
  const lowestAccuracySubjectId = useMemo(() => {
    const started = subjectRows.filter((r) => r.accuracyPct !== null);
    if (started.length === 0) return null;
    return started.reduce((minRow, row) =>
      (row.accuracyPct ?? 100) < (minRow.accuracyPct ?? 100) ? row : minRow
    ).id;
  }, [subjectRows]);

  const etiquette = evaluateEtiquetteGrade(
    profile.stats.greetingsGiven,
    profile.stats.trashCollected,
    profile.etiquettePenalties || 0
  );

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(answerInput.trim());
    if (!Number.isFinite(numeric) || numeric !== challenge.answer) {
      setGateError("Javob noto'g'ri. Iltimos, qayta hisoblab ko'ring.");
      return;
    }
    setGateError('');
    setUnlocked(true);
  };

  if (!unlocked) {
    return (
      <AutoFitModal overlayClassName="z-50 bg-slate-900/65">
        <div className="w-[min(450px,94vw)] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
              <h2 className="text-base sm:text-lg font-display font-bold text-slate-900">
                Ota-ona tekshiruvi
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl hover:bg-slate-200/70 text-slate-500 flex items-center justify-center cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleUnlockSubmit} className="p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 text-sm sm:text-base">
                  Ota-ona hisoboti va zaxira bo&apos;limi
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  Bolalar tasodifan kirmasligi uchun quyidagi oddiy misolni yeching:
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center">
              <div className="font-mono-num text-2xl sm:text-3xl font-extrabold text-slate-900">
                {challenge.a} × {challenge.b} = ?
              </div>
            </div>

            <div>
              <label
                htmlFor="parent-gate-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Javobni kiriting
              </label>
              <input
                id="parent-gate-input"
                type="number"
                inputMode="numeric"
                value={answerInput}
                onChange={(e) => {
                  setAnswerInput(e.target.value);
                  if (gateError) setGateError('');
                }}
                placeholder="Masalan: 56"
                className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono-num font-bold text-base focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                autoFocus
              />
              {gateError && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600">{gateError}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer shadow-sm"
              >
                Kirish
              </button>
            </div>
          </form>
        </div>
      </AutoFitModal>
    );
  }

  const fullName = profile.lastName ? `${profile.name} ${profile.lastName}` : profile.name;
  const etiquetteColors = {
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
    rose: 'bg-rose-50 border-rose-200 text-rose-800',
  }[etiquette.tone];

  return (
    <AutoFitModal overlayClassName="z-50 bg-slate-900/65">
      <div className="w-[min(940px,95vw)] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 truncate">
                Ota-ona hisoboti — {fullName}
              </h2>
              <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2 mt-0.5">
                <span>{profile.grade}-sinf</span>
                <span aria-hidden="true">·</span>
                <span>
                  {levelInfo.level}-daraja ({levelInfo.title})
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">Jami {profile.completedLessons} ta dars</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenCertificate && (
              <button
                type="button"
                onClick={onOpenCertificate}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-display font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                🏅 Sertifikat
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body: Balanced 2-Column Analytical Layout */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Today Activity + Etiquette + Backup */}
          <div className="lg:col-span-5 space-y-5">
            {/* 1. Today's Activity Card */}
            <section className="space-y-3">
              <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Bugungi faollik</span>
                <span className="text-xs font-normal text-slate-400 font-mono-num">
                  ({todayKey})
                </span>
              </h3>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Bugungi darslar</div>
                  <div className="text-xl font-mono-num font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {todayStats.lessons} ta
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">To&apos;g&apos;ri / Xato</div>
                  <div className="text-xl font-mono-num font-extrabold mt-0.5 tabular-nums">
                    <span className="text-emerald-700">{todayStats.correct}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-rose-600">{todayStats.wrong}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-amber-500" />
                    <span>Bugungi ballar</span>
                  </div>
                  <div className="text-xl font-mono-num font-extrabold text-amber-700 mt-0.5 tabular-nums">
                    +{todayStats.coinsEarned}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-500" />
                    <span>Faollik (Streak)</span>
                  </div>
                  <div className="text-xl font-mono-num font-extrabold text-orange-600 mt-0.5 tabular-nums">
                    {Math.max(1, profile.streakDays || 1)} kun
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>Bugun o&apos;ynalgan vaqt:</span>
                  </span>
                  <span className="font-mono-num font-extrabold text-sky-900 tabular-nums">
                    {playedMinutes} daqiqa / 3 soat
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white border border-sky-200/80 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      playtimePct >= 90 ? 'bg-amber-500' : 'bg-sky-500'
                    }`}
                    style={{ width: `${playtimePct}%` }}
                  />
                </div>
              </div>
            </section>

            {/* 2. Etiquette & Responsibility */}
            <section className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Odob va Mas&apos;uliyat</span>
                </h3>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-xs font-bold ${etiquetteColors}`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{etiquette.label}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                    <span>Salomlar</span>
                  </div>
                  <div className="text-lg font-mono-num font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {profile.stats.greetingsGiven}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                    <Trash2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tozalik</span>
                  </div>
                  <div className="text-lg font-mono-num font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {profile.stats.trashCollected}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                    <span>Jarimalar</span>
                  </div>
                  <div className="text-lg font-mono-num font-extrabold text-rose-600 mt-0.5 tabular-nums">
                    {profile.etiquettePenalties || 0}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-600">{etiquette.note}</p>
            </section>

            {/* 3. Profile Backup Export / Import */}
            <section className="space-y-2 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-display font-bold text-slate-900">
                Profil zaxirasi (Saqlash / Tiklash)
              </h3>
              <ProfileBackupSection
                profile={profile}
                onRestoreProfile={onRestoreProfile}
                compact
              />
            </section>
          </div>

          {/* Right Column: Subject Mastery across all 6 subjects */}
          <div className="lg:col-span-7 space-y-3 lg:border-l lg:border-slate-200 lg:pl-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Fanlar bo&apos;yicha o&apos;zlashtirish ({subjectRows.length} ta fan)</span>
              </h3>
              <span className="text-xs text-slate-500 font-mono-num tabular-nums">
                Jami {profile.coins} ball · {profile.xp} XP
              </span>
            </div>

            <div className="space-y-3">
              {subjectRows.map((row) => {
                const needsAttention =
                  row.completed === 0 ||
                  (row.accuracyPct !== null &&
                    (row.accuracyPct < 75 || row.id === lowestAccuracySubjectId));
                const pctWidth = row.accuracyPct ?? 0;

                return (
                  <div
                    key={row.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0"
                          style={{ backgroundColor: row.color }}
                          aria-hidden="true"
                        />
                        <span className="font-display font-bold text-sm text-slate-900">
                          {row.name}
                        </span>
                        <span className="text-xs text-slate-500 font-mono-num tabular-nums">
                          · {row.completed} dars
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {needsAttention && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Ko&apos;proq e&apos;tibor kerak</span>
                          </span>
                        )}
                        <span className="font-mono-num font-extrabold text-sm text-slate-900 tabular-nums min-w-[44px] text-right">
                          {row.accuracyPct !== null ? `${row.accuracyPct}%` : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pctWidth}%`,
                          backgroundColor: row.color,
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono-num tabular-nums">
                      <span>
                        {row.totalQuestions > 0
                          ? `To'g'ri javoblar: ${row.correct} / ${row.totalQuestions}`
                          : row.completed > 0
                          ? `Yakunlangan mashg'ulotlar: ${row.completed}`
                          : 'Hali dars boshlanmagan'}
                      </span>
                      <span>
                        {row.accuracyPct === null
                          ? 'Boshlash tavsiya etiladi'
                          : row.accuracyPct >= 85
                          ? "A'lo natija"
                          : row.accuracyPct >= 70
                          ? 'Yaxshi natija'
                          : 'Takrorlash foydali'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AutoFitModal>
  );
};
