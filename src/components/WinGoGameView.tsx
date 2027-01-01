import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  RefreshCw,
  Clock,
  Volume2,
  VolumeX,
  BookOpen,
  ShieldCheck,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Shuffle,
  CheckCircle2,
  AlertCircle,
  Lock,
  Sparkles,
  BarChart3,
  History,
  Ticket,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  apiFetch,
  createIdempotencyKey,
  formatCurrency,
  type WinGoMode,
} from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  formatLocaleNumber,
  formatLocaleTime,
  t,
  translateError,
  translateStatus,
} from '../lib/i18n';
import { ColorDots, NumberBall } from './WinGoBrand';
import { computeRoundTiming, createClockAnchor, type ServerClockAnchor } from '../lib/syncClock';
import { BetResultPopupModal, type SettledRoundPopupData } from './BetResultPopupModal';
import {
  isSoundEnabled,
  playBetResultSound,
  setSoundEnabledPref,
  unlockGameAudio,
} from '../lib/soundEffects';

interface LiveGameState {
  serverTimeMs: number;
  serverNow?: number;
  mode: WinGoMode;
  modePaused?: boolean;
  modeConfig: {
    mode: WinGoMode;
    label: string;
    shortLabel: string;
    durationSeconds: number;
    cutoffSeconds: number;
  };
  ruleset: {
    version: string;
    ownerApprovedForProd: boolean;
    config: {
      currency: string;
      feePercent: number;
      minWager: number;
      maxWager: number;
      unitPresets: number[];
      stakeMultipliers: number[];
      payoutMultipliers: {
        colorStandard: number;
        colorSplitViolet: number;
        violet: number;
        numberExact: number;
        bigSmall: number;
      };
    };
  };
  currentRound: {
    id: number;
    periodId: string;
    nextPeriodId?: string;
    startingPeriodId?: string;
    status: 'open' | 'closed';
    startsAt: string;
    closesAt: string;
    endsAt: string;
    remainingSeconds: number;
    cutoffRemainingSeconds: number;
    bettingOpen: boolean;
    serverSeedHash: string;
  };
  sequence?: {
    mode: string;
    startingPeriodId: string;
    currentPeriodId: string;
    nextPeriodId: string;
    durationSeconds: number;
  };
  recentResults: {
    id: number;
    periodId: string;
    mode: string;
    winningNumber: number;
    winningColors: string[];
    winningSize: string;
    endsAt: string;
    settledAt: string | null;
    serverSeedHash: string;
    serverSeedReveal: string | null;
  }[];
}

interface PendingSelection {
  category: 'color' | 'number' | 'size';
  selection: string;
  label: string;
  accentClass: string;
}

const MODES: { id: WinGoMode; subtitleKey: 'game_mode_3m'; labelKey: 'game_mode_label_3m' }[] = [
  { id: '3m', subtitleKey: 'game_mode_3m', labelKey: 'game_mode_label_3m' },
];

