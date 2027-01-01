import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Crown, X } from 'lucide-react';
import { formatCurrency } from '../lib/api';
import type { AppLanguage } from '../lib/i18n';

export interface SettledBetPopupItem {
  id: number;
  category: string;
  selection: string;
  totalStake: number;
  feeAmount: number;
  netStake: number;
  actualPayout: number;
  netWinLoss: number;
  status: string;
}

export interface SettledRoundPopupData {
  periodId: string;
  totalStake: number;
  feeAmount: number;
  netStake: number;
  actualPayout: number;
  netWinLoss: number;
  isWin: boolean;
  winningNumber: number;
  winningColors: string[];
  winningSize: string;
  bets: SettledBetPopupItem[];
}

interface BetResultPopupModalProps {
  data: SettledRoundPopupData | null;
  currency?: string;
  language: AppLanguage;
  localizeToken: (token: string) => string;
  onClose: () => void;
}

const AUTO_CLOSE_SECONDS = 5;

function colorBadgeClass(color: string): string {
  const lower = color.toLowerCase();
  if (lower === 'green') return 'bg-emerald-500 text-white';
  if (lower === 'violet') return 'bg-violet-500 text-white';
  return 'bg-rose-500 text-white';
}

function numberBallClass(num: number): string {
  if (num === 0) return 'bg-gradient-to-br from-violet-600 to-rose-500 text-white';
  if (num === 5) return 'bg-gradient-to-br from-violet-600 to-emerald-500 text-white';
  return num % 2 === 1 ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white';
}

function resolveOfficialColorSummary(
  winningNumber: number,
  winningColors: string[],
  localizeToken: (token: string) => string
): { primaryColor: string; splitColor: string | null } {
  if (winningNumber === 0) {
    return { primaryColor: 'violet', splitColor: 'red' };
  }
  if (winningNumber === 5) {
    return { primaryColor: 'violet', splitColor: 'green' };
  }
  if (winningNumber % 2 === 1) {
    return { primaryColor: 'green', splitColor: null };
  }
  if (winningNumber % 2 === 0) {
    return { primaryColor: 'red', splitColor: null };
  }
  const fallback = (winningColors[0] || 'green').toLowerCase();
  void localizeToken;
  return { primaryColor: fallback, splitColor: null };
}

function formatSelectionPill(
  bet: SettledBetPopupItem,
  localizeToken: (token: string) => string
): { label: string; badgeClass: string } {
  const sel = bet.selection.toLowerCase();
  if (bet.category === 'color') {
    return {
      label: localizeToken(sel),
      badgeClass: colorBadgeClass(sel),
    };
  }
  if (bet.category === 'number') {
    return {
      label: `#${bet.selection}`,
      badgeClass: 'bg-slate-800 text-white',
    };
  }
  return {
    label: localizeToken(sel),
    badgeClass: 'bg-amber-500 text-white',
  };
}

