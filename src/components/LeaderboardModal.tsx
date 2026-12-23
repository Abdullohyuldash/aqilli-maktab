import React, { useMemo, useState } from 'react';
import { Activity, Award, Bot, CheckCircle2, Flame, HeartHandshake, Lock, Medal, Sparkles, Star, Trophy, X } from 'lucide-react';
import { LeaderboardCategory, PlayerProfile } from '../types';
import {
  evaluateRobotCompanionStatus,
  getLevelProgress,
  getSchoolLeaderboard,
} from '../data/gamification';
import { AutoFitModal } from './AutoFitModal';

interface LeaderboardModalProps {
  profile: PlayerProfile;
  onClose: () => void;
}

const CATEGORY_TABS: { id: LeaderboardCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'xp', label: 'Umumiy XP', icon: <Star className="w-4 h-4 shrink-0" /> },
  { id: 'sport', label: 'Sport', icon: <Activity className="w-4 h-4 shrink-0" /> },
  { id: 'etiquette', label: 'Odob', icon: <HeartHandshake className="w-4 h-4 shrink-0" /> },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ profile, onClose }) => {
  const [category, setCategory] = useState<LeaderboardCategory>('xp');

  const rows = useMemo(() => getSchoolLeaderboard(profile, category), [profile, category]);
  const topXpHolderId = useMemo(() => getSchoolLeaderboard(profile, 'xp')[0]?.id ?? null, [profile]);
  const robotStatus = useMemo(() => evaluateRobotCompanionStatus(profile), [profile]);
  const playerRankIdx = rows.findIndex((r) => r.isPlayer);
  const playerRank = playerRankIdx >= 0 ? playerRankIdx + 1 : rows.length;
  const levelInfo = getLevelProgress(profile.xp);

  const getScoreLabel = (row: (typeof rows)[number]) => {
    if (category === 'sport') return `${row.sportCompleted} mashq`;
    if (category === 'etiquette') return `${row.etiquetteScore} ball`;
    return `${row.xp} XP`;
  };

  return (
    <AutoFitModal overlayClassName="bg-slate-900/60 z-50">
      <div className="w-[840px] max-w-[96vw] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-white shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-tight truncate">
                Eng Faol O&lsquo;quvchilar Reytingi
              </h2>
              <p className="text-amber-50 text-xs sm:text-sm font-medium mt-0.5 truncate">
                Maktab shohsupasi · Darslar, sport va odob orqali 1-o&lsquo;ringa chiqing!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 bg-slate-50/80 space-y-3.5">
          {/* Player Summary Card */}
          <div className="bg-white rounded-2xl border-2 border-amber-300 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-amber-700 uppercase">O&lsquo;rin</span>
                <span className="font-mono-num font-extrabold text-lg text-amber-900 leading-none">
                  #{playerRank}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display font-extrabold text-base text-slate-900 truncate">
                    {profile.name}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-extrabold whitespace-nowrap">
                    <Sparkles className="w-3 h-3 text-indigo-600 shrink-0" />
                    {levelInfo.level}-daraja · {levelInfo.title}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <div className="w-44 sm:w-56 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-300"
                      style={{ width: `${levelInfo.progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-xs font-bold text-slate-600 whitespace-nowrap">
                    {levelInfo.nextLevelXp !== null
                      ? `${levelInfo.currentXp} / ${levelInfo.nextLevelXp} XP`
                      : `${levelInfo.currentXp} XP (Maksimal)`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 font-mono-num font-extrabold text-xs flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>{Math.max(1, profile.streakDays || 1)} kun</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-mono-num font-extrabold text-xs flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{profile.xp} XP</span>
              </div>
            </div>
          </div>

          {/* Exclusive #1 BILIM-1 Robot Companion Status Banner */}
          <div
            className={`rounded-2xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 ${
              robotStatus.unlocked
                ? 'bg-gradient-to-r from-sky-50 via-cyan-50 to-amber-50 border-amber-300'
                : 'bg-slate-900 border-slate-700 text-white'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  robotStatus.unlocked
                    ? 'bg-sky-600 text-white ring-2 ring-amber-300'
                    : 'bg-sky-500/20 border border-sky-400/40 text-sky-300'
                }`}
              >
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`font-display font-extrabold text-xs sm:text-sm ${
                      robotStatus.unlocked ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    🤖 BILIM-1 Robot-Hamroh
                  </span>
                  {robotStatus.unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Siz maktabning #1 o&lsquo;quvchisisiz — BILIM-1 siz bilan!</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>Faqat bitta eng yaxshi (#1) o&lsquo;quvchiga beriladi!</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {!robotStatus.unlocked && (
              <div className="flex flex-wrap items-center gap-1.5 font-mono-num text-[11px] font-bold">
                <span
                  className={`px-2 py-0.5 rounded-lg border ${
                    robotStatus.rank === 1
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/10 border-white/15 text-slate-200'
                  }`}
                >
                  {robotStatus.rank}-o&lsquo;rin / #1
                </span>
                <span
                  className={`px-2 py-0.5 rounded-lg border ${
                    robotStatus.xp >= robotStatus.req.minXp
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/10 border-white/15 text-sky-200'
                  }`}
                >
                  XP: {robotStatus.xp}/{robotStatus.req.minXp}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-lg border ${
                    robotStatus.lessons >= robotStatus.req.minLessons
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/10 border-white/15 text-sky-200'
                  }`}
                >
                  Dars: {robotStatus.lessons}/{robotStatus.req.minLessons}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-lg border ${
                    robotStatus.goldAwards >= robotStatus.req.minGoldAwards
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/10 border-white/15 text-amber-200'
                  }`}
                >
                  Oltin: {robotStatus.goldAwards}/{robotStatus.req.minGoldAwards}
                </span>
              </div>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-4 py-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    active
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Ranked List (Compact 9 rows so AutoFitModal keeps zero scroll) */}
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
            {rows.map((row, idx) => {
              const rank = idx + 1;
              const isTop1 = rank === 1;
              const isTop2 = rank === 2;
              const isTop3 = rank === 3;

              return (
                <div
                  key={row.id}
                  className={`px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                    row.isPlayer
                      ? 'bg-amber-50/90 ring-1 ring-inset ring-amber-300'
                      : isTop1
                      ? 'bg-yellow-50/35'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono-num font-extrabold text-sm shrink-0 ${
                        isTop1
                          ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                          : isTop2
                          ? 'bg-slate-100 text-slate-600 border border-slate-300'
                          : isTop3
                          ? 'bg-orange-100 text-orange-700 border border-orange-300'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isTop1 ? (
                        <Trophy className="w-4 h-4 text-amber-500" />
                      ) : isTop2 ? (
                        <Award className="w-4 h-4 text-slate-500" />
                      ) : isTop3 ? (
                        <Medal className="w-4 h-4 text-orange-600" />
                      ) : (
                        `#${rank}`
                      )}
                    </div>

                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-display font-extrabold text-xs shrink-0"
                      style={{ backgroundColor: row.accentColor }}
                    >
                      {row.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-display font-extrabold text-sm truncate ${
                            row.isPlayer ? 'text-amber-950' : 'text-slate-900'
                          }`}
                        >
                          {row.name}
                        </span>
                        {row.id === topXpHolderId && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gradient-to-r from-sky-600 to-cyan-500 text-white text-[10px] font-extrabold border border-amber-300 shadow-xs whitespace-nowrap">
                            <span>🤖 #1 Robot</span>
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-slate-500 hidden sm:inline">
                          · {row.grade}-sinf
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500 truncate">
                        {row.level}-daraja · {row.levelTitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-50 text-orange-700 font-mono-num font-bold text-xs">
                      <Flame className="w-3.5 h-3.5 text-orange-500" />
                      <span>{row.streakDays}</span>
                    </div>
                    <div
                      className={`min-w-[84px] text-right font-mono-num font-extrabold text-sm px-2.5 py-1 rounded-lg ${
                        row.isPlayer
                          ? 'bg-amber-200/70 text-amber-950'
                          : isTop1
                          ? 'bg-yellow-100 text-yellow-900'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {getScoreLabel(row)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-slate-600 font-medium flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Har bir qavat devoridagi «Eng faol o&lsquo;quvchilar» taxtasi jonli yangilanadi</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-7 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-display font-bold text-sm sm:text-base shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            Yopish
          </button>
        </div>
      </div>
    </AutoFitModal>
  );
};
