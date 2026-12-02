'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Info, Lock, Minus, MonitorPlay, Plus, Star, X } from 'lucide-react';
import clsx from 'clsx';
import { matches } from '@/data/matches';
import { getMatchDetailData } from '@/data/matchDetails';
import { formatMatchShortDate } from '@/data/reddy66';
import { useBetSlip } from '@/context/BetSlipContext';
import { useLiveFeed } from '@/context/LiveFeedContext';
import { MatchScorecard } from '@/components/MatchScorecard';
import { MatchBetslipSidebar } from '@/components/MatchBetslipSidebar';
import { InlineBetslip } from '@/components/InlineBetslip';

const FANCY_TABS = [
  'All',
  'SESSIONS',
  'ODD/EVEN',
  'W/P MARKET',
  'EXTRA MARKET',
  'METER',
  'Last Digit',
];

const FANCY_ROWS = [
  { id: 'f-1', title: '6 Over Runs', category: 'SESSIONS', no: 44, noRate: 100, yes: 46, yesRate: 100, minMax: 'MIN:100 MAX:25K' },
  { id: 'f-2', title: '10 Over Runs', category: 'SESSIONS', no: 79, noRate: 100, yes: 81, yesRate: 100, minMax: 'MIN:100 MAX:25K' },
  { id: 'f-3', title: '20 Over Runs', category: 'SESSIONS', no: 168, noRate: 100, yes: 171, yesRate: 100, minMax: 'MIN:100 MAX:50K' },
  { id: 'f-4', title: '1st Over Odd/Even', category: 'ODD/EVEN', no: 1.95, noRate: 100, yes: 1.95, yesRate: 100, minMax: 'MIN:100 MAX:10K' },
  { id: 'f-5', title: 'Fall of 1st Wicket', category: 'W/P MARKET', no: 24, noRate: 100, yes: 26, yesRate: 100, minMax: 'MIN:100 MAX:25K' },
  { id: 'f-6', title: 'Match Total Sixes', category: 'EXTRA MARKET', no: 14, noRate: 100, yes: 15, yesRate: 100, minMax: 'MIN:100 MAX:15K' },
  { id: 'f-7', title: '100 Meter Sixes', category: 'METER', no: 95, noRate: 100, yes: 105, yesRate: 100, minMax: 'MIN:100 MAX:10K' },
];

