import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Coins,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LogIn,
  Trophy,
  User,
  UserPlus,
} from 'lucide-react';
import { EquippedAccessories, PlayerGender, PlayerProfile } from '../types';
import {
  authenticateAccount,
  filterEquippedForGender,
  getTierLabel,
  loadAccounts,
  normalizeUsername,
  registerAccount,
  SHIRT_COLORS,
} from '../utils/storage';
import { AvatarPreview3D } from './AvatarPreview3D';
import { AutoFitModal } from './AutoFitModal';
import { ProfileBackupSection } from './ProfileBackupSection';

interface StartScreenProps {
  activeAccountId: string | null;
  onAuthSuccess: (profile: PlayerProfile) => void;
  onOpenInspector: () => void;
}

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export const StartScreen: React.FC<StartScreenProps> = ({
  activeAccountId,
  onAuthSuccess,
  onOpenInspector,
}) => {
  const [accounts, setAccounts] = useState<PlayerProfile[]>(() => loadAccounts());
  const [tab, setTab] = useState<'login' | 'register'>(() =>
    loadAccounts().length > 0 ? 'login' : 'register'
  );

  // Login tab state
  const initialSelectedAccount = useMemo(() => {
    if (accounts.length === 0) return null;
    if (activeAccountId) {
      return accounts.find((a) => a.id === activeAccountId) ?? accounts[0];
    }
    return accounts[0];
  }, [accounts, activeAccountId]);

  const [loginUsername, setLoginUsername] = useState(
    initialSelectedAccount?.username || initialSelectedAccount?.name || ''
  );
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [showRestoreBox, setShowRestoreBox] = useState(false);
  const loginPwRef = useRef<HTMLInputElement | null>(null);

  // Register tab state
  const [regUsername, setRegUsername] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [regGender, setRegGender] = useState<PlayerGender>('boy');
  const [regGrade, setRegGrade] = useState<number>(5);
  const [regShirtColor, setRegShirtColor] = useState<string>(SHIRT_COLORS[0].hex);
  const [regError, setRegError] = useState('');
  const [regBusy, setRegBusy] = useState(false);

  // Keep accounts list fresh when returning to StartScreen
  useEffect(() => {
    const fresh = loadAccounts();
    setAccounts(fresh);
    if (fresh.length === 0) {
      setTab('register');
    }
  }, [activeAccountId]);

  const matchedLoginAccount = useMemo(() => {
    const needle = normalizeUsername(loginUsername);
    if (!needle) return null;
    return accounts.find((a) => normalizeUsername(a.username || a.name) === needle) ?? null;
  }, [accounts, loginUsername]);

  const previewGender: PlayerGender =
    tab === 'login' && matchedLoginAccount ? matchedLoginAccount.gender : regGender;
  const previewShirtColor: string =
    tab === 'login' && matchedLoginAccount ? matchedLoginAccount.shirtColor : regShirtColor;
  const previewEquipped: EquippedAccessories =
    tab === 'login' && matchedLoginAccount
      ? filterEquippedForGender(matchedLoginAccount.equipped || {}, matchedLoginAccount.gender)
      : {};
  const previewDisplayName: string =
    tab === 'login'
      ? matchedLoginAccount
        ? matchedLoginAccount.lastName
          ? `${matchedLoginAccount.name} ${matchedLoginAccount.lastName}`
          : matchedLoginAccount.name
        : loginUsername.trim() || "O'quvchi"
      : regUsername.trim()
      ? regLastName.trim()
        ? `${regUsername.trim()} ${regLastName.trim()}`
        : regUsername.trim()
      : "Yangi o'quvchi";
  const previewGrade: number =
    tab === 'login' && matchedLoginAccount ? matchedLoginAccount.grade : regGrade;

  const handleSelectQuickAccount = (acc: PlayerProfile) => {
    setLoginUsername(acc.username || acc.name);
    setLoginPassword('');
    setLoginError('');
    window.setTimeout(() => {
      loginPwRef.current?.focus();
    }, 30);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginBusy) return;
    setLoginBusy(true);
    setLoginError('');
    try {
      const res = await authenticateAccount(loginUsername, loginPassword);
      if (!res.ok) {
        setLoginError(res.error);
        return;
      }
      onAuthSuccess(res.profile);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regBusy) return;
    setRegBusy(true);
    setRegError('');
    try {
      const res = await registerAccount({
        username: regUsername,
        lastName: regLastName,
        password: regPassword,
        grade: regGrade,
        gender: regGender,
        shirtColor: regShirtColor,
      });
      if (!res.ok) {
        setRegError(res.error);
        return;
      }
      onAuthSuccess(res.profile);
    } finally {
      setRegBusy(false);
    }
  };

  const handleBackupRestored = (restored: PlayerProfile) => {
    setAccounts(loadAccounts());
    onAuthSuccess(restored);
  };

  return (
    <AutoFitModal variant="screen" overlayClassName="bg-slate-100">
      <div className="w-[min(1040px,94vw)] bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Column: Live 3D Character Preview */}
        <div className="lg:col-span-5 bg-gradient-to-b from-sky-100 via-sky-50 to-slate-100 p-6 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200">
          <div>
            <div className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
              Interaktiv 3D Ta&apos;limiy O&apos;yin
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
              3D Bilimlar Maktabi
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Maktab bo&apos;ylab yuring, dars xonalariga kiring, mini-o&apos;yinlarda ball yig&apos;ing va 3D do&apos;kondan aksessuarlar oling.
            </p>
          </div>

          <div className="my-4 h-60 sm:h-72 lg:h-80 w-full relative">
            <AvatarPreview3D
              gender={previewGender}
              shirtColor={previewShirtColor}
              equipped={previewEquipped}
            />
          </div>

          <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600 gap-2">
            <span className="font-semibold text-slate-900 truncate max-w-[190px]">
              {previewDisplayName} · {previewGrade}-sinf
            </span>
            {tab === 'login' && matchedLoginAccount ? (
              <span className="flex items-center gap-3 font-mono-num text-slate-700 tabular-nums shrink-0">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                  <Coins className="w-3.5 h-3.5 text-amber-500" />
                  {matchedLoginAccount.coins}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                  <Trophy className="w-3.5 h-3.5 text-blue-600" />
                  {matchedLoginAccount.completedLessons} dars
                </span>
              </span>
            ) : (
              <span className="text-slate-500 shrink-0">6 ta fan · 3D do&apos;kon</span>
            )}
          </div>
        </div>

        {/* Right Column: Login & Registration Tabs */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            {/* Segmented Tab Switcher */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div
                role="tablist"
                aria-label="Kirish yoki ro'yxatdan o'tish"
                className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'login'}
                  onClick={() => {
                    setTab('login');
                    setLoginError('');
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-display font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'login'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Kirish</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'register'}
                  onClick={() => {
                    setTab('register');
                    setRegError('');
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-display font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'register'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span>Ro&apos;yxatdan o&apos;tish</span>
                </button>
              </div>

              {accounts.length > 0 && (
                <span className="text-xs font-medium text-slate-500 font-mono-num tabular-nums">
                  {accounts.length} ta profil saqlangan
                </span>
              )}
            </div>

            {/* TAB 1: KIRISH */}
            {tab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Profilingizga kiring
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Barcha ballaringiz, medallaringiz va darslaringiz saqlanib qolgan.
                  </p>
                </div>

                {/* Quick-Select Saved Accounts */}
                {accounts.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-600">
                      Qurilmadagi saqlangan profillar (tezkor tanlash):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto pr-1">
                      {accounts.map((acc) => {
                        const isSelected =
                          normalizeUsername(loginUsername) ===
                          normalizeUsername(acc.username || acc.name);
                        const fullLabel = acc.lastName
                          ? `${acc.name} ${acc.lastName}`
                          : acc.name;
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => handleSelectQuickAccount(acc)}
                            className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                              isSelected
                                ? 'border-blue-600 bg-blue-50/80 shadow-xs'
                                : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-display font-extrabold text-sm shrink-0"
                              style={{ backgroundColor: acc.shirtColor }}
                            >
                              {acc.name.charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-bold text-slate-900 truncate">
                                {fullLabel}
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono-num tabular-nums flex items-center gap-1.5">
                                <span>{acc.grade}-sinf</span>
                                <span aria-hidden="true">·</span>
                                <span>{acc.coins} ball</span>
                                <span aria-hidden="true">·</span>
                                <span>{acc.completedLessons} dars</span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="block text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      Ism yoki taxallus
                    </label>
                    <input
                      id="login-username"
                      type="text"
                      maxLength={24}
                      value={loginUsername}
                      onChange={(e) => {
                        setLoginUsername(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      placeholder="Masalan: Ali"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                      autoFocus={accounts.length > 0}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      Parol
                    </label>
                    <div className="relative">
                      <input
                        ref={loginPwRef}
                        id="login-password"
                        type={showLoginPw ? 'text' : 'password'}
                        maxLength={40}
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          if (loginError) setLoginError('');
                        }}
                        placeholder="Parolingizni kiriting"
                        className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPw((v) => !v)}
                        className="absolute right-2.5 top-2.5 w-6 h-6 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={showLoginPw ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                      >
                        {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {matchedLoginAccount && !matchedLoginAccount.passwordHash && (
                  <p className="text-xs text-amber-700 font-medium">
                    Ushbu eski profilda hali parol yo&apos;q — kirish uchun kamida 4 ta belgili yangi parol o&apos;rnating.
                  </p>
                )}

                {loginError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800 flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 text-white font-display font-bold text-base shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-5 h-5 shrink-0" />
                  <span>{loginBusy ? 'Tekshirilmoqda...' : 'Maktabga kirish'}</span>
                </button>

                {/* Optional Backup Restore right on StartScreen */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowRestoreBox((v) => !v)}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {showRestoreBox
                        ? "Zaxira oynasini yopish"
                        : "Boshqa qurilmadan profilni tiklash (Zaxira)"}
                    </span>
                  </button>
                  {showRestoreBox && (
                    <div className="mt-2.5 p-3.5 rounded-2xl border border-slate-200 bg-slate-50">
                      <ProfileBackupSection onRestoreProfile={handleBackupRestored} compact />
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* TAB 2: RO'YXATDAN O'TISH */}
            {tab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Yangi o&apos;quvchi profili yaratish
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Dars savollari tanlangan sinfingizga qarab qat&apos;iy moslashadi.
                  </p>
                </div>

                {/* 1. Username + Last name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="reg-username"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Ism yoki taxallus *
                    </label>
                    <input
                      id="reg-username"
                      type="text"
                      maxLength={24}
                      value={regUsername}
                      onChange={(e) => {
                        setRegUsername(e.target.value);
                        if (regError) setRegError('');
                      }}
                      placeholder="Masalan: Ali, Madina..."
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                      autoFocus={tab === 'register'}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-lastname"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Familiya (ixtiyoriy)
                    </label>
                    <input
                      id="reg-lastname"
                      type="text"
                      maxLength={28}
                      value={regLastName}
                      onChange={(e) => setRegLastName(e.target.value)}
                      placeholder="Masalan: Karimov"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                    />
                  </div>
                </div>

                {/* 2. Password + Gender */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Parol (kamida 4 ta belgi) *
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showRegPw ? 'text' : 'password'}
                        maxLength={40}
                        value={regPassword}
                        onChange={(e) => {
                          setRegPassword(e.target.value);
                          if (regError) setRegError('');
                        }}
                        placeholder="••••"
                        className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPw((v) => !v)}
                        className="absolute right-2.5 top-2.5 w-6 h-6 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={showRegPw ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                      >
                        {showRegPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-800 mb-1">
                      Personaj turi
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRegGender('boy')}
                        className={`h-11 px-2.5 rounded-xl border-2 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          regGender === 'boy'
                            ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <User className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="whitespace-nowrap">O&apos;g&apos;il</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRegGender('girl')}
                        className={`h-11 px-2.5 rounded-xl border-2 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          regGender === 'girl'
                            ? 'border-pink-500 bg-pink-50 text-pink-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <User className="w-4 h-4 text-pink-500 shrink-0" />
                        <span className="whitespace-nowrap">Qiz bola</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3. Grade selector (1-11) */}
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-blue-600" />
                      Sinfingizni tanlang (1–11)
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {getTierLabel(regGrade)}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
                    {GRADES.map((g) => {
                      const selected = g === regGrade;
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setRegGrade(g)}
                          className={`h-9 rounded-lg font-mono-num text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                            selected
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Shirt color picker */}
                <div>
                  <span className="block text-xs font-semibold text-slate-800 mb-2">
                    Personaj kiyimi rangi
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {SHIRT_COLORS.map((c) => {
                      const selected = regShirtColor.toLowerCase() === c.hex.toLowerCase();
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setRegShirtColor(c.hex)}
                          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border transition-all cursor-pointer ${
                            selected
                              ? 'border-slate-900 bg-slate-50 shadow-xs'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                            style={{ backgroundColor: c.hex }}
                          >
                            {selected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                          </span>
                          <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                            {c.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {regError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800 flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{regError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={regBusy}
                  className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 text-white font-display font-bold text-base shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-5 h-5 shrink-0" />
                  <span>
                    {regBusy ? 'Profil yaratilmoqda...' : "Ro'yxatdan o'tish va kirish"}
                  </span>
                </button>
              </form>
            )}
          </div>

          {/* Secondary Action: Curriculum Inspector */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onOpenInspector}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Barcha darslar va o&apos;yinlarni ko&apos;rish / tekshirish</span>
            </button>
          </div>
        </div>
      </div>
    </AutoFitModal>
  );
};
