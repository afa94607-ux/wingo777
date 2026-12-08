import React from 'react';
import {
  Crown,
  LogIn,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { WinGoLogo } from './WinGoBrand';
import { LanguageSelector } from './LanguageSelector';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';
import { getWelcomeCopy } from '../lib/welcomeI18n';

function LaurelLeaf({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="16"
      height="20"
      viewBox="0 0 16 20"
      fill="none"
      aria-hidden="true"
      className={flip ? '-scale-x-100 shrink-0' : 'shrink-0'}
    >
      <path
        d="M12.5 17.5C7.2 15.2 4.3 10.7 4.5 3.5"
        stroke="#D4942A"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M4.6 5.2C2.4 5.4 1.4 3.9 2.2 2.2C4.1 2.4 5.2 3.6 4.6 5.2Z"
        fill="#EAB308"
      />
      <path
        d="M5.4 9.2C3 9.7 1.8 8.3 2.5 6.4C4.5 6.4 5.7 7.6 5.4 9.2Z"
        fill="#EAB308"
      />
      <path
        d="M7.2 13.1C4.7 13.8 3.3 12.6 3.8 10.6C5.9 10.4 7.2 11.4 7.2 13.1Z"
        fill="#EAB308"
      />
      <path
        d="M10.1 16.2C7.8 17.2 6.2 16.3 6.5 14.3C8.5 13.9 9.9 14.7 10.1 16.2Z"
        fill="#EAB308"
      />
    </svg>
  );
}

function HeroCrownIllustration() {
  return (
    <div className="relative w-full max-w-[440px] mx-auto select-none">
      <div
        className="absolute inset-x-10 top-3 bottom-2 rounded-full blur-2xl opacity-75 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(255,209,102,0.65) 0%, rgba(255,120,38,0.16) 55%, rgba(255,248,242,0) 75%)',
        }}
      />
      <svg
        viewBox="0 0 440 165"
        className="relative w-full h-auto drop-shadow-[0_12px_24px_rgba(217,28,22,0.14)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="wg-ribbon" x1="0" y1="88" x2="440" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF7826" stopOpacity="0.1" />
            <stop offset="18%" stopColor="#F04420" />
            <stop offset="50%" stopColor="#D91C16" />
            <stop offset="82%" stopColor="#F04420" />
            <stop offset="100%" stopColor="#FF7826" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="wg-gold-crown" x1="170" y1="30" x2="270" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0A8" />
            <stop offset="35%" stopColor="#FFD166" />
            <stop offset="75%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="wg-gold-pedestal" x1="138" y1="108" x2="302" y2="148" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="45%" stopColor="#FFD166" />
            <stop offset="85%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="wg-chip-red" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF7826" />
            <stop offset="100%" stopColor="#D91C16" />
          </linearGradient>
          <radialGradient id="wg-coin" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="50%" stopColor="#FFD166" />
            <stop offset="100%" stopColor="#D97706" />
          </radialGradient>
        </defs>

        {/* Sweeping Crimson Satin Ribbon */}
        <path
          d="M8 92C72 78 118 112 178 106C235 100 284 74 344 84C382 90 412 104 432 95L432 114C405 123 374 109 338 103C282 93 236 118 176 123C115 128 68 96 8 110Z"
          fill="url(#wg-ribbon)"
        />

        {/* Radiant Halo Rays */}
        <ellipse cx="220" cy="88" rx="92" ry="52" fill="#FFD166" fillOpacity="0.16" />
        <ellipse cx="220" cy="92" rx="64" ry="36" fill="#FFF8F2" fillOpacity="0.55" />

        {/* Pedestal Shadow */}
        <ellipse cx="220" cy="146" rx="96" ry="11" fill="#D91C16" fillOpacity="0.14" />

        {/* Golden Pedestal Base */}
        <path
          d="M142 122H298V137C298 143 263 148 220 148C177 148 142 143 142 137V122Z"
          fill="url(#wg-gold-pedestal)"
        />
        <ellipse cx="220" cy="122" rx="78" ry="11" fill="#FFF3C4" stroke="#EAB308" strokeWidth="1.5" />
        <ellipse cx="220" cy="121" rx="66" ry="8" fill="#FDE047" fillOpacity="0.55" />

        {/* Golden Crown */}
        <path
          d="M167 110L154 55L190 79L220 40L250 79L286 55L273 110C258 115 182 115 167 110Z"
          fill="url(#wg-gold-crown)"
          stroke="#B45309"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Crown Band */}
        <path
          d="M168 106C186 112 254 112 272 106L270 115C252 121 188 121 170 115Z"
          fill="#B45309"
          fillOpacity="0.35"
        />
        {/* Crown Jewels */}
        <circle cx="154" cy="52" r="5" fill="#FFF3C4" stroke="#D97706" strokeWidth="1.2" />
        <circle cx="220" cy="36" r="6.5" fill="#FFF3C4" stroke="#D97706" strokeWidth="1.2" />
        <circle cx="286" cy="52" r="5" fill="#FFF3C4" stroke="#D97706" strokeWidth="1.2" />
        {/* W Emblem on Crown */}
        <path
          d="M201 76L208.5 98H213.5L220 83.5L226.5 98H231.5L239 76H233.2L228.5 90.5L222.8 77.2H217.2L211.5 90.5L206.8 76H201Z"
          fill="#FFF8F2"
        />

        {/* Left Casino Chip */}
        <g transform="translate(66 86) rotate(-14)">
          <circle cx="22" cy="22" r="21" fill="url(#wg-chip-red)" stroke="#FFF8F2" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="22" cy="22" r="14" fill="#FFF8F2" />
          <path d="M14 16L17.5 28H20L22 20.5L24 28H26.5L30 16H27.2L25.1 24.2L23 17H21L18.9 24.2L16.8 16H14Z" fill="#D91C16" />
        </g>

        {/* Right Casino Chip */}
        <g transform="translate(300 98) rotate(12)">
          <circle cx="19" cy="19" r="18" fill="url(#wg-chip-red)" stroke="#FFF8F2" strokeWidth="2.2" strokeDasharray="5 3.5" />
          <circle cx="19" cy="19" r="11.5" fill="#FFF8F2" />
          <path d="M12.5 14L15.3 24H17.5L19 18L20.5 24H22.7L25.5 14H23.1L21.4 20.8L19.8 14.8H18.2L16.6 20.8L14.9 14H12.5Z" fill="#D91C16" />
        </g>

        {/* Lucky 7 Ball */}
        <g transform="translate(334 62)">
          <circle cx="18" cy="18" r="17" fill="#FFF8F2" stroke="#FFD166" strokeWidth="2" />
          <circle cx="18" cy="18" r="11.5" fill="#F04420" fillOpacity="0.12" />
          <text
            x="18"
            y="23"
            textAnchor="middle"
            fill="#D91C16"
            fontSize="15"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            7
          </text>
        </g>

        {/* Floating Golden Coins */}
        <g transform="translate(34 44) rotate(-18)">
          <ellipse cx="14" cy="10" rx="14" ry="9" fill="url(#wg-coin)" stroke="#B45309" strokeWidth="1" />
          <ellipse cx="14" cy="9" rx="10" ry="6" stroke="#FFF7CC" strokeWidth="1" />
        </g>
        <g transform="translate(56 122) rotate(10)">
          <ellipse cx="12" cy="8" rx="12" ry="7" fill="url(#wg-coin)" stroke="#B45309" strokeWidth="1" />
        </g>
        <g transform="translate(382 40) rotate(22)">
          <ellipse cx="13" cy="9" rx="13" ry="8" fill="url(#wg-coin)" stroke="#B45309" strokeWidth="1" />
          <ellipse cx="13" cy="8" rx="9" ry="5" stroke="#FFF7CC" strokeWidth="1" />
        </g>

        {/* Sparkles */}
        <path d="M132 42L134 48L140 50L134 52L132 58L130 52L124 50L130 48Z" fill="#FFD166" />
        <path d="M312 38L313.5 42.5L318 44L313.5 45.5L312 50L310.5 45.5L306 44L310.5 42.5Z" fill="#FFD166" />
        <circle cx="116" cy="70" r="2.5" fill="#FF7826" fillOpacity="0.6" />
        <circle cx="322" cy="82" r="2.5" fill="#FFD166" />
      </svg>
    </div>
  );
}