export function MatchDetailView({ matchId }: { matchId: string }) {
  const router = useRouter();
  const {
    addSelection,
    removeSelection,
    isSelected,
    selections,
    placedBets,
    toggleMultiMarket,
    isMultiMarket,
  } = useBetSlip();
  const { subscribeMatch, getLiveMarketTick } = useLiveFeed();

  const match = matches.find((m) => m.id === matchId) || matches[0];
  const detail = getMatchDetailData(match);

  const [activeSelectionId, setActiveSelectionId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'odds' | 'matched'>('odds');
  const [fancyTab, setFancyTab] = useState<string>('All');
  const [premiumTab, setPremiumTab] = useState<string>('All');
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    detail.premiumMarkets.slice(0, 4).forEach((pm) => {
      init[pm.id] = true;
    });
    return init;
  });

  useEffect(() => {
    subscribeMatch(match.id);
    return () => subscribeMatch(null);
  }, [match.id, subscribeMatch]);

  const activeSelection =
    selections.find((s) => s.id === activeSelectionId) || selections[selections.length - 1];

  const handleSelectOdds = (marketLabel: string, type: 'back' | 'lay', odds: number) => {
    const selId = `${match.id}-${marketLabel}-${type}`;
    if (activeSelectionId === selId) {
      setActiveSelectionId(null);
      removeSelection(selId);
    } else {
      setActiveSelectionId(selId);
      addSelection({
        id: selId,
        matchId: match.id,
        matchTitle: `${match.teamA} v ${match.teamB}`,
        marketLabel,
        type,
        odds,
        stake: 0,
      });
    }
  };

  const isStarred = isMultiMarket(match.id);
  const isCricket = match.sportId === 'cricket';
  const isRacing = match.sportId === 'horse-racing' || match.sportId === 'greyhound-racing';
  const isPurple = detail.premiumTheme === 'purple';

  const filteredFancy = FANCY_ROWS.filter(
    (f) => fancyTab === 'All' || f.category === fancyTab
  );
  const filteredPremium = detail.premiumMarkets.filter(
    (pm) => premiumTab === 'All' || premiumTab === 'Markets' || pm.category === premiumTab
  );

  return (
    <div className="bg-white p-2">
      <div className="grid grid-cols-1 gap-2 min-[921px]:grid-cols-[1fr_320px]">
        {/* Left/Center Main Markets Column */}
        <div className="min-w-0 space-y-2">
          {/* Match Header Bar (#0f2462) */}
          <div className="flex items-center justify-between bg-[#0f2462] px-3 py-2 text-white">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-white/15 hover:bg-white/25"
                aria-label="Back"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-black uppercase">
                  {match.teamA} v {match.teamB}
                </h1>
                <p className="text-[11px] font-semibold text-white/80">
                  {formatMatchShortDate(match.startTime)} • {match.league}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="rounded p-1 hover:bg-white/15"
              aria-label="Market rules"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>

          {/* Live Scorecard */}
          <MatchScorecard match={match} />

          {/* Mobile Tabs: Odds | Matched Bet (0) */}
          <div className="mob-view flex items-center justify-between border border-[#dee2e6] bg-[#f2f2f2]">
            <div className="flex">
              <button
                type="button"
                onClick={() => setMobileTab('odds')}
                className={clsx(
                  'px-4 py-2 text-xs font-bold uppercase',
                  mobileTab === 'odds'
                    ? 'bg-[#0f2462] text-white'
                    : 'bg-[#cccccc] text-black'
                )}
              >
                Odds
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('matched')}
                className={clsx(
                  'px-4 py-2 text-xs font-bold uppercase',
                  mobileTab === 'matched'
                    ? 'bg-[#0f2462] text-white'
                    : 'bg-[#cccccc] text-black'
                )}
              >
                Matched Bet ({placedBets.filter((b) => b.status === 'open').length})
              </button>
            </div>
            <div className="pr-2 text-[#0f2462]">
              <MonitorPlay className="h-4 w-4" />
            </div>
          </div>

          {/* Mobile Matched Bets Tab Content */}
          {mobileTab === 'matched' ? (
            <div className="mob-view border border-[#dee2e6] bg-white p-4 text-center text-xs text-[#343a40]">
              {placedBets.filter((b) => b.status === 'open').length === 0
                ? 'Place bet to see it here'
                : placedBets
                    .filter((b) => b.status === 'open')
                    .map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between border-b border-[#dee2e6] py-2 text-left"
                      >
                        <div>
                          <p className="font-bold text-[#212529]">{b.matchTitle}</p>
                          <p className="text-[11px]">
                            {b.marketLabel} ({b.type.toUpperCase()}) @ {b.odds}
                          </p>
                        </div>
                        <span className="font-bold text-black">₹{b.stake}</span>
                      </div>
                    ))}
            </div>
          ) : (
            <div className="space-y-2">
              {/* MATCH ODDS Table */}
              <div className="overflow-hidden border border-[#dee2e6] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0f2462D9] px-3 py-1.5 text-white">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMultiMarket(match.id)}
                      title="Add To Multi Markets"
                      className="flex items-center gap-1 text-xs font-bold uppercase hover:text-[#fab418]"
                    >
                      <Star
                        className={clsx(
                          'h-4 w-4',
                          isStarred ? 'fill-[#fab418] text-[#fab418]' : 'text-white'
                        )}
                      />
                      <span>MATCH ODDS</span>
                    </button>
                    <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black text-black">
                      CASHOUT
                    </span>
                    {isCricket && (
                      <span className="rounded bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white">
                        LOSS CUT
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span>MIN:100 MAX:5K</span>
                    <button type="button" onClick={() => setRulesModalOpen(true)}>
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Column Header */}
                <div className="grid grid-cols-[1fr_140px] min-[921px]:grid-cols-[1fr_360px] items-center border-b border-[#dee2e6] bg-[#f2f2f2] px-3 py-1 text-[11px] font-bold text-[#343a40]">
                  <span />
                  <div className="grid grid-cols-2 text-center">
                    <span>BACK</span>
                    <span>LAY</span>
                  </div>
                </div>

                {/* Runners */}
                <div className="divide-y divide-[#dee2e6]">
                  {match.markets.map((mkt, idx) => {
                    const rowName =
                      mkt.label === '1'
                        ? isRacing
                          ? `1. ${match.teamA}`
                          : match.teamA
                        : mkt.label === '2'
                          ? isRacing
                            ? `2. ${match.teamB}`
                            : match.teamB
                          : 'The Draw';
                    const tick = getLiveMarketTick(match.id, idx);
                    const b = tick ? tick.backOdds : mkt.back.odds;
                    const l = tick ? tick.layOdds : mkt.lay.odds;

                    const backLevels = [
                      { odds: Number((b - 0.04).toFixed(2)), stake: 15 },
                      { odds: Number((b - 0.02).toFixed(2)), stake: 33 },
                      { odds: b, stake: Math.round((mkt.back.stake || 15000) / 1000) },
                    ];
                    const layLevels = [
                      { odds: l, stake: Math.round((mkt.lay.stake || 22000) / 1000) },
                      { odds: Number((l + 0.02).toFixed(2)), stake: 134 },
                      { odds: Number((l + 0.04).toFixed(2)), stake: 23 },
                    ];

                    const isRowSelected =
                      activeSelection &&
                      activeSelection.matchId === match.id &&
                      activeSelection.marketLabel === rowName;

                    return (
                      <div key={idx}>
                        <div className="grid grid-cols-[1fr_140px] min-[921px]:grid-cols-[1fr_360px] items-center">
                          <div className="truncate px-3 py-2 text-xs font-bold text-[#212529]">
                            {rowName}
                          </div>

                          {/* Mobile 1 Back + 1 Lay */}
                          <div className="grid grid-cols-2 min-[921px]:hidden">
                            <button
                              type="button"
                              onClick={() => handleSelectOdds(rowName, 'back', b)}
                              className={clsx(
                                'flex h-10 flex-col items-center justify-center border-r border-white bg-[#72BBEF]',
                                isSelected(match.id, rowName, 'back') && 'ring-2 ring-inset ring-[#0f2462]'
                              )}
                            >
                              <span className="text-[13px] font-black text-black leading-none">{b.toFixed(2)}</span>
                              <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                                {Math.round((mkt.back.stake || 15000) / 1000)}K
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectOdds(rowName, 'lay', l)}
                              className={clsx(
                                'flex h-10 flex-col items-center justify-center bg-[#FAA9BA]',
                                isSelected(match.id, rowName, 'lay') && 'ring-2 ring-inset ring-[#0f2462]'
                              )}
                            >
                              <span className="text-[13px] font-black text-black leading-none">{l.toFixed(2)}</span>
                              <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                                {Math.round((mkt.lay.stake || 22000) / 1000)}K
                              </span>
                            </button>
                          </div>

                          {/* Desktop 3 Back + 3 Lay Ladder */}
                          <div className="hidden min-[921px]:grid grid-cols-6">
                            {backLevels.map((cell, ci) => (
                              <button
                                key={`b-${ci}`}
                                type="button"
                                onClick={() => handleSelectOdds(rowName, 'back', cell.odds)}
                                className={clsx(
                                  'flex h-10 flex-col items-center justify-center border-r border-white',
                                  ci === 2
                                    ? 'bg-[#A7D8FD] hover:bg-[#72BBEF]'
                                    : 'bg-[#b2d9ff]/65 hover:bg-[#A7D8FD]',
                                  isSelected(match.id, rowName, 'back') &&
                                    ci === 2 &&
                                    'ring-2 ring-inset ring-[#0f2462]'
                                )}
                              >
                                <span className="text-[13px] font-black text-black leading-none">
                                  {cell.odds.toFixed(2)}
                                </span>
                                <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                                  {cell.stake}K
                                </span>
                              </button>
                            ))}
                            {layLevels.map((cell, ci) => (
                              <button
                                key={`l-${ci}`}
                                type="button"
                                onClick={() => handleSelectOdds(rowName, 'lay', cell.odds)}
                                className={clsx(
                                  'flex h-10 flex-col items-center justify-center border-r border-white',
                                  ci === 0
                                    ? 'bg-[#F9C9D4] hover:bg-[#FAA9BA]'
                                    : 'bg-[#ffc3dc]/60 hover:bg-[#F9C9D4]',
                                  isSelected(match.id, rowName, 'lay') &&
                                    ci === 0 &&
                                    'ring-2 ring-inset ring-[#0f2462]'
                                )}
                              >
                                <span className="text-[13px] font-black text-black leading-none">
                                  {cell.odds.toFixed(2)}
                                </span>
                                <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                                  {cell.stake}K
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {isRowSelected && (
                          <div className="min-[921px]:hidden">
                            <InlineBetslip
                              selection={activeSelection}
                              onClose={() => {
                                setActiveSelectionId(null);
                                removeSelection(activeSelection.id);
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Cricket BOOKMAKER + MINI BOOKMAKER + Exchange Marquee */}
              {isCricket && (
                <>
                  <div className="bg-[#f2f2f2] px-3 py-1 text-center text-[11px] font-bold uppercase text-[#8b0000]">
                    THE HIGHEST ODDS ALLOWED IN OUR EXCHANGE
                  </div>

                  {['BOOKMAKER', 'MINI BOOKMAKER'].map((bmTitle) => (
                    <div key={bmTitle} className="overflow-hidden border border-[#dee2e6] bg-white">
                      <div className="flex items-center justify-between bg-[#0f2462D9] px-3 py-1.5 text-white">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase">{bmTitle}</span>
                          <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black text-black">
                            CASHOUT
                          </span>
                        </div>
                        <span className="text-[10px] font-bold">MIN:100 MAX:25K</span>
                      </div>
                      <div className="divide-y divide-[#dee2e6]">
                        {[match.teamA, match.teamB].map((team, idx) => {
                          const label = `${bmTitle} - ${team}`;
                          const backVal = idx === 0 ? 1.88 : 2.12;
                          const layVal = idx === 0 ? 1.92 : 2.18;
                          return (
                            <div
                              key={team}
                              className="grid grid-cols-[1fr_140px] min-[921px]:grid-cols-[1fr_360px] items-center"
                            >
                              <div className="truncate px-3 py-2 text-xs font-bold text-[#212529]">
                                {team}
                              </div>
                              <div className="grid grid-cols-2 min-[921px]:grid-cols-6">
                                <div className="hidden min-[921px]:flex h-10 items-center justify-center border-r border-white bg-[#b2d9ff]/50 text-xs text-[#343a40]">
                                  -
                                </div>
                                <div className="hidden min-[921px]:flex h-10 items-center justify-center border-r border-white bg-[#b2d9ff]/50 text-xs text-[#343a40]">
                                  -
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleSelectOdds(label, 'back', backVal)}
                                  className="flex h-10 flex-col items-center justify-center border-r border-white bg-[#A7D8FD] hover:bg-[#72BBEF]"
                                >
                                  <span className="text-[13px] font-black text-black leading-none">
                                    {Math.round((backVal - 1) * 100)}
                                  </span>
                                  <span className="text-[9px] font-semibold text-[#343a40]">25K</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSelectOdds(label, 'lay', layVal)}
                                  className="flex h-10 flex-col items-center justify-center border-r border-white bg-[#F9C9D4] hover:bg-[#FAA9BA]"
                                >
                                  <span className="text-[13px] font-black text-black leading-none">
                                    {Math.round((layVal - 1) * 100)}
                                  </span>
                                  <span className="text-[9px] font-semibold text-[#343a40]">25K</span>
                                </button>
                                <div className="hidden min-[921px]:flex h-10 items-center justify-center border-r border-white bg-[#ffc3dc]/50 text-xs text-[#343a40]">
                                  -
                                </div>
                                <div className="hidden min-[921px]:flex h-10 items-center justify-center bg-[#ffc3dc]/50 text-xs text-[#343a40]">
                                  -
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </>
              )}

              {/* Football Extra Markets */}
              {detail.extraMarkets.map((em) => (
                <div key={em.id} className="overflow-hidden border border-[#dee2e6] bg-white">
                  <div className="flex items-center justify-between bg-[#0f2462D9] px-3 py-1.5 text-white">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase">{em.title}</span>
                      {em.cashout && (
                        <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black text-black">
                          CASHOUT
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-bold">{em.minMax}</span>
                  </div>
                  <div className="divide-y divide-[#dee2e6]">
                    {em.rows.map((row) => {
                      const label = `${em.title} - ${row.label}`;
                      return (
                        <div
                          key={row.label}
                          className="grid grid-cols-[1fr_140px] min-[921px]:grid-cols-[1fr_360px] items-center"
                        >
                          <div className="truncate px-3 py-2 text-xs font-bold text-[#212529]">
                            {row.label}
                          </div>
                          <div className="grid grid-cols-2 min-[921px]:grid-cols-6">
                            {row.back.map((c, ci) => (
                              <button
                                key={`eb-${ci}`}
                                type="button"
                                onClick={() => handleSelectOdds(label, 'back', c.odds)}
                                className={clsx(
                                  'flex h-10 flex-col items-center justify-center border-r border-white',
                                  ci < 2 && 'hidden min-[921px]:flex bg-[#b2d9ff]/65',
                                  ci === 2 && 'bg-[#A7D8FD] hover:bg-[#72BBEF]'
                                )}
                              >
                                <span className="text-[12px] font-black text-black leading-none">
                                  {c.odds.toFixed(2)}
                                </span>
                                <span className="text-[9px] font-semibold text-[#343a40]">
                                  {Math.round(c.stake / 1000)}K
                                </span>
                              </button>
                            ))}
                            {row.lay.map((c, ci) => (
                              <button
                                key={`el-${ci}`}
                                type="button"
                                onClick={() => handleSelectOdds(label, 'lay', c.odds)}
                                className={clsx(
                                  'flex h-10 flex-col items-center justify-center border-r border-white',
                                  ci === 0 && 'bg-[#F9C9D4] hover:bg-[#FAA9BA]',
                                  ci > 0 && 'hidden min-[921px]:flex bg-[#ffc3dc]/60'
                                )}
                              >
                                <span className="text-[12px] font-black text-black leading-none">
                                  {c.odds.toFixed(2)}
                                </span>
                                <span className="text-[9px] font-semibold text-[#343a40]">
                                  {Math.round(c.stake / 1000)}K
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Cricket FANCY Tabbed Section */}
              {isCricket && (
                <div className="overflow-hidden border border-[#dee2e6] bg-white">
                  <div className="flex items-center justify-between bg-[#0f2462] px-3 py-1.5 text-white">
                    <span className="text-xs font-black uppercase">FANCY</span>
                    <span className="text-[10px] font-bold">Yes / No Sessions</span>
                  </div>
                  <div className="scrollbar-hide flex items-center gap-1 overflow-x-auto bg-[#cccccc] p-1">
                    {FANCY_TABS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFancyTab(t)}
                        className={clsx(
                          'shrink-0 px-3 py-1 text-[11px] font-bold uppercase',
                          fancyTab === t
                            ? 'bg-[#0f2462] text-white'
                            : 'bg-white text-[#212529] hover:bg-[#f2f2f2]'
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {fancyTab === 'Last Digit' ? (
                    <div className="p-3">
                      <p className="mb-2 text-xs font-bold text-[#212529]">
                        Last Digit Market (0 - 9) • Odds 9.50
                      </p>
                      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                        {Array.from({ length: 10 }, (_, d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => handleSelectOdds(`Last Digit: ${d}`, 'back', 9.5)}
                            className="flex flex-col items-center justify-center rounded border border-[#72BBEF] bg-[#A7D8FD] py-2 hover:bg-[#72BBEF]"
                          >
                            <span className="text-xs font-black text-black">{d}</span>
                            <span className="text-[10px] font-bold text-[#343a40]">9.50</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#dee2e6]">
                      <div className="grid grid-cols-[1fr_140px_110px] items-center bg-[#f2f2f2] px-3 py-1 text-[10px] font-bold text-[#343a40]">
                        <span>Session</span>
                        <div className="grid grid-cols-2 text-center">
                          <span>NO</span>
                          <span>YES</span>
                        </div>
                        <span className="text-right">Min / Max</span>
                      </div>
                      {filteredFancy.map((row) => (
                        <div
                          key={row.id}
                          className="grid grid-cols-[1fr_140px_110px] items-center"
                        >
                          <div className="truncate px-3 py-2 text-xs font-bold text-[#212529]">
                            {row.title}
                          </div>
                          <div className="grid grid-cols-2">
                            <button
                              type="button"
                              onClick={() => handleSelectOdds(row.title, 'lay', 1.95)}
                              className="flex h-10 flex-col items-center justify-center border-r border-white bg-[#F9C9D4] hover:bg-[#FAA9BA]"
                            >
                              <span className="text-xs font-black text-black leading-none">
                                {row.no}
                              </span>
                              <span className="text-[9px] font-semibold text-[#343a40]">
                                {row.noRate}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectOdds(row.title, 'back', 1.95)}
                              className="flex h-10 flex-col items-center justify-center bg-[#A7D8FD] hover:bg-[#72BBEF]"
                            >
                              <span className="text-xs font-black text-black leading-none">
                                {row.yes}
                              </span>
                              <span className="text-[9px] font-semibold text-[#343a40]">
                                {row.yesRate}
                              </span>
                            </button>
                          </div>
                          <div className="px-2 text-right text-[9px] font-bold text-[#343a40]">
                            {row.minMax}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Gold PREMIUM NEW Section */}
              <div className="overflow-hidden border border-[#dee2e6] bg-white">
                <div className="flex items-center justify-between bg-[#0f2462] px-3 py-1.5 text-white">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#fab418] px-2 py-0.5 text-xs font-black uppercase text-black">
                      PREMIUM
                    </span>
                    <span className="animate-pulse rounded bg-white px-1.5 text-[9px] font-black text-[#ef4444]">
                      NEW
                    </span>
                  </div>
                  <span className="text-[11px] font-bold">Sportsbook Markets</span>
                </div>

                <div className="flex flex-wrap items-center gap-1 border-b border-[#dee2e6] bg-white p-2">
                  {(detail.sportType === 'tennis'
                    ? ['Markets', 'My Bets']
                    : ['All', 'Match', 'Innings', 'Over', 'Player', 'Other', 'My Bets']
                  ).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setPremiumTab(tab)}
                      className={clsx(
                        'px-3 py-1 text-[11px] font-bold uppercase',
                        premiumTab === tab
                          ? isPurple
                            ? 'bg-[#6d28d9] text-white'
                            : 'bg-[#fab418] text-black'
                          : 'bg-[#f2f2f2] text-[#212529] hover:bg-[#dee2e6]'
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {premiumTab === 'My Bets' ? (
                  <div className="p-4 text-center text-xs text-[#343a40]">
                    There is no open bets
                  </div>
                ) : (
                  <div className="divide-y divide-[#dee2e6]">
                    {filteredPremium.map((pm) => {
                      const isOpen = !!openAccordions[pm.id];
                      return (
                        <div key={pm.id}>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenAccordions((prev) => ({ ...prev, [pm.id]: !prev[pm.id] }))
                            }
                            className={clsx(
                              'flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold',
                              isPurple ? 'bg-[#6d28d9] text-white' : 'bg-[#fab418] text-black'
                            )}
                          >
                            <span>{pm.title}</span>
                            {isOpen ? (
                              <Minus className="h-3.5 w-3.5" />
                            ) : (
                              <Plus className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {isOpen && (
                            <div className="divide-y divide-[#dee2e6] bg-white">
                              {pm.selections.map((sel) => {
                                const mLabel = `${pm.title}: ${sel.label}`;
                                return (
                                  <div
                                    key={sel.label}
                                    className="flex items-center justify-between px-3 py-1.5"
                                  >
                                    <span className="text-xs font-semibold text-[#212529]">
                                      {sel.label}
                                    </span>
                                    {sel.suspended ? (
                                      <div className="flex h-8 w-28 items-center justify-center bg-black/60 text-[#ff3c3c]">
                                        <Lock className="h-3.5 w-3.5" />
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => handleSelectOdds(mLabel, 'back', sel.odds)}
                                        className="flex h-8 w-28 items-center justify-center bg-[#72BBEF] text-xs font-black text-black hover:bg-[#5baieb]"
                                      >
                                        {sel.odds.toFixed(2)}
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Desktop Right Sidebar */}
        <div className="web-view">
          <MatchBetslipSidebar
            activeSelectionId={activeSelectionId}
            onClearSelection={() => setActiveSelectionId(null)}
          />
        </div>
      </div>

      {/* Rules Modal */}
      {rulesModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setRulesModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#0f2462] px-4 py-2.5 text-white">
              <h3 className="text-xs font-bold uppercase">Market Rules</h3>
              <button type="button" onClick={() => setRulesModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 p-4 text-xs text-[#212529]">
              <p>1. All Match Odds and Bookmaker bets settle strictly on official match outcomes.</p>
              <p>2. Fancy session runs are settled against official scorecard data.</p>
              <p>3. Min bet ₹100; Max bet varies by market liquidity.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
