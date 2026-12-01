'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, Dices, Info, Lock, Minus, Play, Plus, Star } from 'lucide-react';
import clsx from 'clsx';
import { matches } from '@/data/matches';
import { getMatchDetailData } from '@/data/matchDetails';
import { useBetSlip } from '@/context/BetSlipContext';
import { useLiveFeed } from '@/context/LiveFeedContext';
import { MatchScorecard } from '@/components/MatchScorecard';
import { MatchBetslipSidebar } from '@/components/MatchBetslipSidebar';
import { InlineBetslip } from '@/components/InlineBetslip';

export default function MatchDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { addSelection, removeSelection, isSelected, selections } = useBetSlip();
  const { subscribeMatch, getLiveMarketTick } = useLiveFeed();

  const [activeSelectionId, setActiveSelectionId] = useState<string | null>(null);
  const activeSelection =
    selections.find((s) => s.id === activeSelectionId) || selections[selections.length - 1];

  const match = matches.find((m) => m.id === params?.id) || matches[0];
  const detail = getMatchDetailData(match);

  useEffect(() => {
    subscribeMatch(match.id);
    return () => subscribeMatch(null);
  }, [match.id, subscribeMatch]);

  const [premiumTab, setPremiumTab] = useState<string>('All');
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    detail.premiumMarkets.slice(0, 4).forEach((pm) => {
      init[pm.id] = true;
    });
    return init;
  });

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
        matchTitle: `${match.teamA} vs ${match.teamB}`,
        marketLabel,
        type,
        odds,
        stake: 0,
      });
    }
  };

  const isPurple = detail.premiumTheme === 'purple';

  const filteredPremium = detail.premiumMarkets.filter((pm) => {
    if (premiumTab === 'All' || premiumTab === 'Markets') return true;
    return pm.category === premiumTab;
  });

  return (
    <div className="p-2 lg:p-3">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_310px] xl:grid-cols-[1fr_330px]">
        {/* Left/Center Main Match Markets */}
        <div className="min-w-0 space-y-2.5">
          {/* Match Header */}
          <div className="flex items-center justify-between rounded bg-white px-3 py-2 shadow-2xs border border-gray-200">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-50 text-gray-700 hover:bg-red-100"
                aria-label="Back"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                <Play className="h-2.5 w-2.5 fill-current" />
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-xs font-extrabold text-gray-900">
                  {match.teamA} vs {match.teamB}
                </h1>
                <p className="text-[10px] font-semibold text-gray-500">
                  {match.startTime.replace('T', ' ').slice(0, 16)} • {match.league}
                </p>
              </div>
            </div>
            <Info className="h-4 w-4 shrink-0 text-gray-700" />
          </div>

          {/* Sport-Specific Scorecard */}
          <MatchScorecard match={match} />

          {/* Match Odds Exchange Table (Responsive: 1 Back + 1 Lay on mobile, 3 Back + 3 Lay on desktop) */}
          <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-2xs">
            <div className="grid grid-cols-[1fr_140px] sm:grid-cols-[1fr_360px] items-center border-b border-gray-200 bg-gray-50/70 px-3 py-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <Star className="h-3.5 w-3.5 text-gray-600 shrink-0" />
                <div className="truncate">
                  <span className="text-xs font-extrabold text-gray-900">Match Odds</span>
                  <span className="ml-1.5 text-[10px] font-bold text-gray-600">( MIN:100 MAX:5K )</span>
                </div>
                <span className="hidden sm:inline-block rounded bg-[#C09A9E] px-2 py-0.5 text-[9px] font-bold text-white shrink-0">
                  Cashout
                </span>
              </div>
              <div className="grid grid-cols-2 text-center text-[10px] font-bold text-gray-700">
                <span>BACK</span>
                <span>LAY</span>
              </div>
            </div>

            <div className="divide-y divide-gray-200">
              {match.markets.map((mkt, idx) => {
                const rowName =
                  mkt.label === '1'
                    ? match.teamA
                    : mkt.label === '2'
                      ? match.teamB
                      : 'The Draw';
                const tick = getLiveMarketTick(match.id, idx);
                const b = tick ? tick.backOdds : mkt.back.odds;
                const l = tick ? tick.layOdds : mkt.lay.odds;
                const backLevels = [
                  { odds: Number((b - 0.04).toFixed(2)), stake: 15 },
                  { odds: Number((b - 0.02).toFixed(2)), stake: 33 },
                  { odds: b, stake: Math.round((mkt.back.stake || 13000) / 1000) },
                ];
                const layLevels = [
                  { odds: l, stake: Math.round((mkt.lay.stake || 25000) / 1000) },
                  { odds: Number((l + 0.02).toFixed(2)), stake: 134 },
                  { odds: Number((l + 0.04).toFixed(2)), stake: 23 },
                ];

                const isThisRowSelected =
                  activeSelection &&
                  activeSelection.matchId === match.id &&
                  activeSelection.marketLabel === rowName;

                return (
                  <div key={idx} className="flex flex-col">
                    <div className="grid grid-cols-[1fr_140px] sm:grid-cols-[1fr_360px] items-center">
                      <div className="px-3 py-2 text-xs font-bold text-gray-900 truncate">
                        {rowName}
                      </div>

                      {/* Mobile Odds (1 Back + 1 Lay) */}
                      <div className="grid grid-cols-2 sm:hidden">
                        <button
                          type="button"
                          onClick={() => handleSelectOdds(rowName, 'back', b)}
                          className={clsx(
                            'flex h-10 flex-col items-center justify-center border-r border-white/70 transition',
                            'bg-[#72BBEF] hover:bg-[#5AAEEB]',
                            isSelected(match.id, rowName, 'back') && 'ring-2 ring-inset ring-[#117A53]'
                          )}
                        >
                          <span className="text-[12px] font-bold text-gray-900 leading-none">
                            {b.toFixed(2)}
                          </span>
                          <span className="mt-0.5 text-[9px] text-gray-700 leading-none">
                            {Math.round((mkt.back.stake || 15000) / 1000)}K
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectOdds(rowName, 'lay', l)}
                          className={clsx(
                            'flex h-10 flex-col items-center justify-center border-r border-white/70 transition',
                            'bg-[#FAA9BA] hover:bg-[#F792A7]',
                            isSelected(match.id, rowName, 'lay') && 'ring-2 ring-inset ring-[#117A53]'
                          )}
                        >
                          <span className="text-[12px] font-bold text-gray-900 leading-none">
                            {l.toFixed(2)}
                          </span>
                          <span className="mt-0.5 text-[9px] text-gray-700 leading-none">
                            {Math.round((mkt.lay.stake || 22000) / 1000)}K
                          </span>
                        </button>
                      </div>

                      {/* Desktop Odds (3 Back + 3 Lay) */}
                      <div className="hidden sm:grid grid-cols-6">
                        {backLevels.map((cell, ci) => (
                          <button
                            key={`b-${ci}`}
                            type="button"
                            onClick={() => handleSelectOdds(rowName, 'back', cell.odds)}
                            className={clsx(
                              'flex h-10 flex-col items-center justify-center border-r border-white/70 transition',
                              ci === 2 ? 'bg-[#72BBEF] hover:bg-[#5AAEEB]' : 'bg-[#BAE0FA] hover:bg-[#9FD2F7]',
                              isSelected(match.id, rowName, 'back') && ci === 2 && 'ring-2 ring-inset ring-[#117A53]'
                            )}
                          >
                            <span className="text-[11px] font-bold text-gray-900 leading-none">
                              {cell.odds.toFixed(2)}
                            </span>
                            <span className="mt-0.5 text-[9px] text-gray-700 leading-none">{cell.stake}K</span>
                          </button>
                        ))}
                        {layLevels.map((cell, ci) => (
                          <button
                            key={`l-${ci}`}
                            type="button"
                            onClick={() => handleSelectOdds(rowName, 'lay', cell.odds)}
                            className={clsx(
                              'flex h-10 flex-col items-center justify-center border-r border-white/70 transition',
                              ci === 0 ? 'bg-[#FAA9BA] hover:bg-[#F792A7]' : 'bg-[#FAD7DF] hover:bg-[#F8C2CE]',
                              isSelected(match.id, rowName, 'lay') && ci === 0 && 'ring-2 ring-inset ring-[#117A53]'
                            )}
                          >
                            <span className="text-[11px] font-bold text-gray-900 leading-none">
                              {cell.odds.toFixed(2)}
                            </span>
                            <span className="mt-0.5 text-[9px] text-gray-700 leading-none">{cell.stake}K</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Inline Mobile Betslip (Under Clicked Row) */}
                    {isThisRowSelected && (
                      <div className="w-full">
                        <InlineBetslip
                          selection={activeSelection}
                          onClose={() => {
                            setActiveSelectionId(null);
                            removeSelection(activeSelection.id);
                          }}
                          maxBet={5000}
                          minBet={100}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Football Extra Markets (Half Time, O/U 2.5, O/U 3.5) */}
          {detail.extraMarkets.map((em) => (
            <div key={em.id} className="overflow-hidden rounded border border-gray-200 bg-white shadow-2xs">
              <div className="grid grid-cols-[1fr_240px] sm:grid-cols-[1fr_360px] items-center border-b border-gray-200 bg-gray-50/70 px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <Star className="h-3.5 w-3.5 text-gray-600" />
                  <span className="text-xs font-extrabold text-gray-900">{em.title}</span>
                  <span className="text-[10px] font-bold text-gray-600">( {em.minMax} )</span>
                  {em.cashout && (
                    <span className="rounded bg-[#C09A9E] px-2 py-0.5 text-[9px] font-bold text-white">
                      Cashout
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 text-center text-[10px] font-bold text-gray-700">
                  <span>BACK</span>
                  <span>LAY</span>
                </div>
              </div>
              <div className="divide-y divide-gray-200">
                {em.rows.map((row) => {
                  const marketLabel = `${em.title} - ${row.label}`;
                  const isThisRowSelected =
                    activeSelection &&
                    activeSelection.matchId === match.id &&
                    activeSelection.marketLabel === marketLabel;

                  return (
                    <div key={row.label} className="flex flex-col">
                      <div className="grid grid-cols-[1fr_240px] sm:grid-cols-[1fr_360px] items-center">
                        <div className="px-3 py-2 text-xs font-bold text-gray-900 truncate">{row.label}</div>
                        <div className="grid grid-cols-6">
                          {row.back.map((c, ci) => (
                            <button
                              key={`eb-${ci}`}
                              type="button"
                              onClick={() => handleSelectOdds(marketLabel, 'back', c.odds)}
                              className={clsx(
                                'flex h-10 flex-col items-center justify-center border-r border-white/70',
                                ci === 2 ? 'bg-[#72BBEF] hover:bg-[#5AAEEB]' : 'bg-[#BAE0FA]'
                              )}
                            >
                              <span className="text-[11px] font-bold text-gray-900 leading-none">
                                {c.odds.toFixed(2)}
                              </span>
                              <span className="mt-0.5 text-[9px] text-gray-700 leading-none">
                                {Math.round(c.stake / 1000)}K
                              </span>
                            </button>
                          ))}
                          {row.lay.map((c, ci) => (
                            <button
                              key={`el-${ci}`}
                              type="button"
                              onClick={() => handleSelectOdds(marketLabel, 'lay', c.odds)}
                              className={clsx(
                                'flex h-10 flex-col items-center justify-center border-r border-white/70',
                                ci === 0 ? 'bg-[#FAA9BA] hover:bg-[#F792A7]' : 'bg-[#FAD7DF]'
                              )}
                            >
                              <span className="text-[11px] font-bold text-gray-900 leading-none">
                                {c.odds.toFixed(2)}
                              </span>
                              <span className="mt-0.5 text-[9px] text-gray-700 leading-none">
                                {Math.round(c.stake / 1000)}K
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Inline Betslip */}
                      {isThisRowSelected && (
                        <div className="w-full">
                          <InlineBetslip
                            selection={activeSelection}
                            onClose={() => {
                              setActiveSelectionId(null);
                              removeSelection(activeSelection.id);
                            }}
                            maxBet={25000}
                            minBet={100}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Cricket-Specific Markets: Genie Combo + Line */}
          {detail.cricketCombos && (
            <div className="space-y-2">
              {detail.cricketCombos.map((combo, ci) => {
                const isComboSelected =
                  activeSelection &&
                  activeSelection.matchId === match.id &&
                  activeSelection.marketLabel === combo.title;

                return (
                  <div key={ci} className="overflow-hidden rounded border border-gray-200 bg-white shadow-2xs">
                    <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-3 py-1.5">
                      <div className="flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5 text-gray-600" />
                        <span className="text-xs font-extrabold text-gray-900">
                          Genie Combo Special Bet{' '}
                          <span className="font-bold text-gray-600">(MIN:100 MAX:10K)</span>
                        </span>
                      </div>
                      <span className="pr-8 text-[10px] font-bold text-gray-700">BACK</span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2">
                      <div className="text-xs font-bold text-gray-800 space-y-0.5">
                        <p className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-yellow-400" />
                          <span>{combo.title}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-600">
                          <span className="h-2 w-2 rounded-full bg-yellow-400" />
                          <span>{combo.subtitle}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectOdds(combo.title, 'back', combo.odds)}
                        className={clsx(
                          'flex h-10 w-24 flex-col items-center justify-center rounded bg-[#9FD2F7] hover:bg-[#72BBEF]',
                          isComboSelected && 'ring-2 ring-inset ring-[#117A53]'
                        )}
                      >
                        <span className="text-xs font-bold text-gray-900">{combo.odds}</span>
                        <span className="text-[9px] text-gray-700">0.00K</span>
                      </button>
                    </div>

                    {/* Inline Betslip */}
                    {isComboSelected && (
                      <div className="w-full">
                        <InlineBetslip
                          selection={activeSelection}
                          onClose={() => {
                            setActiveSelectionId(null);
                            removeSelection(activeSelection.id);
                          }}
                          maxBet={10000}
                          minBet={100}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {detail.cricketLines && (
            <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-2xs">
              <div className="bg-[#0F2634] px-3 py-1.5 text-xs font-bold text-white">Line</div>
              <div className="divide-y divide-gray-200">
                {detail.cricketLines.map((line) => (
                  <div key={line.label} className="grid grid-cols-[1fr_240px] items-center px-3 py-2">
                    <span className="text-xs font-bold text-gray-900">{line.label}</span>
                    <div className="relative grid grid-cols-3 gap-1 overflow-hidden rounded bg-[#52525B] px-2 py-1 text-center text-[10px] text-white">
                      <div>
                        <p className="font-bold">{line.back}</p>
                        <p>{line.backStake}</p>
                      </div>
                      <div>
                        <p className="font-bold">{line.lay}</p>
                        <p>{line.layStake}</p>
                      </div>
                      <div className="text-right text-[9px]">
                        <p>Min Bet :100</p>
                        <p>Max Bet :25K</p>
                      </div>
                      {line.suspended && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/35 text-xs font-extrabold uppercase tracking-wider text-red-500">
                          SUSPENDED
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Premium Market (Sport-Themed Yellow or Purple!) */}
          <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-2xs">
            <div className="bg-[#0F2634] px-3 py-2 text-center text-xs font-bold text-white">
              Premium Market
            </div>

            {/* Category Sub-Tabs */}
            <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-white p-2">
              {(detail.sportType === 'tennis'
                ? ['Markets', 'My Bets']
                : ['All', 'Match', 'Innings', 'Over', 'Player', 'Other', 'My Bets']
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPremiumTab(tab)}
                  className={clsx(
                    'rounded px-3 py-1 text-[11px] font-bold transition',
                    premiumTab === tab
                      ? isPurple
                        ? 'bg-[#7E22CE] text-white'
                        : 'bg-[#FACC15] text-gray-900'
                      : isPurple
                        ? 'bg-[#9333EA] text-white hover:bg-[#7E22CE]'
                        : 'bg-[#FDE047]/80 text-gray-800 hover:bg-[#FACC15]'
                  )}
                >
                  {tab}
                </button>
              ))}
              <span
                className={clsx(
                  'flex h-6 w-6 items-center justify-center rounded',
                  isPurple ? 'bg-[#7E22CE] text-white' : 'bg-[#FACC15] text-gray-900'
                )}
              >
                <Info className="h-3.5 w-3.5" />
              </span>
            </div>

            {/* Accordions */}
            {premiumTab === 'My Bets' ? (
              <div className="p-4 text-center text-xs text-gray-500">There is no open bets</div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredPremium.map((pm) => {
                  const isOpen = !!openAccordions[pm.id];
                  return (
                    <div key={pm.id}>
                      <button
                        type="button"
                        onClick={() => toggleAccordion(pm.id)}
                        className={clsx(
                          'flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold transition',
                          isPurple
                            ? 'bg-[#7E22CE] text-white hover:bg-[#6B21A8]'
                            : 'bg-[#FACC15] text-gray-900 hover:bg-[#EAB308]'
                        )}
                      >
                        <span>{pm.title}</span>
                        {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      </button>

                      {isOpen && (
                        <div className="divide-y divide-gray-100 bg-white">
                          {pm.selections.map((sel) => {
                            const marketLabel = `${pm.title}: ${sel.label}`;
                            const isSelSelected =
                              activeSelection &&
                              activeSelection.matchId === match.id &&
                              activeSelection.marketLabel === marketLabel;

                            return (
                              <div key={sel.label} className="flex flex-col">
                                <div className="flex items-center justify-between px-3 py-1.5">
                                  <span className="text-xs font-semibold text-gray-800">{sel.label}</span>
                                  {sel.suspended ? (
                                    <div className="flex h-8 w-28 items-center justify-center rounded bg-[#D7ECFC] text-gray-500">
                                      <Lock className="h-3.5 w-3.5" />
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleSelectOdds(marketLabel, 'back', sel.odds)}
                                      className={clsx(
                                        'flex h-8 w-28 items-center justify-center rounded bg-[#72BBEF] text-xs font-bold text-gray-900 transition hover:bg-[#5AAEEB]',
                                        isSelSelected && 'ring-2 ring-inset ring-[#117A53]'
                                      )}
                                    >
                                      {sel.odds.toFixed(2)}
                                    </button>
                                  )}
                                </div>

                                {/* Inline Betslip */}
                                {isSelSelected && (
                                  <div className="w-full">
                                    <InlineBetslip
                                      selection={activeSelection}
                                      onClose={() => {
                                        setActiveSelectionId(null);
                                        removeSelection(activeSelection.id);
                                      }}
                                      maxBet={5000}
                                      minBet={100}
                                    />
                                  </div>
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

        {/* Right Column: Live Stream + Available Credit + Betslip (Desktop View) */}
        <div className="hidden lg:block">
          <MatchBetslipSidebar />
        </div>
      </div>

      {/* Floating MINI GAMES button (bottom left, exactly like screenshot) */}
      <Link
        href="/casino"
        className="fixed bottom-16 sm:bottom-6 left-3 z-40 flex flex-col items-center justify-center h-12 w-12 rounded-full bg-white shadow-xl border-2 border-pink-400 text-pink-600 transition hover:scale-105 active:scale-95 group"
        aria-label="Mini Games"
      >
        <Dices className="h-5 w-5 text-pink-600 group-hover:rotate-12 transition-transform" />
        <span className="text-[7px] font-black uppercase tracking-tighter leading-none mt-0.5 text-pink-600">
          Mini Games
        </span>
      </Link>
    </div>
  );
}