function CardAccentGraphic({ kind }: { kind: 'rounds' | 'account' | 'wallet' | 'referral' }) {
  if (kind === 'rounds') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0 opacity-95">
        <circle cx="24" cy="26" r="15" fill="#FFD166" fillOpacity="0.22" stroke="#FFD166" strokeWidth="2.2" />
        <rect x="21" y="7" width="6" height="4" rx="1.5" fill="#FFD166" />
        <path d="M25.5 19L20.5 26.5H25L22.5 33L28 25.5H23.5L25.5 19Z" fill="#FFF8F2" />
      </svg>
    );
  }
  if (kind === 'account') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0 opacity-95">
        <path
          d="M24 9L37 14.5V24C37 32.2 31.3 38.6 24 41C16.7 38.6 11 32.2 11 24V14.5L24 9Z"
          fill="#FFD166"
          fillOpacity="0.24"
          stroke="#FFD166"
          strokeWidth="2.2"
        />
        <rect x="19" y="23" width="10" height="8" rx="2" fill="#FFF8F2" />
        <path d="M21 23V20.5C21 18.8 22.3 17.5 24 17.5C25.7 17.5 27 18.8 27 20.5V23" stroke="#FFF8F2" strokeWidth="2" />
      </svg>
    );
  }
  if (kind === 'wallet') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0 opacity-95">
        <ellipse cx="29" cy="18" rx="9" ry="4" fill="#FFD166" />
        <path d="M20 18V24C20 26.2 24 28 29 28C34 28 38 26.2 38 24V18" stroke="#FFF8F2" strokeWidth="1.6" fill="#FFD166" fillOpacity="0.35" />
        <circle cx="18" cy="29" r="9.5" fill="#FFD166" stroke="#FFF8F2" strokeWidth="1.8" />
        <path d="M13.5 26L15.4 32.5H17L18 28.5L19 32.5H20.6L22.5 26H20.5L19.6 30L18.6 26.6H17.4L16.4 30L15.5 26H13.5Z" fill="#D91C16" />
      </svg>
    );
  }
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0 opacity-95">
      <rect x="13" y="21" width="22" height="16" rx="3" fill="#FFD166" fillOpacity="0.28" stroke="#FFD166" strokeWidth="2" />
      <rect x="11" y="16" width="26" height="6" rx="2" fill="#FFD166" />
      <path d="M24 16V37" stroke="#FFF8F2" strokeWidth="2" />
      <path d="M24 16C24 13 21 10.5 18.5 11.5C16.5 12.3 17.2 15.5 20.5 16H24Z" fill="#FFF8F2" />
      <path d="M24 16C24 13 27 10.5 29.5 11.5C31.5 12.3 30.8 15.5 27.5 16H24Z" fill="#FFF8F2" />
    </svg>
  );
}

