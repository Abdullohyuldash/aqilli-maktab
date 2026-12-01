import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  FileUp,
  KeyRound,
  Upload,
} from 'lucide-react';
import { PlayerProfile } from '../types';
import {
  deserializeProfile,
  encodeProfileBackupCode,
  serializeProfile,
  upsertImportedAccount,
} from '../utils/storage';

interface ProfileBackupSectionProps {
  profile?: PlayerProfile | null;
  onRestoreProfile: (restored: PlayerProfile) => void;
  compact?: boolean;
}

export const ProfileBackupSection: React.FC<ProfileBackupSectionProps> = ({
  profile,
  onRestoreProfile,
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteValue, setPasteValue] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null
  );

  const handleDownloadJson = () => {
    if (!profile) return;
    try {
      const json = serializeProfile(profile);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeSlug = (profile.username || profile.name || 'oquvchi')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeSlug}_bilimlar_zaxira.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setFeedback({
        kind: 'success',
        message: 'Profil zaxira (.json) fayli yuklab olindi.',
      });
    } catch {
      setFeedback({
        kind: 'error',
        message: 'Faylni yuklab olishda xatolik yuz berdi.',
      });
    }
  };

  const handleCopyCode = async () => {
    if (!profile) return;
    try {
      const code = encodeProfileBackupCode(profile);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setFeedback({
        kind: 'success',
        message: 'Zaxira kod buferga nusxalandi! Uni xavfsiz joyga saqlab qo‘ying.',
      });
    } catch {
      setFeedback({
        kind: 'error',
        message: 'Zaxira kodni nusxalab bo‘lmadi. Iltimos, .json fayl yuklab oling.',
      });
    }
  };

  const applyRestoredRaw = (rawText: string) => {
    const parsed = deserializeProfile(rawText);
    if (!parsed.ok) {
      setFeedback({ kind: 'error', message: parsed.error });
      return;
    }
    const saved = upsertImportedAccount(parsed.profile);
    setPasteValue('');
    setFeedback({
      kind: 'success',
      message: `${saved.name} (${saved.grade}-sinf) profili barcha ballari va medallari bilan tiklandi!`,
    });
    onRestoreProfile(saved);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const content = await file.text();
      applyRestoredRaw(content);
    } catch {
      setFeedback({
        kind: 'error',
        message: 'Tanlangan faylni o‘qib bo‘lmadi.',
      });
    }
  };

  const handleImportPaste = () => {
    applyRestoredRaw(pasteValue);
  };

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {profile && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-600">
            Zaxira yaratish (Export)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="whitespace-nowrap">.json fayl yuklab olish</span>
            </button>

            <button
              type="button"
              onClick={handleCopyCode}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="whitespace-nowrap">Zaxira kodni nusxalash</span>
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-600">
            Zaxiradan tiklash (Import)
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-bold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5 shrink-0" />
            <span>.json fayldan yuklash</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={pasteValue}
              onChange={(e) => {
                setPasteValue(e.target.value);
                if (feedback) setFeedback(null);
              }}
              placeholder="Zaxira kodni (BM3D1:...) yoki JSON matnini joylashtiring..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <button
            type="button"
            onClick={handleImportPaste}
            disabled={!pasteValue.trim()}
            className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span>Tiklash</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-2 border ${
            feedback.kind === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.kind === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
};
