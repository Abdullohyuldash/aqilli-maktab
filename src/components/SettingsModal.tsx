import React, { useState } from 'react';
import { BarChart3, Bot, Check, Gauge, HardDriveDownload, LogOut, Settings, User, X } from 'lucide-react';
import { PlayerGender, PlayerProfile } from '../types';
import { evaluateRobotCompanionStatus } from '../data/gamification';
import { GraphicsQuality, loadGraphicsQuality, saveGraphicsQuality } from '../utils/graphicsQuality';
import { getTierLabel, isUsernameTaken, SHIRT_COLORS } from '../utils/storage';
import { AutoFitModal } from './AutoFitModal';
import { ProfileBackupSection } from './ProfileBackupSection';

interface SettingsModalProps {
  profile: PlayerProfile;
  graphicsQuality?: GraphicsQuality;
  onGraphicsQualityChange?: (quality: GraphicsQuality) => void;
  onSave: (
    name: string,
    lastName: string,
    gender: PlayerGender,
    grade: number,
    shirtColor: string,
    showRobotCompanion?: boolean
  ) => void;
  onRestoreProfile: (restored: PlayerProfile) => void;
  onOpenParentReport: () => void;
  onBackToStart: () => void;
  onClose: () => void;
}

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  profile,
  graphicsQuality,
  onGraphicsQualityChange,
  onSave,
  onRestoreProfile,
  onOpenParentReport,
  onBackToStart,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'backup'>('profile');
  const [name, setName] = useState(profile.name);
  const [lastName, setLastName] = useState(profile.lastName || '');
  const [gender, setGender] = useState<PlayerGender>(profile.gender || 'boy');
  const [grade, setGrade] = useState(profile.grade);
  const [shirtColor, setShirtColor] = useState(profile.shirtColor);
  const [localQuality, setLocalQuality] = useState<GraphicsQuality>(
    () => graphicsQuality ?? loadGraphicsQuality()
  );
  const [showRobotCompanion, setShowRobotCompanion] = useState(
    profile.showRobotCompanion !== false
  );
  const [nameError, setNameError] = useState('');
  const robotStatus = evaluateRobotCompanionStatus(profile);

  const handleSelectQuality = (next: GraphicsQuality) => {
    setLocalQuality(next);
    saveGraphicsQuality(next);
    onGraphicsQualityChange?.(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setNameError("Ism kamida 2 ta harfdan iborat bo'lishi kerak.");
      setActiveTab('profile');
      return;
    }
    if (isUsernameTaken(cleaned, profile.id)) {
      setNameError("Bu ism yoki taxallus boshqa profilda band.");
      setActiveTab('profile');
      return;
    }
    onSave(
      cleaned,
      lastName.trim(),
      gender,
      grade,
      shirtColor,
      robotStatus.unlocked ? showRobotCompanion : undefined
    );
    onClose();
  };

  return (
    <AutoFitModal overlayClassName="z-40 bg-slate-900/60">
      <form
        onSubmit={handleSubmit}
        className="w-[min(560px,94vw)] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-blue-600 shrink-0" />
            <h2 className="text-lg font-display font-bold text-slate-900">Sozlamalar</h2>
          </div>

          <div
            role="tablist"
            className="inline-flex p-0.5 rounded-xl bg-slate-100 border border-slate-200"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Profil
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'backup'}
              onClick={() => setActiveTab('backup')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'backup'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HardDriveDownload className="w-3.5 h-3.5 shrink-0" />
              <span>Profil zaxirasi</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {activeTab === 'profile' ? (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="settings-name"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Ism yoki taxallus
                </label>
                <input
                  id="settings-name"
                  type="text"
                  maxLength={24}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
                {nameError && <p className="mt-1 text-xs font-semibold text-rose-600">{nameError}</p>}
              </div>

              <div>
                <label
                  htmlFor="settings-lastname"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Familiya (ixtiyoriy)
                </label>
                <input
                  id="settings-lastname"
                  type="text"
                  maxLength={28}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Masalan: Karimov"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-1.5">
                Personaj turi
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setGender('boy')}
                  className={`h-11 px-3 rounded-xl border-2 font-display font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    gender === 'boy'
                      ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <User className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>O&apos;g&apos;il bola</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGender('girl')}
                  className={`h-11 px-3 rounded-xl border-2 font-display font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    gender === 'girl'
                      ? 'border-pink-500 bg-pink-50 text-pink-900 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <User className="w-4 h-4 text-pink-500 shrink-0" />
                  <span>Qiz bola</span>
                </button>
              </div>
              {gender !== profile.gender && (
                <p className="mt-1.5 text-xs text-amber-700 font-medium">
                  Yangi jinsga mos kelmaydigan kiyilgan buyumlar avtomatik yechiladi (sotib olinganlar saqlanadi).
                </p>
              )}
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-sm font-semibold text-slate-800">Sinfni o&apos;zgartirish</span>
                <span className="text-xs text-slate-500">{getTierLabel(grade)}</span>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
                {GRADES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGrade(g)}
                    className={`h-9 rounded-lg font-mono-num text-xs font-bold cursor-pointer transition-colors ${
                      grade === g
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-2">Kiyim rangi</span>
              <div className="flex flex-wrap gap-2.5">
                {SHIRT_COLORS.map((c) => {
                  const selected = shirtColor.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setShirtColor(c.hex)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-transform ${
                        selected ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : ''
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    >
                      {selected && <Check className="w-5 h-5 text-white stroke-[3]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 mb-2">
                <Gauge className="w-4 h-4 text-blue-600" />
                <span>Grafika sifati</span>
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectQuality('high')}
                  className={`px-3 py-2.5 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                    localQuality === 'high'
                      ? 'bg-blue-50 border-blue-500 text-blue-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-xs font-extrabold">Yuqori</div>
                  <div className="text-[11px] font-medium text-slate-500">Soyalar · 1.5x aniqlik</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectQuality('fast')}
                  className={`px-3 py-2.5 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                    localQuality === 'fast'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-xs font-extrabold">Tezkor</div>
                  <div className="text-[11px] font-medium text-slate-500">60 FPS · Soyalarsiz</div>
                </button>
              </div>
            </div>

            {robotStatus.unlocked && (
              <div className="pt-1">
                <button
                  type="button"
                  role="switch"
                  aria-checked={showRobotCompanion}
                  onClick={() => setShowRobotCompanion((prev) => !prev)}
                  className={`w-full px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    showRobotCompanion
                      ? 'bg-sky-50 border-sky-400 text-sky-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 text-left">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        showRobotCompanion
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      <Bot className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm truncate">
                        BILIM-1 Robot-Hamrohni ko&lsquo;rsatish
                      </div>
                      <div className="text-xs font-medium text-slate-500">
                        #1 eng yaxshi o&lsquo;quvchi hamrohi
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                      showRobotCompanion ? 'bg-sky-600' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        showRobotCompanion ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </div>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <div className="text-xs text-slate-600 leading-relaxed">
              O&apos;quvchi profilini boshqa qurilmaga ko&apos;chirish yoki saqlab qo&apos;yish uchun{' '}
              <span className="font-semibold text-slate-900">.json fayl</span> yuklab oling yoki{' '}
              <span className="font-semibold text-slate-900">zaxira kod</span>dan foydalaning.
            </div>
            <ProfileBackupSection profile={profile} onRestoreProfile={onRestoreProfile} />
          </div>
        )}

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToStart}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>Profilni almashtirish / Chiqish</span>
            </button>

            <button
              type="button"
              onClick={onOpenParentReport}
              className="px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <BarChart3 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Ota-ona hisoboti</span>
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer shadow-xs"
            >
              Saqlash
            </button>
          </div>
        </div>
      </form>
    </AutoFitModal>
  );
};
