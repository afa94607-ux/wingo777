import React from 'react';
import { ShieldCheck, Zap, Trophy, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { WinGoLogo } from './WinGoBrand';
import { LanguageSelector } from './LanguageSelector';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';

export function WelcomeView({
  onLogin,
  onRegister,
}: {
  onLogin: () => void;
  onRegister: () => void;
}) {
  const { language } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900 overflow-x-hidden">
      {/* Top Brand Header */}
      <header className="wingo-gradient text-white shadow-xs">
        <div className="max-w-6xl mx-auto h-16 px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <WinGoLogo variant="light" size="md" />
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-bold tracking-wide">
              777
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector compact />
            <button
              type="button"
              onClick={onLogin}
              className="h-9 px-3.5 rounded-full bg-white text-[#F54E2E] hover:bg-orange-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t(language, 'auth_login')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-14">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Welcome Banner */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-[#D92D20] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>WinGo777 Official Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight text-slate-900 leading-tight">
              Welcome to <span className="text-[#F54E2E]">WinGo777</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              {t(language, 'auth_login_subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={onLogin}
                className="h-12 px-7 rounded-full wingo-gradient text-white font-bold text-sm shadow-sm hover:opacity-95 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{t(language, 'auth_login')}</span>
              </button>
              <button
                type="button"
                onClick={onRegister}
                className="h-12 px-7 rounded-full bg-white border-2 border-[#F54E2E] text-[#F54E2E] hover:bg-orange-50 font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>{t(language, 'auth_register_new')}</span>
              </button>
            </div>
          </div>

          {/* Right Branded Feature Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl wingo-gradient p-6 sm:p-7 text-white shadow-lg space-y-5">
              <div className="flex items-center justify-between">
                <WinGoLogo variant="light" size="lg" />
                <span className="px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-bold">
                  30s · 1m · 3m · 5m
                </span>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-white/15 backdrop-blur-xs flex items-start gap-3">
                  <Zap className="w-5 h-5 text-amber-200 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold">Server-Controlled Rounds</div>
                    <div className="text-xs text-white/85">
                      Real-time synchronized countdowns and verifiable outcomes.
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/15 backdrop-blur-xs flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-amber-200 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold">Protected Player Accounts</div>
                    <div className="text-xs text-white/85">
                      Sign in required to access wallet, deposits, and live betting.
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/15 backdrop-blur-xs flex items-start gap-3">
                  <Trophy className="w-5 h-5 text-amber-200 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold">Instant Wallet Ledger</div>
                    <div className="text-xs text-white/85">
                      Auditable PostgreSQL transactions and full bet history.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
          <span>{t(language, 'footer_tagline')}</span>
          <span>WinGo777 Player Platform</span>
        </div>
      </footer>
    </div>
  );
}
