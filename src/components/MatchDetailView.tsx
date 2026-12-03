'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ExternalLink, Info, Lock, Minus, MonitorPlay, Plus, Star, Tv, X } from 'lucide-react';
import clsx from 'clsx';
import { getMatchDetailData } from '@/data/matchDetails';
import { formatMatchShortDate } from '@/data/reddy66';
import { useBetSlip } from '@/context/BetSlipContext';
import { useLiveFeed } from '@/context/LiveFeedContext';
import { useSports } from '@/context/SportsContext';
import { MatchScorecard } from '@/components/MatchScorecard';
import { MatchBetslipSidebar } from '@/components/MatchBetslipSidebar';
import { InlineBetslip } from '@/components/InlineBetslip';
import { isMarketTradeable, orderMatchOddsRunners } from '@/lib/providers/sports/odds-math';
import { getMatchWidgetUrls, openLiveTvPopup } from '@/lib/widgets/scoreWidget';
import type {
  BetSelection,
  ExchangeMarket,
  ExchangeMarketResult,
  ExchangePriceCell,
  ExchangeRunner,
  Match,
} from '@/types';

const MOCK_FANCY_TABS = [
  'All',
  'SESSIONS',
  'ODD/EVEN',
  'W/P MARKET',
  'EXTRA MARKET',
  'METER',
  'Last Digit',
];

const MOCK_FANCY_ROWS = [
  { id: 'f-1', title: '6 Over Runs', category: 'SESSIONS', no: 44, noRate: 100, yes: 46, yesRate: 100, minMax: 'MIN:100 MAX:25K' },
  { id: 'f-2', title: '10 Over Runs', category: 'SESSIONS', no: 79, noRate: 100, yes: 81, yesRate: 100, minMax: 'MIN:100 MAX:25K' },
  { id: 'f-3', title: '20 Over Runs', category: 'SESSIONS', no: 168, noRate: 100, yes: 171, yesRate: 100, minMax: 'MIN:100 MAX:50K' },
  { id: 'f-4', title: '1st Over Odd/Even', category: 'ODD/EVEN', no: 1.95, noRate: 100, yes: 1.95, yesRate: 100, minMax: 'MIN:100 MAX:10K' },
  { id: 'f-5', title: 'Fall of 1st Wicket', category: 'W/P MARKET', no: 24, noRate: 100, yes: 26, yesRate: 100, minMax: 'MIN:100 MAX:25K' },
  { id: 'f-6', title: 'Match Total Sixes', category: 'EXTRA MARKET', no: 14, noRate: 100, yes: 15, yesRate: 100, minMax: 'MIN:100 MAX:15K' },
  { id: 'f-7', title: '100 Meter Sixes', category: 'METER', no: 95, noRate: 100, yes: 105, yesRate: 100, minMax: 'MIN:100 MAX:10K' },
];

