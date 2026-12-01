'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Lock, Play } from 'lucide-react';
import clsx from 'clsx';
import { Match, MarketGroup } from '@/types';
import { useBetSlip } from '@/context/BetSlipContext';
import { useLiveFeed } from '@/context/LiveFeedContext';

function OddsCellButton({
  matchId,
  matchTitle,
  market,
  type,
  odds,
  stake,
  suspended,
  tickDirection,
}: {
  matchId: string;
  matchTitle: string;
  market: MarketGroup;
  type: 'back' | 'lay';
  odds: number;
  stake: number;
  suspended: boolean;
  tickDirection?: 'up' | 'down';
}) {
  const { addSelection, removeSelection, isSelected, selections } = useBetSlip();
  const selected = isSelected(matchId, market.label, type);

  const handleClick = () => {
    if (suspended) return;
    if (selected) {
      const existing = selections.find(
        (s) => s.matchId === matchId && s.marketLabel === market.label && s.type === type
      );
      if (existing) removeSelection(existing.id);
    } else {
      addSelection({
        id: `${matchId}-${market.label}-${type}`,
        matchId,
        matchTitle,
        marketLabel: market.label,
        type,
        odds,
        stake: 0,
      });
    }
  };

  if (suspended) {
    return (
      <div
        className={clsx(
          'flex h-[38px] w-full flex-col items-center justify-center border-r border-white/60 text-xs',
          type === 'back' ? 'bg-[#D6ECFC]' : 'bg-[#FDE2E7]'
        )}
      >
        <Lock className="h-3 w-3 text-gray-500" />
      </div>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={clsx(
        'flex h-[38px] w-full flex-col items-center justify-center border-r border-white/60 text-center transition-all duration-300',
        type === 'back'
          ? selected
            ? 'bg-[#3B9EE8] text-gray-950 ring-2 ring-inset ring-[#117A53]'
            : tickDirection === 'up'
              ? 'bg-[#A7F3D0] text-gray-900'
              : tickDirection === 'down'
                ? 'bg-[#FECACA] text-gray-900'
                : 'bg-[#72BBEF] text-gray-900 hover:bg-[#5BAEEB]'
          : selected
            ? 'bg-[#F47D98] text-gray-950 ring-2 ring-inset ring-[#117A53]'
            : tickDirection === 'up'
              ? 'bg-[#A7F3D0] text-gray-900'
              : tickDirection === 'down'
                ? 'bg-[#FECACA] text-gray-900'
                : 'bg-[#FAA9BA] text-gray-900 hover:bg-[#F794A9]'
      )}
    >
      <span className="text-[12px] font-bold leading-none">{odds.toFixed(2)}</span>
      <span className="mt-0.5 text-[9px] font-medium leading-none text-gray-800/80">
        {stake >= 1000 ? `${Math.round(stake / 1000)}K` : `${stake}`}
      </span>
    </button>
  );
}

function EmptyOddsPair() {
  return (
    <>
      <div className="flex h-[38px] items-center justify-center border-r border-white/60 bg-[#D7ECFC] text-xs font-medium text-gray-500">
        -
      </div>
      <div className="flex h-[38px] items-center justify-center border-r border-white/60 bg-[#FDE4EA] text-xs font-medium text-gray-500">
        -
      </div>
    </>
  );
}

function resolveLiveMarket(
  matchId: string,
  idx: number | null,
  fallback: MarketGroup | undefined,
  getLiveMarketTick: (matchId: string, marketIndex: number) => {
    backOdds: number;
    layOdds: number;
    direction: 'up' | 'down';
    timestamp: number;
  } | null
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
      back: { ...fallback.back, odds: tick.backOdds },
      lay: { ...fallback.lay, odds: tick.layOdds },
    },
    dir: isFresh ? tick.direction : undefined,
  };
}