export function WelcomeView({
  onLogin,
  onRegister,
}: {
  onLogin: () => void;
  onRegister: () => void;
}) {
  const { language } = useAuth();
  const copy = getWelcomeCopy(language);

  const features = [
    {
      key: 'rounds',
      kind: 'rounds' as const,
      icon: Zap,
      title: copy.cardRoundsTitle,
      description: copy.cardRoundsDesc,
    },
    {
      key: 'account',
      kind: 'account' as const,
      icon: ShieldCheck,
      title: copy.cardAccountTitle,
      description: copy.cardAccountDesc,
    },
    {
      key: 'wallet',
      kind: 'wallet' as const,
      icon: Wallet,
      title: copy.cardWalletTitle,
      description: copy.cardWalletDesc,
    },
    {
      key: 'referral',
      kind: 'referral' as const,
      icon: Users,
      title: copy.cardReferralTitle,
      description: copy.cardReferralDesc,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F2] text-[#242124] overflow-x-hidden">
      {/* Top Curved Brand Header */}
      <header
        className="relative text-white pb-5 sm:pb-6 shadow-[0_6px_24px_rgba(217,28,22,0.2)]"
        style={{
          background: 'linear-gradient(115deg, #FF7826 0%, #F04420 55%, #D91C16 100%)',
        }}
      >
        <div className="max-w-5xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <WinGoLogo variant="light" size="md" />
            <span className="px-2 py-0.5 rounded-full bg-white/15 border border-[#FFD166]/60 text-[#FFD166] text-[11px] font-extrabold tracking-wide">
              777
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector variant="header-dark" compact />
            <button
              type="button"
              onClick={onLogin}
              className="h-9 px-3.5 sm:px-4 rounded-full bg-white text-[#D91C16] hover:bg-[#FFF8F2] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t(language, 'auth_login')}</span>
            </button>
          </div>
        </div>

        {/* Smooth Curved Arch into Cream Background */}
        <div className="absolute inset-x-0 bottom-0 overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 32"
            preserveAspectRatio="none"
            className="w-full h-4 sm:h-5 block"
            aria-hidden="true"
          >
            <path
              d="M0,28 C360,0 1080,0 1440,28 L1440,32 L0,32 Z"
              fill="#FFF8F2"
            />
          </svg>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-10 sm:pt-7 sm:pb-14 space-y-8 sm:space-y-10">
        {/* Welcome Hero Banner */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FFF1CC] via-[#FFE5A3] to-[#FFF1CC] border border-[#FFD166] shadow-[0_4px_14px_rgba(255,209,102,0.28)]">
            <LaurelLeaf />
            <Crown className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
            <span className="text-xs font-bold tracking-wide text-[#5C2D16]">
              {copy.badge}
            </span>
            <LaurelLeaf flip />
          </div>

          <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight text-[#242124] leading-tight">
            {copy.headingPrefix}{' '}
            <span
              className="italic bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, #FF7826 0%, #F04420 52%, #D91C16 100%)',
              }}
            >
              {copy.headingBrand}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#242124]/80 leading-relaxed max-w-xl mx-auto">
            {copy.subtitle}
          </p>

          <div className="pt-1">
            <HeroCrownIllustration />
          </div>

          {/* Primary & Secondary Action Buttons */}
          <div className="max-w-md mx-auto flex flex-col gap-3 pt-1">
            <button
              type="button"
              onClick={onLogin}
              className="w-full h-12 sm:h-[52px] px-7 rounded-full text-white font-bold text-sm sm:text-base shadow-[0_10px_24px_-4px_rgba(240,68,32,0.45)] hover:opacity-95 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2.5"
              style={{
                background:
                  'linear-gradient(90deg, #FF7826 0%, #F04420 50%, #D91C16 100%)',
              }}
            >
              <LogIn className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              <span>{t(language, 'auth_login')}</span>
            </button>

            <button
              type="button"
              onClick={onRegister}
              className="w-full h-12 sm:h-[52px] px-7 rounded-full bg-white border-2 border-[#F04420] text-[#D91C16] hover:bg-[#FFF2EA] active:scale-[0.99] font-bold text-sm sm:text-base shadow-xs transition-all inline-flex items-center justify-center gap-2.5"
            >
              <UserPlus className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              <span>{t(language, 'auth_register_new')}</span>
            </button>
          </div>
        </section>

        {/* Platform Information Panel: Discover WinGo777 */}
        <section
          className="relative rounded-3xl p-5 sm:p-7 text-white shadow-[0_20px_48px_-14px_rgba(217,28,22,0.34)] overflow-hidden"
          style={{
            background:
              'linear-gradient(155deg, #FF7826 0%, #F04420 48%, #D91C16 100%)',
          }}
        >
          {/* Subtle Ambient Glow */}
          <div
            className="absolute -top-20 -right-16 w-64 h-64 rounded-full pointer-events-none opacity-30"
            style={{
              background:
                'radial-gradient(circle, #FFD166 0%, rgba(255,209,102,0) 70%)',
            }}
          />

          <div className="relative space-y-5">
            {/* Panel Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <WinGoLogo variant="light" size="md" />
                <span className="px-2 py-0.5 rounded-full bg-white/15 border border-[#FFD166]/60 text-[#FFD166] text-[11px] font-extrabold tracking-wide">
                  777
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-[#FFD166]/45 text-[#FFF8F2] text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFD166]" />
                <span>{copy.discoverTitle}</span>
              </div>
            </div>

            {/* 4 Platform Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    className="rounded-2xl bg-white/15 border border-white/25 backdrop-blur-xs p-4 flex items-center justify-between gap-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#FFD166]/20 border border-[#FFD166]/55 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-[#FFD166]" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm sm:text-[15px] font-bold text-white leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-xs text-[#FFF8F2]/90 leading-relaxed mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <CardAccentGraphic kind={item.kind} />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#FF7826]/15 bg-white/80 py-4 px-4 text-xs text-[#242124]/65">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
          <span>{t(language, 'footer_tagline')}</span>
          <span className="font-semibold text-[#D91C16]/80">
            {copy.footerPlatform}
          </span>
        </div>
      </footer>
    </div>
  );
}
