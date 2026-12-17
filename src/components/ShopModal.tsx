import React, { useState } from 'react';
import {
  Award,
  Backpack,
  Check,
  Coins,
  Crown,
  Lock,
  Shirt,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { PlayerProfile, ShopCategory, ShopItem, ShopItemId } from '../types';
import { DEV_UNLIMITED_COINS, evaluateShopUnlock, SHOP_ITEMS } from '../utils/storage';
import { AutoFitModal } from './AutoFitModal';

interface ShopModalProps {
  profile: PlayerProfile;
  onBuy: (item: ShopItem) => void;
  onToggleEquip: (item: ShopItem) => void;
  onClose: () => void;
}

const ShopItemIllustration: React.FC<{ id: ShopItemId }> = ({ id }) => {
  switch (id) {
    case 'white_shirt_tie':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M22 18 L32 14 L40 22 L48 14 L58 18 L68 30 L58 38 L55 34 L55 66 L25 66 L25 34 L22 38 L12 30 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.2" />
          <polygon points="32,14 40,24 30,27" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <polygon points="48,14 40,24 50,27" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <polygon points="36,22 44,22 42,29 38,29" fill="#1E3A8A" />
          <polygon points="38,29 42,29 44,54 40,60 36,54" fill="#1E3A8A" />
          <rect x="37" y="38" width="6" height="3.5" fill="#DC2626" />
          <rect x="46" y="36" width="7" height="7" rx="1.5" fill="#E2E8F0" />
        </svg>
      );
    case 'school_vest':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M22 18 L32 14 L40 22 L48 14 L58 18 L68 30 L58 38 L55 34 L55 66 L25 66 L25 34 L22 38 L12 30 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M25 20 L33 16 L40 36 L47 16 L55 20 L55 65 L25 65 Z" fill="#1E3A8A" />
          <polygon points="37,22 43,22 42,35 38,35" fill="#DC2626" />
          <rect x="25" y="60" width="30" height="4" fill="#E2E8F0" />
          <circle cx="48" cy="39" r="3.5" fill="#F59E0B" />
        </svg>
      );
    case 'formal_blazer':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M20 18 L31 14 L40 28 L49 14 L60 18 L70 34 L60 40 L57 35 L57 67 L23 67 L23 35 L20 40 L10 34 Z" fill="#172554" />
          <polygon points="33,15 47,15 40,38" fill="#F8FAFC" />
          <polygon points="37,19 43,19 42,35 40,39 38,35" fill="#DC2626" />
          <polygon points="31,15 40,38 28,36" fill="#1E3A8A" />
          <polygon points="49,15 40,38 52,36" fill="#1E3A8A" />
          <circle cx="35" cy="48" r="2.6" fill="#F59E0B" />
          <circle cx="45" cy="48" r="2.6" fill="#F59E0B" />
          <circle cx="35" cy="57" r="2.6" fill="#F59E0B" />
          <circle cx="45" cy="57" r="2.6" fill="#F59E0B" />
          <rect x="46" y="34" width="7" height="3" rx="1" fill="#FFFFFF" />
        </svg>
      );
    case 'girl_blouse_skirt':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 18 L47 12 L56 14 L64 26 L56 32 L53 28 L53 44 L27 44 L27 28 L24 32 L16 26 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <polygon points="34,19 40,22 34,26" fill="#1E3A8A" />
          <polygon points="46,19 40,22 46,26" fill="#1E3A8A" />
          <circle cx="40" cy="22.5" r="2.4" fill="#1E3A8A" />
          <path d="M27 44 L53 44 L61 68 L19 68 Z" fill="#1E3A8A" />
          <line x1="34" y1="45" x2="31" y2="67" stroke="#172554" strokeWidth="2" />
          <line x1="46" y1="45" x2="49" y2="67" stroke="#172554" strokeWidth="2" />
        </svg>
      );
    case 'girl_vest_skirt':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 18 L47 12 L56 14 L64 26 L56 32 L53 28 L53 44 L27 44 L27 28 L24 32 L16 26 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M27 16 L34 14 L40 28 L46 14 L53 16 L53 44 L27 44 Z" fill="#1E3A8A" />
          <circle cx="47" cy="31" r="3" fill="#F59E0B" />
          <path d="M27 44 L53 44 L61 68 L19 68 Z" fill="#1E3A8A" />
          <rect x="27" y="42" width="26" height="3.5" fill="#E2E8F0" />
        </svg>
      );
    case 'girl_apron_uniform':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 18 L47 12 L56 14 L64 26 L56 32 L53 28 L53 44 L27 44 L27 28 L24 32 L16 26 Z" fill="#172554" />
          <path d="M27 44 L53 44 L62 68 L18 68 Z" fill="#172554" />
          <rect x="29" y="15" width="5" height="28" rx="2" fill="#FFFFFF" />
          <rect x="46" y="15" width="5" height="28" rx="2" fill="#FFFFFF" />
          <rect x="31" y="23" width="18" height="20" rx="2" fill="#FFFFFF" />
          <rect x="25" y="42" width="30" height="5" rx="2" fill="#FFFFFF" />
          <path d="M28 47 L52 47 L56 65 L24 65 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        </svg>
      );
    case 'sport_uniform':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M22 18 L32 13 L48 13 L58 18 L68 32 L58 38 L55 33 L55 66 L25 66 L25 33 L22 38 L12 32 Z" fill="#0284C7" />
          <rect x="25" y="45" width="30" height="21" fill="#0F172A" />
          <rect x="25" y="40" width="30" height="5" fill="#F8FAFC" />
          <rect x="32" y="11" width="16" height="6" rx="2" fill="#0F172A" />
          <rect x="32" y="11" width="16" height="2" fill="#F8FAFC" />
          <rect x="38.5" y="17" width="3" height="49" fill="#F8FAFC" />
          <line x1="15" y1="30" x2="23" y2="20" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="65" y1="30" x2="57" y2="20" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="48" cy="29" r="3.6" fill="#F59E0B" />
        </svg>
      );
    case 'ceremonial_uniform':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M21 18 L32 13 L48 13 L59 18 L69 33 L59 39 L56 34 L56 67 L24 67 L24 34 L21 39 L11 33 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="32" y="11" width="16" height="6" rx="1.5" fill="#1E3A8A" />
          <rect x="32" y="11" width="16" height="2" fill="#F59E0B" />
          <rect x="21" y="15" width="10" height="4.5" rx="1.5" fill="#F59E0B" />
          <rect x="49" y="15" width="10" height="4.5" rx="1.5" fill="#F59E0B" />
          <polygon points="48,17 55,21 31,64 24,60" fill="#0EA5E9" />
          <polygon points="50.5,18.5 53.5,20.5 29.5,63 26.5,61" fill="#FFFFFF" />
          <polygon points="52.5,20 56,22 32,65 28.5,63" fill="#10B981" />
          <line x1="50" y1="18" x2="26" y2="61" stroke="#DC2626" strokeWidth="1.2" />
          <circle cx="28" cy="61" r="4" fill="#F59E0B" />
          <circle cx="46" cy="37" r="2.2" fill="#F59E0B" />
          <circle cx="46" cy="48" r="2.2" fill="#F59E0B" />
          <rect x="24" y="63" width="32" height="3.5" fill="#F59E0B" />
        </svg>
      );
    // --- 8 New Girl Outfits ---
    case 'girl_xon_atlas':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 17 L47 12 L56 14 L64 26 L56 32 L53 28 L53 42 L63 70 L17 70 L27 42 L27 28 L24 32 L16 26 Z" fill="#DC2626" />
          {/* Traditional ikat lozenges */}
          <polygon points="33,26 37,32 33,38 29,32" fill="#FACC15" />
          <polygon points="47,26 51,32 47,38 43,32" fill="#16A34A" />
          <polygon points="29,48 33,56 29,64 25,56" fill="#06B6D4" />
          <polygon points="40,48 44,56 40,64 36,56" fill="#FACC15" />
          <polygon points="51,48 55,56 51,64 47,56" fill="#16A34A" />
          {/* White Peter-Pan collar + gold waist sash + hem */}
          <polygon points="32,12 40,20 29,21" fill="#FFFFFF" />
          <polygon points="48,12 40,20 51,21" fill="#FFFFFF" />
          <rect x="26" y="40" width="28" height="4.5" rx="1.5" fill="#F59E0B" />
          <rect x="18" y="67" width="44" height="3" fill="#F59E0B" />
        </svg>
      );
    case 'girl_adras_vest':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 18 L47 12 L56 14 L64 26 L56 32 L53 28 L53 44 L27 44 L27 28 L24 32 L16 26 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
          {/* Blue-white adras nimcha panels */}
          <path d="M27 16 L36 16 L36 44 L27 44 Z" fill="#0284C7" />
          <path d="M44 16 L53 16 L53 44 L44 44 Z" fill="#0284C7" />
          <polygon points="31.5,20 34.5,26 31.5,32 28.5,26" fill="#F8FAFC" />
          <polygon points="48.5,20 51.5,26 48.5,32 45.5,26" fill="#F8FAFC" />
          <line x1="36" y1="17" x2="36" y2="44" stroke="#F59E0B" strokeWidth="1.6" />
          <line x1="44" y1="17" x2="44" y2="44" stroke="#F59E0B" strokeWidth="1.6" />
          <path d="M27 44 L53 44 L61 68 L19 68 Z" fill="#1E3A8A" />
        </svg>
      );
    case 'girl_zardozi_kamzul':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 18 L47 12 L56 14 L64 26 L56 32 L53 28 L53 44 L27 44 L27 28 L24 32 L16 26 Z" fill="#172554" />
          <rect x="36" y="16" width="8" height="28" fill="#F8FAFC" />
          <path d="M27 16 L36 16 L36 44 L27 44 Z" fill="#1E293B" />
          <path d="M44 16 L53 16 L53 44 L44 44 Z" fill="#1E293B" />
          <line x1="36" y1="16" x2="36" y2="44" stroke="#F59E0B" strokeWidth="2.4" />
          <line x1="44" y1="16" x2="44" y2="44" stroke="#F59E0B" strokeWidth="2.4" />
          <circle cx="31.5" cy="27" r="2.4" fill="#F59E0B" />
          <circle cx="48.5" cy="27" r="2.4" fill="#F59E0B" />
          <path d="M27 44 L53 44 L61 68 L19 68 Z" fill="#172554" />
          <rect x="26" y="42" width="28" height="3.5" fill="#F59E0B" />
        </svg>
      );
    case 'girl_classic_cardigan':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 18 L47 12 L56 14 L64 26 L56 32 L53 28 L53 44 L27 44 L27 28 L24 32 L16 26 Z" fill="#047857" />
          <polygon points="34,14 46,14 40,29" fill="#F8FAFC" />
          <polygon points="35,18 40,21 35,24" fill="#047857" />
          <polygon points="45,18 40,21 45,24" fill="#047857" />
          <circle cx="40" cy="33" r="1.8" fill="#F59E0B" />
          <circle cx="40" cy="39" r="1.8" fill="#F59E0B" />
          <rect x="27" y="41" width="26" height="3" fill="#F8FAFC" />
          <path d="M27 44 L53 44 L61 68 L19 68 Z" fill="#0F172A" />
        </svg>
      );
    case 'girl_navruz_royal':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 18 L47 12 L56 14 L64 26 L56 32 L53 28 L53 42 L27 42 L27 28 L24 32 L16 26 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
          <path d="M27 16 L36 16 L36 39 L27 39 Z" fill="#2563EB" />
          <path d="M44 16 L53 16 L53 39 L44 39 Z" fill="#2563EB" />
          <line x1="36" y1="16" x2="36" y2="39" stroke="#F59E0B" strokeWidth="1.8" />
          <line x1="44" y1="16" x2="44" y2="39" stroke="#F59E0B" strokeWidth="1.8" />
          <rect x="26" y="39" width="28" height="5" fill="#0284C7" />
          <circle cx="40" cy="41.5" r="2.6" fill="#F59E0B" />
          <path d="M27 44 L53 44 L62 70 L18 70 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M21 63 L59 63 L62 70 L18 70 Z" fill="#0284C7" />
        </svg>
      );
    case 'girl_bordo_academy':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 24 L47 12 L56 14 L64 26 L56 32 L53 28 L53 44 L27 44 L27 28 L24 32 L16 26 Z" fill="#881337" />
          <polygon points="34,13 46,13 40,28" fill="#F8FAFC" />
          <circle cx="47" cy="27" r="2.8" fill="#F59E0B" />
          <circle cx="43" cy="34" r="1.8" fill="#F59E0B" />
          <circle cx="43" cy="40" r="1.8" fill="#F59E0B" />
          <path d="M27 44 L53 44 L61 68 L19 68 Z" fill="#881337" />
          <line x1="32" y1="45" x2="29" y2="67" stroke="#0F172A" strokeWidth="2.4" />
          <line x1="48" y1="45" x2="51" y2="67" stroke="#0F172A" strokeWidth="2.4" />
          <line x1="23" y1="54" x2="57" y2="54" stroke="#F8FAFC" strokeWidth="1.4" />
          <line x1="21" y1="61" x2="59" y2="61" stroke="#F59E0B" strokeWidth="1.2" />
        </svg>
      );
    case 'girl_spring_sarafan':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 14 L33 12 L40 18 L47 12 L56 14 L64 26 L56 32 L53 28 L53 44 L27 44 L27 28 L24 32 L16 26 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
          <rect x="30" y="15" width="5" height="29" fill="#475569" />
          <rect x="45" y="15" width="5" height="29" fill="#475569" />
          <rect x="30" y="25" width="20" height="19" fill="#475569" />
          <circle cx="32.5" cy="27" r="1.8" fill="#E2E8F0" />
          <circle cx="47.5" cy="27" r="1.8" fill="#E2E8F0" />
          <path d="M27 44 L53 44 L61 68 L19 68 Z" fill="#475569" />
        </svg>
      );
    case 'girl_lab_coat':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M22 14 L33 12 L40 24 L47 12 L58 14 L66 28 L58 34 L55 30 L55 68 L25 68 L25 30 L22 34 L14 28 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <polygon points="34,13 46,13 40,28" fill="#E0F2FE" />
          <line x1="40" y1="28" x2="40" y2="67" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="45" y="29" width="7" height="5" rx="1" fill="#0EA5E9" />
          <line x1="46.5" y1="25" x2="46.5" y2="29" stroke="#DC2626" strokeWidth="1.8" />
          <line x1="49" y1="25" x2="49" y2="29" stroke="#2563EB" strokeWidth="1.8" />
          <rect x="27" y="45" width="9" height="10" rx="1.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <rect x="44" y="45" width="9" height="10" rx="1.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
        </svg>
      );
    // --- 8 New Boy Outfits ---
    case 'boy_beqasam_yaktak':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M22 18 L32 14 L40 22 L48 14 L58 18 L68 30 L58 38 L55 34 L55 66 L25 66 L25 34 L22 38 L12 30 Z" fill="#059669" />
          {/* Vertical beqasam stripes */}
          <rect x="28" y="18" width="3" height="46" fill="#FBBF24" />
          <rect x="49" y="18" width="3" height="46" fill="#FBBF24" />
          <rect x="33" y="17" width="3" height="47" fill="#1E3A8A" />
          <rect x="44" y="17" width="3" height="47" fill="#1E3A8A" />
          {/* White inner shirt & belbog */}
          <rect x="37" y="16" width="6" height="46" fill="#F8FAFC" />
          <rect x="25" y="54" width="30" height="5.5" fill="#B45309" />
        </svg>
      );
    case 'boy_adras_vest':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M22 18 L32 14 L40 22 L48 14 L58 18 L68 30 L58 38 L55 34 L55 66 L25 66 L25 34 L22 38 L12 30 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M25 20 L33 16 L40 36 L47 16 L55 20 L55 65 L25 65 Z" fill="#1E3A8A" />
          <polygon points="32,16 37,24 34,35 30,24" fill="#38BDF8" />
          <polygon points="48,16 50,24 46,35 43,24" fill="#38BDF8" />
          <polygon points="37,22 43,22 42,35 38,35" fill="#2563EB" />
          <rect x="25" y="60" width="30" height="4.5" fill="#0284C7" />
        </svg>
      );
    case 'boy_zardozi_kamzul':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M20 18 L31 14 L40 22 L49 14 L60 18 L70 34 L60 40 L57 35 L57 67 L23 67 L23 35 L20 40 L10 34 Z" fill="#172554" />
          <rect x="36" y="17" width="8" height="47" fill="#F8FAFC" />
          <line x1="35" y1="16" x2="35" y2="66" stroke="#F59E0B" strokeWidth="2.6" />
          <line x1="45" y1="16" x2="45" y2="66" stroke="#F59E0B" strokeWidth="2.6" />
          <rect x="31" y="13" width="18" height="4" rx="1.5" fill="#F59E0B" />
          <circle cx="49" cy="31" r="3" fill="#F59E0B" />
          <rect x="23" y="63" width="34" height="3.5" fill="#F59E0B" />
        </svg>
      );
    case 'boy_classic_cardigan':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M20 18 L31 14 L40 28 L49 14 L60 18 L70 34 L60 40 L57 35 L57 67 L23 67 L23 35 L20 40 L10 34 Z" fill="#047857" />
          <polygon points="33,15 47,15 40,38" fill="#F8FAFC" />
          <polygon points="38,19 42,19 41.5,34 40,38 38.5,34" fill="#0F172A" />
          <circle cx="40" cy="45" r="2" fill="#0F172A" />
          <circle cx="40" cy="54" r="2" fill="#0F172A" />
          <rect x="23" y="62" width="34" height="4.5" fill="#F8FAFC" />
        </svg>
      );
    case 'boy_bordo_academy':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M20 18 L31 14 L40 28 L49 14 L60 18 L70 34 L60 40 L57 35 L57 67 L23 67 L23 35 L20 40 L10 34 Z" fill="#881337" />
          <polygon points="33,15 47,15 40,38" fill="#F8FAFC" />
          <polygon points="37,19 43,19 42,35 40,39 38,35" fill="#0F172A" />
          <polygon points="31,15 40,38 28,36" fill="#0F172A" />
          <polygon points="49,15 40,38 52,36" fill="#0F172A" />
          <circle cx="48" cy="30" r="3" fill="#F59E0B" />
          <circle cx="44" cy="48" r="2.3" fill="#F59E0B" />
          <circle cx="44" cy="57" r="2.3" fill="#F59E0B" />
        </svg>
      );
    case 'boy_green_academy':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M20 18 L31 14 L40 28 L49 14 L60 18 L70 34 L60 40 L57 35 L57 67 L23 67 L23 35 L20 40 L10 34 Z" fill="#065F46" />
          <polygon points="33,15 47,15 40,38" fill="#F8FAFC" />
          <polygon points="37,19 43,19 42,35 40,39 38,35" fill="#B45309" />
          <polygon points="31,15 40,38 28,36" fill="#047857" />
          <polygon points="49,15 40,38 52,36" fill="#047857" />
          <circle cx="48" cy="30" r="3.2" fill="#F59E0B" />
          <circle cx="44" cy="48" r="2.3" fill="#F59E0B" />
          <circle cx="44" cy="57" r="2.3" fill="#F59E0B" />
        </svg>
      );
    case 'boy_navruz_royal':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M22 18 L32 14 L40 22 L48 14 L58 18 L68 30 L58 38 L55 34 L55 66 L25 66 L25 34 L22 38 L12 30 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M25 20 L36 20 L36 58 L25 58 Z" fill="#2563EB" />
          <path d="M44 20 L55 20 L55 58 L44 58 Z" fill="#2563EB" />
          <line x1="36" y1="20" x2="36" y2="58" stroke="#F59E0B" strokeWidth="2" />
          <line x1="44" y1="20" x2="44" y2="58" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="49" cy="31" r="2.8" fill="#F59E0B" />
          <rect x="24" y="55" width="32" height="6" fill="#0284C7" />
          <rect x="36" y="54.5" width="8" height="7" rx="1.5" fill="#F59E0B" />
        </svg>
      );
    case 'boy_lab_coat':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M21 16 L32 13 L40 25 L48 13 L59 16 L68 31 L59 37 L56 33 L56 68 L24 68 L24 33 L21 37 L12 31 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <polygon points="33,14 47,14 40,31" fill="#E0F2FE" />
          <polygon points="38,16 42,16 41.5,28 40,31 38.5,28" fill="#1E3A8A" />
          <line x1="40" y1="31" x2="40" y2="67" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="46" y="30" width="7" height="5" rx="1" fill="#0EA5E9" />
          <line x1="47.5" y1="26" x2="47.5" y2="30" stroke="#DC2626" strokeWidth="1.8" />
          <line x1="50" y1="26" x2="50" y2="30" stroke="#2563EB" strokeWidth="1.8" />
          <rect x="26" y="47" width="9" height="10" rx="1.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <rect x="45" y="47" width="9" height="10" rx="1.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
        </svg>
      );
    case 'chust_doppi':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M16 44 L26 24 L54 24 L64 44 Z" fill="#111827" />
          <rect x="15" y="42" width="50" height="15" rx="4" fill="#1E293B" />
          <rect x="15" y="54" width="50" height="3" rx="1.5" fill="#F8FAFC" />
          <path d="M34 38 C34 30, 44 28, 45 35 C46 39, 40 41, 38 38" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="26" cy="49" r="2.5" fill="#FFFFFF" />
          <circle cx="40" cy="49" r="2.5" fill="#FFFFFF" />
          <circle cx="54" cy="49" r="2.5" fill="#FFFFFF" />
        </svg>
      );
    case 'girl_white_bows':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <g transform="translate(22,40)">
            <ellipse cx="-8" cy="-5" rx="9" ry="7" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <ellipse cx="8" cy="-5" rx="9" ry="7" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M-4 0 L-9 16 L-1 13 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M4 0 L9 16 L1 13 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="0" cy="-4" r="4.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          </g>
          <g transform="translate(58,40)">
            <ellipse cx="-8" cy="-5" rx="9" ry="7" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <ellipse cx="8" cy="-5" rx="9" ry="7" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M-4 0 L-9 16 L-1 13 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M4 0 L9 16 L1 13 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="0" cy="-4" r="4.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          </g>
        </svg>
      );
    case 'iroqi_doppi':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M16 44 L26 23 L54 23 L64 44 Z" fill="#06B6D4" />
          <rect x="15" y="42" width="50" height="15" rx="4" fill="#1D4ED8" />
          <rect x="15" y="53" width="50" height="4.5" rx="2" fill="#F59E0B" />
          <polygon points="40,28 46,35 40,42 34,35" fill="#F43F5E" />
          <polygon points="27,45 31,49 27,53 23,49" fill="#10B981" />
          <polygon points="40,45 44,49 40,53 36,49" fill="#F59E0B" />
          <polygon points="53,45 57,49 53,53 49,49" fill="#10B981" />
          <circle cx="40" cy="22" r="4" fill="#F59E0B" />
        </svg>
      );
    case 'scholar_cap':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <polygon points="40,16 70,30 40,44 10,30" fill="#1E1B4B" />
          <path d="M23 37 L23 51 C23 56, 57 56, 57 51 L57 37 L40 45 Z" fill="#312E81" />
          <circle cx="40" cy="30" r="3.5" fill="#F59E0B" />
          <path d="M40 30 L61 36 L61 54" fill="none" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="58,53 64,53 66,64 56,64" fill="#F59E0B" />
        </svg>
      );
    case 'margilon_atlas_doppi':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M16 44 L26 23 L54 23 L64 44 Z" fill="#DB2777" />
          <rect x="15" y="42" width="50" height="15" rx="4" fill="#BE185D" />
          <rect x="15" y="54" width="50" height="3.5" rx="1.5" fill="#F43F5E" />
          <polygon points="40,26 45,33 40,40 35,33" fill="#FACC15" />
          <polygon points="27,31 31,36 27,41 23,36" fill="#06B6D4" />
          <polygon points="53,31 57,36 53,41 49,36" fill="#10B981" />
          <polygon points="27,45 31,49.5 27,54 23,49.5" fill="#FACC15" />
          <polygon points="40,45 44,49.5 40,54 36,49.5" fill="#06B6D4" />
          <polygon points="53,45 57,49.5 53,54 49,49.5" fill="#F8FAFC" />
          <circle cx="40" cy="21.5" r="4" fill="#F59E0B" />
        </svg>
      );
    case 'zardozi_bukhara_doppi':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M16 44 C18 24, 62 24, 64 44 Z" fill="#0F172A" />
          <rect x="15" y="42" width="50" height="15" rx="4" fill="#1E293B" />
          <rect x="15" y="53" width="50" height="4.5" rx="2" fill="#F59E0B" />
          <polygon points="40,28 46,35 40,42 34,35" fill="#F59E0B" />
          <path d="M24 38 Q30 33 34 38" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M46 38 Q50 33 56 38" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="27,45 31,49 27,53 23,49" fill="#FDE047" />
          <polygon points="40,45 44,49 40,53 36,49" fill="#F59E0B" />
          <polygon points="53,45 57,49 53,53 49,49" fill="#FDE047" />
          <circle cx="40" cy="23" r="4.2" fill="#F59E0B" />
        </svg>
      );
    case 'poshsho_doppi':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M18 44 L28 19 L52 19 L62 44 Z" fill="#9F1239" />
          <rect x="16" y="42" width="48" height="15" rx="4" fill="#881337" />
          <rect x="16" y="53" width="48" height="4.5" rx="2" fill="#F59E0B" />
          <rect x="27" y="18" width="26" height="4" rx="1.5" fill="#F59E0B" />
          <line x1="40" y1="18" x2="40" y2="12" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40" cy="10" r="3.5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.5" />
          <polygon points="40,44 45,49 40,54 35,49" fill="#F59E0B" />
          <circle cx="27" cy="49" r="2.4" fill="#FFFFFF" />
          <circle cx="53" cy="49" r="2.4" fill="#FFFFFF" />
        </svg>
      );
    case 'girl_atlas_bows':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          {[22, 58].map((cx) => (
            <g key={cx} transform={`translate(${cx},40)`}>
              <ellipse cx="-8" cy="-5" rx="9" ry="7" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
              <ellipse cx="8" cy="-5" rx="9" ry="7" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
              <polygon points="-8,-9 -5,-5 -8,-1 -11,-5" fill="#FACC15" />
              <polygon points="8,-9 11,-5 8,-1 5,-5" fill="#10B981" />
              <path d="M-4 0 L-9 16 L-1 13 Z" fill="#DC2626" />
              <path d="M4 0 L9 16 L1 13 Z" fill="#DC2626" />
              <circle cx="0" cy="-4" r="4.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
      );
    case 'school_sport_cap':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M14 48 C14 27, 58 23, 62 46 Z" fill="#0284C7" />
          <path d="M27 46 C27 30, 48 28, 52 46 Z" fill="#F8FAFC" />
          <path d="M12 46 L68 46 C73 46, 74 52, 65 53 L14 52 Z" fill="#0369A1" />
          <path d="M52 50 L68 50" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="40,34 44,37 42,43 38,43 36,37" fill="#F59E0B" />
          <circle cx="38" cy="24" r="3" fill="#F8FAFC" />
        </svg>
      );
    case 'classic_beret':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M37 22 L40 16 L43 22" fill="none" stroke="#881337" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="42" cy="37" rx="28" ry="14" transform="rotate(-11 42 37)" fill="#881337" />
          <path d="M18 48 C24 53, 56 53, 62 45 L60 52 C54 57, 26 57, 19 52 Z" fill="#0F172A" />
          <circle cx="29" cy="40" r="3.5" fill="#F59E0B" />
        </svg>
      );
    case 'winter_knit_hat':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <circle cx="40" cy="18" r="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M18 46 C18 25, 62 25, 62 46 Z" fill="#059669" />
          <path d="M21 36 L59 36 L60 41 L20 41 Z" fill="#F8FAFC" />
          <rect x="15" y="45" width="50" height="14" rx="5" fill="#065F46" />
          <line x1="25" y1="46" x2="25" y2="58" stroke="#047857" strokeWidth="2.2" />
          <line x1="35" y1="46" x2="35" y2="58" stroke="#047857" strokeWidth="2.2" />
          <line x1="45" y1="46" x2="45" y2="58" stroke="#047857" strokeWidth="2.2" />
          <line x1="55" y1="46" x2="55" y2="58" stroke="#047857" strokeWidth="2.2" />
        </svg>
      );
    case 'olympiad_crown':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          {/* Delicate thin gold circlet */}
          <ellipse cx="40" cy="46" rx="26" ry="9" fill="none" stroke="#B45309" strokeWidth="5.5" />
          <ellipse cx="40" cy="46" rx="26" ry="9" fill="none" stroke="#FDE047" strokeWidth="3.2" />
          {/* Subtle side laurel leaves */}
          <ellipse cx="18" cy="42" rx="4.5" ry="2.4" transform="rotate(-32 18 42)" fill="#10B981" stroke="#065F46" strokeWidth="1" />
          <ellipse cx="22" cy="37" rx="4" ry="2.2" transform="rotate(-20 22 37)" fill="#FACC15" stroke="#B45309" strokeWidth="0.9" />
          <ellipse cx="62" cy="42" rx="4.5" ry="2.4" transform="rotate(32 62 42)" fill="#10B981" stroke="#065F46" strokeWidth="1" />
          <ellipse cx="58" cy="37" rx="4" ry="2.2" transform="rotate(20 58 37)" fill="#FACC15" stroke="#B45309" strokeWidth="0.9" />
          {/* Low delicate front triad & royal-blue gem */}
          <path d="M31 44 L34.5 34 L38 41 L40 31 L42 41 L45.5 34 L49 44 Z" fill="#FACC15" stroke="#B45309" strokeWidth="1.4" strokeLinejoin="round" />
          <polygon points="40,39 43,43.5 40,48 37,43.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="0.9" />
        </svg>
      );
    case 'royal_champion_crown':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          {/* Tall 5-spire golden royal crown */}
          <path
            d="M14 54 L11 26 L23 40 L28 20 L35 39 L40 14 L45 39 L52 20 L57 40 L69 26 L66 54 Z"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M17 53 L15 31 L24 43 L28 25 L35 42 L40 20 L45 42 L52 25 L56 43 L65 31 L63 53 Z"
            fill="#FACC15"
            opacity="0.72"
          />
          {/* Gold orb finials on all 5 spires */}
          <circle cx="11" cy="24.5" r="3.2" fill="#FDE047" stroke="#B45309" strokeWidth="1.4" />
          <circle cx="28" cy="18.5" r="3.4" fill="#FDE047" stroke="#B45309" strokeWidth="1.4" />
          <circle cx="40" cy="12.5" r="4" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="52" cy="18.5" r="3.4" fill="#FDE047" stroke="#B45309" strokeWidth="1.4" />
          <circle cx="69" cy="24.5" r="3.2" fill="#FDE047" stroke="#B45309" strokeWidth="1.4" />
          {/* Thick sculpted gold base band + deep gold rim */}
          <rect x="13" y="53" width="54" height="10" rx="3" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <rect x="13" y="59.5" width="54" height="4" rx="1.8" fill="#B45309" />
          {/* Center ruby + sapphire flank gems */}
          <polygon points="40,42 45,48.5 40,55 35,48.5" fill="#E11D48" stroke="#FEF08A" strokeWidth="1.2" />
          <polygon points="24,45 27.5,49.5 24,54 20.5,49.5" fill="#2563EB" stroke="#E0F2FE" strokeWidth="1" />
          <polygon points="56,45 59.5,49.5 56,54 52.5,49.5" fill="#2563EB" stroke="#E0F2FE" strokeWidth="1" />
          <circle cx="32" cy="56" r="1.8" fill="#FEF9C3" />
          <circle cx="48" cy="56" r="1.8" fill="#FEF9C3" />
        </svg>
      );
    case 'tech_visor_headband':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M16 42 C16 20, 64 20, 64 42" fill="none" stroke="#4338CA" strokeWidth="6" strokeLinecap="round" />
          <rect x="11" y="34" width="8" height="14" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
          <rect x="61" y="34" width="8" height="14" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
          <rect x="17" y="36" width="46" height="16" rx="5" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
          <line x1="23" y1="41" x2="36" y2="41" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="44" y1="47" x2="56" y2="47" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'basic_backpack':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#1E293B" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="#2563EB" />
          <rect x="24" y="40" width="32" height="22" rx="5" fill="#EF4444" />
          <rect x="27" y="45" width="26" height="3.5" rx="1.5" fill="#E2E8F0" />
        </svg>
      );
    case 'classic_satchel':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M31 22 C31 14, 49 14, 49 22" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="14" y="22" width="52" height="44" rx="7" fill="#92400E" />
          <rect x="14" y="22" width="52" height="22" rx="6" fill="#78350F" />
          <rect x="14" y="40" width="52" height="4" fill="#1E3A8A" />
          <rect x="24" y="22" width="6" height="34" rx="2" fill="#451A03" />
          <rect x="50" y="22" width="6" height="34" rx="2" fill="#451A03" />
          <rect x="23" y="42" width="8" height="7" rx="1.5" fill="#F59E0B" />
          <rect x="49" y="42" width="8" height="7" rx="1.5" fill="#F59E0B" />
        </svg>
      );
    case 'gold_backpack':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="12" y="30" width="8" height="28" rx="3" fill="#B45309" />
          <rect x="60" y="30" width="8" height="28" rx="3" fill="#B45309" />
          <rect x="18" y="14" width="44" height="54" rx="8" fill="#F59E0B" />
          <rect x="18" y="28" width="44" height="7" fill="#38BDF8" />
          <polygon points="40,40 48,50 40,60 32,50" fill="#38BDF8" />
        </svg>
      );
    case 'eco_green_backpack':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#14532D" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="#16A34A" />
          <rect x="17" y="18" width="46" height="11" rx="4" fill="#A16207" />
          <rect x="24" y="40" width="32" height="22" rx="5" fill="#14532D" />
          <path d="M40 44 C33 44, 31 52, 40 57 C49 52, 47 44, 40 44 Z" fill="#84CC16" />
          <line x1="40" y1="46" x2="40" y2="57" stroke="#14532D" strokeWidth="1.8" />
        </svg>
      );
    case 'floral_pink_backpack':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#FEFCE8" stroke="#F472B6" strokeWidth="1.5" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="#F472B6" />
          <rect x="24" y="40" width="32" height="22" rx="5" fill="#DB2777" />
          <circle cx="40" cy="46" r="3.5" fill="#FFFFFF" />
          <circle cx="35" cy="50" r="3.5" fill="#FFFFFF" />
          <circle cx="45" cy="50" r="3.5" fill="#FFFFFF" />
          <circle cx="37" cy="55" r="3.5" fill="#FFFFFF" />
          <circle cx="43" cy="55" r="3.5" fill="#FFFFFF" />
          <circle cx="40" cy="51" r="3.2" fill="#FACC15" />
        </svg>
      );
    case 'sport_gym_bag':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 20 L18 64 M56 20 L62 64" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="20" y="16" width="40" height="50" rx="7" fill="#0284C7" />
          <rect x="20" y="48" width="40" height="18" rx="5" fill="#0F172A" />
          <line x1="22" y1="36" x2="58" y2="27" stroke="#FFFFFF" strokeWidth="3.2" />
          <line x1="22" y1="43" x2="58" y2="34" stroke="#FFFFFF" strokeWidth="2.4" />
          <polygon points="40,51 44,54 42.5,60 37.5,60 36,54" fill="#F59E0B" />
        </svg>
      );
    case 'xon_atlas_backpack':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#1E293B" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="#991B1B" />
          <rect x="18" y="22" width="44" height="9" fill="#DC2626" />
          <rect x="24" y="39" width="32" height="24" rx="5" fill="#DC2626" stroke="#F59E0B" strokeWidth="1.5" />
          <polygon points="32,45 36,51 32,57 28,51" fill="#FACC15" />
          <polygon points="40,45 44,51 40,57 36,51" fill="#10B981" />
          <polygon points="48,45 52,51 48,57 44,51" fill="#06B6D4" />
          <rect x="26" y="39" width="28" height="3.5" fill="#F59E0B" />
        </svg>
      );
    case 'adras_blue_backpack':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#1E3A8A" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="#1E3A8A" />
          <rect x="18" y="18" width="44" height="18" rx="6" fill="#0284C7" />
          <polygon points="28,22 32,27 28,32 24,27" fill="#F8FAFC" />
          <polygon points="40,22 44,27 40,32 36,27" fill="#F8FAFC" />
          <polygon points="52,22 56,27 52,32 48,27" fill="#F8FAFC" />
          <rect x="35" y="32" width="10" height="6" rx="1.5" fill="#E2E8F0" />
          <rect x="24" y="42" width="32" height="21" rx="5" fill="#0369A1" />
          <polygon points="40,45 45,52 40,59 35,52" fill="#FFFFFF" />
        </svg>
      );
    case 'math_cube_backpack':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#312E81" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="#4F46E5" />
          <rect x="23" y="27" width="34" height="34" rx="4" fill="#312E81" stroke="#818CF8" strokeWidth="1.5" />
          <rect x="27" y="31" width="9" height="9" fill="#FACC15" />
          <polygon points="48,31 53,40 43,40" fill="#38BDF8" />
          <circle cx="32" cy="51" r="4.5" fill="#10B981" />
          <text x="43" y="55" fill="#F8FAFC" fontSize="11" fontWeight="bold" fontFamily="monospace">π</text>
          <rect x="55" y="48" width="9" height="9" rx="1.5" fill="#F59E0B" transform="rotate(14 59 52)" />
        </svg>
      );
    case 'cosmos_star_backpack':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#4C1D95" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="#312E81" />
          <rect x="23" y="36" width="34" height="26" rx="5" fill="#5B21B6" />
          <circle cx="28" cy="28" r="2" fill="#FDE047" />
          <circle cx="52" cy="26" r="2.2" fill="#FFFFFF" />
          <circle cx="41" cy="25" r="1.5" fill="#38BDF8" />
          <circle cx="40" cy="49" r="7.5" fill="#38BDF8" />
          <ellipse cx="40" cy="49" rx="13" ry="3.5" transform="rotate(-18 40 49)" fill="none" stroke="#FACC15" strokeWidth="2.4" />
        </svg>
      );
    case 'chess_logic_satchel':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M31 22 C31 14, 49 14, 49 22" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="14" y="22" width="52" height="44" rx="7" fill="#1E293B" />
          <clipPath id="chessClip">
            <rect x="14" y="22" width="52" height="23" rx="6" />
          </clipPath>
          <g clipPath="url(#chessClip)">
            <rect x="14" y="22" width="52" height="23" fill="#F8FAFC" />
            <rect x="14" y="22" width="13" height="11.5" fill="#0F172A" />
            <rect x="40" y="22" width="13" height="11.5" fill="#0F172A" />
            <rect x="27" y="33.5" width="13" height="11.5" fill="#0F172A" />
            <rect x="53" y="33.5" width="13" height="11.5" fill="#0F172A" />
          </g>
          <rect x="23" y="42" width="8" height="7" rx="1.5" fill="#F59E0B" />
          <rect x="49" y="42" width="8" height="7" rx="1.5" fill="#F59E0B" />
          <polygon points="36,39 38,31 40,35 42,31 44,39" fill="#F59E0B" />
        </svg>
      );
    case 'velvet_zardozi_bag':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#7F1D1D" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="#991B1B" />
          <rect x="18" y="23" width="44" height="4.5" fill="#F59E0B" />
          <rect x="23" y="37" width="34" height="25" rx="5" fill="#7F1D1D" stroke="#F59E0B" strokeWidth="2.5" />
          <polygon points="40,42 47,49.5 40,57 33,49.5" fill="#F59E0B" />
          <circle cx="40" cy="49.5" r="2.6" fill="#991B1B" />
        </svg>
      );
    case 'emerald_gem_bag':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#CBD5E1" />
          <rect x="17" y="18" width="46" height="50" rx="8" fill="#059669" />
          <rect x="17" y="28" width="46" height="6" fill="#E2E8F0" />
          <rect x="23" y="38" width="34" height="24" rx="5" fill="#CBD5E1" />
          <polygon points="40,41 49,50 40,59 31,50" fill="#10B981" stroke="#065F46" strokeWidth="1.5" />
          <polygon points="40,44 45,50 40,56 35,50" fill="#6EE7B7" />
        </svg>
      );
    case 'rainbow_holo_bag':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <defs>
            <linearGradient id="holoBagGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="25%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="75%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <rect x="28" y="10" width="24" height="10" rx="4" fill="#CBD5E1" />
          <rect x="18" y="18" width="44" height="50" rx="8" fill="url(#holoBagGrad)" />
          <rect x="18" y="29" width="44" height="5" fill="#FFFFFF" opacity="0.85" />
          <rect x="24" y="39" width="32" height="23" rx="5" fill="url(#holoBagGrad)" stroke="#FFFFFF" strokeWidth="1.8" />
          <polygon points="40,43 46,50.5 40,58 34,50.5" fill="#FFFFFF" />
        </svg>
      );
    case 'shimmering_gold_gradient_bag':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <defs>
            <linearGradient id="shimmerGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="35%" stopColor="#F59E0B" />
              <stop offset="68%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <rect x="11" y="29" width="8" height="29" rx="3" fill="#B45309" />
          <rect x="61" y="29" width="8" height="29" rx="3" fill="#B45309" />
          <rect x="17" y="14" width="46" height="54" rx="9" fill="url(#shimmerGoldGrad)" stroke="#B45309" strokeWidth="1.8" />
          <rect x="17" y="26" width="46" height="6" fill="#FEF9C3" />
          <rect x="23" y="37" width="34" height="25" rx="6" fill="url(#shimmerGoldGrad)" stroke="#FEF08A" strokeWidth="1.8" />
          <polygon points="40,40 48,49.5 40,59 32,49.5" fill="#FEF9C3" stroke="#D97706" strokeWidth="1.4" />
          {/* Sparkle stars */}
          <path d="M13 15 L14.5 18.5 L18 20 L14.5 21.5 L13 25 L11.5 21.5 L8 20 L11.5 18.5 Z" fill="#FACC15" />
          <path d="M67 13 L68.5 16.5 L72 18 L68.5 19.5 L67 23 L65.5 19.5 L62 18 L65.5 16.5 Z" fill="#FDE047" />
          <path d="M67 59 L68.2 61.8 L71 63 L68.2 64.2 L67 67 L65.8 64.2 L63 63 L65.8 61.8 Z" fill="#F59E0B" />
        </svg>
      );
    case 'school_watch':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="31" y="10" width="18" height="60" rx="5" fill="#0F766E" />
          <circle cx="40" cy="40" r="17" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="13" fill="#FFFFFF" />
          <line x1="40" y1="40" x2="40" y2="31" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="40" y1="40" x2="48" y2="40" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="40" r="2.2" fill="#0F172A" />
        </svg>
      );
    case 'honor_medal':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <polygon points="24,12 36,12 42,36 32,36" fill="#DC2626" />
          <polygon points="56,12 44,12 38,36 48,36" fill="#1D4ED8" />
          <circle cx="40" cy="49" r="18" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
          <circle cx="40" cy="49" r="13" fill="#FDE047" />
          <polygon points="40,39 43,46 50,46 44,51 46,58 40,54 34,58 36,51 30,46 37,46" fill="#FFFFFF" />
        </svg>
      );
    case 'scholar_book':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="18" y="14" width="44" height="54" rx="5" fill="#059669" />
          <rect x="22" y="14" width="7" height="54" fill="#047857" />
          <rect x="57" y="18" width="5" height="46" rx="1.5" fill="#FEFCE8" />
          <rect x="22" y="23" width="38" height="4.5" fill="#F59E0B" />
          <rect x="35" y="34" width="14" height="14" rx="2.5" fill="#F59E0B" />
          <rect x="38" y="37" width="8" height="8" rx="1.5" fill="#059669" />
        </svg>
      );
    case 'digital_sport_watch':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="30" y="9" width="20" height="62" rx="5" fill="#0F172A" />
          <rect x="24" y="22" width="32" height="36" rx="7" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />
          <rect x="28" y="27" width="24" height="26" rx="4" fill="#020617" />
          <rect x="31" y="34" width="18" height="5" rx="1.5" fill="#38BDF8" />
          <rect x="34" y="42" width="12" height="3.5" rx="1" fill="#0EA5E9" />
          <rect x="56" y="29" width="3" height="6" rx="1" fill="#CBD5E1" />
          <rect x="56" y="45" width="3" height="6" rx="1" fill="#CBD5E1" />
        </svg>
      );
    case 'silver_national_watch':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="31" y="9" width="18" height="62" rx="4" fill="#1E3A8A" />
          <circle cx="40" cy="40" r="17" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="13" fill="#FFFFFF" />
          <rect x="57" y="37" width="3.5" height="6" rx="1.5" fill="#94A3B8" />
          <line x1="40" y1="40" x2="40" y2="30" stroke="#1E3A8A" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="40" y1="40" x2="48" y2="40" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="40" r="2.2" fill="#1E3A8A" />
        </svg>
      );
    case 'smart_student_watch':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="31" y="9" width="18" height="62" rx="5" fill="#334155" />
          <rect x="24" y="23" width="32" height="34" rx="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <rect x="27" y="26" width="26" height="28" rx="6" fill="#0F172A" />
          <rect x="31" y="31" width="18" height="6" rx="2" fill="#818CF8" />
          <rect x="31" y="40" width="13" height="4" rx="1.5" fill="#34D399" />
          <circle cx="57" cy="36" r="2.5" fill="#94A3B8" />
        </svg>
      );
    case 'gold_academic_watch':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="30" y="9" width="20" height="62" rx="4" fill="#B45309" />
          <rect x="30" y="16" width="20" height="5" fill="#FACC15" />
          <rect x="30" y="59" width="20" height="5" fill="#FACC15" />
          <circle cx="40" cy="40" r="18" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="13.5" fill="#FFFFFF" />
          <line x1="40" y1="40" x2="40" y2="30" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="40" y1="40" x2="48" y2="40" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="40" r="2.4" fill="#D97706" />
        </svg>
      );
    case 'bronze_effort_medal':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <polygon points="24,12 36,12 42,36 32,36" fill="#D97706" />
          <polygon points="56,12 44,12 38,36 48,36" fill="#059669" />
          <circle cx="40" cy="49" r="18" fill="#B45309" stroke="#78350F" strokeWidth="3" />
          <circle cx="40" cy="49" r="12.5" fill="#D97706" />
          <polygon points="40,40 46,49 40,58 34,49" fill="#FDE047" />
        </svg>
      );
    case 'silver_olympiad_medal':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <polygon points="24,12 36,12 42,36 32,36" fill="#0284C7" />
          <polygon points="56,12 44,12 38,36 48,36" fill="#E2E8F0" />
          <circle cx="40" cy="49" r="18" fill="#CBD5E1" stroke="#0284C7" strokeWidth="3" />
          <circle cx="40" cy="49" r="12.5" fill="#F8FAFC" />
          <polygon points="40,39 43,46 50,46 44,51 46,58 40,54 34,58 36,51 30,46 37,46" fill="#F59E0B" />
        </svg>
      );
    case 'diamond_honor_order':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <polygon points="23,12 36,12 42,36 31,36" fill="#0EA5E9" />
          <polygon points="57,12 44,12 38,36 49,36" fill="#F59E0B" />
          <polygon points="40,29 53,35 59,48 53,61 40,67 27,61 21,48 27,35" fill="#F59E0B" stroke="#B45309" strokeWidth="2.4" />
          <polygon points="40,35 49,40 53,48 49,56 40,61 31,56 27,48 31,40" fill="#0284C7" />
          <polygon points="40,38 49,48 40,58 31,48" fill="#7DD3FC" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );
    case 'math_drawing_folder':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          {/* Protruding yellow ruler */}
          <rect x="26" y="10" width="28" height="14" rx="2" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          <line x1="33" y1="10" x2="33" y2="16" stroke="#0F172A" strokeWidth="1.5" />
          <line x1="40" y1="10" x2="40" y2="17" stroke="#0F172A" strokeWidth="1.5" />
          <line x1="47" y1="10" x2="47" y2="16" stroke="#0F172A" strokeWidth="1.5" />
          {/* Blue folder */}
          <rect x="18" y="20" width="44" height="48" rx="5" fill="#2563EB" stroke="#1E40AF" strokeWidth="2" />
          <rect x="25" y="29" width="30" height="12" rx="2.5" fill="#FFFFFF" />
          <rect x="35" y="51" width="10" height="7" rx="2" fill="#E2E8F0" />
        </svg>
      );
    case 'english_dictionary_book':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="18" y="14" width="44" height="54" rx="5" fill="#DC2626" />
          <rect x="18" y="14" width="10" height="54" rx="3" fill="#1E3A8A" />
          <rect x="57" y="18" width="5" height="46" rx="1.5" fill="#FEFCE8" />
          <rect x="33" y="24" width="22" height="14" rx="2.5" fill="#FFFFFF" />
          <text x="44" y="34" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E3A8A">
            EN
          </text>
          <rect x="28" y="51" width="31" height="4.5" fill="#F59E0B" />
        </svg>
      );
    case 'encyclopedia_book':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="15" y="12" width="48" height="56" rx="5" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="18" y="12" width="8" height="56" fill="#1E3A8A" />
          <rect x="57" y="16" width="7" height="48" rx="1.5" fill="#FEF9C3" />
          <rect x="20" y="21" width="39" height="4" fill="#F59E0B" />
          <rect x="20" y="55" width="39" height="4" fill="#F59E0B" />
          <polygon points="41,30 49,40 41,50 33,40" fill="#FACC15" stroke="#B45309" strokeWidth="1.4" />
        </svg>
      );
    case 'navoiy_literature_book':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="18" y="13" width="44" height="55" rx="5" fill="#047857" />
          <rect x="57" y="17" width="5" height="47" rx="1.5" fill="#FEFCE8" />
          <rect x="23" y="19" width="32" height="43" rx="3" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          <polygon points="39,29 47,34 47,46 39,51 31,46 31,34" fill="#F59E0B" />
          <polygon points="39,35 43,40 39,45 35,40" fill="#DC2626" />
        </svg>
      );
    case 'student_tablet':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <rect x="18" y="12" width="44" height="56" rx="6" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2.2" />
          <rect x="23" y="18" width="34" height="43" rx="3" fill="#0EA5E9" />
          <rect x="27" y="23" width="26" height="8" rx="2" fill="#E0F2FE" />
          <rect x="27" y="34" width="12" height="14" rx="2" fill="#BAE6FD" />
          <rect x="41" y="34" width="12" height="14" rx="2" fill="#7DD3FC" />
          <rect x="27" y="51" width="26" height="5" rx="1.5" fill="#E0F2FE" />
          <circle cx="40" cy="64.5" r="1.8" fill="#94A3B8" />
        </svg>
      );
    case 'junior_silver_trophy':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M24 22 C15 22 15 38 26 39" fill="none" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <path d="M56 22 C65 22 65 38 54 39" fill="none" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <path d="M24 18 L56 18 L51 40 C49 46 31 46 29 40 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          <rect x="36" y="45" width="8" height="12" fill="#94A3B8" />
          <rect x="26" y="56" width="28" height="11" rx="2.5" fill="#1E293B" />
          <rect x="32" y="59" width="16" height="5" rx="1" fill="#E2E8F0" />
        </svg>
      );
    case 'champion_gold_trophy':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <path d="M23 22 C14 22 14 39 26 40" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <path d="M57 22 C66 22 66 39 54 40" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <path d="M23 17 L57 17 L51 41 C49 48 31 48 29 41 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <polygon points="40,22 42.5,27.5 48.5,28 44,32 45.5,38 40,34.5 34.5,38 36,32 31.5,28 37.5,27.5" fill="#FFFFFF" />
          <rect x="36" y="47" width="8" height="11" fill="#D97706" />
          <rect x="25" y="57" width="30" height="11" rx="2.5" fill="#451A03" />
          <rect x="31" y="60" width="18" height="5" rx="1" fill="#FACC15" />
        </svg>
      );
    case 'scholar_glasses':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
          <line x1="12" y1="36" x2="21" y2="23" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <line x1="68" y1="36" x2="59" y2="23" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <rect x="11" y="34" width="24" height="17" rx="5" fill="#E0F2FE" stroke="#334155" strokeWidth="3.2" />
          <rect x="45" y="34" width="24" height="17" rx="5" fill="#E0F2FE" stroke="#334155" strokeWidth="3.2" />
          <path d="M35 40 Q40 36 45 40" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <line x1="16" y1="39" x2="22" y2="39" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="50" y1="39" x2="56" y2="39" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};