export function MatchRow({ match }: { match: Match }) {
  const { getLiveMarketTick } = useLiveFeed();
  const title = `${match.teamA} vs ${match.teamB}`;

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
  const timeLabel = match.startTime.slice(11, 16);

  return (
    <div className="hidden md:grid md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px] items-center border-b border-gray-200 bg-white hover:bg-gray-50/70 transition-colors">
      {/* Left: Time + LIVE + Teams + Badges */}
      <div className="flex items-center gap-3 px-3 py-1.5 min-w-0">
        <div className="w-[54px] shrink-0 text-center leading-tight">
          <p className="text-[10px] font-semibold text-[#117A53]">Today</p>
          <p className="text-[9px] text-gray-500">{timeLabel}</p>
        </div>

        <div className="w-10 shrink-0 flex items-center justify-center">
          {match.isLive && (
            <div className="flex items-center gap-1">
              <Image
                src="/assets/extractpics-files/liveEvent-BPp9q8mg-extractpics.gif"
                alt="LIVE"
                width={14}
                height={14}
                className="h-3.5 w-3.5 object-contain"
                unoptimized
              />
              <span className="rounded bg-[#DC2626] px-1 py-0.5 text-[8px] font-black uppercase tracking-wide text-white">
                LIVE
              </span>
            </div>
          )}
        </div>

        <Link href={`/match/${match.id}`} className="min-w-0 flex-1 group">
          <p className="truncate text-[12px] font-bold text-gray-900 leading-snug group-hover:text-[#117A53] group-hover:underline">
            {match.teamA}
          </p>
          <p className="truncate text-[12px] font-bold text-gray-900 leading-snug group-hover:text-[#117A53] group-hover:underline">
            {match.teamB}
          </p>
        </Link>

        <div className="flex items-center gap-1 shrink-0 pr-1">
          <span className="rounded bg-[#0F4C3A] px-1 py-0.5 text-[9px] font-extrabold text-white">
            MO
          </span>
          <span className="rounded bg-[#0F4C3A] px-1 py-0.5 text-[9px] font-extrabold text-white">
            BM
          </span>
          {match.isLive && (
            <span className="grid h-4 w-4 place-items-center rounded border border-emerald-600 text-emerald-700">
              <Play className="h-2.5 w-2.5 fill-current" />
            </span>
          )}
        </div>
      </div>

      {/* Right: 6-column Back/Lay odds grid */}
      <div className="grid grid-cols-6">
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
            />
          </>
        ) : (
          <EmptyOddsPair />
        )}
      </div>
    </div>
  );
}

export function MatchCard({ match }: { match: Match }) {
  const { getLiveMarketTick } = useLiveFeed();
  const title = `${match.teamA} vs ${match.teamB}`;

  return (
    <div className="md:hidden border-b border-gray-200 bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-medium text-gray-500">
          {match.league}
        </span>
        {match.isLive ? (
          <span className="flex items-center gap-1 rounded bg-[#DC2626] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
            <Image
              src="/assets/extractpics-files/liveEvent-BPp9q8mg-extractpics.gif"
              alt="LIVE"
              width={12}
              height={12}
              className="h-3 w-3 object-contain"
              unoptimized
            />
            LIVE
          </span>
        ) : (
          <span className="text-[10px] font-medium text-[#117A53]">
            Today {match.startTime.slice(11, 16)}
          </span>
        )}
      </div>

      <Link href={`/match/${match.id}`} className="mt-1 block text-xs font-bold text-gray-900 hover:text-[#117A53] hover:underline">
        {title}
      </Link>
      {match.isLive && match.score && (
        <p className="mt-0.5 text-[11px] font-semibold text-[#117A53]">{match.score}</p>
      )}

      <div className="mt-2 grid grid-cols-6 overflow-hidden rounded border border-gray-200">
        {match.markets.map((market, idx) => {
          const resolved = resolveLiveMarket(match.id, idx, market, getLiveMarketTick);
          const activeMkt = resolved.market || market;
          return (
            <div key={market.label} className="col-span-2 grid grid-cols-2">
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={activeMkt}
                type="back"
                odds={activeMkt.back.odds}
                stake={activeMkt.back.stake}
                suspended={activeMkt.back.suspended}
                tickDirection={resolved.dir}
              />
              <OddsCellButton
                matchId={match.id}
                matchTitle={title}
                market={activeMkt}
                type="lay"
                odds={activeMkt.lay.odds}
                stake={activeMkt.lay.stake}
                suspended={activeMkt.lay.suspended}
                tickDirection={resolved.dir}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MatchItem({ match }: { match: Match }) {
  return (
    <>
      <MatchRow match={match} />
      <MatchCard match={match} />
    </>
  );
}
