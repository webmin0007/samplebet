'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ExternalLink, Tv, X } from 'lucide-react';
import clsx from 'clsx';
import type { ExchangeMarket, Match } from '@/types';
import { formatMatchShortDate } from '@/data/reddy66';
import { getMatchWidgetUrls } from '@/lib/widgets/scoreWidget';
import { openWidgetWindow, useWidgetStatus } from '@/lib/widgets/useWidgetStatus';
import { LiveTvFallback } from '@/components/LiveTvFallback';
import { partitionFancyMarkets, splitExchangeHeaderMarkets } from '@/lib/providers/sports/fancy-grouping';
import { findPrimaryMatchOddsMarket, orderMatchOddsRunners } from '@/lib/providers/sports/odds-math';

export interface MatchScorecardProps {
  match: Match;
  /** Optional live exchange markets used for real-time Match Stats & Win % slide. */
  markets?: ExchangeMarket[];
  inlineTvActive?: boolean;
  isDesktop?: boolean;
  onToggleLiveTv?: () => void;
}

interface SlideDescriptor {
  id: 'scorecard' | 'stats' | 'tv';
  label: string;
}

// Compact scorecard panel — vendor widget often reports a larger height than
// its visible content (reserving empty space for unloaded sections). We cap
// tightly and let the iframe scroll internally if its real content overflows.
// Fixed compact height for every game — reddy66.io-style; vendor postMessage resize ignored.
const WIDGET_HEIGHT = 200;
const SWIPE_THRESHOLD_PX = 40;

/** Computes normalized implied probability bars from a Match Odds market. */
function buildProbabilitySnapshot(match: Match, markets: ExchangeMarket[]) {
  const primary = findPrimaryMatchOddsMarket(markets);
  if (!primary) return [];
  const ordered = orderMatchOddsRunners(primary.runners, match.teamA, match.teamB);
  const raw = ordered.map((r) => {
    const back = r.back[0]?.price ?? 0;
    const lay = r.lay[0]?.price ?? 0;
    const implied = back > 1 ? 1 / back : 0;
    return { id: r.id, name: r.name, back, lay, implied };
  });
  const sum = raw.reduce((acc, item) => acc + item.implied, 0);
  return raw.map((item) => ({
    ...item,
    pct: sum > 0 ? Math.round((item.implied / sum) * 100) : 0,
  }));
}

/**
 * Collapsible Scorecard Section featuring a horizontal swipe + arrow slider:
 * - Feed matches (`ev_*`): inline Live Scorecard widget (`<iframe>` with postMessage auto-resize),
 *   horizontal 2-column Match Stats & Live Market Snapshot, and on mobile/TV mode Live TV stream.
 * - Demo/mock matches: horizontal split between Stadium Scoreboard Graphic and Player/Team Stats.
 */
