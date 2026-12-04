'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MonitorPlay } from 'lucide-react';
import clsx from 'clsx';
import { Match, MarketGroup } from '@/types';
import { useBetSlip } from '@/context/BetSlipContext';
import { useLiveFeed, type LiveMarketTick } from '@/context/LiveFeedContext';
import { useAuth } from '@/context/AuthContext';
import { InlineBetslip } from '@/components/InlineBetslip';
import { formatMatchShortDate, toExchangeSportPath } from '@/data/reddy66';
import { getMatchWidgetUrls, openScorecardPopup } from '@/lib/widgets/scoreWidget';

function OddsCellButton({
  matchId,
  matchTitle,
  market,
  type,
  odds,
  stake,
  suspended,
  tickDirection,
  onAfterSelect,
  isLoggedIn,
}: {
  matchId: string;
  matchTitle: string;
  market: MarketGroup;
  type: 'back' | 'lay';
  odds: number;
  stake: number;
  suspended: boolean;
  tickDirection?: 'up' | 'down';
  onAfterSelect?: (selId: string) => void;
  isLoggedIn: boolean;
}) {
  const { addSelection, removeSelection, isSelected, selections } = useBetSlip();
  const selected = isSelected(matchId, market.label, type);
  const selId = `${matchId}-${market.label}-${type}`;

  const handleClick = () => {
    if (suspended) return;
    if (selected) {
      const existing = selections.find(
        (s) => s.matchId === matchId && s.marketLabel === market.label && s.type === type
      );
      if (existing) removeSelection(existing.id);
      onAfterSelect?.('');
    } else {
      addSelection({
        id: selId,
        matchId,
        matchTitle,
        marketLabel: market.label,
        type,
        odds,
        stake: 0,
        marketId: market.marketId,
        marketType: 'match_odds',
        format: market.format || 'decimal',
        runnerId: market.runnerId,
        selectionName: market.label,
      });
      onAfterSelect?.(selId);
    }
  };

  if (suspended) {
    return (
      <div className="flex h-[38px] w-full items-center justify-center border-r border-white bg-black/60 text-[10px] font-black uppercase text-[#ff3c3c]">
        SUSPENDED
      </div>
    );
  }

  const bgClass = type === 'back'
    ? selected
      ? 'bg-[#3b9ee8] ring-2 ring-inset ring-[#0f2462]'
      : tickDirection === 'up'
        ? 'bg-[#a7f3d0]'
        : tickDirection === 'down'
          ? 'bg-[#fecaca]'
          : 'bg-[#72BBEF]'
    : selected
      ? 'bg-[#f47d98] ring-2 ring-inset ring-[#0f2462]'
      : tickDirection === 'up'
        ? 'bg-[#a7f3d0]'
        : tickDirection === 'down'
          ? 'bg-[#fecaca]'
          : 'bg-[#FAA9BA]';

  const inner = (
    <>
      <span className="text-[14px] font-black leading-none text-black">{odds.toFixed(2)}</span>
      <span className="mt-0.5 text-[10px] font-semibold leading-none text-[#343a40]">
        {stake >= 1000 ? `${Math.round(stake / 1000)}K` : stake}
      </span>
    </>
  );

  // Not logged in — plain div, no interaction, no cursor pointer
  if (!isLoggedIn) {
    return (
      <div className={clsx('flex h-[38px] w-full flex-col items-center justify-center border-r border-white text-center', bgClass)}>
        {inner}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={clsx(
        'flex h-[38px] w-full flex-col items-center justify-center border-r border-white text-center transition-colors',
        type === 'back' ? (selected ? bgClass : `${bgClass} hover:bg-[#5baee8]`) : (selected ? bgClass : `${bgClass} hover:bg-[#f794a9]`)
      )}
    >
      {inner}
    </button>
  );
}

function EmptyOddsPair() {
  return (
    <>
      <div className="flex h-[38px] items-center justify-center border-r border-white bg-[#72BBEF]/55 text-xs font-bold text-[#343a40]">
        -
      </div>
      <div className="flex h-[38px] items-center justify-center border-r border-white bg-[#FAA9BA]/55 text-xs font-bold text-[#343a40]">
        -
      </div>
    </>
  );
}

function resolveLiveMarket(
  matchId: string,
  idx: number | null,
  fallback: MarketGroup | undefined,
  getLiveMarketTick: (matchId: string, marketIndex: number) => LiveMarketTick | null
) {
  if (!fallback || idx === null) {
    return { market: fallback, dir: undefined as 'up' | 'down' | undefined };
  }
  const tick = getLiveMarketTick(matchId, idx);
  if (!tick) {
    return { market: fallback, dir: undefined as 'up' | 'down' | undefined };
  }
  const isFresh = Date.now() - tick.timestamp <= 3000;
  return {
    market: {
      ...fallback,
      back: {
        ...fallback.back,
        odds: tick.backOdds,
        stake: tick.backStake ?? fallback.back.stake,
        suspended: tick.suspended ?? fallback.back.suspended,
      },
      lay: {
        ...fallback.lay,
        odds: tick.layOdds,
        stake: tick.layStake ?? fallback.lay.stake,
        suspended: tick.suspended ?? fallback.lay.suspended,
      },
    },
    dir: isFresh ? tick.direction : undefined,
  };
}

export function MatchItem({ match }: { match: Match }) {
  const { getLiveMarketTick } = useLiveFeed();
  const { selections, removeSelection } = useBetSlip();
  const { isLoggedIn } = useAuth();
  const [inlineSelId, setInlineSelId] = useState<string>('');

  const title = match.teamB ? `${match.teamA} v ${match.teamB}` : match.teamA;
  const detailHref = `${toExchangeSportPath(match.sportId)}/${match.id}`;

  const r1 = resolveLiveMarket(match.id, 0, match.markets[0], getLiveMarketTick);
  const rX =
    match.markets.length === 3
      ? resolveLiveMarket(match.id, 1, match.markets[1], getLiveMarketTick)
      : resolveLiveMarket(match.id, null, undefined, getLiveMarketTick);
  const r2Idx = match.markets.length === 3 ? 2 : 1;
  const r2 = resolveLiveMarket(match.id, r2Idx, match.markets[r2Idx], getLiveMarketTick);

  const market1 = r1.market;
  const marketX = rX.market;
  const market2 = r2.market;

  const activeInlineSel = inlineSelId
    ? selections.find((s) => s.id === inlineSelId && s.matchId === match.id)
    : undefined;

  const isCricket = match.sportId === 'cricket';
  const widgetUrls = getMatchWidgetUrls(match.id);

  return (
    <div className="border-b border-[#dee2e6] bg-white">
      {/* Desktop Row (min-width: 921px) */}
      <div className="web-view flex items-center hover:bg-[#f2f2f2]">
        {/* Left Game Column (50%) */}
        <div className="flex w-1/2 items-center justify-between gap-2 py-1.5 pl-3 pr-2 min-w-0">
          <Link href={detailHref} className="min-w-0 flex-1 group">
            <p className="truncate text-[13px] font-bold text-[#212529] group-hover:text-[#1a3da6] group-hover:underline">
              {title}
              <span className="ml-1.5 text-[11px] font-semibold text-[#343a40]">
                / {formatMatchShortDate(match.startTime)}
              </span>
            </p>
            {match.isLive && match.score && (
              <p className="truncate text-[10px] font-bold text-[#167122]">{match.score}</p>
            )}
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            {match.isLive && (
              <span className="h-2.5 w-2.5 rounded-full bg-[#167122]" title="In-Play" />
            )}
            {widgetUrls ? (
              <>
                <Link
                  href={`${detailHref}?tv=1`}
                  title="Watch Live TV"
                  aria-label={`Watch Live TV for ${title}`}
                  className="rounded p-0.5 text-[#1a3da6] hover:bg-[#1a3da6]/10"
                >
                  <MonitorPlay className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={widgetUrls.scorecardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    const w = openScorecardPopup(widgetUrls.scorecardUrl);
                    if (!w) window.open(widgetUrls.scorecardUrl, '_blank', 'noopener,noreferrer');
                  }}
                  title="Open Live Scorecard"
                  className="rounded-[2px] bg-[#167122] px-1 py-0.5 text-[9px] font-black text-white hover:brightness-95"
                >
                  SC
                </a>
              </>
            ) : match.isLive ? (
              <MonitorPlay className="h-3.5 w-3.5 text-[#1a3da6]" />
            ) : null}
            <span className="rounded-[2px] bg-[#0f2462] px-1 py-0.5 text-[9px] font-black text-white">
              MO
            </span>
            {isCricket && (
              <>
                <span className="rounded-[2px] bg-[#1a3da6] px-1 py-0.5 text-[9px] font-black text-white">
                  BM
                </span>
                <span className="rounded-[2px] bg-[#167122] px-1 py-0.5 text-[9px] font-black text-white">
                  F
                </span>
              </>
            )}
            <span className="rounded-[2px] bg-[#fab418] px-1 py-0.5 text-[9px] font-black text-black">
              P
            </span>
          </div>
        </div>

        {/* Right Odds Columns (50%: 1, x, 2 -> 6 cells) */}
        <div className="grid w-1/2 grid-cols-6">
          {market1 ? (
            <>
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={market1}
                type="back"
                odds={market1.back.odds}
                stake={market1.back.stake}
                suspended={market1.back.suspended}
                tickDirection={r1.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={market1}
                type="lay"
                odds={market1.lay.odds}
                stake={market1.lay.stake}
                suspended={market1.lay.suspended}
                tickDirection={r1.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
            </>
          ) : (
            <EmptyOddsPair />
          )}

          {marketX ? (
            <>
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={marketX}
                type="back"
                odds={marketX.back.odds}
                stake={marketX.back.stake}
                suspended={marketX.back.suspended}
                tickDirection={rX.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={marketX}
                type="lay"
                odds={marketX.lay.odds}
                stake={marketX.lay.stake}
                suspended={marketX.lay.suspended}
                tickDirection={rX.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
            </>
          ) : (
            <EmptyOddsPair />
          )}

          {market2 ? (
            <>
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={market2}
                type="back"
                odds={market2.back.odds}
                stake={market2.back.stake}
                suspended={market2.back.suspended}
                tickDirection={r2.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={market2}
                type="lay"
                odds={market2.lay.odds}
                stake={market2.lay.stake}
                suspended={market2.lay.suspended}
                tickDirection={r2.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
            </>
          ) : (
            <EmptyOddsPair />
          )}
        </div>
      </div>

      {/* Mobile 2-Tier Card Row (max-width: 920px) */}
      <div className="mob-view px-2 py-2">
        <div className="flex items-start justify-between gap-2">
          <Link href={detailHref} className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-bold text-[#212529]">{title}</p>
            <p className="text-[11px] font-bold text-[#dc2626]">
              {formatMatchShortDate(match.startTime)}
              {match.isLive && match.score ? ` • ${match.score}` : ''}
            </p>
          </Link>

          <div className="flex shrink-0 items-center gap-1 pt-0.5">
            {match.isLive && (
              <span className="h-2 w-2 rounded-full bg-[#167122]" />
            )}
            {widgetUrls ? (
              <>
                <Link
                  href={`${detailHref}?tv=1`}
                  title="Watch Live TV"
                  aria-label={`Watch Live TV for ${title}`}
                  className="p-0.5 text-[#1a3da6]"
                >
                  <MonitorPlay className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={widgetUrls.scorecardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    const w = openScorecardPopup(widgetUrls.scorecardUrl);
                    if (!w) window.open(widgetUrls.scorecardUrl, '_blank', 'noopener,noreferrer');
                  }}
                  title="Live Scorecard"
                  className="rounded-[2px] bg-[#167122] px-1 py-0.5 text-[8px] font-black text-white"
                >
                  SC
                </a>
              </>
            ) : match.isLive ? (
              <MonitorPlay className="h-3.5 w-3.5 text-[#1a3da6]" />
            ) : null}
            <span className="rounded-[2px] bg-[#0f2462] px-1 py-0.5 text-[8px] font-black text-white">
              MO
            </span>
            {isCricket && (
              <>
                <span className="rounded-[2px] bg-[#1a3da6] px-1 py-0.5 text-[8px] font-black text-white">
                  BM
                </span>
                <span className="rounded-[2px] bg-[#167122] px-1 py-0.5 text-[8px] font-black text-white">
                  F
                </span>
              </>
            )}
            <span className="rounded-[2px] bg-[#fab418] px-1 py-0.5 text-[8px] font-black text-black">
              P
            </span>
          </div>
        </div>

        {/* Labels 1, X, 2 + 6 Full-Width Back/Lay Cells */}
        <div className="mt-1.5 grid grid-cols-3 text-center text-[11px] font-bold text-[#343a40]">
          <span>1</span>
          <span>X</span>
          <span>2</span>
        </div>
        <div className="mt-0.5 grid grid-cols-6 overflow-hidden border border-[#dee2e6]">
          {market1 ? (
            <>
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={market1}
                type="back"
                odds={market1.back.odds}
                stake={market1.back.stake}
                suspended={market1.back.suspended}
                tickDirection={r1.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={market1}
                type="lay"
                odds={market1.lay.odds}
                stake={market1.lay.stake}
                suspended={market1.lay.suspended}
                tickDirection={r1.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
            </>
          ) : (
            <EmptyOddsPair />
          )}

          {marketX ? (
            <>
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={marketX}
                type="back"
                odds={marketX.back.odds}
                stake={marketX.back.stake}
                suspended={marketX.back.suspended}
                tickDirection={rX.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={marketX}
                type="lay"
                odds={marketX.lay.odds}
                stake={marketX.lay.stake}
                suspended={marketX.lay.suspended}
                tickDirection={rX.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
            </>
          ) : (
            <EmptyOddsPair />
          )}

          {market2 ? (
            <>
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={market2}
                type="back"
                odds={market2.back.odds}
                stake={market2.back.stake}
                suspended={market2.back.suspended}
                tickDirection={r2.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={market2}
                type="lay"
                odds={market2.lay.odds}
                stake={market2.lay.stake}
                suspended={market2.lay.suspended}
                tickDirection={r2.dir}
                onAfterSelect={setInlineSelId}
                isLoggedIn={isLoggedIn}
              />
            </>
          ) : (
            <EmptyOddsPair />
          )}
        </div>
      </div>

      {/* Inline Betslip when clicking odds directly on Home / Sport list */}
      {activeInlineSel && (
        <InlineBetslip
          selection={activeInlineSel}
          onClose={() => {
            removeSelection(activeInlineSel.id);
            setInlineSelId('');
          }}
        />
      )}
    </div>
  );
}

export const MatchRow = MatchItem;
export const MatchCard = MatchItem;
