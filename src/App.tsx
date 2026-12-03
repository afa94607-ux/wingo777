import React, { useEffect, useState, useCallback } from 'react';
import {
  Gamepad2,
  Wallet,
  Users,
  Gift,
  Headphones,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WinGoLogo } from './components/WinGoBrand';
import { LanguageSelector } from './components/LanguageSelector';
import { WelcomeView } from './components/WelcomeView';
import { AuthScreen } from './components/AuthViews';
import { WinGoGameView } from './components/WinGoGameView';
import { WalletFinanceViews } from './components/WalletFinanceViews';
import { AgencyView, GiftCodeView, SupportCenterView } from './components/CommunityViews';
import { PlayerAccountModal } from './components/PlayerAccountModal';
import { t } from './lib/i18n';

type PlayerPage = 'play' | 'wallet' | 'agency' | 'gifts' | 'support';
type AppRoute = '/' | '/login' | '/register' | '/game' | '/wallet' | '/agency' | '/gifts' | '/support';

function normalizeRoute(pathname: string): AppRoute {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/login' || p === '/register' || p === '/game' || p === '/wallet' || p === '/agency' || p === '/gifts' || p === '/support') {
    return p;
  }
  return '/';
}

function WinGoPlayerShell() {
  const { user, loading, language } = useAuth();
  const [route, setRoute] = useState<AppRoute>(() => normalizeRoute(window.location.pathname));
  const [page, setPage] = useState<PlayerPage>('play');
  const [walletInitialTab, setWalletInitialTab] = useState<'overview' | 'deposit' | 'withdraw' | 'banks'>('overview');
  const [showAccountModal, setShowAccountModal] = useState(false);

  // Redirect legacy /master/login path to the dedicated Master 1 domain
  useEffect(() => {
    const rawPath = window.location.pathname.replace(/\/+$/, '');
    if (rawPath === '/master/login' || rawPath === '/master') {
      window.location.replace('https://masterwingo777.win/login');
    }
  }, []);

  // Capture ?invite=<code> into sessionStorage so it persists across Welcome -> Register
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invite = params.get('invite')?.trim();
    if (invite) {
      try {
        sessionStorage.setItem('wingo_pending_invite_code', invite);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const clean = normalizeRoute(nextRoute);
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
    }
    setRoute(clean);
    if (clean === '/game' || clean === '/') setPage('play');
    else if (clean === '/wallet') setPage('wallet');
    else if (clean === '/agency') setPage('agency');
    else if (clean === '/gifts') setPage('gifts');
    else if (clean === '/support') setPage('support');
  }, []);

  useEffect(() => {
    const onPop = () => {
      const r = normalizeRoute(window.location.pathname);
      setRoute(r);
      if (r === '/wallet') setPage('wallet');
      else if (r === '/agency') setPage('agency');
      else if (r === '/gifts') setPage('gifts');
      else if (r === '/support') setPage('support');
      else if (r === '/game' || r === '/') setPage('play');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Enforce strict route protection for unauthenticated visitors and authenticated redirects
  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (route !== '/' && route !== '/login' && route !== '/register') {
        navigate('/login');
      }
    } else if (route === '/login' || route === '/register') {
      navigate('/game');
    }
  }, [user, loading, route, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F8FA] gap-3">
        <WinGoLogo variant="dark" size="lg" />
        <div className="text-xs font-semibold text-slate-500">{t(language, 'common_loading')}</div>
      </div>
    );
  }

  // Unauthenticated gate: ONLY Welcome (/), Login (/login), or Register (/register) are accessible
  if (!user) {
    if (route === '/login') {
      return (
        <AuthScreen
          initialMode="login"
          onSuccess={() => navigate('/game')}
          onCancel={() => navigate('/')}
          onOpenSupport={() => navigate('/login')}
        />
      );
    }
    if (route === '/register') {
      return (
        <AuthScreen
          initialMode="register"
          onSuccess={() => navigate('/game')}
          onCancel={() => navigate('/')}
          onOpenSupport={() => navigate('/login')}
        />
      );
    }
    return (
      <WelcomeView
        onLogin={() => navigate('/login')}
        onRegister={() => navigate('/register')}
      />
    );
  }

  const openLogin = (mode: 'login' | 'register' = 'login') => {
    navigate(mode === 'register' ? '/register' : '/login');
  };

  const navLinks: { id: PlayerPage; label: string; icon: React.ComponentType<any> }[] = [
    { id: 'play', label: t(language, 'nav_play'), icon: Gamepad2 },
    { id: 'wallet', label: t(language, 'nav_wallet'), icon: Wallet },
    { id: 'agency', label: t(language, 'nav_agency'), icon: Users },
    { id: 'gifts', label: t(language, 'nav_gifts'), icon: Gift },
    { id: 'support', label: t(language, 'nav_support'), icon: Headphones },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 flex flex-col">
      <header className="sticky top-0 z-30 h-14 wingo-gradient text-white shadow-xs">
        <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('/game')}
            className="focus-visible:outline-none whitespace-nowrap shrink-0"
          >
            <WinGoLogo variant="light" size="md" />
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/90">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'wallet') setWalletInitialTab('overview');
                  navigate(item.id === 'play' ? '/game' : `/${item.id}`);
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  page === item.id
                    ? 'border-white text-white font-semibold'
                    : 'border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector compact />

            {loading ? (
              <span className="text-xs text-white/80">...</span>
            ) : user ? (
              <button
                type="button"
                onClick={() => setShowAccountModal(true)}
                title={user.displayName}
                className="h-9 px-3 rounded-full bg-white text-[#F54E2E] hover:bg-orange-50 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span className="max-w-[90px] truncate">{user.displayName}</span>
                <LogOut className="w-3.5 h-3.5 opacity-60" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openLogin('login')}
                className="h-9 px-4 rounded-full bg-white text-[#F54E2E] hover:bg-orange-50 text-xs font-bold whitespace-nowrap shrink-0"
              >
                {t(language, 'auth_login')}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-24 md:pb-10">
        {page === 'play' && (
          <WinGoGameView
            onOpenDeposit={() => {
              setWalletInitialTab('deposit');
              navigate('/wallet');
            }}
            onOpenWithdraw={() => {
              setWalletInitialTab('withdraw');
              navigate('/wallet');
            }}
            onRequireLogin={() => openLogin('login')}
          />
        )}

        {page === 'wallet' && (
          <WalletFinanceViews
            initialSubTab={walletInitialTab}
            onRequireLogin={() => openLogin('login')}
          />
        )}

        {page === 'agency' && <AgencyView onRequireLogin={() => openLogin('login')} />}
        {page === 'gifts' && <GiftCodeView onRequireLogin={() => openLogin('login')} />}
        {page === 'support' && <SupportCenterView onRequireLogin={() => openLogin('login')} />}
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white py-4 px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span>{t(language, 'footer_tagline')}</span>
          <span>WinGo Player Platform</span>
        </div>
      </footer>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-5 h-14">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'wallet') setWalletInitialTab('overview');
                  navigate(item.id === 'play' ? '/game' : `/${item.id}`);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#F54E2E]' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      {showAccountModal && <PlayerAccountModal onClose={() => setShowAccountModal(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WinGoPlayerShell />
    </AuthProvider>
  );
}