export function WinGoGameView({
  onOpenDeposit,
  onOpenWithdraw,
  onRequireLogin,
}: {
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onRequireLogin: () => void;
}) {
  const { user, wallet, refreshAccount, language } = useAuth();
  const [mode] = useState<WinGoMode>('3m');
  const [state, setState] = useState<LiveGameState | null>(null);
  const [clockAnchor, setClockAnchor] = useState<ServerClockAnchor | null>(null);
  const [perfTickMs, setPerfTickMs] = useState(() => performance.now());
  const stateReqSeqRef = useRef(0);
  const activeModeRef = useRef<WinGoMode>('3m');
  activeModeRef.current = mode;
  const [announcement, setAnnouncement] = useState<string>(
    'WinGo runs authoritative server-timed rounds with SHA-256 seed commitments and transactional PostgreSQL settlements.'
  );
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  // Betting UI state
  const [quickMultiplier, setQuickMultiplier] = useState(1);
  const [slip, setSlip] = useState<PendingSelection | null>(null);
  const [unitAmount, setUnitAmount] = useState(10);
  const [manualUnitText, setManualUnitText] = useState('10');
  const [slipMultiplier, setSlipMultiplier] = useState(1);
  const [placingBet, setPlacingBet] = useState(false);
  const placingBetRef = useRef(false);
  const slipIdempotencyKeyRef = useRef<string | null>(null);
  const [slipError, setSlipError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isSoundEnabled());
  const [betFeedback, setBetFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [betConfirmation, setBetConfirmation] = useState<{
    betAmount: number;
    selectionLabel: string;
    multiplier: number;
    totalStake: number;
    periodId: string;
    submittedAt: string;
  } | null>(null);
  const [refreshingWallet, setRefreshingWallet] = useState(false);

  // Result reveal animation banner & settled bet Win/Loss popup
  const lastPeriodRef = useRef<string | null>(null);
  const [revealResult, setRevealResult] = useState<LiveGameState['recentResults'][0] | null>(null);
  const [settledPopup, setSettledPopup] = useState<SettledRoundPopupData | null>(null);
  const seenSettledPeriodsRef = useRef<Set<string>>(new Set());
  const pendingPeriodsRef = useRef<Set<string>>(new Set());
  const popupOwnerUserIdRef = useRef<number | null>(null);

  // History / My Bets / Chart tabs
  const [bottomTab, setBottomTab] = useState<'history' | 'my-bets' | 'chart'>('history');
  const [historyData, setHistoryData] = useState<any>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [historySearch, setHistorySearch] = useState('');
  const [historyDateFrom, setHistoryDateFrom] = useState('');
  const [myBetsData, setMyBetsData] = useState<any>(null);
  const [myBetsPage, setMyBetsPage] = useState(1);
  const [myBetsStatus, setMyBetsStatus] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [selectedRoundProof, setSelectedRoundProof] = useState<any>(null);

  const loadModeState = useCallback(async (targetMode: WinGoMode) => {
    const reqSeq = ++stateReqSeqRef.current;
    const t0 = performance.now();
    try {
      const data = await apiFetch<LiveGameState>(`/api/game/state/${targetMode}`, {
        cache: 'no-store',
      });
      const t1 = performance.now();
      // Discard stale or out-of-order responses or responses for a previous mode
      if (reqSeq !== stateReqSeqRef.current || activeModeRef.current !== targetMode) {
        return;
      }
      const prevPeriod = lastPeriodRef.current;
      const nextPeriod = data.currentRound.periodId;
      lastPeriodRef.current = nextPeriod;

      setClockAnchor(createClockAnchor(data.serverTimeMs, t0, t1));
      setPerfTickMs(t1);
      setState(data);

      if (prevPeriod && prevPeriod !== nextPeriod) {
        const matchedResult = (data.recentResults || []).find((r) => r.periodId === prevPeriod);
        if (matchedResult) {
          setRevealResult(matchedResult);
          window.setTimeout(() => setRevealResult(null), 5000);
        }
        refreshAccount();
      }
    } catch (err) {
      console.error('Failed to poll WinGo round:', err);
    }
  }, [refreshAccount]);

  const loadHistory = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        mode,
        page: String(historyPage),
        pageSize: '10',
      });
      if (historySearch.trim()) params.set('search', historySearch.trim());
      if (historyDateFrom) params.set('dateFrom', historyDateFrom);
      const data = await apiFetch(`/api/game/history?${params.toString()}`);
      setHistoryData(data);
    } catch (err) {
      console.error('Failed to load game history:', err);
    }
  }, [mode, historyPage, historySearch, historyDateFrom]);

  const evaluateSettledBetsForPopup = useCallback(
    (items: any[], currentUserId: number) => {
      if (!Array.isArray(items) || items.length === 0) return;
      if (popupOwnerUserIdRef.current !== currentUserId) return;

      const byPeriod = new Map<string, any[]>();
      for (const item of items) {
        if (!item?.periodId || item.mode !== '3m') continue;
        if (item.status === 'pending') {
          pendingPeriodsRef.current.add(item.periodId);
        }
        const list = byPeriod.get(item.periodId) || [];
        list.push(item);
        byPeriod.set(item.periodId, list);
      }

      const nowMs = Date.now();
      for (const [periodId, betsInRound] of byPeriod.entries()) {
        if (seenSettledPeriodsRef.current.has(periodId)) continue;
        const hasPending = betsInRound.some((b) => b.status === 'pending');
        if (hasPending) continue;

        const settledBets = betsInRound.filter((b) => b.status === 'won' || b.status === 'lost');
        if (settledBets.length === 0) continue;

        const outcome = settledBets.find((b) => b.roundOutcome)?.roundOutcome;
        if (!outcome || outcome.winningNumber === null || outcome.winningNumber === undefined) continue;

        const wasPendingInSession = pendingPeriodsRef.current.has(periodId);
        const latestSettledMs = settledBets.reduce((max, b) => {
          const ts = b.settledAt ? Date.parse(b.settledAt) : 0;
          return Number.isFinite(ts) && ts > max ? ts : max;
        }, 0);
        const isRecentlySettled = latestSettledMs > 0 && nowMs - latestSettledMs <= 180_000;

        if (!wasPendingInSession && !isRecentlySettled) continue;

        seenSettledPeriodsRef.current.add(periodId);
        pendingPeriodsRef.current.delete(periodId);
        try {
          const recentSeen = Array.from(seenSettledPeriodsRef.current).slice(-50);
          window.localStorage.setItem(
            `wingo777_seen_settled_v1_${currentUserId}`,
            JSON.stringify(recentSeen)
          );
        } catch {
          // Ignore storage quota errors
        }

        const totalStake =
          Math.round(settledBets.reduce((sum, b) => sum + (Number(b.totalStake) || 0), 0) * 100) / 100;
        const feeAmount =
          Math.round(settledBets.reduce((sum, b) => sum + (Number(b.feeAmount) || 0), 0) * 100) / 100;
        const netStake =
          Math.round(settledBets.reduce((sum, b) => sum + (Number(b.netStake) || 0), 0) * 100) / 100;
        const actualPayout =
          Math.round(settledBets.reduce((sum, b) => sum + (Number(b.actualPayout) || 0), 0) * 100) / 100;
        const netWinLoss =
          Math.round(settledBets.reduce((sum, b) => sum + (Number(b.netWinLoss) || 0), 0) * 100) / 100;

        const isWinRound = actualPayout > 0 && netWinLoss >= 0;
        refreshAccount();
        playBetResultSound(isWinRound ? 'win' : 'loss');
        setSettledPopup({
          periodId,
          totalStake,
          feeAmount,
          netStake,
          actualPayout,
          netWinLoss,
          isWin: isWinRound,
          winningNumber: Number(outcome.winningNumber),
          winningColors: Array.isArray(outcome.winningColors) ? outcome.winningColors : [],
          winningSize: String(outcome.winningSize || ''),
          bets: settledBets.map((b) => ({
            id: Number(b.id),
            category: String(b.category),
            selection: String(b.selection),
            totalStake: Number(b.totalStake) || 0,
            feeAmount: Number(b.feeAmount) || 0,
            netStake: Number(b.netStake) || 0,
            actualPayout: Number(b.actualPayout) || 0,
            netWinLoss: Number(b.netWinLoss) || 0,
            status: String(b.status),
          })),
        });
        break;
      }
    },
    [refreshAccount]
  );

  useEffect(() => {
    if (!user?.id) {
      popupOwnerUserIdRef.current = null;
      seenSettledPeriodsRef.current = new Set();
      pendingPeriodsRef.current = new Set();
      setSettledPopup(null);
      return;
    }
    popupOwnerUserIdRef.current = user.id;
    pendingPeriodsRef.current = new Set();
    setSettledPopup(null);
    try {
      const raw = window.localStorage.getItem(`wingo777_seen_settled_v1_${user.id}`);
      const parsed = raw ? JSON.parse(raw) : [];
      seenSettledPeriodsRef.current = new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      seenSettledPeriodsRef.current = new Set();
    }
  }, [user?.id]);

  const loadMyBets = useCallback(async () => {
    if (!user) {
      setMyBetsData(null);
      return;
    }
    try {
      const params = new URLSearchParams({
        mode,
        status: myBetsStatus,
        page: String(myBetsPage),
        pageSize: '10',
      });
      const data = await apiFetch<any>(`/api/game/my-bets?${params.toString()}`);
      setMyBetsData(data);
      if (myBetsStatus === 'all' && myBetsPage === 1) {
        evaluateSettledBetsForPopup(data?.items || [], user.id);
      } else {
        const latestData = await apiFetch<any>(`/api/game/my-bets?mode=3m&status=all&page=1&pageSize=10`);
        evaluateSettledBetsForPopup(latestData?.items || [], user.id);
      }
    } catch (err) {
      console.error('Failed to load my bets:', err);
    }
  }, [user, mode, myBetsStatus, myBetsPage, evaluateSettledBetsForPopup]);

  useEffect(() => {
    apiFetch<{ announcement: { text: string } }>('/api/public/announcement')
      .then((res) => {
        if (res.announcement?.text) setAnnouncement(res.announcement.text);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setHistoryPage(1);
    setMyBetsPage(1);
    loadModeState(mode);
  }, [mode, loadModeState]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory, state?.currentRound.periodId, state?.recentResults?.[0]?.periodId]);

  useEffect(() => {
    loadMyBets();
  }, [loadMyBets, state?.currentRound.periodId, state?.recentResults?.[0]?.periodId]);

  // Monotonic 200ms client ticker anchored strictly to latency-compensated server clock
  useEffect(() => {
    const id = setInterval(() => {
      setPerfTickMs(performance.now());
    }, 200);
    return () => clearInterval(id);
  }, []);

  // Resync immediately on tab visibility change or network reconnection
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        loadModeState(activeModeRef.current);
      }
    };
    const onOnline = () => {
      loadModeState(activeModeRef.current);
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
    };
  }, [loadModeState]);

  const liveTiming = computeRoundTiming({
    anchor: clockAnchor,
    bettingClosesAtIso: state?.currentRound.closesAt,
    resultAtIso: state?.currentRound.endsAt,
    roundStatus: state?.currentRound.status,
    modePaused: state?.modePaused,
    perfNowMs: perfTickMs,
  });
  const remainingSec = state ? liveTiming.remainingSeconds : 0;
  const bettingOpen = state ? liveTiming.bettingOpen : false;

  useEffect(() => {
    const poll = setInterval(() => {
      loadModeState(mode);
      if (user && pendingPeriodsRef.current.size > 0) {
        loadMyBets();
      }
    }, 4000);
    return () => clearInterval(poll);
  }, [mode, user, loadModeState, loadMyBets]);

  useEffect(() => {
    if (state && remainingSec === 0) {
      const timer = setTimeout(() => {
        loadModeState(mode);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [remainingSec, state, mode, loadModeState]);

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const digitM1 = String(Math.floor(mins / 10));
  const digitM2 = String(mins % 10);
  const digitS1 = String(Math.floor(secs / 10));
  const digitS2 = String(secs % 10);

  const localizeToken = useCallback(
    (token: string) => {
      const lower = token.toLowerCase();
      if (lower === 'green') return t(language, 'game_color_green');
      if (lower === 'violet') return t(language, 'game_color_violet');
      if (lower === 'red') return t(language, 'game_color_red');
      if (lower === 'big') return t(language, 'game_size_big');
      if (lower === 'small') return t(language, 'game_size_small');
      return token;
    },
    [language]
  );

  const activeModeMeta = MODES.find((m) => m.id === mode) || MODES[0];

  useEffect(() => {
    if (!betConfirmation) return;
    const timer = window.setTimeout(() => setBetConfirmation(null), 6000);
    return () => window.clearTimeout(timer);
  }, [betConfirmation]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setSoundEnabledPref(next);
    if (next) {
      unlockGameAudio();
    }
  };

  const openBetSlip = (sel: PendingSelection) => {
    unlockGameAudio();
    if (!bettingOpen) {
      setBetFeedback({ type: 'error', text: t(language, 'game_closed_error') });
      return;
    }
    if (!user) {
      onRequireLogin();
      return;
    }
    setBetFeedback(null);
    setSlipError(null);
    slipIdempotencyKeyRef.current = createIdempotencyKey('bet');
    setSlipMultiplier(quickMultiplier);
    setSlip(sel);
  };

  const handleRandomPick = () => {
    const randNum = Math.floor(Math.random() * 10);
    openBetSlip({
      category: 'number',
      selection: String(randNum),
      label: `${t(language, 'game_number_prefix')} ${randNum}`,
      accentClass: 'bg-[#F54E2E]',
    });
  };

  const slipQuote = useMemo(() => {
    if (!slip || !state) return null;
    const cfg = state.ruleset.config;
    const totalStake = Math.round(unitAmount * slipMultiplier * 100) / 100;
    const fee = Math.round(totalStake * (cfg.feePercent / 100) * 100) / 100;
    const netStake = Math.round((totalStake - fee) * 100) / 100;
    let payoutMult = cfg.payoutMultipliers.bigSmall;
    let splitMult: number | null = null;
    if (slip.category === 'color') {
      if (slip.selection === 'violet') payoutMult = cfg.payoutMultipliers.violet;
      else {
        payoutMult = cfg.payoutMultipliers.colorStandard;
        splitMult = cfg.payoutMultipliers.colorSplitViolet;
      }
    } else if (slip.category === 'number') {
      payoutMult = cfg.payoutMultipliers.numberExact;
    }
    const potentialPayout = Math.round(netStake * payoutMult * 100) / 100;
    return { totalStake, fee, netStake, payoutMult, splitMult, potentialPayout };
  }, [slip, state, unitAmount, slipMultiplier]);

  const handleConfirmBet = async () => {
    if (placingBetRef.current) return;
    if (!slip || !state || !slipQuote) return;
    unlockGameAudio();
    if (!bettingOpen) {
      setSlipError(t(language, 'game_closed_error'));
      return;
    }
    const minWager = state.ruleset.config.minWager;
    const maxWager = state.ruleset.config.maxWager;
    if (!Number.isFinite(unitAmount) || unitAmount <= 0 || slipQuote.totalStake < minWager || slipQuote.totalStake > maxWager) {
      setSlipError(
        t(language, 'game_min_max', {
          min: formatLocaleNumber(minWager, language),
          max: formatLocaleNumber(maxWager, language),
        })
      );
      return;
    }
    const availBal = wallet ? parseFloat(wallet.availableBalance) : NaN;
    if (Number.isFinite(availBal) && slipQuote.totalStake > availBal) {
      setSlipError('Insufficient available balance for this bet.');
      return;
    }

    placingBetRef.current = true;
    setPlacingBet(true);
    setSlipError(null);
    setBetFeedback(null);
    const idempotencyKey = slipIdempotencyKeyRef.current || createIdempotencyKey('bet');
    slipIdempotencyKeyRef.current = idempotencyKey;

    const showAcceptedConfirmation = (createdAtIso?: string) => {
      slipIdempotencyKeyRef.current = null;
      placingBetRef.current = false;
      setPlacingBet(false);
      setSlip(null);
      setBetConfirmation({
        betAmount: unitAmount,
        selectionLabel: slip.label,
        multiplier: slipMultiplier,
        totalStake: slipQuote.totalStake,
        periodId: state.currentRound.periodId,
        submittedAt: createdAtIso || new Date().toISOString(),
      });
      setBetFeedback({
        type: 'success',
        text: `BET SUCCESSFUL! Your bet has been successfully placed on #${state.currentRound.periodId}.`,
      });
      void Promise.all([refreshAccount(), loadMyBets()]);
    };

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);
    try {
      const res = await apiFetch<{ bet?: { createdAt?: string } }>('/api/game/bet', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          mode,
          periodId: state.currentRound.periodId,
          category: slip.category,
          selection: slip.selection,
          unitAmount,
          multiplier: slipMultiplier,
          idempotencyKey,
        }),
      });
      window.clearTimeout(timeoutId);
      showAcceptedConfirmation(res?.bet?.createdAt);
    } catch (err: any) {
      window.clearTimeout(timeoutId);
      const isNetworkOrTimeout = !err?.status || err?.name === 'AbortError';
      if (isNetworkOrTimeout) {
        try {
          const check = await apiFetch<{ items?: Array<{ idempotencyKey?: string; createdAt?: string }> }>(
            '/api/game/my-bets?mode=3m&status=all&page=1&pageSize=10'
          );
          const matched = (check?.items || []).find((b) => b.idempotencyKey === idempotencyKey);
          if (matched) {
            showAcceptedConfirmation(matched.createdAt);
            return;
          }
        } catch {
          // Fall through to retryable error while preserving the same idempotencyKey
        }
        const timeoutMsg =
          err?.name === 'AbortError'
            ? 'Request timed out. Your bet was not confirmed—please tap Confirm Bet to retry safely.'
            : 'Network error while submitting. Please tap Confirm Bet to retry safely.';
        setSlipError(timeoutMsg);
        setBetFeedback({ type: 'error', text: timeoutMsg });
      } else {
        slipIdempotencyKeyRef.current = createIdempotencyKey('bet');
        const msg = translateError(language, err?.message);
        setSlipError(msg);
        setBetFeedback({ type: 'error', text: msg });
      }
    } finally {
      placingBetRef.current = false;
      setPlacingBet(false);
    }
  };

  const handleRefreshWallet = async () => {
    setRefreshingWallet(true);
    await refreshAccount();
    setTimeout(() => setRefreshingWallet(false), 400);
  };

  const currency = wallet?.currency || state?.ruleset.config.currency || 'USD';

  const chartData = useMemo(() => {
    const counts = historyData?.stats?.numberCounts || {};
    return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({
      num: String(n),
      count: counts[n] || 0,
      fill:
        n === 0 || n === 5
          ? '#8b5cf6'
          : n % 2 === 1
            ? '#16a34a'
            : '#ef4444',
    }));
  }, [historyData]);

  return (
    <div className="space-y-4">

      {/* Main Responsive 2-Column Layout on Desktop, Stacked Mobile-First on Phones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (Mobile Primary Arena) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Wallet Summary Card modeled on Screenshot #3 */}
          <div className="rounded-3xl wingo-gradient-soft p-4 shadow-sm">
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center gap-2">
                  <span className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 font-mono-num tracking-tight" dir="ltr">
                    {user && wallet
                      ? formatCurrency(wallet.availableBalance, currency, language)
                      : formatCurrency(0, currency, language)}
                  </span>
                  {user && (
                    <button
                      type="button"
                      onClick={handleRefreshWallet}
                      aria-label={t(language, 'common_refresh')}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <RefreshCw className={`w-4 h-4 ${refreshingWallet ? 'animate-spin' : ''}`} />
                    </button>
                  )}
                </div>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {t(language, 'game_wallet_balance')}
                  {user && wallet && parseFloat(wallet.reservedBalance) > 0 && (
                    <span>
                      {' '}
                      · {t(language, 'game_reserved')}:{' '}
                      <span dir="ltr">{formatCurrency(wallet.reservedBalance, currency, language)}</span>
                    </span>
                  )}
                </p>

                <div className="grid grid-cols-2 gap-3 w-full mt-4">
                  <button
                    type="button"
                    onClick={() => (user ? onOpenWithdraw() : onRequireLogin())}
                    className="h-11 rounded-full bg-gradient-to-r from-[#FF6B4A] to-[#F04428] text-white font-semibold text-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-all"
                  >
                    {t(language, 'game_withdraw')}
                  </button>
                  <button
                    type="button"
                    onClick={() => (user ? onOpenDeposit() : onRequireLogin())}
                    className="h-11 rounded-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] text-white font-semibold text-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-all"
                  >
                    {t(language, 'game_deposit')}
                  </button>
                </div>
              </div>
            </div>

            {/* Announcement bar */}
            <div className="mt-3 bg-white rounded-full px-3 py-1.5 flex items-center gap-2.5 shadow-sm">
              <Volume2 className="w-4 h-4 text-[#F54E2E] shrink-0" />
              <p className="text-xs text-slate-700 truncate flex-1">{announcement}</p>
              <button
                type="button"
                onClick={() => setShowAnnouncementModal(true)}
                className="px-3 py-1 rounded-full wingo-gradient text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {t(language, 'common_detail')}
              </button>
            </div>
          </div>

          {/* WinGo 3 Minutes Single Active Game + Sound Control */}
          <div className="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-100 grid grid-cols-1">
            {MODES.map((m) => (
              <div
                key={m.id}
                className="min-h-[60px] rounded-xl flex items-center justify-between gap-3 px-4 py-2 wingo-gradient text-white shadow-sm"
              >
                <div className="w-8 shrink-0" aria-hidden="true" />
                <div className="flex items-center justify-center gap-2.5">
                  <span className="w-8 h-8 rounded-full flex items-center justify-center bg-white/20 text-white">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold leading-tight whitespace-nowrap">
                      {t(language, 'brand')}
                    </span>
                    <span className="text-xs font-semibold leading-tight text-white/95">
                      {t(language, m.subtitleKey)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                  title={soundEnabled ? 'Sound On' : 'Sound Off'}
                  className="h-8 px-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center gap-1 text-[11px] font-bold transition-colors shrink-0"
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{soundEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            ))}
          </div>

          {/* Authoritative Countdown & Period Ticket Card */}
          <div className="relative rounded-2xl wingo-gradient text-white p-4 shadow-sm overflow-hidden">
            <div className="grid grid-cols-12 gap-3 items-center">
              <div className="col-span-6 pe-2 border-e border-dashed border-white/35">
                <button
                  type="button"
                  onClick={() => setShowHowToPlay(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/60 text-xs font-semibold hover:bg-white/15 transition-colors mb-2"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{t(language, 'game_how_to_play')}</span>
                </button>
                <div className="text-xs font-semibold text-white/90 mb-2">
                  {t(language, activeModeMeta.labelKey)}
                </div>
                <div className="flex items-center gap-1.5">
                  {(state?.recentResults || []).slice(0, 5).map((r) => (
                    <NumberBall key={r.periodId} num={r.winningNumber} size="xs" />
                  ))}
                </div>
              </div>

              <div className="col-span-6 ps-1 text-end">
                <div className="text-xs font-semibold text-white/90 mb-1.5">
                  {bettingOpen ? t(language, 'game_time_remaining') : t(language, 'game_betting_closed')}
                </div>
                <div className="inline-flex items-center gap-1 font-mono-num" dir="ltr">
                  {[digitM1, digitM2].map((d, idx) => (
                    <span
                      key={`m-${idx}`}
                      className="w-7 h-9 rounded-md bg-white text-slate-900 font-extrabold text-xl flex items-center justify-center shadow-sm"
                    >
                      {d}
                    </span>
                  ))}
                  <span className="font-bold text-lg px-0.5">:</span>
                  {[digitS1, digitS2].map((d, idx) => (
                    <span
                      key={`s-${idx}`}
                      className={`w-7 h-9 rounded-md font-extrabold text-xl flex items-center justify-center shadow-sm ${
                        !bettingOpen ? 'bg-amber-200 text-red-700' : 'bg-white text-slate-900'
                      }`}
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <div className="text-xs font-mono-num font-bold tracking-tight mt-2 text-white/95 truncate" dir="ltr">
                  {state?.currentRound.periodId || t(language, 'game_loading_round')}
                </div>
                {state?.currentRound.nextPeriodId && (
                  <div className="text-[10px] font-mono-num text-white/80 truncate mt-0.5" dir="ltr">
                    Next: {state.currentRound.nextPeriodId}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Smooth Result Reveal Banner on Round Transition */}
          {revealResult && (
            <div className="rounded-2xl bg-slate-900 text-white p-3.5 flex items-center justify-between gap-3 shadow-md transition-all">
              <div className="flex items-center gap-3">
                <NumberBall num={revealResult.winningNumber} size="sm" />
                <div>
                  <div className="text-xs text-amber-300 font-semibold">
                    {t(language, 'game_official_result_drawn')} · <span dir="ltr">#{revealResult.periodId}</span>
                  </div>
                  <div className="text-sm font-bold mt-0.5">
                    {t(language, 'game_number_prefix')} {revealResult.winningNumber} ·{' '}
                    {revealResult.winningNumber === 0
                      ? `${localizeToken('violet')} (${localizeToken('red')} Split)`
                      : revealResult.winningNumber === 5
                        ? `${localizeToken('violet')} (${localizeToken('green')} Split)`
                        : revealResult.winningColors.map((c) => localizeToken(c)).join(' + ')}{' '}
                    · {localizeToken(revealResult.winningSize)} ·{' '}
                    {revealResult.winningNumber % 2 === 1 ? 'Odd' : 'Even'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRevealResult(null)}
                className="p-1.5 text-slate-400 hover:text-white"
                aria-label={t(language, 'common_close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* BET SUCCESSFUL! Confirmation Card */}
          {betConfirmation && (
            <div
              className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 shadow-sm space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-200"
              role="status"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-sm font-extrabold tracking-wide text-emerald-800">
                      BET SUCCESSFUL!
                    </div>
                    <div className="text-xs font-medium text-emerald-700">
                      Your bet has been successfully placed!
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBetConfirmation(null)}
                  aria-label={t(language, 'common_close')}
                  className="p-1 rounded-full text-emerald-700 hover:bg-emerald-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-emerald-200/80 text-xs">
                <div>
                  <span className="text-emerald-700/80 block text-[11px]">Bet Amount</span>
                  <span className="font-bold font-mono-num text-emerald-950" dir="ltr">
                    {formatCurrency(betConfirmation.betAmount, currency, language)}
                  </span>
                </div>
                <div>
                  <span className="text-emerald-700/80 block text-[11px]">Selected Option</span>
                  <span className="font-bold text-emerald-950">{betConfirmation.selectionLabel}</span>
                </div>
                <div>
                  <span className="text-emerald-700/80 block text-[11px]">Stake Multiplier</span>
                  <span className="font-bold font-mono-num text-emerald-950" dir="ltr">
                    X{betConfirmation.multiplier}
                  </span>
                </div>
                <div>
                  <span className="text-emerald-700/80 block text-[11px]">Total Stake</span>
                  <span className="font-bold font-mono-num text-emerald-950" dir="ltr">
                    {formatCurrency(betConfirmation.totalStake, currency, language)}
                  </span>
                </div>
                <div>
                  <span className="text-emerald-700/80 block text-[11px]">Period ID</span>
                  <span className="font-bold font-mono-num text-emerald-950" dir="ltr">
                    {betConfirmation.periodId}
                  </span>
                </div>
                <div>
                  <span className="text-emerald-700/80 block text-[11px]">Submission Time</span>
                  <span className="font-bold font-mono-num text-emerald-950" dir="ltr">
                    {formatLocaleTime(betConfirmation.submittedAt, language)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Feedback banner */}
          {betFeedback && !betConfirmation && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-medium flex items-center justify-between gap-2 border ${
                betFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              <span className="flex items-center gap-2">
                {betFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{betFeedback.text}</span>
              </span>
              <button type="button" onClick={() => setBetFeedback(null)} className="p-1">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* MAIN BETTING PANEL */}
          <div className="relative bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-4">
            {/* Server-enforced Betting Closed overlay */}
            {state && !bettingOpen && (
              <div className="absolute inset-0 z-20 rounded-3xl bg-slate-900/65 backdrop-blur-[2px] flex flex-col items-center justify-center text-white p-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mb-3">
                  <Lock className="w-6 h-6 text-amber-300" />
                </div>
                <div className="text-lg font-display font-bold">{t(language, 'game_betting_closed')}</div>
                <p className="text-xs text-white/85 mt-1">
                  {t(language, 'game_cutoff_desc', {
                    period: state.currentRound.periodId,
                    seconds: remainingSec,
                  })}
                </p>
              </div>
            )}

            {/* A. Color Betting Buttons */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                disabled={!bettingOpen}
                onClick={() =>
                  openBetSlip({
                    category: 'color',
                    selection: 'green',
                    label: `${t(language, 'game_col_color')}: ${t(language, 'game_color_green')}`,
                    accentClass: 'bg-emerald-600',
                  })
                }
                className="min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50"
              >
                {t(language, 'game_color_green')}
              </button>
              <button
                type="button"
                disabled={!bettingOpen}
                onClick={() =>
                  openBetSlip({
                    category: 'color',
                    selection: 'violet',
                    label: `${t(language, 'game_col_color')}: ${t(language, 'game_color_violet')}`,
                    accentClass: 'bg-violet-600',
                  })
                }
                className="min-h-[48px] rounded-xl bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50"
              >
                {t(language, 'game_color_violet')}
              </button>
              <button
                type="button"
                disabled={!bettingOpen}
                onClick={() =>
                  openBetSlip({
                    category: 'color',
                    selection: 'red',
                    label: `${t(language, 'game_col_color')}: ${t(language, 'game_color_red')}`,
                    accentClass: 'bg-red-500',
                  })
                }
                className="min-h-[48px] rounded-xl bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50"
              >
                {t(language, 'game_color_red')}
              </button>
            </div>

            {/* B. Number Betting Grid 0-9 */}
            <div className="bg-slate-50 rounded-2xl p-3 grid grid-cols-5 gap-y-3 gap-x-1 place-items-center">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <NumberBall
                  key={num}
                  num={num}
                  size="md"
                  disabled={!bettingOpen}
                  onClick={() =>
                    openBetSlip({
                      category: 'number',
                      selection: String(num),
                      label: `${t(language, 'game_number_prefix')} ${num}`,
                      accentClass:
                        num === 0 || num === 5
                          ? 'bg-violet-600'
                          : num % 2 === 1
                            ? 'bg-emerald-600'
                            : 'bg-red-500',
                    })
                  }
                />
              ))}
            </div>

            {/* Stake Multiplier Selector Strip (explicitly separated from payout odds) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 px-0.5">
                <span className="truncate">{t(language, 'game_stake_multiplier_label')}</span>
                <span className="font-mono-num shrink-0">
                  {t(language, 'game_default_unit')}: <span dir="ltr">{formatCurrency(unitAmount, currency, language)}</span>
                </span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  disabled={!bettingOpen}
                  onClick={handleRandomPick}
                  className="min-h-[40px] px-3 rounded-lg border border-[#F54E2E] text-[#F54E2E] text-xs font-semibold inline-flex items-center gap-1 hover:bg-orange-50 whitespace-nowrap shrink-0"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{t(language, 'game_random')}</span>
                </button>
                {[1, 5, 10, 20, 50, 100].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setQuickMultiplier(mult)}
                    dir="ltr"
                    className={`min-h-[40px] flex-1 min-w-[44px] px-2 rounded-lg text-xs font-bold font-mono-num transition-colors whitespace-nowrap ${
                      quickMultiplier === mult
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    X{mult}
                  </button>
                ))}
              </div>
            </div>

            {/* C. Big / Small Split Button Bar */}
            <div className="grid grid-cols-2 rounded-full overflow-hidden shadow-sm">
              <button
                type="button"
                disabled={!bettingOpen}
                onClick={() =>
                  openBetSlip({
                    category: 'size',
                    selection: 'big',
                    label: `${t(language, 'game_size_big')} (5–9)`,
                    accentClass: 'bg-amber-500',
                  })
                }
                className="min-h-[48px] bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-95 text-white font-bold text-sm transition-opacity disabled:opacity-50"
              >
                {t(language, 'game_size_big')} (5–9)
              </button>
              <button
                type="button"
                disabled={!bettingOpen}
                onClick={() =>
                  openBetSlip({
                    category: 'size',
                    selection: 'small',
                    label: `${t(language, 'game_size_small')} (0–4)`,
                    accentClass: 'bg-blue-500',
                  })
                }
                className="min-h-[48px] bg-gradient-to-r from-blue-500 to-indigo-500 hover:opacity-95 text-white font-bold text-sm transition-opacity disabled:opacity-50"
              >
                {t(language, 'game_size_small')} (0–4)
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (History, My Bets & Trend Chart — expands smoothly on desktop!) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Segmented Tab Controls */}
          <div className="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-100 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setBottomTab('history')}
              className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                bottomTab === 'history'
                  ? 'wingo-gradient text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <History className="w-4 h-4 shrink-0" />
              <span>{t(language, 'game_tab_history')}</span>
            </button>
            <button
              type="button"
              onClick={() => setBottomTab('my-bets')}
              className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                bottomTab === 'my-bets'
                  ? 'wingo-gradient text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Ticket className="w-4 h-4 shrink-0" />
              <span>{t(language, 'game_tab_my_bets')}</span>
            </button>
            <button
              type="button"
              onClick={() => setBottomTab('chart')}
              className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                bottomTab === 'chart'
                  ? 'wingo-gradient text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>{t(language, 'game_tab_chart')}</span>
            </button>
          </div>

          {/* TAB 1: Official Game Result History */}
          {bottomTab === 'history' && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => {
                      setHistorySearch(e.target.value);
                      setHistoryPage(1);
                    }}
                    placeholder={t(language, 'game_search_period')}
                    className="w-full h-10 ps-9 pe-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <input
                  type="date"
                  value={historyDateFrom}
                  onChange={(e) => {
                    setHistoryDateFrom(e.target.value);
                    setHistoryPage(1);
                  }}
                  aria-label={t(language, 'common_search')}
                  className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="bg-[#F54E2E] text-white text-xs font-semibold">
                      <th className="py-3 px-4 text-start">{t(language, 'game_col_period')}</th>
                      <th className="py-3 px-3 text-center">{t(language, 'game_col_number')}</th>
                      <th className="py-3 px-3 text-center">{t(language, 'game_col_big_small')}</th>
                      <th className="py-3 px-3 text-start">{t(language, 'game_col_color')}</th>
                      <th className="py-3 px-4 text-end">{t(language, 'game_col_audit')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {(historyData?.items || []).map((row: any) => (
                      <tr key={row.periodId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono-num font-semibold text-slate-800">
                          <div dir="ltr">{row.periodId}</div>
                          <div className="text-[11px] font-normal text-slate-400">
                            {formatLocaleTime(row.endsAt, language)}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <NumberBall num={row.winningNumber} size="xs" />
                        </td>
                        <td className="py-3 px-3 text-center font-semibold text-slate-700">
                          {localizeToken(row.winningSize)}
                        </td>
                        <td className="py-3 px-3">
                          <ColorDots colors={row.winningColors || []} />
                        </td>
                        <td className="py-3 px-4 text-end">
                          <button
                            type="button"
                            onClick={() => setSelectedRoundProof(row)}
                            className="text-[#F54E2E] font-semibold hover:underline"
                          >
                            {t(language, 'common_verify')}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {(!historyData?.items || historyData.items.length === 0) && (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-slate-400">
                          {t(language, 'game_no_results')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="p-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <button
                  type="button"
                  disabled={historyPage <= 1}
                  onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                  className="min-h-[38px] px-3 rounded-lg border border-slate-200 inline-flex items-center gap-1 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-180" /> {t(language, 'common_prev')}
                </button>
                <span className="font-mono-num">
                  {t(language, 'common_page_of', {
                    page: formatLocaleNumber(historyPage, language),
                    total: formatLocaleNumber(Math.max(1, Math.ceil((historyData?.total || 0) / 10)), language),
                  })}
                </span>
                <button
                  type="button"
                  disabled={historyPage >= Math.ceil((historyData?.total || 0) / 10)}
                  onClick={() => setHistoryPage((p) => p + 1)}
                  className="min-h-[38px] px-3 rounded-lg border border-slate-200 inline-flex items-center gap-1 disabled:opacity-40 hover:bg-slate-50"
                >
                  {t(language, 'common_next')} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: My Betting History */}
          {bottomTab === 'my-bets' && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              {!user ? (
                <div className="p-10 text-center space-y-3">
                  <p className="text-sm text-slate-600">{t(language, 'game_signin_my_bets')}</p>
                  <button
                    type="button"
                    onClick={onRequireLogin}
                    className="px-5 h-11 rounded-full wingo-gradient text-white text-sm font-semibold"
                  >
                    {t(language, 'auth_signin_or_register')}
                  </button>
                </div>
              ) : (
                <>
                  <div className="p-3.5 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto">
                    {['all', 'pending', 'won', 'lost', 'refunded'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setMyBetsStatus(st);
                          setMyBetsPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          myBetsStatus === st
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st === 'all' ? t(language, 'common_all') : translateStatus(language, st)}
                      </button>
                    ))}
                  </div>

                  <div className="divide-y divide-slate-100">
                    {(myBetsData?.items || []).map((bet: any) => {
                      const net = parseFloat(bet.netWinLoss || '0');
                      const badgeLabel = /^\d$/.test(String(bet.selection))
                        ? String(bet.selection)
                        : localizeToken(String(bet.selection)).slice(0, 3);
                      return (
                        <button
                          key={bet.ticketId}
                          type="button"
                          onClick={() => setSelectedTicket(bet)}
                          className="w-full text-start p-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-xs uppercase shrink-0 ${
                                bet.selection === 'green'
                                  ? 'bg-emerald-600'
                                  : bet.selection === 'violet'
                                    ? 'bg-violet-600'
                                    : bet.selection === 'red'
                                      ? 'bg-red-500'
                                      : bet.selection === 'big'
                                        ? 'bg-amber-500'
                                        : bet.selection === 'small'
                                          ? 'bg-blue-500'
                                          : 'bg-slate-800'
                              }`}
                            >
                              {badgeLabel}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-mono-num font-bold text-slate-900 truncate" dir="ltr">
                                #{bet.periodId} · {bet.mode.toUpperCase()}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                <span dir="ltr">{bet.ticketId}</span> · {t(language, 'game_stake_label')}{' '}
                                <span dir="ltr">{formatCurrency(bet.totalStake, currency, language)}</span> (X
                                {bet.multiplier})
                              </div>
                            </div>
                          </div>

                          <div className="text-end shrink-0">
                            <div
                              className={`text-xs font-bold uppercase ${
                                bet.status === 'won'
                                  ? 'text-emerald-600'
                                  : bet.status === 'lost'
                                    ? 'text-red-500'
                                    : 'text-amber-600'
                              }`}
                            >
                              {translateStatus(language, bet.status)}
                            </div>
                            <div className="text-xs font-mono-num font-semibold text-slate-800 mt-0.5" dir="ltr">
                              {bet.status === 'pending'
                                ? `${t(language, 'game_est_payout')} ${formatCurrency(bet.potentialPayout, currency, language)}`
                                : `${net >= 0 ? '+' : ''}${formatCurrency(net, currency, language)}`}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                    {(!myBetsData?.items || myBetsData.items.length === 0) && (
                      <div className="p-10 text-center text-xs text-slate-400">
                        {t(language, 'game_no_bets', { mode: t(language, activeModeMeta.subtitleKey) })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: Statistical Trend Chart */}
          {bottomTab === 'chart' && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5 space-y-5">
              <div>
                <h3 className="text-sm font-display font-bold text-slate-900">
                  {t(language, 'game_chart_title', {
                    count: formatLocaleNumber(historyData?.stats?.sampleSize || 0, language),
                  })}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t(language, 'game_chart_subtitle', { mode: t(language, activeModeMeta.subtitleKey) })}
                </p>
              </div>

              <div className="h-56 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <XAxis dataKey="num" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: '1px solid #e2e8f0',
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry) => (
                        <Cell key={entry.num} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-100 text-center">
                <div>
                  <div className="text-xs text-slate-500">{t(language, 'game_color_green')}</div>
                  <div className="text-lg font-mono-num font-bold text-emerald-600">
                    {formatLocaleNumber(historyData?.stats?.colors?.green ?? 0, language)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t(language, 'game_color_red')}</div>
                  <div className="text-lg font-mono-num font-bold text-red-500">
                    {formatLocaleNumber(historyData?.stats?.colors?.red ?? 0, language)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t(language, 'game_color_violet')}</div>
                  <div className="text-lg font-mono-num font-bold text-violet-600">
                    {formatLocaleNumber(historyData?.stats?.colors?.violet ?? 0, language)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t(language, 'game_size_big')} (5–9)</div>
                  <div className="text-lg font-mono-num font-bold text-amber-600">
                    {formatLocaleNumber(historyData?.stats?.sizes?.big ?? 0, language)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">{t(language, 'game_size_small')} (0–4)</div>
                  <div className="text-lg font-mono-num font-bold text-blue-600">
                    {formatLocaleNumber(historyData?.stats?.sizes?.small ?? 0, language)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BET SLIP BOTTOM SHEET / MODAL */}
      {slip && slipQuote && state && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => {
            if (!placingBet) setSlip(null);
          }}
        >
          <div
            className="bg-white w-full sm:max-w-md max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`${slip.accentClass} text-white px-5 py-4 text-center relative shrink-0`}>
              <div className="text-xs font-semibold text-white/90">
                {t(language, activeModeMeta.labelKey)} · <span dir="ltr">#{state.currentRound.periodId}</span>
              </div>
              <div className="text-lg font-display font-bold mt-0.5">
                {t(language, 'game_select_label', { selection: slip.label })}
              </div>
              <button
                type="button"
                disabled={placingBet}
                onClick={() => setSlip(null)}
                className="absolute end-3 top-3 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-50"
                aria-label={t(language, 'common_close')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto overscroll-contain">
              {slipError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{slipError}</span>
                </div>
              )}

              {/* Unit Amount Controls */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                  <span>{t(language, 'game_unit_amount')}</span>
                  <span className="text-slate-400 font-normal">
                    {t(language, 'game_min_max', {
                      min: formatLocaleNumber(state.ruleset.config.minWager, language),
                      max: formatLocaleNumber(state.ruleset.config.maxWager, language),
                    })}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 mb-2.5">
                  {(state.ruleset.config.unitPresets?.length ? state.ruleset.config.unitPresets : [1, 10, 100, 1000]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setSlipError(null);
                        setUnitAmount(preset);
                        setManualUnitText(String(preset));
                      }}
                      className={`min-h-[44px] rounded-xl font-mono-num text-xs font-bold transition-colors ${
                        unitAmount === preset
                          ? 'bg-[#F54E2E] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {formatLocaleNumber(preset, language)}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  step="1"
                  value={manualUnitText}
                  onChange={(e) => {
                    setSlipError(null);
                    setManualUnitText(e.target.value);
                    const n = parseFloat(e.target.value);
                    if (Number.isFinite(n) && n > 0) setUnitAmount(n);
                  }}
                  placeholder={t(language, 'game_manual_unit_placeholder')}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono-num text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Stake Multiplier Controls */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                  <span>{t(language, 'game_stake_multiplier')}</span>
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <button
                      type="button"
                      onClick={() => {
                        setSlipError(null);
                        setSlipMultiplier((m) => Math.max(1, m - 1));
                      }}
                      className="w-9 h-9 rounded-lg bg-slate-100 font-bold text-slate-700 hover:bg-slate-200"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-mono-num font-bold text-sm">
                      X{slipMultiplier}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSlipError(null);
                        setSlipMultiplier((m) => Math.min(1000, m + 1));
                      }}
                      className="w-9 h-9 rounded-lg bg-slate-100 font-bold text-slate-700 hover:bg-slate-200"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5" dir="ltr">
                  {[1, 5, 10, 20, 50, 100].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setSlipError(null);
                        setSlipMultiplier(m);
                      }}
                      className={`min-h-[42px] rounded-lg font-mono-num text-xs font-bold transition-colors ${
                        slipMultiplier === m
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      X{m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transparent Breakdown: Unit, Multiplier, Total Stake, Fee, Net Stake, Odds, Potential Payout */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>{t(language, 'game_unit_amount')}</span>
                  <span className="font-mono-num font-semibold text-slate-800" dir="ltr">
                    {formatCurrency(unitAmount, currency, language)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t(language, 'game_stake_multiplier')}</span>
                  <span className="font-mono-num font-semibold text-slate-800" dir="ltr">
                    X{slipMultiplier}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t(language, 'game_total_stake')}</span>
                  <span className="font-mono-num font-bold text-slate-900" dir="ltr">
                    {formatCurrency(slipQuote.totalStake, currency, language)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{t(language, 'game_platform_fee', { fee: state.ruleset.config.feePercent })}</span>
                  <span className="font-mono-num" dir="ltr">
                    -{formatCurrency(slipQuote.fee, currency, language)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Net Stake</span>
                  <span className="font-mono-num font-semibold text-slate-800" dir="ltr">
                    {formatCurrency(slipQuote.netStake, currency, language)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t(language, 'game_configured_odds', { version: state.ruleset.version })}</span>
                  <span className="font-mono-num font-bold text-slate-900">
                    {slipQuote.payoutMult}x
                    {slipQuote.splitMult
                      ? ` ${t(language, 'game_violet_split_note', { mult: slipQuote.splitMult })}`
                      : ''}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sm font-bold">
                  <span className="text-slate-900">{t(language, 'game_potential_payout')}</span>
                  <span className="font-mono-num text-emerald-600" dir="ltr">
                    {formatCurrency(slipQuote.potentialPayout, currency, language)}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-4 sm:px-5 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-slate-100 bg-white grid grid-cols-5 gap-2.5 shrink-0">
              <button
                type="button"
                disabled={placingBet}
                onClick={() => setSlip(null)}
                className="col-span-2 h-12 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm hover:bg-slate-200 disabled:opacity-50"
              >
                {t(language, 'common_cancel')}
              </button>
              <button
                type="button"
                disabled={placingBet || !bettingOpen}
                onClick={handleConfirmBet}
                className="col-span-3 h-12 rounded-xl wingo-gradient text-white font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {placingBet ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t(language, 'game_submitting_bet')}</span>
                  </>
                ) : (
                  <span>
                    {t(language, 'game_confirm_bet')} ({formatCurrency(slipQuote.totalStake, currency, language)})
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HOW TO PLAY & RULESET MODAL */}
      {showHowToPlay && state && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="WINGO777 — HOW TO PLAY"
          onClick={() => setShowHowToPlay(false)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl max-h-[88dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="wingo-gradient text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 shrink-0" />
                <h3 className="font-display font-bold text-sm sm:text-base tracking-wide">
                  WINGO777 — HOW TO PLAY
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHowToPlay(false)}
                aria-label={t(language, 'common_close')}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full hover:bg-white/15 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto overscroll-contain space-y-3.5 text-xs text-slate-600 leading-relaxed">
              {/* Introduction */}
              <p className="text-slate-700 font-medium">
                Welcome to Wingo777 WinGo 3 Minutes. Follow these simple instructions to understand how the game works.
              </p>

              {/* How to Play Steps */}
              <div className="rounded-2xl bg-orange-50/70 border border-orange-200/80 p-3.5 space-y-1.5">
                <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  How to Play
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-700">
                  <li>Select your betting option.</li>
                  <li>Choose Green, Violet, Red, a number, Big or Small.</li>
                  <li>Select your betting amount.</li>
                  <li>Choose your stake multiplier.</li>
                  <li>Check your total stake, platform fee and potential payout.</li>
                  <li>Click Confirm Bet to submit your bet.</li>
                  <li>Wait for the current 3-minute round to finish.</li>
                  <li>Check the official result and your betting history.</li>
                </ol>
              </div>

              {/* Game Information */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Game Information
                </div>
                <ul className="space-y-1 text-slate-700">
                  <li>• <span className="font-semibold">Game:</span> WinGo 3 Minutes only.</li>
                  <li>• <span className="font-semibold">Round duration:</span> 3 minutes.</li>
                  <li>• <span className="font-semibold">Period ID:</span> Generated and controlled by the backend.</li>
                  <li>• <span className="font-semibold">Results:</span> Official server-controlled results.</li>
                  <li>• <span className="font-semibold">Betting deadline:</span> Bets must be accepted before the round closes.</li>
                </ul>
              </div>

              {/* Color and Number Guide + Big / Small */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                  <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                    Color and Number Guide
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                    <span><span className="font-semibold text-slate-800">Green:</span> 1, 3, 7, 9</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                    <span><span className="font-semibold text-slate-800">Red:</span> 2, 4, 6, 8</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-violet-500 shrink-0" />
                    <span><span className="font-semibold text-slate-800">Violet:</span> 0, 5</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                  <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                    Big / Small
                  </div>
                  <div><span className="font-semibold text-slate-800">Big:</span> 5–9</div>
                  <div><span className="font-semibold text-slate-800">Small:</span> 0–4</div>
                  <p className="text-[11px] text-slate-500 pt-0.5">
                    Applicable color, number and Big/Small outcomes follow the existing official game rules.
                  </p>
                </div>
              </div>

              {/* Payout Information (from backend ruleset) */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Payout Information ({state.ruleset.version})
                </div>
                <div>
                  • {t(language, 'game_color_green')} (1, 3, 7, 9): {state.ruleset.config.payoutMultipliers.colorStandard}x{' '}
                  {t(language, 'game_violet_split_note', {
                    mult: state.ruleset.config.payoutMultipliers.colorSplitViolet,
                  })}
                </div>
                <div>
                  • {t(language, 'game_color_red')} (2, 4, 6, 8): {state.ruleset.config.payoutMultipliers.colorStandard}x{' '}
                  {t(language, 'game_violet_split_note', {
                    mult: state.ruleset.config.payoutMultipliers.colorSplitViolet,
                  })}
                </div>
                <div>
                  • {t(language, 'game_color_violet')} (0, 5): {state.ruleset.config.payoutMultipliers.violet}x
                </div>
                <div>
                  • {t(language, 'game_col_number')} (0–9): {state.ruleset.config.payoutMultipliers.numberExact}x
                </div>
                <div>
                  • {t(language, 'game_size_big')} (5–9) / {t(language, 'game_size_small')} (0–4):{' '}
                  {state.ruleset.config.payoutMultipliers.bigSmall}x
                </div>
                <div>
                  • {t(language, 'game_platform_fee', { fee: state.ruleset.config.feePercent })} ·{' '}
                  {t(language, 'game_min_max', {
                    min: formatLocaleNumber(state.ruleset.config.minWager, language),
                    max: formatLocaleNumber(state.ruleset.config.maxWager, language),
                  })}
                </div>
              </div>

              {/* Important Notice */}
              <div className="rounded-2xl bg-amber-50 border border-amber-200/80 p-3 text-amber-900 text-[11px] font-medium">
                <span className="font-bold">Important Notice: </span>
                Every round is controlled by the server. Players should check their selected betting option, amount and potential payout before confirming.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TICKET DETAIL MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-slate-900">{t(language, 'game_ticket_details')}</h3>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                aria-label={t(language, 'common_close')}
                className="p-1 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'game_ticket_id')}</span>
                <span className="font-mono-num font-bold" dir="ltr">
                  {selectedTicket.ticketId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'game_period_mode')}</span>
                <span className="font-mono-num" dir="ltr">
                  {selectedTicket.periodId} ({selectedTicket.mode})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'game_selection')}</span>
                <span className="font-bold">{localizeToken(String(selectedTicket.selection))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'game_total_stake')}</span>
                <span className="font-mono-num" dir="ltr">
                  {formatCurrency(selectedTicket.totalStake, currency, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'game_net_stake_fee')}</span>
                <span className="font-mono-num" dir="ltr">
                  {formatCurrency(selectedTicket.netStake, currency, language)} /{' '}
                  {formatCurrency(selectedTicket.feeAmount, currency, language)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'common_status')}</span>
                <span className="font-bold uppercase">{translateStatus(language, selectedTicket.status)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'game_actual_payout')}</span>
                <span className="font-mono-num font-bold text-emerald-600" dir="ltr">
                  {formatCurrency(selectedTicket.actualPayout, currency, language)}
                </span>
              </div>
              {selectedTicket.roundOutcome && (
                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                  <span className="text-slate-500">{t(language, 'game_official_outcome')}</span>
                  <span className="inline-flex items-center gap-2 font-bold">
                    <NumberBall num={selectedTicket.roundOutcome.winningNumber} size="xs" />
                    {localizeToken(selectedTicket.roundOutcome.winningSize)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAIRNESS AUDIT PROOF MODAL */}
      {selectedRoundProof && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-display font-bold text-slate-900">{t(language, 'game_audit_proof_title')}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRoundProof(null)}
                aria-label={t(language, 'common_close')}
                className="p-1 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'game_col_period')}</span>
                <span className="font-mono-num font-bold" dir="ltr">
                  {selectedRoundProof.periodId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t(language, 'game_ruleset_version')}</span>
                <span className="font-mono-num" dir="ltr">
                  {selectedRoundProof.rulesetVersion}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{t(language, 'game_col_number')}</span>
                <NumberBall num={selectedRoundProof.winningNumber} size="xs" />
              </div>
              <div>
                <div className="text-slate-500 mb-1">{t(language, 'game_committed_hash')}</div>
                <div
                  dir="ltr"
                  className="p-2 rounded-lg bg-slate-50 font-mono-num text-[11px] break-all text-slate-700 border border-slate-200"
                >
                  {selectedRoundProof.serverSeedHash}
                </div>
              </div>
              {selectedRoundProof.serverSeedReveal && (
                <div>
                  <div className="text-slate-500 mb-1">{t(language, 'game_revealed_seed')}</div>
                  <div
                    dir="ltr"
                    className="p-2 rounded-lg bg-slate-50 font-mono-num text-[11px] break-all text-slate-700 border border-slate-200"
                  >
                    {selectedRoundProof.serverSeedReveal}
                  </div>
                </div>
              )}
              <p className="text-[11px] text-slate-500 font-mono-num" dir="ltr">
                SHA256(seed) == Hash · HMAC-SHA256(seed, &quot;wingo:{selectedRoundProof.periodId}&quot;) mod 10 =={' '}
                {selectedRoundProof.winningNumber}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ANNOUNCEMENT MODAL */}
      {showAnnouncementModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F54E2E]" /> {t(language, 'game_platform_notice')}
              </h3>
              <button
                type="button"
                onClick={() => setShowAnnouncementModal(false)}
                aria-label={t(language, 'common_close')}
                className="p-1"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{announcement}</p>
          </div>
        </div>
      )}

      {/* AUTOMATIC SETTLED BET WIN / LOSS POPUP */}
      <BetResultPopupModal
        data={settledPopup}
        currency={wallet?.currency}
        language={language}
        localizeToken={localizeToken}
        onClose={() => setSettledPopup(null)}
      />
    </div>
  );
}