export function MatchScorecard({
  match,
  markets = [],
  inlineTvActive = false,
  isDesktop = false,
  onToggleLiveTv,
}: MatchScorecardProps) {
  const [open, setOpen] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  // Memoize so the reference stays stable across renders — prevents slides/effects re-firing
  const widgetUrls = useMemo(() => getMatchWidgetUrls(match.id), [match.id]);
  const isFeedMatch = match.id.startsWith('ev_');
  const s = match.sportId;
  // Vendor blocks framing (X-Frame-Options SAMEORIGIN) on its "no data" page and on Live TV,
  // so verify before rendering an iframe — otherwise Chrome shows a broken "refused to connect" box.
  const scMode = useWidgetStatus(match.id, 'sc', isFeedMatch && !!widgetUrls);
  const tvMode = useWidgetStatus(match.id, 'tv', isFeedMatch && !!widgetUrls && inlineTvActive);

  const slides: SlideDescriptor[] = useMemo(() => {
    const list: SlideDescriptor[] = [
      { id: 'scorecard', label: 'Live Scorecard' },
      { id: 'stats', label: isFeedMatch ? 'Match Stats' : 'Batsmen & Stats' },
    ];
    // Include Live TV slide in slider on mobile (or whenever inline TV is explicitly active)
    if (widgetUrls && (!isDesktop || inlineTvActive)) {
      list.push({ id: 'tv', label: 'Live TV' });
    }
    return list;
  }, [widgetUrls, isFeedMatch, isDesktop, inlineTvActive]);

  // Reset active slide cleanly when switching matches
  useEffect(() => {
    setActiveIndex(0);
  }, [match.id]);

  // Keep index valid if viewport toggles desktop/mobile
  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  // Automatically jump to Live TV slide when mobile TV toggle activates
  useEffect(() => {
    if (inlineTvActive) {
      const tvIdx = slides.findIndex((sl) => sl.id === 'tv');
      if (tvIdx !== -1) setActiveIndex(tvIdx);
    }
  }, [inlineTvActive, slides]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    dragStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    const t = e.changedTouches[0];
    dragStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const probRows = useMemo(() => buildProbabilitySnapshot(match, markets), [match, markets]);
  const marketCounts = useMemo(() => {
    const header = splitExchangeHeaderMarkets(markets);
    const fancy = partitionFancyMarkets(markets.filter((m) => m.type === 'fancy'));
    return {
      total: markets.length,
      matchOdds: header.primaryMatchOdds.length + header.bottomMatchOdds.length,
      bookmaker: header.bookmakerMarkets.length,
      fancy: fancy.allCategorized.length + (fancy.lineSpotlight ? 1 : 0),
      lastDigit: fancy.lastDigitMarkets.length,
    };
  }, [markets]);

  return (
    <div id="scorecard" className="overflow-hidden border border-[#dee2e6] bg-[#060b19]">
      {/* Header Bar with Collapse Toggle + Horizontal Slider Tabs & Arrows */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0f2462] px-3 py-1.5 text-white">
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide hover:text-[#fab418]"
        >
          <span>SCORECARD</span>
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="flex h-6 w-6 items-center justify-center rounded bg-white/15 text-white hover:bg-white/25"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-1 rounded bg-black/25 p-0.5">
            {slides.map((sl, idx) => (
              <button
                key={sl.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  if (!open) setOpen(true);
                }}
                className={clsx(
                  'rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase transition',
                  activeIndex === idx
                    ? 'bg-[#fab418] text-[#0f2462]'
                    : 'text-white/85 hover:text-white'
                )}
              >
                {sl.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="flex h-6 w-6 items-center justify-center rounded bg-white/15 text-white hover:bg-white/25"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Carousel Viewport */}
      {open && (
        <div
          className="relative overflow-hidden bg-[#050810] text-white"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            data-testid="scorecard-slider-track"
            className="w-full overflow-hidden bg-[#060b19]"
          >
            {slides.map((slide, slideIdx) => (
              <div
                key={slide.id}
                className={clsx('w-full', slideIdx !== activeIndex && 'hidden')}
              >
                {slide.id === 'scorecard' && (
                  isFeedMatch ? (
                    widgetUrls && scMode !== 'unavailable' && scMode !== 'popup' ? (
                      <div className="relative w-full bg-[#050810]" style={{ height: `${WIDGET_HEIGHT}px` }}>
                        <iframe
                          src={widgetUrls.scorecardUrl}
                          title={`${match.teamA} Live Scorecard`}
                          className={clsx(
                            'block w-full border-0 bg-[#050810]',
                            scMode === 'checking' && 'invisible'
                          )}
                          style={{ height: `${WIDGET_HEIGHT}px`, colorScheme: 'dark' }}
                          allow="autoplay; fullscreen"
                          allowFullScreen
                        />
                        {scMode === 'checking' && (
                          <div className="absolute inset-0 flex items-center justify-center text-[11px] text-white/60">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-[#fab418]" />
                            <span className="ml-2">Loading scorecard…</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#081A4B] via-[#0f2462] to-[#134224] px-4 py-4 text-xs">
                        <div>
                          <p className="text-sm font-black text-white">
                            {match.teamB ? `${match.teamA} Vs ${match.teamB}` : match.teamA}
                          </p>
                          <p className="mt-0.5 text-[11px] text-white/75">{match.league}</p>
                        </div>
                        <div className="text-right">
                          <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                            {match.isLive ? 'IN PLAY' : 'UPCOMING'}
                          </span>
                          {match.score && (
                            <p className="mt-1 text-xs font-bold text-[#a7f3d0]">{match.score}</p>
                          )}
                          {widgetUrls && scMode === 'popup' && (
                            <button
                              type="button"
                              onClick={() => openWidgetWindow(widgetUrls.scorecardUrl, 'sc')}
                              className="mt-1.5 inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase text-white hover:bg-white/25"
                            >
                              <ExternalLink className="h-3 w-3" />
                              <span>Open Scorecard</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  ) : (
                    /* Mock / Fallback Slide 0: Reddy66 Stadium Header Graphic */
                    <div className="bg-gradient-to-b from-[#081A4B] via-[#0B2A26] to-[#134224] p-3 text-[11px]">
                      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2">
                        <div>
                          <p className="text-sm font-black text-white">{match.teamA}</p>
                          <p className="text-xs font-bold">
                            {match.score || '245/6 (78.4)'}{' '}
                            <span className="ml-1 font-normal text-gray-300">CRR: 3.12</span>
                          </p>
                        </div>
                        <div className="text-center">
                          <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                            {match.isLive ? 'BALL CHALU' : 'PRE-MATCH'}
                          </span>
                          <p className="mt-1 text-[10px] text-gray-300">{match.league}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-white">{match.teamB || 'Opponent'}</p>
                          <p className="text-xs font-bold">
                            <span className="mr-1 font-normal text-gray-300">RRR: 6.45</span> 116/4 (18.2)
                          </p>
                        </div>
                      </div>

                      {s === 'cricket' && (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                          <div className="flex items-center gap-1">
                            <span className="rounded bg-black/50 px-1.5 py-0.5 font-semibold">Recent Balls</span>
                            {['4', '1', '0', 'wd', '6', '1'].map((b, i) => (
                              <span
                                key={i}
                                className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1a3da6] text-[10px] font-black text-white"
                              >
                                {b}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="rounded bg-black/50 px-1.5 py-0.5 font-semibold">Over 18</span>
                            {['1', '0', '4', '2', 'W', '0'].map((b, i) => (
                              <span
                                key={i}
                                className="flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-[10px] font-bold text-white"
                              >
                                {b}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                )}

                {slide.id === 'stats' && (
                  isFeedMatch ? (
                    /* Slide 1: Horizontal 2-Column Match Stats & Live Exchange Overview */
                    <div className="grid grid-cols-1 divide-y divide-white/15 bg-gradient-to-r from-[#081A4B] via-[#0c2155] to-[#082438] text-xs md:grid-cols-2 md:divide-x md:divide-y-0">
                      {/* Left Column: Both Teams & Real Implied Win Probability */}
                      <div className="space-y-2.5 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-black uppercase tracking-wider text-[#fab418]">
                            Live Match Odds Snapshot
                          </span>
                          <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white">
                            {match.isLive ? 'IN PLAY' : 'UPCOMING'}
                          </span>
                        </div>

                        {probRows.length > 0 ? (
                          <>
                            <div className="flex h-2 w-full overflow-hidden rounded bg-white/10">
                              {probRows.map((row, idx) => (
                                <div
                                  key={row.id}
                                  style={{ width: `${Math.max(4, row.pct)}%` }}
                                  className={clsx(
                                    idx === 0
                                      ? 'bg-[#72BBEF]'
                                      : idx === probRows.length - 1
                                        ? 'bg-[#FAA9BA]'
                                        : 'bg-[#fab418]'
                                  )}
                                />
                              ))}
                            </div>
                            <div className="space-y-1.5">
                              {probRows.map((row) => (
                                <div
                                  key={row.id}
                                  className="flex items-center justify-between gap-2 rounded bg-black/25 px-2.5 py-1.5"
                                >
                                  <span className="truncate font-bold text-white">{row.name}</span>
                                  <div className="flex shrink-0 items-center gap-2 text-[11px]">
                                    <span className="font-semibold text-white/80">{row.pct}%</span>
                                    <span className="rounded bg-[#72BBEF] px-1.5 py-0.5 font-black text-black">
                                      {row.back > 0 ? row.back.toFixed(2) : '-'}
                                    </span>
                                    <span className="rounded bg-[#FAA9BA] px-1.5 py-0.5 font-black text-black">
                                      {row.lay > 0 ? row.lay.toFixed(2) : '-'}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </>
                        ) : (
                          <div className="rounded bg-black/25 p-3 text-[11px] text-white/80">
                            {match.teamB ? `${match.teamA} Vs ${match.teamB}` : match.teamA}
                            <p className="mt-1 text-[10px] text-white/60">
                              Kickoff: {formatMatchShortDate(match.startTime)}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right Column: Event Schedule & Live Exchange Market Depth */}
                      <div className="flex flex-col justify-between space-y-2.5 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-black uppercase tracking-wider text-[#a7f3d0]">
                            Market Distribution
                          </span>
                          <span className="text-[10px] font-semibold text-white/75">
                            {formatMatchShortDate(match.startTime)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          <div className="rounded bg-black/30 px-2.5 py-1.5">
                            <p className="text-[9px] font-bold uppercase text-white/65">Match Odds</p>
                            <p className="text-sm font-black text-white">{marketCounts.matchOdds}</p>
                          </div>
                          <div className="rounded bg-black/30 px-2.5 py-1.5">
                            <p className="text-[9px] font-bold uppercase text-white/65">Bookmaker</p>
                            <p className="text-sm font-black text-white">{marketCounts.bookmaker}</p>
                          </div>
                          <div className="rounded bg-black/30 px-2.5 py-1.5">
                            <p className="text-[9px] font-bold uppercase text-white/65">Fancy / Sessions</p>
                            <p className="text-sm font-black text-[#fab418]">{marketCounts.fancy}</p>
                          </div>
                          <div className="rounded bg-black/30 px-2.5 py-1.5">
                            <p className="text-[9px] font-bold uppercase text-white/65">Last Digit</p>
                            <p className="text-sm font-black text-[#72BBEF]">{marketCounts.lastDigit}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded bg-white/10 px-2.5 py-1 text-[10px] text-white/85">
                          <span className="truncate">{match.league}</span>
                          <span className="shrink-0 font-bold text-[#fab418]">
                            {marketCounts.total} Total Markets
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Mock Slide 1: Horizontal Player Stats / Pitch View */
                    <div className="bg-[#0B2A26] p-3 text-[11px]">
                      {s === 'cricket' ? (
                        <div className="grid grid-cols-[1fr_32px_32px_28px_28px_42px] gap-1 text-[10px]">
                          <span className="font-bold text-gray-300">Batsmen</span>
                          <span className="text-center font-bold text-gray-300">R</span>
                          <span className="text-center font-bold text-gray-300">B</span>
                          <span className="text-center font-bold text-gray-300">4s</span>
                          <span className="text-center font-bold text-gray-300">6s</span>
                          <span className="text-right font-bold text-gray-300">SR</span>

                          <span className="truncate font-semibold text-[#fab418]">
                            {match.teamA.split(' ')[0]} Batter 1*
                          </span>
                          <span className="text-center">48</span>
                          <span className="text-center">31</span>
                          <span className="text-center">6</span>
                          <span className="text-center">1</span>
                          <span className="text-right">154.84</span>

                          <span className="truncate font-semibold text-white">
                            {match.teamA.split(' ')[0]} Batter 2
                          </span>
                          <span className="text-center">22</span>
                          <span className="text-center">19</span>
                          <span className="text-center">2</span>
                          <span className="text-center">0</span>
                          <span className="text-right">115.79</span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-bold">
                            <span>{match.teamA}</span>
                            <span className="text-[#fab418]">{match.score || 'LIVE'}</span>
                            <span>{match.teamB}</span>
                          </div>
                          <div className="flex h-2 overflow-hidden rounded bg-gray-800">
                            <div className="h-full w-1/2 bg-[#16a34a]" />
                            <div className="h-full w-1/2 bg-[#1a3da6]" />
                          </div>
                        </div>
                      )}
                    </div>
                  )
                )}

                {slide.id === 'tv' && widgetUrls && (
                  <div className="bg-black">
                    {inlineTvActive ? (
                      <div>
                        <div className="flex items-center justify-between bg-[#0f2462] px-3 py-1 text-[10px] font-bold text-white">
                          <span>LIVE TV STREAM</span>
                          {onToggleLiveTv && (
                            <button
                              type="button"
                              onClick={onToggleLiveTv}
                              aria-label="Close Live TV"
                              className="flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-white hover:bg-white/25"
                            >
                              <X className="h-3 w-3" />
                              <span>Close</span>
                            </button>
                          )}
                        </div>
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
                      </div>
                    ) : (
                      <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#081A4B] to-[#050810] p-4 text-center">
                        <Tv className="h-7 w-7 text-[#fab418]" />
                        <p className="text-xs font-bold text-white">Live TV Stream Ready</p>
                        <button
                          type="button"
                          onClick={onToggleLiveTv}
                          className="inline-flex items-center gap-1.5 rounded bg-[#ef4444] px-4 py-1.5 text-xs font-black uppercase text-white hover:bg-red-600"
                        >
                          <Tv className="h-3.5 w-3.5" />
                          <span>Play Live TV</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Slim Carousel Footer Bar with Arrows, Slide Dots & Bottom Collapse Chevron */}
          <div className="flex items-center justify-between border-t border-white/10 bg-[#08122b] px-3 py-1 text-[10px] text-white/75">
            <span className="min-w-[80px] truncate">{slides[activeIndex]?.label}</span>
            <div className="flex items-center gap-2">
              {slides.length > 1 && (
                <div className="flex items-center gap-1.5">
                  {slides.map((sl, idx) => (
                    <button
                      key={sl.id}
                      type="button"
                      aria-label={`Go to ${sl.label}`}
                      onClick={() => setActiveIndex(idx)}
                      className={clsx(
                        'h-1.5 rounded-full transition-all',
                        activeIndex === idx ? 'w-4 bg-[#fab418]' : 'w-1.5 bg-white/35 hover:bg-white/60'
                      )}
                    />
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Collapse scorecard"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                <ChevronUp className="h-3 w-3" />
              </button>
            </div>
            <span className="min-w-[80px] text-right text-[9px] uppercase tracking-wider text-white/55">
              Swipe / Arrows
            </span>
          </div>
        </div>
      )}

      {/* Bottom expand chevron when collapsed — matches reddy66.io bottom-arrow UX */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Expand scorecard"
          className="flex w-full items-center justify-center gap-1 border-t border-white/10 bg-[#08122b] py-1 text-[10px] font-bold uppercase tracking-wider text-white/70 hover:bg-[#0f1a3a] hover:text-white"
        >
          <ChevronDown className="h-3.5 w-3.5" />
          <span>Show scorecard</span>
        </button>
      )}
    </div>
  );
}