export function BetResultPopupModal({
  data,
  currency,
  language,
  localizeToken,
  onClose,
}: BetResultPopupModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(AUTO_CLOSE_SECONDS);

  useEffect(() => {
    if (!data) return;
    setSecondsLeft(AUTO_CLOSE_SECONDS);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [data, onClose]);

  if (!data || typeof document === 'undefined') return null;

  const isWin = data.isWin;
  const formattedOriginalBet = formatCurrency(data.totalStake, currency, language);
  const formattedFee = formatCurrency(data.feeAmount, currency, language);
  const formattedNetStake = formatCurrency(data.netStake, currency, language);
  const formattedTotalReturn = formatCurrency(isWin ? data.actualPayout : 0, currency, language);
  const formattedNetProfit = isWin
    ? `${data.netWinLoss >= 0 ? '+' : '-'}${formatCurrency(Math.abs(data.netWinLoss), currency, language)}`
    : formatCurrency(0, currency, language);
  const formattedActualLoss = `-${formatCurrency(Math.abs(data.netWinLoss), currency, language)}`;

  const { primaryColor, splitColor } = resolveOfficialColorSummary(
    data.winningNumber,
    data.winningColors,
    localizeToken
  );

  // Deduplicated player color/selection pills
  const uniqueSelections = Array.from(
    new Map(
      data.bets.map((b) => [`${b.category}:${b.selection.toLowerCase()}`, formatSelectionPill(b, localizeToken)])
    ).values()
  );

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isWin ? 'Congratulations! You won' : 'Better Luck Next Time! You lost'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] flex flex-col items-center animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Emblem + Ribbon Header */}
        <div className="relative z-10 -mb-7 flex flex-col items-center">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center border-4 shadow-lg ${
              isWin
                ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border-amber-100 text-emerald-900'
                : 'bg-gradient-to-b from-amber-300 via-orange-400 to-rose-500 border-orange-100 text-white'
            }`}
          >
            <Crown className="w-8 h-8 drop-shadow-xs" />
          </div>
          <div className="-mt-2 px-4 py-0.5 rounded-full bg-gradient-to-r from-[#FF7826] via-[#F04420] to-[#D91C16] border border-amber-200 text-white text-[11px] font-extrabold tracking-wider uppercase shadow-md">
            WinGo777
          </div>
        </div>

        {/* Main Result Card */}
        <div
          className={`w-full rounded-3xl pt-10 pb-4 px-4 shadow-2xl border ${
            isWin
              ? 'bg-gradient-to-b from-emerald-500 via-emerald-600 to-teal-700 border-emerald-300/60 text-white'
              : 'bg-gradient-to-b from-[#FF5500] via-[#EF190D] to-[#991B1B] border-rose-300/50 text-white'
          }`}
        >
          {/* Win / Loss Heading */}
          <div className="text-center mb-2.5">
            <h2 className="text-2xl font-extrabold tracking-tight drop-shadow-xs">
              {isWin ? 'Congratulations!' : 'Better Luck Next Time!'}
            </h2>
            <div className="mt-1 inline-flex items-center px-3 py-0.5 rounded-full bg-white/20 text-[11px] font-extrabold tracking-widest uppercase">
              {isWin ? 'YOU WON' : 'YOU LOST'}
            </div>
          </div>

          {/* Official Result Header Pills */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap mb-3 text-xs">
            <span className="text-white/90 font-semibold mr-1">Official Result:</span>
            <span
              className={`px-2 py-0.5 rounded-md font-bold text-[11px] shadow-xs ${colorBadgeClass(primaryColor)}`}
            >
              {localizeToken(primaryColor)}
            </span>
            {splitColor && (
              <span className="px-2 py-0.5 rounded-md font-bold text-[11px] bg-white/20 text-white shadow-xs">
                {localizeToken(splitColor)} Split
              </span>
            )}
            <span
              className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-extrabold text-xs shadow-xs ${numberBallClass(
                data.winningNumber
              )}`}
            >
              {data.winningNumber}
            </span>
            <span className="px-2 py-0.5 rounded-md font-bold text-[11px] bg-white/25 text-white shadow-xs">
              {localizeToken(data.winningSize)}
            </span>
          </div>

          {/* Ticket Slot */}
          <div className="h-2.5 mx-1 rounded-full bg-black/25 shadow-inner" />

          {/* White Ticket Slip */}
          <div className="-mt-1.5 mx-2 bg-white rounded-b-2xl rounded-t-sm px-4 py-3.5 text-slate-800 shadow-lg text-center max-h-[55dvh] overflow-y-auto">
            <div
              className={`text-[11px] font-bold uppercase tracking-wider ${
                isWin ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {isWin ? 'Total Return' : 'Actual Loss'}
            </div>
            <div
              className={`mt-0.5 text-3xl font-extrabold font-mono-num tracking-tight ${
                isWin ? 'text-emerald-600' : 'text-rose-600'
              }`}
              dir="ltr"
            >
              {isWin ? formattedTotalReturn : formattedActualLoss}
            </div>

            {/* PLAYER BET SECTION */}
            <div className="mt-3 pt-2.5 border-t border-dashed border-slate-200 space-y-1.5 text-xs text-slate-600 text-left">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Player Bet
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-500">Color Bet</span>
                <div className="flex items-center gap-1 flex-wrap justify-end">
                  {uniqueSelections.map((sel, idx) => (
                    <span
                      key={`${sel.label}-${idx}`}
                      className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${sel.badgeClass}`}
                    >
                      {sel.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-500">Original Bet</span>
                <span className="font-bold font-mono-num text-slate-800" dir="ltr">
                  {formattedOriginalBet}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-500">Platform Fee</span>
                <span className="font-semibold font-mono-num text-slate-700" dir="ltr">
                  {formattedFee}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-500">Net Stake</span>
                <span className="font-bold font-mono-num text-slate-800" dir="ltr">
                  {formattedNetStake}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-500">Net Profit</span>
                <span
                  className={`font-bold font-mono-num ${
                    isWin ? 'text-emerald-600' : 'text-slate-700'
                  }`}
                  dir="ltr"
                >
                  {formattedNetProfit}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-500">Total Return</span>
                <span
                  className={`font-extrabold font-mono-num ${
                    isWin ? 'text-emerald-600' : 'text-slate-700'
                  }`}
                  dir="ltr"
                >
                  {formattedTotalReturn}
                </span>
              </div>
              {!isWin && (
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-500">Actual Loss</span>
                  <span className="font-extrabold font-mono-num text-rose-600" dir="ltr">
                    {formattedActualLoss}
                  </span>
                </div>
              )}

              {/* OFFICIAL RESULT SECTION */}
              <div className="pt-2 mt-1.5 border-t border-slate-100 space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Official Result
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-500">Winning Number</span>
                  <span className="font-extrabold font-mono-num text-slate-900" dir="ltr">
                    {data.winningNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-500">Winning Color</span>
                  <span className="font-bold text-slate-800">
                    {localizeToken(primaryColor)}
                    {splitColor ? ` (${localizeToken(splitColor)} Split)` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-500">Big / Small</span>
                  <span className="font-bold text-slate-800">{localizeToken(data.winningSize)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-500">Game</span>
                  <span className="font-bold text-slate-800">WinGo 3 Minutes</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-500">Period ID</span>
                  <span className="font-bold font-mono-num text-slate-800" dir="ltr">
                    {data.periodId}
                  </span>
                </div>
              </div>
            </div>

            {data.bets.length > 1 && (
              <div className="mt-2.5 pt-2 border-t border-slate-100 max-h-24 overflow-y-auto space-y-1 text-[11px]">
                {data.bets.map((b) => {
                  const bWin = b.netWinLoss >= 0;
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-50 gap-2"
                    >
                      <span className="font-semibold text-slate-700 capitalize truncate">
                        {b.category}: {localizeToken(b.selection)} ({formatCurrency(b.totalStake, currency, language)})
                      </span>
                      <span
                        className={`font-bold font-mono-num shrink-0 ${
                          bWin ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                        dir="ltr"
                      >
                        {bWin
                          ? `+${formatCurrency(b.actualPayout, currency, language)}`
                          : `-${formatCurrency(Math.abs(b.netWinLoss), currency, language)}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Auto-close countdown */}
          <div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-white/95">
            <span className="w-5 h-5 rounded-full border border-white/80 bg-white/15 inline-flex items-center justify-center">
              <Check className="w-3 h-3" />
            </span>
            <span>{secondsLeft} seconds auto close</span>
          </div>
        </div>

        {/* Bottom Circular Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close result notification"
          className="mt-3.5 w-10 h-10 rounded-full border-2 border-white/85 bg-slate-900/60 hover:bg-slate-900/85 text-white flex items-center justify-center shadow-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>,
    document.body
  );
}
