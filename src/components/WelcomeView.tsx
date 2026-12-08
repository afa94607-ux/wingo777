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

function LaurelLeaf({
  flip = false,
  tone = 'gold',
}: {
  flip?: boolean;
  tone?: 'gold' | 'light';
}) {
  const stem = tone === 'light' ? '#FFE9A3' : '#B97509';
  const leaf = tone === 'light' ? '#FFD700' : '#EAB308';
  return (
    <svg
      width="18"
      height="22"
      viewBox="0 0 16 20"
      fill="none"
      aria-hidden="true"
      className={flip ? '-scale-x-100 shrink-0' : 'shrink-0'}
    >
      <path
        d="M12.5 17.5C7.2 15.2 4.3 10.7 4.5 3.5"
        stroke={stem}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M4.6 5.2C2.4 5.4 1.4 3.9 2.2 2.2C4.1 2.4 5.2 3.6 4.6 5.2Z"
        fill={leaf}
      />
      <path
        d="M5.4 9.2C3 9.7 1.8 8.3 2.5 6.4C4.5 6.4 5.7 7.6 5.4 9.2Z"
        fill={leaf}
      />
      <path
        d="M7.2 13.1C4.7 13.8 3.3 12.6 3.8 10.6C5.9 10.4 7.2 11.4 7.2 13.1Z"
        fill={leaf}
      />
      <path
        d="M10.1 16.2C7.8 17.2 6.2 16.3 6.5 14.3C8.5 13.9 9.9 14.7 10.1 16.2Z"
        fill={leaf}
      />
    </svg>
  );
}

