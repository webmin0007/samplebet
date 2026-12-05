'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, Pencil, Tv, X } from 'lucide-react';
import clsx from 'clsx';
import { useBetSlip } from '@/context/BetSlipContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';
import { InlineBetslip } from '@/components/InlineBetslip';
import { getMatchWidgetUrls } from '@/lib/widgets/scoreWidget';
import { useWidgetStatus } from '@/lib/widgets/useWidgetStatus';
import { LiveTvFallback } from '@/components/LiveTvFallback';

export function MatchBetslipSidebar({
  matchId,
  liveTvActive,
  onToggleLiveTv,
  activeSelectionId,
  onClearSelection,
}: {
  matchId?: string;
  liveTvActive?: boolean;
  onToggleLiveTv?: () => void;
  activeSelectionId?: string | null;
  onClearSelection?: () => void;
}) {
  const widgetUrls = matchId ? getMatchWidgetUrls(matchId) : null;
  const [localTvOpen, setLocalTvOpen] = useState(false);

  useEffect(() => {
    setLocalTvOpen(false);
  }, [matchId]);

  const isTvOpen = liveTvActive ?? localTvOpen;
  const toggleTv = onToggleLiveTv ?? (() => setLocalTvOpen((p) => !p));
  const tvMode = useWidgetStatus(matchId, 'tv', !!widgetUrls && isTvOpen);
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
  const [creditOpen, setCreditOpen] = useState(false);
  const [placeBetOpen, setPlaceBetOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'openbets' | 'editstakes'>('openbets');

  const currentSelection =
    selections.find((s) => s.id === activeSelectionId) || selections[selections.length - 1];
  const openBets = placedBets.filter((b) => b.status === 'open');

  return (
    <aside className="space-y-1.5">
      {/* LIVE STREAM Collapsible Box (always flush at top of sidebar) */}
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
          <div className="bg-[#f2f2f2] text-center text-xs text-[#343a40]">
            {widgetUrls ? (
              <div>
                {isTvOpen ? (
                  <div className="bg-black">
                    {tvMode === 'embed' ? (
                      <iframe
                        src={widgetUrls.liveTvUrl}
                        title="Live TV Stream"
                        className="aspect-video w-full border-0"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                      />
                    ) : (
                      <LiveTvFallback mode={tvMode} url={widgetUrls.liveTvUrl} />
                    )}
                    <div className="flex items-center justify-end bg-[#0f2462] px-2.5 py-1.5 text-[10px]">
                      <button
                        type="button"
                        onClick={toggleTv}
                        className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 font-bold text-white hover:bg-white/25"
                      >
                        <X className="h-3 w-3" />
                        <span>Hide TV</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 p-3">
                    <button
                      type="button"
                      onClick={toggleTv}
                      className="flex h-8 w-full items-center justify-center gap-1.5 rounded bg-[#ef4444] px-3 text-[11px] font-black uppercase text-white hover:bg-red-600"
                    >
                      <Tv className="h-3.5 w-3.5" />
                      <span>Play Live TV</span>
                    </button>
                    <p className="text-[10px] text-[#6c757d]">
                      Click Play Live TV to load inline stream
                    </p>
                  </div>
                )}
              </div>
            ) : balance <= 0 ? (
              <div className="px-3 py-4">Please add balance to your account to watch live stream</div>
            ) : (
              <div className="px-3 py-4">Live Stream Player Ready (Demo Mode)</div>
            )}
          </div>
        )}
      </div>

      {/* 1 Click Betting Enabled Bar (Dark Navy bar matching screenshot layout) */}
      <div className="overflow-hidden border border-[#dee2e6] bg-[#0f2462] text-white">
        <label htmlFor="one-click-bet-toggle" className="flex cursor-pointer items-center justify-between px-3 py-2">
          <span className="flex items-center gap-2 text-xs font-bold text-white">
            <input
              id="one-click-bet-toggle"
              name="oneClickBetting"
              type="checkbox"
              checked={oneClickEnabled}
              onChange={(e) => setOneClickEnabled(e.target.checked)}
              className="h-4 w-4 rounded-sm accent-[#fab418]"
            />
            <span>1 Click Betting Enabled</span>
          </span>
          {oneClickEnabled && <Pencil className="h-3.5 w-3.5 text-[#fab418]" />}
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

      {/* Place Bet Bar */}
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <button
          type="button"
          onClick={() => setPlaceBetOpen((p) => !p)}
          className="flex w-full items-center justify-between bg-[#0f2462] px-3 py-2 text-xs font-bold text-white"
        >
          <span>Place Bet</span>
          {currentSelection && (
            placeBetOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
        {currentSelection && placeBetOpen && (
          <InlineBetslip
            selection={currentSelection}
            onClose={() => {
              removeSelection(currentSelection.id);
              onClearSelection?.();
            }}
          />
        )}
      </div>

      {/* My Bets (N) / Edit Stakes Table Card */}
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <div className="flex items-center justify-between bg-[#0f2462] px-3 py-2 text-white">
          <button
            type="button"
            onClick={() => setActiveTab('openbets')}
            className={clsx(
              'text-xs font-bold transition',
              activeTab === 'openbets' ? 'text-white' : 'text-white/75 hover:text-white'
            )}
          >
            My Bets ({openBets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab((prev) => (prev === 'editstakes' ? 'openbets' : 'editstakes'))}
            className={clsx(
              'rounded px-2 py-0.5 text-[10px] font-bold transition',
              activeTab === 'editstakes'
                ? 'bg-[#fab418] text-black'
                : 'bg-white/15 text-white hover:bg-white/25'
            )}
          >
            {activeTab === 'editstakes' ? 'Back to Bets' : 'Edit Stakes'}
          </button>
        </div>

        {activeTab === 'openbets' ? (
          openBets.length === 0 ? (
            <div className="bg-[#f8f9fa] py-3.5 text-center text-xs text-[#6b7280]">
              Place bet to see it here
            </div>
          ) : (
            <div className="text-[11px]">
              <div className="grid grid-cols-[1fr_44px_64px] items-center border-b border-[#dee2e6] bg-[#f8f9fa] px-2.5 py-1.5 text-[10px] font-bold text-[#212529]">
                <span>Back / Lay Selection</span>
                <span className="text-right">Odds</span>
                <span className="text-right">Amount</span>
              </div>
              <div className="divide-y divide-[#e5e7eb]">
                {openBets.slice(0, 8).map((b) => {
                  const isLay = b.type === 'lay';
                  return (
                    <div
                      key={b.id}
                      className={clsx(
                        'grid grid-cols-[1fr_44px_64px] items-center px-2.5 py-2',
                        isLay ? 'bg-[#ffeef2]/50' : 'bg-[#eef6ff]/50'
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2 pr-1">
                        <span
                          className={clsx(
                            'flex h-7 w-7 shrink-0 items-center justify-center rounded text-[9px] font-black uppercase',
                            isLay
                              ? 'bg-[#FAA9BA] text-white'
                              : 'bg-[#72BBEF] text-[#0f2462]'
                          )}
                        >
                          {isLay ? 'NO' : 'YES'}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#212529]" title={b.marketLabel}>
                            {b.marketLabel} @ {b.odds}
                          </p>
                          <p className="truncate text-[10px] text-[#6b7280]">{b.matchTitle}</p>
                        </div>
                      </div>
                      <span className="text-right font-bold text-[#212529]">{b.odds}</span>
                      <span className="text-right font-bold text-black">
                        {b.stake.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : (
          <div className="space-y-2 p-2.5 text-xs">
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

      {/* AVAILABLE CREDIT Collapsible Box */}
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <button
          type="button"
          onClick={() => setCreditOpen((p) => !p)}
          className="flex w-full items-center justify-between bg-[#0f2462] px-3 py-1.5 text-[11px] font-bold uppercase text-white"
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

      {/* Compact Casino Shortcut */}
      <Link
        href="/casino?search=Andar%20Bahar"
        className="flex h-8 w-full items-center justify-center gap-1.5 rounded bg-[#0f2462] px-3 text-[11px] font-bold uppercase text-[#fab418] transition hover:brightness-110"
      >
        <span>👉</span>
        <span>Andar Bahar</span>
      </Link>
    </aside>
  );
}
