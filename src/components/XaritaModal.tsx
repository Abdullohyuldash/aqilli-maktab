import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { FloorNumber, SubjectId } from '../types';
import { getFloorSummaryForGrade, SUBJECT_META } from '../data/curriculum';
import { AutoFitModal } from './AutoFitModal';

export type XaritaDestination =
  | { kind: 'courtyard' }
  | { kind: 'gym' }
  | { kind: 'library' }
  | { kind: 'cafeteria' }
  | { kind: 'school'; floor: FloorNumber };

interface XaritaModalProps {
  currentFloor: FloorNumber;
  inCourtyard: boolean;
  inGym: boolean;
  inLibrary: boolean;
  inCafeteria: boolean;
  grade: number;
  activeSubject: SubjectId;
  onSelectDestination: (dest: XaritaDestination) => void;
  onOpenEndOfDay: () => void;
  onClose: () => void;
}

const FLOOR_NUMS: FloorNumber[] = [1, 2, 3];

function PlayerPinBadge({ compact = false }: { compact?: boolean }) {
  return (
    <motion.div
      animate={{ scale: [1, 1.07, 1], y: [0, -2, 0] }}
      transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
      className={`pointer-events-none inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white font-display font-extrabold shadow-[0_4px_14px_rgba(5,150,105,0.55)] border-2 border-white whitespace-nowrap ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      }`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-200 opacity-85" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
      </span>
      <span>📍 Siz</span>
    </motion.div>
  );
}

function ExclamationBadge({ small = false }: { small?: boolean }) {
  return (
    <motion.div
      animate={{ y: [0, -4, 0], scale: [1, 1.06, 1] }}
      transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
      aria-label="Keyingi dars"
      className={`pointer-events-none inline-flex items-center justify-center rounded-full bg-amber-400 text-slate-950 font-display font-black border-2 border-white shadow-[0_3px_10px_rgba(245,158,11,0.65)] leading-none ${
        small ? 'w-5 h-5 text-xs' : 'w-7 h-7 text-base'
      }`}
    >
      !
    </motion.div>
  );
}

export const XaritaModal: React.FC<XaritaModalProps> = ({
  currentFloor,
  inCourtyard,
  inGym,
  inLibrary,
  inCafeteria,
  grade,
  activeSubject,
  onSelectDestination,
  onOpenEndOfDay,
  onClose,
}) => {
  const [hoveredFloor, setHoveredFloor] = useState<FloorNumber | null>(null);

  const inMainSchool = !inCourtyard && !inGym && !inLibrary && !inCafeteria;
  const activeMeta = SUBJECT_META[activeSubject];
  const activeLessonFloor = activeMeta.floor;
  const isNextLessonGym = activeSubject === 'pe';

  const tooltipText = hoveredFloor
    ? `${hoveredFloor}-qavat: ${getFloorSummaryForGrade(hoveredFloor, grade)}`
    : null;

  return (
    <AutoFitModal overlayClassName="bg-slate-950/65 z-50 p-1.5 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="xarita-modal-title"
        className="w-[min(900px,96vw)] max-h-[92dvh] flex flex-col bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden select-none"
      >
        {/* Ultra-Clean Header: Title + Close Button Only */}
        <div className="bg-gradient-to-r from-sky-700 via-blue-700 to-emerald-700 px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-2 text-white shrink-0">
          <h2
            id="xarita-modal-title"
            className="font-display font-extrabold text-base sm:text-xl leading-tight truncate"
          >
            🗺️ Maktab Xaritasi
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Xaritani yopish"
            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Full-View Illustrated Top-Down 2D Game Campus Map (Zero Scroll) */}
        <div className="flex-1 min-h-0 overflow-hidden bg-[#DCFCE7] p-1.5 sm:p-3 flex items-center justify-center">
          <div className="relative w-full h-[min(450px,calc(92dvh-76px))] sm:h-auto sm:aspect-[900/660] max-h-[calc(92dvh-76px)] sm:max-w-[calc((92dvh-76px)*900/660)] rounded-2xl overflow-hidden border-2 border-emerald-300 shadow-inner bg-[#86EFAC]">
            {/* Full-Bleed Illustrated Campus + Street + Across-the-Street Neighborhood SVG */}
            <svg
              viewBox="0 0 900 660"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="campus-grass-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#BBF7D0" />
                  <stop offset="60%" stopColor="#86EFAC" />
                  <stop offset="100%" stopColor="#6EE7B7" />
                </linearGradient>
                <linearGradient id="south-lawn-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A7F3D0" />
                  <stop offset="100%" stopColor="#6EE7B7" />
                </linearGradient>
                <pattern
                  id="lawn-stripes"
                  width="60"
                  height="60"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="60" height="30" fill="rgba(22, 163, 74, 0.06)" />
                  <circle cx="14" cy="14" r="1.5" fill="rgba(21, 128, 61, 0.14)" />
                  <circle cx="46" cy="42" r="1.5" fill="rgba(255, 255, 255, 0.25)" />
                </pattern>
                <pattern
                  id="stone-paver"
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="24" height="24" fill="#E2E8F0" />
                  <path
                    d="M0 12 H24 M12 0 V12 M24 12 V24"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                  />
                </pattern>
              </defs>

              {/* Lush Schoolyard Lawn (North Side of Street) */}
              <rect width="900" height="422" fill="url(#campus-grass-grad)" />
              <rect width="900" height="422" fill="url(#lawn-stripes)" />

              {/* Courtyard Paved Walkways Connecting All 4 Campus Buildings + Front Gate */}
              {/* North-South Central Boulevard */}
              <rect x="408" y="130" width="84" height="296" rx="14" fill="url(#stone-paver)" stroke="#CBD5E1" strokeWidth="3" />
              {/* West Branch Walkway to Sport Zali */}
              <rect x="190" y="236" width="235" height="44" rx="12" fill="url(#stone-paver)" stroke="#CBD5E1" strokeWidth="3" />
              {/* East-North Branch Walkway to Kutubxona */}
              <rect x="470" y="112" width="215" height="42" rx="12" fill="url(#stone-paver)" stroke="#CBD5E1" strokeWidth="3" />
              {/* East-South Branch Walkway to Oshxona */}
              <rect x="470" y="274" width="215" height="42" rx="12" fill="url(#stone-paver)" stroke="#CBD5E1" strokeWidth="3" />

              {/* Central Courtyard Medallion */}
              <circle cx="450" cy="258" r="42" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="3" />
              <circle cx="450" cy="258" r="30" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="3" />
              <circle cx="450" cy="258" r="15" fill="#FEF08A" stroke="#F59E0B" strokeWidth="2.5" />

              {/* Campus Perimeter Fence (West, North, East, and South Front Fence with Gate) */}
              <rect x="18" y="10" width="864" height="8" rx="4" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
              <rect x="14" y="12" width="8" height="398" rx="4" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
              <rect x="878" y="12" width="8" height="398" rx="4" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
              <rect x="16" y="402" width="356" height="9" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
              <rect x="528" y="402" width="356" height="9" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />

              {/* Fence Stone Pillars along South Front */}
              {[22, 136, 250, 366, 534, 650, 764, 878].map((px) => (
                <rect
                  key={px}
                  x={px - 7}
                  y="395"
                  width="14"
                  height="22"
                  rx="3"
                  fill="#E2E8F0"
                  stroke="#475569"
                  strokeWidth="2"
                />
              ))}

              {/* Main School Gate Archway Pillars & Open Gate Wings */}
              <rect x="372" y="388" width="18" height="32" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
              <rect x="510" y="388" width="18" height="32" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
              <rect x="388" y="376" width="8" height="26" rx="2" fill="#1E293B" />
              <rect x="504" y="376" width="8" height="26" rx="2" fill="#1E293B" />
              <rect x="386" y="390" width="128" height="14" rx="6" fill="#0F172A" stroke="#FACC15" strokeWidth="2" />

              {/* North Sidewalk & Curb */}
              <rect x="0" y="420" width="900" height="26" fill="#E2E8F0" />
              <rect x="0" y="442" width="900" height="4" fill="#94A3B8" />

              {/* Dark Asphalt Street (Completely Unobstructed) */}
              <rect x="0" y="446" width="900" height="82" fill="#334155" />
              <rect x="0" y="446" width="900" height="3" fill="#1E293B" />
              <rect x="0" y="525" width="900" height="3" fill="#1E293B" />
              {/* Dashed Center Lane Line */}
              <line
                x1="0"
                y1="487"
                x2="900"
                y2="487"
                stroke="#F8FAFC"
                strokeWidth="3.5"
                strokeDasharray="24 18"
                opacity="0.85"
              />

              {/* White Zebra Crosswalk Stripes */}
              {[402, 418, 434, 450, 466, 482].map((zx) => (
                <rect
                  key={zx}
                  x={zx}
                  y="450"
                  width="11"
                  height="72"
                  rx="2"
                  fill="#FFFFFF"
                  opacity="0.95"
                />
              ))}

              {/* Glowing Svetofor (Traffic Light Post) at Crosswalk Corner */}
              <g transform="translate(362, 422)">
                <rect x="0" y="6" width="6" height="22" rx="2" fill="#1E293B" />
                <rect x="-5" y="-12" width="16" height="26" rx="5" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
                <circle cx="3" cy="-5" r="3" fill="#EF4444" />
                <circle cx="3" cy="2" r="3" fill="#FACC15" />
                <circle cx="3" cy="9" r="3.4" fill="#22C55E" />
              </g>

              {/* Stylized Top-Down Cars on Street */}
              {/* Car 1: Yellow School Bus heading East */}
              <motion.g
                initial={{ x: 95, y: 495 }}
                animate={{ x: [95, 225, 95] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
              >
                <rect x="2" y="3" width="64" height="22" rx="6" fill="rgba(15,23,42,0.4)" />
                <rect x="0" y="0" width="64" height="22" rx="6" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.8" />
                <rect x="44" y="3" width="13" height="16" rx="3" fill="#0F172A" opacity="0.75" />
                <rect x="8" y="4" width="26" height="14" rx="2" fill="#FEF08A" />
                <circle cx="63" cy="5" r="2" fill="#FEF9C3" />
                <circle cx="63" cy="17" r="2" fill="#FEF9C3" />
              </motion.g>
              {/* Car 2: Bright Blue Sedan heading West */}
              <motion.g
                initial={{ x: 740, y: 455 }}
                animate={{ x: [740, 585, 740] }}
                transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <rect x="2" y="3" width="48" height="20" rx="6" fill="rgba(15,23,42,0.4)" />
                <rect x="0" y="0" width="48" height="20" rx="6" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />
                <rect x="9" y="3" width="11" height="14" rx="3" fill="#0F172A" opacity="0.75" />
                <rect x="24" y="4" width="14" height="12" rx="2" fill="#93C5FD" />
                <circle cx="1" cy="4" r="2" fill="#FEF9C3" />
                <circle cx="1" cy="16" r="2" fill="#FEF9C3" />
              </motion.g>

              {/* South Sidewalk & Cozy Neighborhood Lawn Across the Street */}
              <rect x="0" y="528" width="900" height="4" fill="#94A3B8" />
              <rect x="0" y="532" width="900" height="26" fill="#E2E8F0" />
              <rect x="0" y="558" width="900" height="102" fill="url(#south-lawn-grad)" />
              <rect x="0" y="558" width="900" height="102" fill="url(#lawn-stripes)" />

              {/* Garden Stepping Path from Crosswalk to Home */}
              <rect x="424" y="556" width="52" height="32" rx="8" fill="url(#stone-paver)" stroke="#CBD5E1" strokeWidth="2.5" />

              {/* Decorative Campus & Neighborhood Trees */}
              {[
                { x: 56, y: 60, r: 23 },
                { x: 146, y: 44, r: 19 },
                { x: 256, y: 52, r: 20 },
                { x: 636, y: 38, r: 18 },
                { x: 842, y: 56, r: 21 },
                { x: 60, y: 356, r: 23 },
                { x: 248, y: 358, r: 20 },
                { x: 646, y: 368, r: 19 },
                { x: 842, y: 362, r: 22 },
                { x: 235, y: 608, r: 22 },
                { x: 665, y: 608, r: 22 },
                { x: 112, y: 622, r: 18 },
                { x: 788, y: 622, r: 18 },
              ].map((tree, idx) => (
                <g key={idx} transform={`translate(${tree.x}, ${tree.y})`}>
                  <ellipse cx="4" cy="7" rx={tree.r} ry={tree.r * 0.85} fill="rgba(21,128,61,0.22)" />
                  <circle cx="0" cy="0" r={tree.r} fill="#16A34A" />
                  <circle cx={-tree.r * 0.25} cy={-tree.r * 0.22} r={tree.r * 0.7} fill="#22C55E" />
                  <circle cx={tree.r * 0.2} cy={-tree.r * 0.28} r={tree.r * 0.4} fill="#4ADE80" />
                </g>
              ))}

              {/* Courtyard Flower Bushes */}
              {[
                { x: 356, y: 208, flower: '#F43F5E' },
                { x: 544, y: 208, flower: '#FACC15' },
                { x: 356, y: 308, flower: '#A855F7' },
                { x: 544, y: 308, flower: '#F43F5E' },
              ].map((bush, idx) => (
                <g key={idx} transform={`translate(${bush.x}, ${bush.y})`}>
                  <circle cx="0" cy="0" r="11" fill="#15803D" />
                  <circle cx="-4" cy="-3" r="7" fill="#22C55E" />
                  <circle cx="4" cy="2" r="2.4" fill={bush.flower} />
                  <circle cx="-4" cy="-4" r="2.1" fill={bush.flower} />
                  <circle cx="2" cy="-5" r="2" fill="#FFFFFF" />
                </g>
              ))}

              {/* Yard Benches */}
              <rect x="336" y="250" width="22" height="10" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
              <rect x="542" y="250" width="22" height="10" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
            </svg>

            {/* ==================== INTERACTIVE MAP HOTSPOTS ==================== */}

            {/* 1. TOP-CENTER: ASOSIY MAKTAB + FLOORS 1, 2, 3 */}
            <div className="absolute left-1/2 -translate-x-1/2 top-[1.5%] sm:top-[2.5%] z-20 flex flex-col items-center w-[150px] sm:w-[238px]">
              {/* Next-Lesson Exclamation Badge on Main School when active subject is inside */}
              <div className="flex items-center justify-center mb-0.5 min-h-[24px] sm:min-h-[28px]">
                {!isNextLessonGym && <ExclamationBadge />}
              </div>

              <div
                className={`relative w-full rounded-2xl p-1 sm:p-1.5 transition-all duration-200 ${
                  inMainSchool
                    ? 'bg-emerald-500/20 ring-2 ring-emerald-500 shadow-[0_0_24px_rgba(16,185,129,0.4)]'
                    : 'bg-white/65 backdrop-blur-[2px] border border-white/80 shadow-md hover:shadow-xl'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectDestination({ kind: 'school', floor: currentFloor })}
                  className="group w-full flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl transition-transform duration-200 hover:scale-[1.03]"
                  title="Asosiy Maktab binosiga kirish"
                >
                  <svg
                    viewBox="0 0 220 82"
                    className="w-[104px] sm:w-[176px] h-auto drop-shadow-md"
                    aria-hidden="true"
                  >
                    <rect x="14" y="16" width="196" height="62" rx="8" fill="rgba(15,23,42,0.22)" />
                    <rect x="10" y="24" width="196" height="50" rx="6" fill="#FFFBEB" stroke="#94A3B8" strokeWidth="2" />
                    <rect x="86" y="48" width="44" height="26" rx="3" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
                    <rect x="97" y="54" width="22" height="20" rx="2" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.5" />
                    {[20, 38, 56, 140, 158, 176].map((wx) => (
                      <g key={wx}>
                        <rect x={wx} y="50" width="12" height="14" rx="2" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.2" />
                        <rect x={wx} y="34" width="12" height="11" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.2" />
                      </g>
                    ))}
                    <polygon points="4,30 28,8 188,8 212,30" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
                    <polygon points="28,8 188,8 176,18 40,18" fill="#60A5FA" opacity="0.55" />
                    <polygon points="88,28 108,6 128,28" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.8" />
                    <circle cx="108" cy="20" r="6" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.5" />
                    <line x1="108" y1="20" x2="108" y2="16" stroke="#0F172A" strokeWidth="1.5" />
                    <line x1="108" y1="20" x2="111" y2="20" stroke="#0F172A" strokeWidth="1.5" />
                    <line x1="108" y1="0" x2="108" y2="7" stroke="#475569" strokeWidth="2" />
                    <rect x="109" y="0" width="11" height="6" rx="1" fill="#10B981" />
                    <rect x="109" y="0" width="11" height="2" fill="#38BDF8" />
                  </svg>

                  <span className="-mt-1 px-2 sm:px-2.5 py-0.5 rounded-lg bg-blue-700 text-white font-display font-extrabold text-[10px] sm:text-xs shadow-sm whitespace-nowrap">
                    🏫 Asosiy Maktab
                  </span>
                </button>

                {/* Clean Floor Selector Buttons: 1 | 2 | 3 (no "-Q") */}
                <div className="mt-1 sm:mt-1.5 flex items-center justify-center gap-1.5 sm:gap-2 w-full">
                  {FLOOR_NUMS.map((floor) => {
                    const isHereFloor = inMainSchool && currentFloor === floor;
                    const isNextFloor = !isNextLessonGym && activeLessonFloor === floor;
                    return (
                      <div key={floor} className="relative flex flex-col items-center">
                        {isHereFloor && (
                          <div className="absolute -bottom-5 sm:-bottom-6 left-1/2 -translate-x-1/2 z-30">
                            <PlayerPinBadge compact />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectDestination({ kind: 'school', floor })}
                          onMouseEnter={() => setHoveredFloor(floor)}
                          onMouseLeave={() => setHoveredFloor((prev) => (prev === floor ? null : prev))}
                          onFocus={() => setHoveredFloor(floor)}
                          onBlur={() => setHoveredFloor((prev) => (prev === floor ? null : prev))}
                          className={`relative min-h-[34px] sm:min-h-[38px] min-w-[38px] sm:min-w-[48px] px-2.5 py-1 rounded-xl font-display font-extrabold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                            isHereFloor
                              ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-white scale-105'
                              : isNextFloor
                              ? 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-400 shadow-sm hover:scale-105'
                              : 'bg-white hover:bg-blue-600 text-slate-800 hover:text-white border border-slate-300 hover:border-blue-600 shadow-xs hover:scale-105'
                          }`}
                          title={`${floor}-qavat: ${getFloorSummaryForGrade(floor, grade)}`}
                          aria-label={`${floor}-qavat`}
                        >
                          <span>{floor}</span>

                          {isNextFloor && (
                            <span
                              className="absolute -top-2 -right-2"
                              aria-hidden="true"
                            >
                              <ExclamationBadge small />
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Subtle Floating Hover Tooltip */}
                {tooltipText && (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-6 w-max max-w-[240px] sm:max-w-[320px] px-2.5 py-1 rounded-lg bg-slate-900/95 text-white text-[10px] sm:text-[11px] font-semibold text-center truncate shadow-lg z-30"
                  >
                    {tooltipText}
                  </div>
                )}
              </div>
            </div>

            {/* 2. LEFT (WEST): SPORT ZALI */}
            <div className="absolute left-[1.5%] sm:left-[4%] top-[25%] sm:top-[22%] z-20 flex flex-col items-center">
              <div className="flex items-center justify-center gap-1 mb-0.5 min-h-[24px] sm:min-h-[28px]">
                {inGym && <PlayerPinBadge compact />}
                {isNextLessonGym && <ExclamationBadge />}
              </div>

              <button
                type="button"
                onClick={() => onSelectDestination({ kind: 'gym' })}
                className={`group flex flex-col items-center rounded-2xl p-1 sm:p-2 transition-all duration-200 cursor-pointer hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  inGym
                    ? 'bg-emerald-500/20 ring-2 ring-emerald-500 shadow-[0_0_24px_rgba(16,185,129,0.45)]'
                    : 'hover:bg-sky-500/15 hover:shadow-[0_0_20px_rgba(14,165,233,0.45)]'
                }`}
                title="Sport Zaliga o'tish"
              >
                <svg
                  viewBox="0 0 150 105"
                  className="w-[66px] sm:w-[122px] h-auto drop-shadow-md"
                  aria-hidden="true"
                >
                  <rect x="14" y="14" width="128" height="82" rx="14" fill="rgba(15,23,42,0.22)" />
                  <rect x="10" y="10" width="128" height="80" rx="12" fill="#0284C7" stroke="#075985" strokeWidth="2.5" />
                  <rect x="18" y="16" width="112" height="68" rx="9" fill="#0EA5E9" />
                  {[34, 54, 74, 94, 114].map((lx) => (
                    <line key={lx} x1={lx} y1="16" x2={lx} y2="84" stroke="#38BDF8" strokeWidth="2" opacity="0.6" />
                  ))}
                  <rect x="44" y="28" width="60" height="44" rx="8" fill="#EA580C" stroke="#FED7AA" strokeWidth="2" />
                  <circle cx="74" cy="50" r="12" fill="none" stroke="#FFFFFF" strokeWidth="2" />
                  <line x1="74" y1="28" x2="74" y2="72" stroke="#FFFFFF" strokeWidth="2" />
                  <rect x="132" y="38" width="8" height="24" rx="2" fill="#FACC15" stroke="#075985" strokeWidth="1.5" />
                </svg>

                <span className="-mt-1 px-2 sm:px-2.5 py-0.5 rounded-lg bg-sky-700 group-hover:bg-sky-600 text-white font-display font-extrabold text-[10px] sm:text-xs shadow-sm whitespace-nowrap">
                  🏀 Sport Zali
                </span>
              </button>
            </div>

            {/* 3. TOP-RIGHT (EAST-NORTH): KUTUBXONA */}
            <div className="absolute right-[1.5%] sm:right-[4%] top-[6%] sm:top-[6%] z-20 flex flex-col items-center">
              <div className="flex items-center justify-center mb-0.5 min-h-[20px]">
                {inLibrary && <PlayerPinBadge compact />}
              </div>

              <button
                type="button"
                onClick={() => onSelectDestination({ kind: 'library' })}
                className={`group flex flex-col items-center rounded-2xl p-1 sm:p-2 transition-all duration-200 cursor-pointer hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  inLibrary
                    ? 'bg-emerald-500/20 ring-2 ring-emerald-500 shadow-[0_0_24px_rgba(16,185,129,0.45)]'
                    : 'hover:bg-amber-500/15 hover:shadow-[0_0_20px_rgba(217,119,6,0.4)]'
                }`}
                title="Kutubxonaga o'tish"
              >
                <svg
                  viewBox="0 0 140 96"
                  className="w-[62px] sm:w-[114px] h-auto drop-shadow-md"
                  aria-hidden="true"
                >
                  <rect x="14" y="14" width="118" height="72" rx="10" fill="rgba(15,23,42,0.22)" />
                  <rect x="10" y="14" width="118" height="68" rx="9" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.2" />
                  <polygon points="6,20 22,6 116,6 132,20 124,68 14,68" fill="#C2410C" stroke="#7C2D12" strokeWidth="2" />
                  <rect x="24" y="18" width="90" height="40" rx="6" fill="#EA580C" />
                  <path
                    d="M52 30 Q68 25 69 33 Q70 25 86 30 L86 48 Q70 43 69 50 Q68 43 52 48 Z"
                    fill="#FFFBEB"
                    stroke="#7C2D12"
                    strokeWidth="1.8"
                  />
                  <rect x="8" y="34" width="8" height="22" rx="2" fill="#FDE68A" stroke="#78350F" strokeWidth="1.5" />
                </svg>

                <span className="-mt-1 px-2 sm:px-2.5 py-0.5 rounded-lg bg-amber-800 group-hover:bg-amber-700 text-white font-display font-extrabold text-[10px] sm:text-xs shadow-sm whitespace-nowrap">
                  📚 Kutubxona
                </span>
              </button>
            </div>

            {/* 4. BOTTOM-RIGHT (EAST-SOUTH): OSHXONA */}
            <div className="absolute right-[1.5%] sm:right-[4%] top-[33%] sm:top-[32%] z-20 flex flex-col items-center">
              <div className="flex items-center justify-center mb-0.5 min-h-[20px]">
                {inCafeteria && <PlayerPinBadge compact />}
              </div>

              <button
                type="button"
                onClick={() => onSelectDestination({ kind: 'cafeteria' })}
                className={`group flex flex-col items-center rounded-2xl p-1 sm:p-2 transition-all duration-200 cursor-pointer hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                  inCafeteria
                    ? 'bg-emerald-500/20 ring-2 ring-emerald-500 shadow-[0_0_24px_rgba(16,185,129,0.45)]'
                    : 'hover:bg-orange-500/15 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)]'
                }`}
                title="Maktab Oshxonasiga o'tish"
              >
                <svg
                  viewBox="0 0 140 96"
                  className="w-[62px] sm:w-[114px] h-auto drop-shadow-md"
                  aria-hidden="true"
                >
                  <rect x="14" y="14" width="118" height="72" rx="10" fill="rgba(15,23,42,0.22)" />
                  <rect x="12" y="12" width="116" height="68" rx="10" fill="#FFF7ED" stroke="#C2410C" strokeWidth="2.2" />
                  <rect x="20" y="16" width="100" height="42" rx="7" fill="#FB923C" stroke="#EA580C" strokeWidth="1.5" />
                  <circle cx="70" cy="37" r="12" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
                  <path d="M70 25 Q74 18 79 22 Q74 27 70 25 Z" fill="#22C55E" />
                  {[24, 36, 48, 60, 72, 84, 96, 108].map((ax, idx) => (
                    <rect
                      key={ax}
                      x={ax}
                      y="60"
                      width="12"
                      height="15"
                      rx="2"
                      fill={idx % 2 === 0 ? '#F97316' : '#FFFFFF'}
                      stroke="#EA580C"
                      strokeWidth="0.8"
                    />
                  ))}
                </svg>

                <span className="-mt-1 px-2 sm:px-2.5 py-0.5 rounded-lg bg-orange-600 group-hover:bg-orange-500 text-white font-display font-extrabold text-[10px] sm:text-xs shadow-sm whitespace-nowrap">
                  🍎 Oshxona
                </span>
              </button>
            </div>

            {/* 5. CENTER-LOWER YARD (INSIDE THE GATE): HOVLI */}
            <div className="absolute left-1/2 -translate-x-1/2 top-[47%] sm:top-[48%] z-20 flex flex-col items-center">
              {inCourtyard && (
                <div className="mb-0.5">
                  <PlayerPinBadge compact />
                </div>
              )}

              <button
                type="button"
                onClick={() => onSelectDestination({ kind: 'courtyard' })}
                className={`group px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl border-2 transition-all duration-200 cursor-pointer flex items-center gap-1.5 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 min-h-[38px] sm:min-h-[44px] whitespace-nowrap ${
                  inCourtyard
                    ? 'bg-emerald-600 border-white text-white shadow-[0_0_24px_rgba(16,185,129,0.65)]'
                    : 'bg-slate-900/88 hover:bg-emerald-700 border-amber-300 text-white shadow-lg hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                }`}
                title="Maktab Hovlisiga chiqish"
              >
                <span className="text-sm sm:text-base leading-none" aria-hidden="true">
                  🌳
                </span>
                <span className="font-display font-extrabold text-xs sm:text-sm">
                  Hovli
                </span>
              </button>
            </div>

            {/* 6. ACROSS THE STREET (SOUTH SIDE OF ROAD): UY (HOME) */}
            <div className="absolute left-1/2 -translate-x-1/2 bottom-[1.2%] sm:bottom-[1.5%] z-20 flex flex-col items-center">
              <button
                type="button"
                onClick={onOpenEndOfDay}
                className="group flex flex-col items-center rounded-2xl p-1 transition-all duration-200 cursor-pointer hover:scale-105 hover:bg-indigo-500/15 hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                title="Uyga qaytish va kunni yakunlash"
              >
                <svg
                  viewBox="0 0 120 76"
                  className="w-[64px] sm:w-[96px] h-auto drop-shadow-md"
                  aria-hidden="true"
                >
                  {/* Soft Shadow */}
                  <rect x="20" y="20" width="84" height="50" rx="8" fill="rgba(15,23,42,0.22)" />
                  {/* Warm Cream House Walls */}
                  <rect x="18" y="28" width="84" height="40" rx="6" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
                  {/* Chimney */}
                  <rect x="80" y="6" width="12" height="18" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
                  {/* Cozy Terracotta-Red Pitched Roof */}
                  <polygon points="8,32 60,4 112,32" fill="#E11D48" stroke="#9F1239" strokeWidth="2" />
                  <polygon points="22,28 60,10 98,28" fill="#FB7185" opacity="0.45" />
                  {/* Warm Front Door */}
                  <rect x="51" y="42" width="18" height="26" rx="3" fill="#92400E" stroke="#451A03" strokeWidth="1.5" />
                  <circle cx="65" cy="55" r="2" fill="#FACC15" />
                  {/* Lit Cozy Windows */}
                  <rect x="26" y="40" width="16" height="14" rx="2" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
                  <line x1="34" y1="40" x2="34" y2="54" stroke="#B45309" strokeWidth="1.2" />
                  <line x1="26" y1="47" x2="42" y2="47" stroke="#B45309" strokeWidth="1.2" />
                  <rect x="78" y="40" width="16" height="14" rx="2" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
                  <line x1="86" y1="40" x2="86" y2="54" stroke="#B45309" strokeWidth="1.2" />
                  <line x1="78" y1="47" x2="94" y2="47" stroke="#B45309" strokeWidth="1.2" />
                </svg>

                <span className="-mt-1 px-2.5 sm:px-3 py-0.5 rounded-lg bg-indigo-700 group-hover:bg-indigo-600 text-white font-display font-extrabold text-[10px] sm:text-xs shadow-sm whitespace-nowrap">
                  🏠 Uy
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AutoFitModal>
  );
};