export const ShopModal: React.FC<ShopModalProps> = ({
  profile,
  onBuy,
  onToggleEquip,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ShopCategory>('outfit');
  const isGirl = profile.gender === 'girl';

  const shopTabs: { id: ShopCategory; icon: React.ReactNode; label: string; hint: string }[] = [
    {
      id: 'outfit',
      icon: <Shirt className="w-4 h-4 shrink-0" />,
      label: 'Kiyimlar',
      hint: isGirl
        ? "Qiz bolalar maktab formalari — bir vaqtda bitta kiyim kiyiladi."
        : "O'g'il bolalar maktab formalari — bir vaqtda bitta kiyim kiyiladi.",
    },
    {
      id: 'hat',
      icon: <Crown className="w-4 h-4 shrink-0" />,
      label: 'Bosh kiyim',
      hint: isGirl
        ? "Milliy do'ppilar, bantiklar, beret, sport kepkasi, olimpiada va chempion tojlari — bir vaqtda bitta tanlanadi."
        : "Milliy do'ppilar, sport kepkasi, qalpoqcha, olimpiada va chempion tojlari — bir vaqtda bitta tanlanadi.",
    },
    {
      id: 'bag',
      icon: <Backpack className="w-4 h-4 shrink-0" />,
      label: 'Sumkalar',
      hint: "Maktab ryukzagi va portfellari — bir vaqtda bitta sumka taqiladi.",
    },
    {
      id: 'accessory',
      icon: <Award className="w-4 h-4 shrink-0" />,
      label: 'Aksessuar',
      hint: "Soat, medal, kitob/planshet, kubok va ko'zoynakni bir vaqtda birga taqish mumkin!",
    },
  ];

  // Strictly filter items by player gender ('both' or matching player.gender)
  const genderAllowedItems = SHOP_ITEMS.filter(
    (item) => item.genderRestriction === 'both' || item.genderRestriction === profile.gender
  );

  const isEquipped = (item: ShopItem): boolean => {
    return profile.equipped[item.slot] === item.id;
  };

  const rawTabItems = genderAllowedItems.filter((item) => item.category === activeTab);
  const tabItems =
    activeTab === 'bag' ? [...rawTabItems].sort((a, b) => a.price - b.price) : rawTabItems;
  const currentTabInfo = shopTabs.find((t) => t.id === activeTab)!;

  const countEquippedInCategory = (cat: ShopCategory) =>
    genderAllowedItems.filter((item) => item.category === cat && isEquipped(item)).length;

  return (
    <AutoFitModal overlayClassName="z-40 bg-slate-900/60 p-2 sm:p-4">
      <div className="w-[min(960px,95vw)] max-h-[90dvh] bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4 bg-gradient-to-r from-amber-50 via-white to-sky-50 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-2xl font-display font-extrabold text-slate-900">
                  Maktab Do&apos;koni
                </h2>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-lg border ${
                    isGirl
                      ? 'bg-pink-50 text-pink-700 border-pink-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`}
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span>{isGirl ? 'Qiz bola' : "O'g'il bola"}</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 truncate">
                Sotib olingan va kiyilgan buyumlar 3D personajingizda darhol ko&apos;rinadi.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
            <div className="min-h-[40px] bg-white border border-amber-300 rounded-xl px-3 sm:px-4 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 shadow-sm">
              <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />
              <span className="font-mono-num font-bold text-sm sm:text-base text-amber-950 whitespace-nowrap">
                {DEV_UNLIMITED_COINS ? Math.max(999999, profile.coins) : profile.coins} ball
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] w-11 h-11 sm:w-10 sm:h-10 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Do'konni yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Category Tabs */}
        <div className="px-3 sm:px-6 pt-3 sm:pt-4 pb-2.5 sm:pb-3 bg-slate-50/80 border-b border-slate-200 shrink-0">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
            {shopTabs.map((tab) => {
              const active = activeTab === tab.id;
              const eqCount = countEquippedInCategory(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-2xl border-2 font-display font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                  {eqCount > 0 && (
                    <span
                      className={`text-[11px] font-mono-num font-extrabold px-1.5 py-0.5 rounded-md ${
                        active ? 'bg-white/25 text-white' : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {eqCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 font-medium mt-2 sm:mt-2.5 px-1">
            {currentTabInfo.hint}
          </p>
        </div>

        {/* Filtered Item Grid (scrollable when many outfits) */}
        <div
          className={`flex-1 min-h-0 overflow-y-auto bg-white ${
            tabItems.length > 3 ? 'p-3 sm:p-5' : 'p-3 sm:p-6'
          }`}
        >
          <div
            className={`grid ${
              tabItems.length === 2
                ? 'grid-cols-1 sm:grid-cols-2 gap-4 max-w-[610px] mx-auto'
                : tabItems.length > 3
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5'
                : 'grid-cols-1 sm:grid-cols-3 gap-4'
            }`}
          >
            {tabItems.map((item) => {
              const owned = profile.ownedItems.includes(item.id);
              const equipped = isEquipped(item);
              const unlockStatus = evaluateShopUnlock(item, profile);
              const hasRequirement = Boolean(item.unlockRequirement);
              const isLocked = !owned && !unlockStatus.unlocked;
              const progressPct =
                unlockStatus.target > 0
                  ? Math.min(100, Math.round((unlockStatus.current / unlockStatus.target) * 100))
                  : 100;
              const canAfford = DEV_UNLIMITED_COINS || profile.coins >= item.price;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border-2 flex flex-col justify-between transition-colors ${
                    tabItems.length > 3 ? 'p-3.5 gap-3' : 'p-4 gap-4'
                  } ${
                    equipped
                      ? 'border-emerald-500 bg-emerald-50/40 shadow-sm'
                      : isLocked
                      ? 'border-slate-200 bg-slate-50/60'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div
                      className={`relative rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center ${
                        tabItems.length > 3 ? 'h-24 mb-2.5' : 'h-28 mb-3.5'
                      }`}
                    >
                      <div className={isLocked ? 'opacity-60 transition-opacity' : ''}>
                        <ShopItemIllustration id={item.id} />
                      </div>
                      {equipped ? (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold shadow-sm">
                          <Check className="w-3 h-3 stroke-[3]" />
                          Kiyilgan
                        </span>
                      ) : isLocked ? (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold shadow-sm">
                          <Lock className="w-3 h-3 shrink-0" />
                          Qulflangan
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-extrabold text-base text-slate-900 leading-snug">
                        {item.name}
                      </h3>
                      <span className="font-mono-num text-xs font-extrabold text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-lg whitespace-nowrap shrink-0">
                        {item.price} ball
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {item.description}
                    </p>

                    {isLocked ? (
                      <div className="mt-2.5 rounded-xl bg-amber-50/80 border border-amber-200/90 px-2.5 py-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-1.5 min-w-0">
                            <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                            <span className="text-[11px] font-semibold text-slate-700 leading-snug">
                              {unlockStatus.label}
                            </span>
                          </div>
                          <span className="font-mono-num text-[11px] font-extrabold text-amber-800 shrink-0">
                            {unlockStatus.current}/{unlockStatus.target}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-amber-200/70 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-500 transition-all"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    ) : !owned && hasRequirement && unlockStatus.unlocked ? (
                      <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Shart bajarildi!</span>
                      </div>
                    ) : null}
                  </div>

                  <div>
                    {!owned ? (
                      isLocked ? (
                        <button
                          type="button"
                          disabled
                          className="min-h-[44px] w-full py-2.5 px-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-bold text-sm cursor-not-allowed flex items-center justify-center gap-1.5"
                        >
                          <Lock className="w-4 h-4 shrink-0" />
                          <span>Shart bajarilmagan</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuy(item)}
                          className={`min-h-[44px] w-full py-2.5 px-4 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-1.5 ${
                            canAfford
                              ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer shadow-sm'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {canAfford ? (
                            <>Sotib olish ({item.price} ball)</>
                          ) : (
                            <>Ball yetarli emas</>
                          )}
                        </button>
                      )
                    ) : equipped ? (
                      <button
                        type="button"
                        onClick={() => onToggleEquip(item)}
                        className="min-h-[44px] w-full py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        Yechish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleEquip(item)}
                        className="min-h-[44px] w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors cursor-pointer shadow-sm"
                      >
                        {item.category === 'accessory' ? 'Taqish' : 'Kiyish'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-3 sm:px-6 py-3 sm:py-3.5 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-4 text-xs text-slate-500 shrink-0">
          <span>
            Darslarni bajarib ko&apos;proq ball to&apos;plang (+20 har bir javob, +30 dars bonusi).
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer transition-colors whitespace-nowrap"
          >
            Koridorga qaytish
          </button>
        </div>
      </div>
    </AutoFitModal>
  );
};