function CardAccentGraphic({
  kind,
}: {
  kind: 'rounds' | 'account' | 'wallet' | 'referral';
}) {
  if (kind === 'rounds') {
    return (
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_4px_10px_rgba(255,215,0,0.3)]"
      >
        <circle
          cx="28"
          cy="30"
          r="18"
          fill="#FFD700"
          fillOpacity="0.22"
          stroke="#FFD700"
          strokeWidth="2.4"
        />
        <circle cx="28" cy="30" r="13" stroke="#FFE9A3" strokeOpacity="0.5" strokeWidth="1.2" />
        <rect x="24" y="7" width="8" height="4.5" rx="2" fill="#FFD700" />
        <path
          d="M30 20.5L23.5 30.5H29L26 39.5L33 29.5H27.5L30 20.5Z"
          fill="#FFF8EE"
        />
      </svg>
    );
  }
  if (kind === 'account') {
    return (
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_4px_10px_rgba(255,215,0,0.3)]"
      >
        <path
          d="M28 10L43 16.5V28C43 37.8 36.4 45.2 28 48C19.6 45.2 13 37.8 13 28V16.5L28 10Z"
          fill="#FFD700"
          fillOpacity="0.24"
          stroke="#FFD700"
          strokeWidth="2.4"
        />
        <rect x="21.5" y="27" width="13" height="10" rx="2.5" fill="#FFF8EE" />
        <path
          d="M24 27V23.8C24 21.7 25.8 20 28 20C30.2 20 32 21.7 32 23.8V27"
          stroke="#FFF8EE"
          strokeWidth="2.3"
        />
      </svg>
    );
  }
  if (kind === 'wallet') {
    return (
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_4px_10px_rgba(255,215,0,0.3)]"
      >
        <ellipse cx="34" cy="20" rx="11" ry="4.5" fill="#FFD700" />
        <path
          d="M23 20V27.5C23 30 27.9 32 34 32C40.1 32 45 30 45 27.5V20"
          stroke="#FFF8EE"
          strokeWidth="1.8"
          fill="#FFD700"
          fillOpacity="0.38"
        />
        <circle
          cx="21"
          cy="34"
          r="11.5"
          fill="#FFD700"
          stroke="#FFF8EE"
          strokeWidth="2"
        />
        <path
          d="M15.8 30.2L18 38H19.8L21 33.2L22.2 38H24L26.2 30.2H24L22.9 35L21.7 31H20.3L19.1 35L18 30.2H15.8Z"
          fill="#B90808"
        />
      </svg>
    );
  }
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_4px_10px_rgba(255,215,0,0.3)]"
    >
      <rect
        x="15"
        y="24"
        width="26"
        height="19"
        rx="3.5"
        fill="#FFD700"
        fillOpacity="0.28"
        stroke="#FFD700"
        strokeWidth="2.2"
      />
      <rect x="12.5" y="18" width="31" height="7" rx="2.5" fill="#FFD700" />
      <path d="M28 18V43" stroke="#FFF8EE" strokeWidth="2.2" />
      <path
        d="M28 18C28 14.3 24.4 11.4 21.5 12.6C19.2 13.5 20 17.3 23.9 18H28Z"
        fill="#FFF8EE"
      />
      <path
        d="M28 18C28 14.3 31.6 11.4 34.5 12.6C36.8 13.5 36 17.3 32.1 18H28Z"
        fill="#FFF8EE"
      />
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
    <div className="relative min-h-screen w-full max-w-full flex flex-col bg-[#FFF8EE] text-[#241710] overflow-x-hidden">
      {/* Welcome-Scoped Decorative Golden & Orange Ambient Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[1100px] h-[620px] rounded-full opacity-70"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,215,0,0.22) 0%, rgba(255,133,0,0.10) 42%, rgba(255,248,238,0) 72%)',
          }}
        />
        <div
          className="absolute top-[360px] -left-48 w-[520px] h-[520px] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(255,133,0,0.16) 0%, rgba(255,248,238,0) 70%)',
          }}
        />
        <div
          className="absolute top-[420px] -right-48 w-[520px] h-[520px] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(255,215,0,0.20) 0%, rgba(255,248,238,0) 70%)',
          }}
        />
        {/* Decorative Subtle Gold & Orange Waves */}
        <svg
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="absolute top-16 inset-x-0 w-full h-[260px] sm:h-[340px] opacity-65"
        >
          <path
            d="M0,120 C280,210 540,40 860,130 C1140,208 1310,135 1440,88 L1440,0 L0,0 Z"
            fill="url(#welcome-wave-top)"
          />
          <path
            d="M0,190 C340,275 680,105 1040,195 C1240,245 1360,215 1440,180"
            stroke="#FFD700"
            strokeOpacity="0.32"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M0,235 C380,155 760,305 1120,210 C1280,168 1380,195 1440,225"
            stroke="#FF8500"
            strokeOpacity="0.18"
            strokeWidth="1.5"
            fill="none"
          />
          <defs>
            <linearGradient id="welcome-wave-top" x1="0" y1="0" x2="1440" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE9A3" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#FF8500" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#FFD700" stopOpacity="0.28" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Top Curved Brand Header */}
      <header
        className="relative z-20 text-white pb-5 sm:pb-6 border-b-2 border-[#FFD700]/80 shadow-[0_10px_30px_rgba(185,8,8,0.28)]"
        style={{
          background:
            'linear-gradient(108deg, #FF8500 0%, #FF5500 32%, #EF190D 68%, #B90808 100%)',
        }}
      >
        <div className="max-w-6xl mx-auto h-16 sm:h-20 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <span className="sm:hidden">
              <WinGoLogo variant="light" size="md" />
            </span>
            <span className="hidden sm:inline-flex">
              <WinGoLogo variant="light" size="lg" />
            </span>
            <span className="px-1.5 sm:px-2.5 py-0.5 rounded-full bg-[#850808]/45 border border-[#FFD700] text-[#FFD700] text-[10px] sm:text-xs font-extrabold tracking-wider shadow-[0_0_12px_rgba(255,215,0,0.25)] shrink-0">
              777
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageSelector variant="header-dark" compact />
            <button
              type="button"
              onClick={onLogin}
              className="h-9 sm:h-10 px-3 sm:px-5 rounded-full bg-[#FFF8EE] text-[#B90808] border border-[#FFD700] hover:bg-[#FFE9A3] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-[0_4px_14px_rgba(133,8,8,0.25)] transition-colors motion-reduce:transition-none whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{t(language, 'auth_login')}</span>
            </button>
          </div>
        </div>

        {/* Smooth Curved Arch into Cream Background */}
        <div className="absolute inset-x-0 -bottom-[1px] overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 28"
            preserveAspectRatio="none"
            className="w-full h-3.5 sm:h-5 block"
            aria-hidden="true"
          >
            <path
              d="M0,24 C360,0 1080,0 1440,24 L1440,28 L0,28 Z"
              fill="#FFF8EE"
            />
          </svg>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-9 sm:pb-16 space-y-10 sm:space-y-12">
        {/* Welcome Hero Banner */}
        <section className="text-center space-y-5">
          {/* Official Platform Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FFE9A3] via-[#FFF8EE] to-[#FFE9A3] border-2 border-[#FFD700] shadow-[0_6px_18px_rgba(255,215,0,0.35)]">
            <LaurelLeaf tone="gold" />
            <Crown className="w-4 h-4 text-[#B97509] shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold tracking-wide text-[#5C2D16]">
              {copy.badge}
            </span>
            <LaurelLeaf flip tone="gold" />
          </div>

          {/* Main Heading */}
          <h1 className="text-[34px] sm:text-[46px] md:text-[54px] lg:text-[60px] font-display font-extrabold tracking-tight text-[#241710] leading-[1.1] px-2">
            {copy.headingPrefix}{' '}
            <span
              className="italic bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(239,25,13,0.14)]"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, #FF8500 0%, #FF5500 35%, #EF190D 72%, #B90808 100%)',
              }}
            >
              {copy.headingBrand}
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base md:text-lg text-[#241710]/85 leading-relaxed max-w-2xl mx-auto px-2">
            {copy.subtitle}
          </p>

          {/* High-Resolution 3D Crown Hero Asset */}
          <div className="relative w-full max-w-[360px] sm:max-w-[540px] md:max-w-[680px] lg:max-w-[760px] mx-auto pt-1">
            <div
              className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-75"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,215,0,0.42) 0%, rgba(255,133,0,0.14) 55%, rgba(255,248,238,0) 75%)',
              }}
              aria-hidden="true"
            />
            <img
              src="/assets/welcome-crown-hero.jpg"
              alt="WinGo777 Royal Golden Crown 777"
              className="relative w-full h-auto object-contain select-none mx-auto mix-blend-multiply"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 84% 80% at 50% 50%, #000000 58%, transparent 94%)',
                maskImage:
                  'radial-gradient(ellipse 84% 80% at 50% 50%, #000000 58%, transparent 94%)',
              }}
            />
          </div>

          {/* Primary & Secondary Action Buttons */}
          <div className="w-full max-w-[540px] mx-auto flex flex-col gap-3.5 pt-2">
            <button
              type="button"
              onClick={onLogin}
              className="w-full h-[56px] sm:h-[60px] px-8 rounded-full border-2 border-[#FFD700]/90 text-white font-extrabold text-base sm:text-lg tracking-wide shadow-[0_12px_28px_-4px_rgba(185,8,8,0.48),inset_0_1px_0_rgba(255,233,163,0.6)] hover:brightness-105 active:scale-[0.99] transition-all motion-reduce:transition-none motion-reduce:active:scale-100 inline-flex items-center justify-center gap-3"
              style={{
                background:
                  'linear-gradient(90deg, #FF8500 0%, #FF5500 35%, #EF190D 72%, #B90808 100%)',
              }}
            >
              <LogIn className="w-5 h-5" />
              <span>{t(language, 'auth_login')}</span>
            </button>

            <button
              type="button"
              onClick={onRegister}
              className="w-full h-[56px] sm:h-[60px] px-8 rounded-full bg-[#FFF8EE] border-2 border-[#EF190D] text-[#B90808] hover:bg-[#FFE9A3]/30 hover:border-[#B90808] active:scale-[0.99] font-extrabold text-base sm:text-lg tracking-wide shadow-[0_8px_22px_-6px_rgba(239,25,13,0.24)] transition-all motion-reduce:transition-none motion-reduce:active:scale-100 inline-flex items-center justify-center gap-3"
            >
              <UserPlus className="w-5 h-5" />
              <span>{t(language, 'auth_register_new')}</span>
            </button>
          </div>
        </section>

        {/* Platform Information Panel: Discover WinGo777 */}
        <section
          className="relative w-full max-w-[1140px] mx-auto rounded-[28px] sm:rounded-[34px] p-5 sm:p-8 lg:p-10 text-white border-2 border-[#FFD700]/85 shadow-[0_24px_60px_-14px_rgba(133,8,8,0.45)] overflow-hidden"
          style={{
            background:
              'linear-gradient(148deg, #FF8500 0%, #FF5500 28%, #EF190D 66%, #850808 100%)',
          }}
        >
          {/* Golden Ambient Lighting */}
          <div
            className="absolute -top-24 -right-20 w-80 h-80 rounded-full pointer-events-none opacity-35"
            style={{
              background:
                'radial-gradient(circle, #FFD700 0%, rgba(255,215,0,0) 70%)',
            }}
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full pointer-events-none opacity-25"
            style={{
              background:
                'radial-gradient(circle, #FFE9A3 0%, rgba(255,233,163,0) 70%)',
            }}
            aria-hidden="true"
          />

          <div className="relative space-y-6 sm:space-y-7">
            {/* Panel Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <WinGoLogo variant="light" size="lg" />
                <span className="px-2.5 py-0.5 rounded-full bg-[#850808]/45 border border-[#FFD700] text-[#FFD700] text-xs font-extrabold tracking-wider">
                  777
                </span>
              </div>

              <div className="inline-flex items-center self-start sm:self-auto gap-2 px-4 py-1.5 rounded-full bg-[#850808]/45 border border-[#FFD700]/80 text-[#FFE9A3] text-sm sm:text-base font-extrabold shadow-[0_4px_14px_rgba(133,8,8,0.3)]">
                <LaurelLeaf tone="light" />
                <span>{copy.discoverTitle}</span>
                <LaurelLeaf flip tone="light" />
              </div>
            </div>

            {/* 4 Platform Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    className="group rounded-2xl border border-[#FFD700]/65 hover:border-[#FFD700] p-5 sm:p-6 flex items-center justify-between gap-4 shadow-[0_10px_24px_rgba(133,8,8,0.28),inset_0_1px_0_rgba(255,233,163,0.28)] hover:-translate-y-0.5 transition-all motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,133,0,0.36) 0%, rgba(239,25,13,0.34) 55%, rgba(133,8,8,0.44) 100%)',
                    }}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-14 h-14 rounded-2xl bg-[#FFD700]/20 border border-[#FFD700]/75 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,233,163,0.45)]">
                        <Icon className="w-7 h-7 text-[#FFD700]" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-sm text-[#FFF8EE]/95 leading-relaxed mt-1">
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
      <footer className="relative z-10 border-t border-[#FFD700]/45 bg-[#FFF8EE] py-5 px-4 text-xs sm:text-sm text-[#241710]/70">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
          <span>{t(language, 'footer_tagline')}</span>
          <span className="font-bold text-[#B90808]">{copy.footerPlatform}</span>
        </div>
      </footer>
    </div>
  );
}
