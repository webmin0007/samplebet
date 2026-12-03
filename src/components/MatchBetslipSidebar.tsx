'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, ExternalLink, Pencil, Tv } from 'lucide-react';
import clsx from 'clsx';
import { useBetSlip } from '@/context/BetSlipContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';
import { InlineBetslip } from '@/components/InlineBetslip';
import { getMatchWidgetUrls, openLiveTvPopup } from '@/lib/widgets/scoreWidget';

export function MatchBetslipSidebar({
  matchId,
  activeSelectionId,
  onClearSelection,
}: {
  matchId?: string;
  activeSelectionId?: string | null;
  onClearSelection?: () => void;
}) {
  const widgetUrls = matchId ? getMatchWidgetUrls(matchId) : null;
  const {
    selections,
    removeSelection,
    placedBets,
    oneClickEnabled,
    oneClickStake,
    setOneClickEnabled,
    setOneClickStake,
  } = useBetSlip();
  const { balance, bonusBalance, exposure, stakePresets, updateStakePresets } = useWallet();
  const { showToast } = useToast();

  const [streamOpen, setStreamOpen] = useState(true);
  const [creditOpen, setCreditOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'openbets' | 'editstakes'>('openbets');

  const currentSelection =
    selections.find((s) => s.id === activeSelectionId) || selections[selections.length - 1];
  const openBets = placedBets.filter((b) => b.status === 'open');

  return (
    <aside className="space-y-2">
      {/* Animated Andar Bahar Quick Promo Pill */}
      <Link
        href="/casino?search=Andar%20Bahar"
        className="flex h-9 w-full items-center justify-center gap-2 rounded bg-gradient-to-r from-[#0f2462] via-[#1a3da6] to-[#0f2462] px-3 text-xs font-black uppercase text-[#fab418] shadow-sm transition hover:brightness-110"
      >
        <span className="animate-bounce">👉</span>
        <span>Andar Bahar</span>
      </Link>

      {/* LIVE STREAM Collapsible Box */}
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <button
          type="button"
          onClick={() => setStreamOpen((p) => !p)}
          className="flex w-full items-center justify-between bg-[#0f2462] px-3 py-2 text-[11px] font-bold uppercase text-white"
        >
          <span>Live stream</span>
          {streamOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        {streamOpen && (
          <div className="bg-[#f2f2f2] px-3 py-3 text-center text-xs text-[#343a40]">
            {widgetUrls ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => openLiveTvPopup(widgetUrls.liveTvUrl)}
                    className="flex h-8 items-center justify-center gap-1 rounded bg-[#ef4444] px-2 text-[11px] font-black uppercase text-white hover:bg-red-600"
                  >
                    <Tv className="h-3.5 w-3.5" />
                    <span>Live TV</span>
                  </button>
                  <a
                    href={widgetUrls.scorecardUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-8 items-center justify-center gap-1 rounded bg-[#0f2462] px-2 text-[11px] font-black uppercase text-white hover:bg-[#1a3da6]"
                  >
                    <span>Scorecard</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="text-[10px] text-[#6c757d]">
                  Opens in a pop-up / new tab
                </p>
              </div>
            ) : balance <= 0 ? (
              'Please add balance to your account to watch live stream'
            ) : (
              'Live Stream Player Ready (Demo Mode)'
            )}
          </div>
        )}
      </div>

      {/* AVAILABLE CREDIT Box */}
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <button
          type="button"
          onClick={() => setCreditOpen((p) => !p)}
          className="flex w-full items-center justify-between bg-[#0f2462] px-3 py-2 text-[11px] font-bold uppercase text-white"
        >
          <span>AVAILABLE CREDIT: {balance.toLocaleString('en-IN')}</span>
          {creditOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        {creditOpen && (
          <div className="space-y-1.5 p-2">
            <div className="bg-[#f2f2f2] px-3 py-1.5">
              <p className="text-[9px] font-bold uppercase text-[#343a40]">BALANCE</p>
              <p className="font-lato text-xs font-black text-black">
                {balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="bg-[#f2f2f2] px-3 py-1.5">
                <p className="text-[9px] font-bold uppercase text-[#343a40]">FREE CASH</p>
                <p className="font-lato text-xs font-black text-black">
                  {bonusBalance.toFixed(2)}
                </p>
              </div>
              <div className="bg-[#f2f2f2] px-3 py-1.5">
                <p className="text-[9px] font-bold uppercase text-[#343a40]">NET EXPOSURE</p>
                <p className="font-lato text-xs font-black text-[#dc2626]">{exposure}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 1 Click Betting Enabled Bar */}
      <div className="overflow-hidden border border-[#dee2e6] bg-[#fab418]">
        <label htmlFor="one-click-bet-toggle" className="flex cursor-pointer items-center justify-between px-3 py-2">
          <span className="flex items-center gap-2 text-xs font-bold text-black">
            <input
              id="one-click-bet-toggle"
              name="oneClickBetting"
              type="checkbox"
              checked={oneClickEnabled}
              onChange={(e) => setOneClickEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#0f2462]"
            />
            <span>1 Click Betting Enabled</span>
          </span>
          {oneClickEnabled && <Pencil className="h-3.5 w-3.5 text-black" />}
        </label>
        {oneClickEnabled && (
          <div className="grid grid-cols-4 gap-1 bg-white p-1.5">
            {[100, 500, 1000, 5000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setOneClickStake(val)}
                className={clsx(
                  'rounded py-1 text-[11px] font-bold',
                  oneClickStake === val
                    ? 'bg-[#0f2462] text-white'
                    : 'border border-[#dee2e6] bg-white text-[#212529] hover:bg-[#f2f2f2]'
                )}
              >
                {val}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active Place Bet Slip Box */}
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <div className="bg-[#0f2462] px-3 py-2 text-xs font-bold uppercase text-white">
          Place Bet
        </div>
        {currentSelection ? (
          <InlineBetslip
            selection={currentSelection}
            onClose={() => {
              removeSelection(currentSelection.id);
              onClearSelection?.();
            }}
          />
        ) : (
          <div className="p-4 text-center text-xs text-[#343a40]">
            Click on any Back or Lay odds to place a bet.
          </div>
        )}
      </div>

      {/* My Bets (N) / Edit Stakes Tabs */}
      <div className="border border-[#dee2e6] bg-white p-2">
        <div className="mb-2 grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('openbets')}
            className={clsx(
              'py-1.5 text-[11px] font-bold',
              activeTab === 'openbets'
                ? 'bg-[#0f2462] text-white'
                : 'bg-[#cccccc] text-[#212529] hover:bg-[#bbbbbb]'
            )}
          >
            My Bets ({openBets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('editstakes')}
            className={clsx(
              'py-1.5 text-[11px] font-bold',
              activeTab === 'editstakes'
                ? 'bg-[#0f2462] text-white'
                : 'bg-[#cccccc] text-[#212529] hover:bg-[#bbbbbb]'
            )}
          >
            Edit Stakes
          </button>
        </div>

        {activeTab === 'openbets' ? (
          openBets.length === 0 ? (
            <div className="bg-[#f2f2f2] py-4 text-center text-xs text-[#343a40]">
              Place bet to see it here
            </div>
          ) : (
            <div className="space-y-1.5">
              {openBets.slice(0, 6).map((b) => (
                <div key={b.id} className="border border-[#dee2e6] bg-[#f2f2f2] p-2 text-[11px]">
                  <p className="truncate font-bold text-[#212529]">{b.matchTitle}</p>
                  <div className="flex justify-between text-[#343a40]">
                    <span>
                      {b.marketLabel} ({b.type.toUpperCase()}) @ {b.odds}
                    </span>
                    <span className="font-bold text-black">₹{b.stake}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-2 p-1 text-xs">
            <div className="grid grid-cols-2 gap-1.5">
              {stakePresets.map((s, idx) => (
                <input
                  key={idx}
                  id={`sidebar-stake-preset-${idx}`}
                  name={`stakePreset${idx}`}
                  aria-label={`Quick stake preset ${idx + 1}`}
                  type="number"
                  value={s.value}
                  onChange={(e) => {
                    const num = parseInt(e.target.value, 10) || 100;
                    const updated = stakePresets.map((item, i) =>
                      i === idx ? { label: num.toLocaleString('en-IN'), value: num } : item
                    );
                    updateStakePresets(updated);
                  }}
                  className="h-8 border border-[#dee2e6] px-2 text-xs text-[#212529]"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                showToast('Stakes updated', 'success');
                setActiveTab('openbets');
              }}
              className="h-8 w-full bg-[#1a3da6] text-xs font-bold text-white hover:bg-[#0f2462]"
            >
              Save Stakes
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