function formatLiquidity(size: number): string {
  if (!Number.isFinite(size) || size <= 0) return '-';
  if (size >= 100_000) return `${(size / 1000).toFixed(0)}K`;
  if (size >= 1000) return `${(size / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.round(size));
}

function classifyFancyCategory(market: ExchangeMarket): string {
  const n = market.name.toLowerCase();
  if (market.format === 'range' || n.includes('khado')) return 'KHADO / RANGE';
  if (n.includes('last digit') || n.includes('digit')) return 'LAST DIGIT';
  if (n.includes('odd/even') || n.includes('odd even')) return 'ODD/EVEN';
  if (
    n.includes('wicket') ||
    n.includes('fall of') ||
    n.includes('partnership') ||
    n.includes('batsman')
  ) {
    return 'W/P MARKET';
  }
  if (market.format === 'line') return 'SESSIONS';
  return 'OTHER';
}

function MarketStatusBadge({ market }: { market: ExchangeMarket }) {
  if (market.stale) {
    return (
      <span className="rounded bg-[#dc2626] px-2 py-0.5 text-[10px] font-black uppercase text-white">
        SUSPENDED
      </span>
    );
  }
  if (market.status === 'OPEN') return null;
  const label = market.status === 'BALL_RUNNING' ? 'BALL RUNNING' : market.status;
  return (
    <span className="rounded bg-[#dc2626] px-2 py-0.5 text-[10px] font-black uppercase text-white">
      {label}
    </span>
  );
}

interface FeedLadderCardProps {
  market: ExchangeMarket;
  match: Match;
  matchTitle: string;
  isStarred: boolean;
  isPrimary: boolean;
  onToggleStar: () => void;
  onShowRules: () => void;
  activeSelection?: BetSelection;
  isSelected: (matchId: string, marketLabel: string, type: 'back' | 'lay') => boolean;
  onPickCell: (sel: Omit<BetSelection, 'id' | 'stake'>) => void;
  onClearSelection: () => void;
}

function FeedLadderCard({
  market,
  match,
  matchTitle,
  isStarred,
  isPrimary,
  onToggleStar,
  onShowRules,
  activeSelection,
  isSelected,
  onPickCell,
  onClearSelection,
}: FeedLadderCardProps) {
  const isRate = market.format === 'rate';
  const orderedRunners =
    market.type === 'match_odds'
      ? orderMatchOddsRunners(market.runners, match.teamA, match.teamB)
      : market.runners;

  const marketOpen = isMarketTradeable(market);
  const marketLockLabel = market.stale
    ? 'SUSPENDED'
    : market.status === 'BALL_RUNNING'
      ? 'BALL RUNNING'
      : market.status;

  const renderPrice = (price: number) =>
    isRate ? String(Math.round(price)) : price.toFixed(2);

  return (
    <div className="overflow-hidden border border-[#dee2e6] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0f2462D9] px-3 py-1.5 text-white">
        <div className="flex items-center gap-2">
          {isPrimary ? (
            <button
              type="button"
              onClick={onToggleStar}
              title="Add To Multi Markets"
              className="flex items-center gap-1 text-xs font-bold uppercase hover:text-[#fab418]"
            >
              <Star
                className={clsx(
                  'h-4 w-4',
                  isStarred ? 'fill-[#fab418] text-[#fab418]' : 'text-white'
                )}
              />
              <span>{market.name}</span>
            </button>
          ) : (
            <span className="text-xs font-bold uppercase">{market.name}</span>
          )}
          <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black text-black">
            CASHOUT
          </span>
          <MarketStatusBadge market={market} />
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold">
          <span>MIN:100 MAX:{isRate ? '25K' : '5L'}</span>
          <button type="button" onClick={onShowRules} aria-label="Market rules">
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_140px] min-[921px]:grid-cols-[1fr_360px] items-center border-b border-[#dee2e6] bg-[#f2f2f2] px-3 py-1 text-[11px] font-bold text-[#343a40]">
        <span />
        <div className="grid grid-cols-2 text-center">
          <span>BACK</span>
          <span>LAY</span>
        </div>
      </div>

      <div className="divide-y divide-[#dee2e6]">
        {orderedRunners.map((runner: ExchangeRunner) => {
          const tradeable = isMarketTradeable(market, runner);
          const runnerLabel = isPrimary ? runner.name : `${market.name} - ${runner.name}`;

          // Best back sits at index 0 from Fancy Odds -> desktop puts [2, 1, 0] left-to-right
          const back3: Array<ExchangePriceCell | undefined> = [
            runner.back[2],
            runner.back[1],
            runner.back[0],
          ];
          const lay3: Array<ExchangePriceCell | undefined> = [
            runner.lay[0],
            runner.lay[1],
            runner.lay[2],
          ];

          const bestBack = runner.back[0];
          const bestLay = runner.lay[0];

          const isRowSelected =
            activeSelection &&
            activeSelection.matchId === match.id &&
            activeSelection.marketLabel === runnerLabel &&
            (!activeSelection.marketId || activeSelection.marketId === market.id);

          const buildSelection = (
            side: 'back' | 'lay',
            cell: ExchangePriceCell
          ): Omit<BetSelection, 'id' | 'stake'> => ({
            matchId: match.id,
            matchTitle,
            marketLabel: runnerLabel,
            type: side,
            odds: isRate
              ? Number((1 + cell.price / 100).toFixed(2))
              : Math.round(cell.price * 100) / 100,
            marketId: market.id,
            marketName: market.name,
            marketType: market.type,
            format: market.format,
            runnerId: runner.id,
            selectionName: runner.name,
            rate: isRate ? Math.round(cell.price * 100) / 100 : undefined,
          });

          return (
            <div key={runner.id}>
              <div className="relative grid grid-cols-[1fr_140px] min-[921px]:grid-cols-[1fr_360px] items-center">
                <div className="truncate px-3 py-2 text-xs font-bold text-[#212529]">
                  {runner.name}
                </div>

                {/* Mobile 1 Back + 1 Lay */}
                <div className="relative grid grid-cols-2 min-[921px]:hidden">
                  {bestBack ? (
                    <button
                      type="button"
                      disabled={!tradeable}
                      onClick={() => onPickCell(buildSelection('back', bestBack))}
                      className={clsx(
                        'flex h-10 flex-col items-center justify-center border-r border-white bg-[#72BBEF]',
                        isSelected(match.id, runnerLabel, 'back') &&
                          'ring-2 ring-inset ring-[#0f2462]'
                      )}
                    >
                      <span className="text-[13px] font-black text-black leading-none">
                        {renderPrice(bestBack.price)}
                      </span>
                      <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                        {formatLiquidity(bestBack.size)}
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-10 items-center justify-center border-r border-white bg-[#b2d9ff]/45 text-xs text-[#343a40]">
                      -
                    </div>
                  )}

                  {bestLay ? (
                    <button
                      type="button"
                      disabled={!tradeable}
                      onClick={() => onPickCell(buildSelection('lay', bestLay))}
                      className={clsx(
                        'flex h-10 flex-col items-center justify-center bg-[#FAA9BA]',
                        isSelected(match.id, runnerLabel, 'lay') &&
                          'ring-2 ring-inset ring-[#0f2462]'
                      )}
                    >
                      <span className="text-[13px] font-black text-black leading-none">
                        {renderPrice(bestLay.price)}
                      </span>
                      <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                        {formatLiquidity(bestLay.size)}
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-10 items-center justify-center bg-[#ffc3dc]/45 text-xs text-[#343a40]">
                      -
                    </div>
                  )}

                  {!tradeable && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/65 text-[10px] font-black uppercase text-[#ff3c3c]">
                      {!marketOpen ? marketLockLabel : runner.status || 'SUSPENDED'}
                    </div>
                  )}
                </div>

                {/* Desktop 3 Back + 3 Lay Ladder */}
                <div className="relative hidden min-[921px]:grid grid-cols-6">
                  {back3.map((cell, ci) =>
                    cell ? (
                      <button
                        key={`b-${ci}`}
                        type="button"
                        disabled={!tradeable}
                        onClick={() => onPickCell(buildSelection('back', cell))}
                        className={clsx(
                          'flex h-10 flex-col items-center justify-center border-r border-white',
                          ci === 2
                            ? 'bg-[#A7D8FD] hover:bg-[#72BBEF]'
                            : 'bg-[#b2d9ff]/65 hover:bg-[#A7D8FD]',
                          isSelected(match.id, runnerLabel, 'back') &&
                            ci === 2 &&
                            'ring-2 ring-inset ring-[#0f2462]'
                        )}
                      >
                        <span className="text-[13px] font-black text-black leading-none">
                          {renderPrice(cell.price)}
                        </span>
                        <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                          {formatLiquidity(cell.size)}
                        </span>
                      </button>
                    ) : (
                      <div
                        key={`b-${ci}`}
                        className="flex h-10 items-center justify-center border-r border-white bg-[#b2d9ff]/45 text-xs text-[#343a40]"
                      >
                        -
                      </div>
                    )
                  )}

                  {lay3.map((cell, ci) =>
                    cell ? (
                      <button
                        key={`l-${ci}`}
                        type="button"
                        disabled={!tradeable}
                        onClick={() => onPickCell(buildSelection('lay', cell))}
                        className={clsx(
                          'flex h-10 flex-col items-center justify-center border-r border-white',
                          ci === 0
                            ? 'bg-[#F9C9D4] hover:bg-[#FAA9BA]'
                            : 'bg-[#ffc3dc]/60 hover:bg-[#F9C9D4]',
                          isSelected(match.id, runnerLabel, 'lay') &&
                            ci === 0 &&
                            'ring-2 ring-inset ring-[#0f2462]'
                        )}
                      >
                        <span className="text-[13px] font-black text-black leading-none">
                          {renderPrice(cell.price)}
                        </span>
                        <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                          {formatLiquidity(cell.size)}
                        </span>
                      </button>
                    ) : (
                      <div
                        key={`l-${ci}`}
                        className="flex h-10 items-center justify-center border-r border-white bg-[#ffc3dc]/45 text-xs text-[#343a40]"
                      >
                        -
                      </div>
                    )
                  )}

                  {!tradeable && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/65 text-[11px] font-black uppercase tracking-wide text-[#ff3c3c]">
                      {!marketOpen ? marketLockLabel : runner.status || 'SUSPENDED'}
                    </div>
                  )}
                </div>
              </div>

              {isRowSelected && activeSelection && (
                <div className="min-[921px]:hidden">
                  <InlineBetslip selection={activeSelection} onClose={onClearSelection} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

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
  const {
    subscribeMatch,
    getLiveMarketTick,
    getLiveExchangeMarketsForMatch,
    isMarketRemoved,
    getLiveMarketResults,
    getEventPatch,
  } = useLiveFeed();
  const { matches } = useSports();

  const contextMatch = matches.find((m) => m.id === matchId) || null;
  const [fetchedMatch, setFetchedMatch] = useState<Match | null>(null);
  const [fetchStatus, setFetchStatus] = useState<'loading' | 'ready' | 'not_found'>('loading');

  useEffect(() => {
    let cancelled = false;
    setFetchStatus('loading');
    fetch(`/api/sports/match/${encodeURIComponent(matchId)}`)
      .then((r) => r.json())
      .then((j) => {
        if (cancelled) return;
        if (j?.success && j.match) {
          setFetchedMatch(j.match as Match);
          setFetchStatus('ready');
        } else {
          setFetchStatus(contextMatch ? 'ready' : 'not_found');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchStatus(contextMatch ? 'ready' : 'not_found');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [matchId]); // Always fetch full detail including bookmaker/fancy markets even if contextMatch exists

  useEffect(() => {
    subscribeMatch(matchId);
    return () => subscribeMatch(null);
  }, [matchId, subscribeMatch]);

  const baseMatch = fetchedMatch || contextMatch;
  const eventPatch = getEventPatch(matchId);

  const match: Match | null = useMemo(() => {
    if (!baseMatch) return null;
    if (!eventPatch) return baseMatch;
    return {
      ...baseMatch,
      isLive: eventPatch.inplay ?? baseMatch.isLive,
    };
  }, [baseMatch, eventPatch]);

  // Merge REST exchangeMarkets with live SSE updates & removals
  const mergedExchangeMarkets = useMemo<ExchangeMarket[]>(() => {
    const restMarkets = match?.exchangeMarkets || [];
    const liveUpdates = getLiveExchangeMarketsForMatch(matchId);
    const byId = new Map<string, ExchangeMarket>();
    for (const m of restMarkets) byId.set(m.id, m);
    for (const m of liveUpdates) byId.set(m.id, m);

    return Array.from(byId.values()).filter((m) => !isMarketRemoved(matchId, m.id));
  }, [match?.exchangeMarkets, matchId, getLiveExchangeMarketsForMatch, isMarketRemoved]);

  const mergedSettledResults = useMemo<ExchangeMarketResult[]>(() => {
    const base = match?.settledMarkets || [];
    const live = getLiveMarketResults(matchId);
    const byId = new Map<string, ExchangeMarketResult>();
    for (const r of base) byId.set(r.marketId, r);
    for (const r of live) byId.set(r.marketId, r);
    return Array.from(byId.values());
  }, [match?.settledMarkets, matchId, getLiveMarketResults]);

  const isFeedMode = Boolean(matchId.startsWith('ev_') || mergedExchangeMarkets.length > 0);

  const [activeSelectionId, setActiveSelectionId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'odds' | 'matched'>('odds');
  const [fancyTab, setFancyTab] = useState<string>('All');
  const [premiumTab, setPremiumTab] = useState<string>('All');
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [showAllSettled, setShowAllSettled] = useState(false);

  const detail = match
    ? getMatchDetailData(match)
    : getMatchDetailData({
        id: matchId,
        sportId: 'cricket',
        league: '',
        teamA: '—',
        teamB: '—',
        isLive: false,
        startTime: new Date().toISOString(),
        markets: [],
      });

  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    detail.premiumMarkets.slice(0, 4).forEach((pm) => {
      init[pm.id] = true;
    });
    return init;
  });

  if (!match) {
    if (fetchStatus === 'not_found') {
      return (
        <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 bg-white p-6 text-center">
          <p className="text-sm font-bold text-[#212529]">Match not found or no longer active.</p>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded bg-[#0f2462] px-4 py-1.5 text-xs font-bold uppercase text-white"
          >
            Go Back
          </button>
        </div>
      );
    }
    return (
      <div className="flex min-h-[200px] items-center justify-center text-xs font-bold text-[#343a40]">
        Loading match...
      </div>
    );
  }

  const matchTitle = match.teamB ? `${match.teamA} v ${match.teamB}` : match.teamA;
  const widgetUrls = getMatchWidgetUrls(match.id);
  const activeSelection =
    selections.find((s) => s.id === activeSelectionId) || selections[selections.length - 1];

  const handleSelectMockOdds = (marketLabel: string, type: 'back' | 'lay', odds: number) => {
    const selId = `${match.id}-${marketLabel}-${type}`;
    if (activeSelectionId === selId) {
      setActiveSelectionId(null);
      removeSelection(selId);
    } else {
      setActiveSelectionId(selId);
      addSelection({
        id: selId,
        matchId: match.id,
        matchTitle,
        marketLabel,
        type,
        odds,
        stake: 0,
      });
    }
  };

  const handlePickFeedCell = (sel: Omit<BetSelection, 'id' | 'stake'>) => {
    const selId = `${sel.matchId}-${sel.marketId || sel.marketLabel}-${sel.runnerId || ''}-${sel.type}`;
    if (activeSelectionId === selId) {
      setActiveSelectionId(null);
      removeSelection(selId);
    } else {
      setActiveSelectionId(selId);
      addSelection({
        ...sel,
        odds: Math.round(sel.odds * 100) / 100,
        id: selId,
        stake: 0,
      });
    }
  };

  const isStarred = isMultiMarket(match.id);
  const isCricket = match.sportId === 'cricket';
  const isRacing = match.sportId === 'horse-racing' || match.sportId === 'greyhound-racing';
  const isPurple = detail.premiumTheme === 'purple';

  // Feed-grouped market lists
  const matchOddsMarkets = mergedExchangeMarkets
    .filter((m) => m.type === 'match_odds')
    .sort((a, b) => {
      const aPrimary = a.name.trim().toLowerCase() === 'match odds' ? 0 : 1;
      const bPrimary = b.name.trim().toLowerCase() === 'match odds' ? 0 : 1;
      return aPrimary - bPrimary;
    });
  const bookmakerMarkets = mergedExchangeMarkets.filter((m) => m.type === 'bookmaker');
  const fancyMarkets = mergedExchangeMarkets.filter((m) => m.type === 'fancy');

  const feedFancyCategories = Array.from(
    new Set(fancyMarkets.map((m) => classifyFancyCategory(m)))
  );
  const feedFancyTabs = ['All', ...feedFancyCategories];
  const visibleFeedFancy = fancyMarkets.filter(
    (m) => fancyTab === 'All' || classifyFancyCategory(m) === fancyTab
  );

  // Mock fallback lists
  const filteredMockFancy = MOCK_FANCY_ROWS.filter(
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
                <h1 className="truncate text-sm font-black uppercase">{matchTitle}</h1>
                <p className="text-[11px] font-semibold text-white/80">
                  {formatMatchShortDate(match.startTime)} • {match.league}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {widgetUrls && (
                <>
                  <a
                    href={widgetUrls.scorecardUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1 rounded bg-white/15 px-2 py-1 text-[10px] font-bold uppercase text-white hover:bg-white/25"
                  >
                    <span>Scorecard</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openLiveTvPopup(widgetUrls.liveTvUrl)}
                    className="inline-flex items-center gap-1 rounded bg-[#fab418] px-2 py-1 text-[10px] font-black uppercase text-black hover:brightness-95"
                  >
                    <Tv className="h-3 w-3" />
                    <span>Live TV</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setRulesModalOpen(true)}
                className="rounded p-1 hover:bg-white/15"
                aria-label="Market rules"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
          </div>

          <MatchScorecard match={match} />

          {/* Mobile Tabs: Odds | Matched Bet (0) */}
          <div className="mob-view flex items-center justify-between border border-[#dee2e6] bg-[#f2f2f2]">
            <div className="flex">
              <button
                type="button"
                onClick={() => setMobileTab('odds')}
                className={clsx(
                  'px-4 py-2 text-xs font-bold uppercase',
                  mobileTab === 'odds' ? 'bg-[#0f2462] text-white' : 'bg-[#cccccc] text-black'
                )}
              >
                Odds
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('matched')}
                className={clsx(
                  'px-4 py-2 text-xs font-bold uppercase',
                  mobileTab === 'matched' ? 'bg-[#0f2462] text-white' : 'bg-[#cccccc] text-black'
                )}
              >
                Matched Bet ({placedBets.filter((b) => b.status === 'open').length})
              </button>
            </div>
              <button
                type="button"
                onClick={() => {
                  if (widgetUrls) openLiveTvPopup(widgetUrls.liveTvUrl);
                  else router.push('#scorecard');
                }}
                className="pr-2 text-[#0f2462]"
                aria-label={widgetUrls ? 'Watch Live TV' : 'Live stream info'}
              >
                <MonitorPlay className="h-4 w-4" />
              </button>
          </div>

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
          ) : isFeedMode ? (
            <div className="space-y-2">
              {fetchStatus === 'loading' && mergedExchangeMarkets.length === 0 ? (
                <div className="border border-[#dee2e6] bg-white p-6 text-center text-xs font-bold text-[#343a40]">
                  Loading live markets...
                </div>
              ) : mergedExchangeMarkets.length === 0 ? (
                <div className="border border-[#dee2e6] bg-white p-6 text-center text-xs font-bold text-[#343a40]">
                  No active markets currently offered for this match.
                </div>
              ) : null}

              {/* Real Feed MATCH ODDS */}
              {matchOddsMarkets.map((mkt, idx) => (
                <FeedLadderCard
                  key={mkt.id}
                  market={mkt}
                  match={match}
                  matchTitle={matchTitle}
                  isPrimary={idx === 0}
                  isStarred={isStarred}
                  onToggleStar={() => toggleMultiMarket(match.id)}
                  onShowRules={() => setRulesModalOpen(true)}
                  activeSelection={activeSelection}
                  isSelected={isSelected}
                  onPickCell={handlePickFeedCell}
                  onClearSelection={() => {
                    if (activeSelection) removeSelection(activeSelection.id);
                    setActiveSelectionId(null);
                  }}
                />
              ))}

              {/* Real Feed BOOKMAKER */}
              {bookmakerMarkets.length > 0 && (
                <>
                  <div className="bg-[#f2f2f2] px-3 py-1 text-center text-[11px] font-bold uppercase text-[#8b0000]">
                    THE HIGHEST ODDS ALLOWED IN OUR EXCHANGE
                  </div>
                  {bookmakerMarkets.map((mkt) => (
                    <FeedLadderCard
                      key={mkt.id}
                      market={mkt}
                      match={match}
                      matchTitle={matchTitle}
                      isPrimary={false}
                      isStarred={false}
                      onToggleStar={() => {}}
                      onShowRules={() => setRulesModalOpen(true)}
                      activeSelection={activeSelection}
                      isSelected={isSelected}
                      onPickCell={handlePickFeedCell}
                      onClearSelection={() => {
                        if (activeSelection) removeSelection(activeSelection.id);
                        setActiveSelectionId(null);
                      }}
                    />
                  ))}
                </>
              )}

              {/* Real Feed FANCY (line / range / decimal) */}
              {fancyMarkets.length > 0 && (
                <div className="overflow-hidden border border-[#dee2e6] bg-white">
                  <div className="flex items-center justify-between bg-[#0f2462] px-3 py-1.5 text-white">
                    <span className="text-xs font-black uppercase">
                      FANCY ({fancyMarkets.length})
                    </span>
                    <span className="text-[10px] font-bold">Live Sessions / Khado / Odd-Even</span>
                  </div>

                  <div className="scrollbar-hide flex items-center gap-1 overflow-x-auto bg-[#cccccc] p-1">
                    {feedFancyTabs.map((t) => (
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

                  <div className="divide-y divide-[#dee2e6]">
                    <div className="grid grid-cols-[1fr_140px_90px] items-center bg-[#f2f2f2] px-3 py-1 text-[10px] font-bold text-[#343a40]">
                      <span>Market</span>
                      <div className="grid grid-cols-2 text-center">
                        <span>NO</span>
                        <span>YES</span>
                      </div>
                      <span className="text-right">Status</span>
                    </div>

                    {visibleFeedFancy.map((fm) => {
                      const tradeable = isMarketTradeable(fm);
                      const statusText = fm.stale
                        ? 'SUSPENDED'
                        : fm.status === 'BALL_RUNNING'
                          ? 'BALL RUNNING'
                          : fm.status;

                      const isFancyRowSelected =
                        activeSelection &&
                        activeSelection.matchId === match.id &&
                        activeSelection.marketId === fm.id;

                      // Multi-runner decimal fancy (e.g. Odd/Even, Last Digit 0-9, Top Batsman)
                      if (fm.format === 'decimal') {
                        return (
                          <div key={fm.id} className="p-2.5">
                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-xs font-bold text-[#212529]">{fm.name}</span>
                              {!tradeable && (
                                <span className="rounded bg-[#dc2626] px-1.5 py-0.5 text-[9px] font-black text-white">
                                  {statusText}
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                              {fm.runners.map((runner) => {
                                const bCell = runner.back[0];
                                const runnerTradeable =
                                  tradeable && (!runner.status || runner.status === 'OPEN');
                                return (
                                  <button
                                    key={runner.id}
                                    type="button"
                                    disabled={!runnerTradeable || !bCell}
                                    onClick={() =>
                                      bCell &&
                                      handlePickFeedCell({
                                        matchId: match.id,
                                        matchTitle,
                                        marketLabel: `${fm.name} - ${runner.name}`,
                                        type: 'back',
                                        odds: Math.round(bCell.price * 100) / 100,
                                        marketId: fm.id,
                                        marketName: fm.name,
                                        marketType: 'fancy',
                                        format: 'decimal',
                                        runnerId: runner.id,
                                        selectionName: runner.name,
                                      })
                                    }
                                    className={clsx(
                                      'flex flex-col items-center justify-center rounded border px-2 py-1.5',
                                      runnerTradeable && bCell
                                        ? 'border-[#72BBEF] bg-[#A7D8FD] hover:bg-[#72BBEF]'
                                        : 'border-[#dee2e6] bg-[#f2f2f2] opacity-70'
                                    )}
                                  >
                                    <span className="max-w-full truncate text-[11px] font-bold text-black">
                                      {runner.name}
                                    </span>
                                    <span className="text-xs font-black text-[#0f2462]">
                                      {bCell ? bCell.price.toFixed(2) : '-'}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            {isFancyRowSelected && activeSelection && (
                              <div className="mt-2 min-[921px]:hidden">
                                <InlineBetslip
                                  selection={activeSelection}
                                  onClose={() => {
                                    removeSelection(activeSelection.id);
                                    setActiveSelectionId(null);
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      }

                      // Line or Range market
                      const runner = fm.runners[0];
                      const noCell = runner?.lay[0];
                      const yesCell = runner?.back[0];
                      const isRange = fm.format === 'range';

                      return (
                        <div key={fm.id}>
                          <div className="relative grid grid-cols-[1fr_140px_90px] items-center">
                            <div className="truncate px-3 py-2 text-xs font-bold text-[#212529]" title={fm.name}>
                              {fm.name}
                            </div>

                            <div className="relative grid grid-cols-2">
                              {!isRange && noCell ? (
                                <button
                                  type="button"
                                  disabled={!tradeable}
                                  onClick={() =>
                                    runner &&
                                    handlePickFeedCell({
                                      matchId: match.id,
                                      matchTitle,
                                      marketLabel: fm.name,
                                      type: 'lay',
                                      odds: noCell.price,
                                      marketId: fm.id,
                                      marketName: fm.name,
                                      marketType: 'fancy',
                                      format: 'line',
                                      runnerId: runner.id,
                                      selectionName: runner.name,
                                      line: noCell.price,
                                      rate: noCell.size > 0 ? noCell.size : 100,
                                    })
                                  }
                                  className="flex h-10 flex-col items-center justify-center border-r border-white bg-[#F9C9D4] hover:bg-[#FAA9BA]"
                                >
                                  <span className="text-xs font-black leading-none text-black">
                                    {noCell.price}
                                  </span>
                                  <span className="text-[9px] font-semibold text-[#343a40]">
                                    {noCell.size || 100}
                                  </span>
                                </button>
                              ) : (
                                <div className="flex h-10 items-center justify-center border-r border-white bg-[#ffc3dc]/45 text-xs text-[#343a40]">
                                  -
                                </div>
                              )}

                              {yesCell ? (
                                <button
                                  type="button"
                                  disabled={!tradeable}
                                  onClick={() =>
                                    runner &&
                                    handlePickFeedCell({
                                      matchId: match.id,
                                      matchTitle,
                                      marketLabel: fm.name,
                                      type: 'back',
                                      odds: yesCell.price,
                                      marketId: fm.id,
                                      marketName: fm.name,
                                      marketType: 'fancy',
                                      format: fm.format,
                                      runnerId: runner.id,
                                      selectionName: runner.name,
                                      line: yesCell.price,
                                      rate: yesCell.size > 0 ? yesCell.size : 100,
                                      rangeWidth: isRange ? (yesCell.width ?? 1) : undefined,
                                    })
                                  }
                                  className="flex h-10 flex-col items-center justify-center bg-[#A7D8FD] hover:bg-[#72BBEF]"
                                >
                                  <span className="text-xs font-black leading-none text-black">
                                    {isRange && yesCell.width
                                      ? `${yesCell.price}–${yesCell.price + yesCell.width - 1}`
                                      : yesCell.price}
                                  </span>
                                  <span className="text-[9px] font-semibold text-[#343a40]">
                                    {yesCell.size || 100}
                                  </span>
                                </button>
                              ) : (
                                <div className="flex h-10 items-center justify-center bg-[#b2d9ff]/45 text-xs text-[#343a40]">
                                  -
                                </div>
                              )}

                              {!tradeable && (
                                <div className="absolute inset-0 flex items-center justify-center bg-[#1f2937]/90 text-[10px] font-black uppercase text-[#fca5a5]">
                                  {statusText}
                                </div>
                              )}
                            </div>

                            <div className="px-2 text-right text-[9px] font-bold">
                              <span className={tradeable ? 'text-[#167122]' : 'text-[#6c757d]'}>
                                {tradeable ? 'OPEN' : 'LOCKED'}
                              </span>
                            </div>
                          </div>

                          {isFancyRowSelected && activeSelection && (
                            <div className="min-[921px]:hidden">
                              <InlineBetslip
                                selection={activeSelection}
                                onClose={() => {
                                  removeSelection(activeSelection.id);
                                  setActiveSelectionId(null);
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Settled Markets History (paginated cleanly) */}
              {mergedSettledResults.length > 0 && (
                <div className="overflow-hidden border border-[#dee2e6] bg-white">
                  <div className="flex items-center justify-between bg-[#343a40] px-3 py-1.5 text-white">
                    <span className="text-xs font-black uppercase">
                      Settled Results ({mergedSettledResults.length})
                    </span>
                    <span className="text-[10px] font-semibold">Feed Verified</span>
                  </div>
                  <div className="divide-y divide-[#dee2e6] text-xs">
                    {(showAllSettled
                      ? mergedSettledResults
                      : mergedSettledResults.slice(0, 15)
                    ).map((res) => (
                      <div
                        key={res.marketId}
                        className="flex items-center justify-between px-3 py-2"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate font-bold text-[#212529]">{res.marketName}</p>
                          <p className="text-[10px] text-[#6c757d]">{res.marketType}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {res.corrected && (
                            <span className="rounded bg-[#fab418] px-1.5 py-0.5 text-[9px] font-black text-black">
                              CORRECTED
                            </span>
                          )}
                          <span
                            className={clsx(
                              'rounded px-2 py-0.5 text-[10px] font-black',
                              res.status === 'VOIDED'
                                ? 'bg-[#6c757d] text-white'
                                : 'bg-[#167122] text-white'
                            )}
                          >
                            {res.status === 'VOIDED'
                              ? 'VOIDED'
                              : res.winner?.name
                                ? res.winner.name
                                : res.result !== undefined
                                  ? `Result: ${res.result}`
                                  : res.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {mergedSettledResults.length > 15 && (
                    <div className="border-t border-[#dee2e6] bg-[#f8f9fa] p-2 text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllSettled((p) => !p)}
                        className="text-xs font-bold text-[#1a3da6] hover:underline"
                      >
                        {showAllSettled
                          ? 'Show Latest 15'
                          : `Show All (${mergedSettledResults.length})`}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {/* Mock Demo Mode MATCH ODDS Table */}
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

                <div className="grid grid-cols-[1fr_140px] min-[921px]:grid-cols-[1fr_360px] items-center border-b border-[#dee2e6] bg-[#f2f2f2] px-3 py-1 text-[11px] font-bold text-[#343a40]">
                  <span />
                  <div className="grid grid-cols-2 text-center">
                    <span>BACK</span>
                    <span>LAY</span>
                  </div>
                </div>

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
                          : mkt.label === 'X'
                            ? 'The Draw'
                            : mkt.label;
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

                          <div className="grid grid-cols-2 min-[921px]:hidden">
                            <button
                              type="button"
                              onClick={() => handleSelectMockOdds(rowName, 'back', b)}
                              className={clsx(
                                'flex h-10 flex-col items-center justify-center border-r border-white bg-[#72BBEF]',
                                isSelected(match.id, rowName, 'back') &&
                                  'ring-2 ring-inset ring-[#0f2462]'
                              )}
                            >
                              <span className="text-[13px] font-black text-black leading-none">
                                {b.toFixed(2)}
                              </span>
                              <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                                {Math.round((mkt.back.stake || 15000) / 1000)}K
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectMockOdds(rowName, 'lay', l)}
                              className={clsx(
                                'flex h-10 flex-col items-center justify-center bg-[#FAA9BA]',
                                isSelected(match.id, rowName, 'lay') &&
                                  'ring-2 ring-inset ring-[#0f2462]'
                              )}
                            >
                              <span className="text-[13px] font-black text-black leading-none">
                                {l.toFixed(2)}
                              </span>
                              <span className="mt-0.5 text-[9px] font-semibold text-[#343a40] leading-none">
                                {Math.round((mkt.lay.stake || 22000) / 1000)}K
                              </span>
                            </button>
                          </div>

                          <div className="hidden min-[921px]:grid grid-cols-6">
                            {backLevels.map((cell, ci) => (
                              <button
                                key={`b-${ci}`}
                                type="button"
                                onClick={() => handleSelectMockOdds(rowName, 'back', cell.odds)}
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
                                onClick={() => handleSelectMockOdds(rowName, 'lay', cell.odds)}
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
                                  onClick={() => handleSelectMockOdds(label, 'back', backVal)}
                                  className="flex h-10 flex-col items-center justify-center border-r border-white bg-[#A7D8FD] hover:bg-[#72BBEF]"
                                >
                                  <span className="text-[13px] font-black text-black leading-none">
                                    {Math.round((backVal - 1) * 100)}
                                  </span>
                                  <span className="text-[9px] font-semibold text-[#343a40]">25K</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSelectMockOdds(label, 'lay', layVal)}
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
                                onClick={() => handleSelectMockOdds(label, 'back', c.odds)}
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
                                onClick={() => handleSelectMockOdds(label, 'lay', c.odds)}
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

              {isCricket && (
                <div className="overflow-hidden border border-[#dee2e6] bg-white">
                  <div className="flex items-center justify-between bg-[#0f2462] px-3 py-1.5 text-white">
                    <span className="text-xs font-black uppercase">FANCY</span>
                    <span className="text-[10px] font-bold">Yes / No Sessions</span>
                  </div>
                  <div className="scrollbar-hide flex items-center gap-1 overflow-x-auto bg-[#cccccc] p-1">
                    {MOCK_FANCY_TABS.map((t) => (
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
                            onClick={() => handleSelectMockOdds(`Last Digit: ${d}`, 'back', 9.5)}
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
                      {filteredMockFancy.map((row) => (
                        <div key={row.id} className="grid grid-cols-[1fr_140px_110px] items-center">
                          <div className="truncate px-3 py-2 text-xs font-bold text-[#212529]">
                            {row.title}
                          </div>
                          <div className="grid grid-cols-2">
                            <button
                              type="button"
                              onClick={() => handleSelectMockOdds(row.title, 'lay', 1.95)}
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
                              onClick={() => handleSelectMockOdds(row.title, 'back', 1.95)}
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
                                        onClick={() => handleSelectMockOdds(mLabel, 'back', sel.odds)}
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
        <div className="web-view self-start min-[921px]:sticky min-[921px]:top-[108px]">
          <MatchBetslipSidebar
            matchId={match.id}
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
              <button
                type="button"
                aria-label="Close market rules"
                onClick={() => setRulesModalOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 p-4 text-xs text-[#212529]">
              <p>1. All Match Odds and Bookmaker bets settle strictly on official match outcomes.</p>
              <p>2. Fancy session runs settle against official feed results (Yes wins at &gt;= line; No wins at &lt; line).</p>
              <p>3. Min bet ₹100; bets are rejected when markets are SUSPENDED or BALL RUNNING.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
