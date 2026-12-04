'use client';

import { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import {
  SPORT_BAR_TABS,
  formatMatchShortDate,
  normalizeSportSlug,
  toExchangeSportPath,
} from '@/data/reddy66';
import { SportIcon } from '@/components/SportIcon';
import { MatchItem } from '@/components/MatchItem';
import { useSearch } from '@/context/SearchContext';
import { useAuth } from '@/context/AuthContext';
import { useSports } from '@/context/SportsContext';

interface ExchangeLobbyProps {
  defaultTab?: string;
  initialLeague?: string;
  standaloneSportPage?: boolean;
}

const RACING_COUNTRIES = ['ALL', 'AU', 'GB', 'US', 'AE'];

export function ExchangeLobby({
  defaultTab = 'inplay',
  initialLeague = '',
  standaloneSportPage = false,
}: ExchangeLobbyProps) {
  const router = useRouter();
  const { query } = useSearch();
  const { isLoggedIn } = useAuth();
  const { matches, loading } = useSports();

  const [activeTab, setActiveTab] = useState<string>(normalizeSportSlug(defaultTab));
  const [filterMode, setFilterMode] = useState<'all' | 'live' | 'virtual' | 'premium'>('all');
  const [viewBy, setViewBy] = useState<'TIME' | 'COMPETITION'>('TIME');
  const [racingCountry, setRacingCountry] = useState<string>('ALL');
  const desktopTabsRef = useRef<HTMLDivElement>(null);

  const handleSelectSportTab = (tab: (typeof SPORT_BAR_TABS)[number]) => {
    if (tab.href) {
      if (!isLoggedIn && tab.id === 'fantasy11') {
        router.push('/login?redirect=/casino');
      } else {
        router.push(tab.href);
      }
      return;
    }
    if (standaloneSportPage && tab.id !== 'inplay') {
      router.push(toExchangeSportPath(tab.id));
      return;
    }
    setActiveTab(tab.id);
    setRacingCountry('ALL');
  };

  const tabCounts = useMemo(() => {
    const map = new Map<string, number>();
    let liveCount = 0;
    for (const m of matches) {
      if (m.isLive) liveCount++;
      map.set(m.sportId, (map.get(m.sportId) || 0) + 1);
    }
    map.set('inplay', liveCount);
    return map;
  }, [matches]);

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const leagueFilter = initialLeague.trim().toLowerCase();

    return matches.filter((m) => {
      if (activeTab !== 'inplay' && m.sportId !== activeTab) return false;
      if (activeTab === 'inplay' && !m.isLive) return false;

      if (filterMode === 'live' && !m.isLive) return false;
      if (
        filterMode === 'virtual' &&
        !m.league.toLowerCase().includes('srl') &&
        !m.league.toLowerCase().includes('simulated') &&
        !m.teamA.toLowerCase().includes('srl')
      ) {
        return false;
      }
      if (filterMode === 'premium' && (m.marketCount ?? m.markets.length) <= 1) {
        return false;
      }

      if (leagueFilter && !m.league.toLowerCase().includes(leagueFilter)) {
        return false;
      }

      if (
        (activeTab === 'horse-racing' || activeTab === 'greyhound-racing') &&
        racingCountry !== 'ALL'
      ) {
        const l = m.league.toLowerCase();
        if (racingCountry === 'AU' && !l.includes('melbourne')) return false;
        if (
          racingCountry === 'GB' &&
          !l.includes('ascot') &&
          !l.includes('cheltenham') &&
          !l.includes('romford') &&
          !l.includes('sheffield') &&
          !l.includes('crayford') &&
          !l.includes('monmore')
        ) {
          return false;
        }
        if (racingCountry === 'AE' && !l.includes('dubai')) return false;
      }

      if (q) {
        return (
          m.teamA.toLowerCase().includes(q) ||
          m.teamB.toLowerCase().includes(q) ||
          m.league.toLowerCase().includes(q) ||
          m.sportId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [matches, activeTab, filterMode, initialLeague, query, racingCountry]);

  const groupedByLeague = useMemo(() => {
    const map = new Map<string, typeof filteredMatches>();
    filteredMatches.forEach((m) => {
      const list = map.get(m.league) || [];
      list.push(m);
      map.set(m.league, list);
    });
    return Array.from(map.entries());
  }, [filteredMatches]);

  const isRacing = activeTab === 'horse-racing' || activeTab === 'greyhound-racing';
  const featuredPills = matches.filter((m) => m.isLive).slice(0, 8);

  if (loading && matches.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-xs font-bold text-[#343a40]">
        Loading live events...
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* 1. Featured Match Pills Strip */}
      <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto border-b border-[#dee2e6] bg-white px-2 py-1.5">
        {featuredPills.map((m) => (
          <Link
            key={m.id}
            href={`${toExchangeSportPath(m.sportId)}/${m.id}`}
            className="flex shrink-0 items-center gap-2 rounded-full bg-[#0f2462] px-3 py-1 text-white transition hover:bg-[#1a3da6]"
          >
            <SportIcon sport={m.sportId} className="h-3.5 w-3.5" light />
            <span className="whitespace-nowrap text-[12px] font-black">
              {m.teamB ? `${m.teamA} v ${m.teamB}` : m.teamA}
            </span>
            <span className="whitespace-nowrap rounded-full bg-[#167122] px-2 py-0.5 text-[10px] font-bold text-white">
              {formatMatchShortDate(m.startTime)}
            </span>
          </Link>
        ))}
      </div>

      {/* 2. Sports Category Bar (Desktop Rectangular Tabs with scroll controls) */}
      <div className="web-view relative flex h-[36px] items-center bg-[#cccccc]">
        <button
          type="button"
          onClick={() => desktopTabsRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
          aria-label="Scroll sports left"
          className="flex h-full w-6 shrink-0 items-center justify-center border-r border-[#0f2462] bg-[#b8b8b8] text-black hover:bg-[#a6a6a6]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div ref={desktopTabsRef} className="scrollbar-hide flex h-full flex-1 items-center overflow-x-auto">
          {SPORT_BAR_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const count = tabCounts.get(tab.id) || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectSportTab(tab)}
                className={clsx(
                  'flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap border-r border-[#0f2462] px-3 text-xs font-bold uppercase transition-colors',
                  isActive ? 'bg-[#0f2462] text-white' : 'bg-[#cccccc] text-black hover:bg-[#bbbbbb]'
                )}
              >
                <span>{tab.label}</span>
                {count > 0 && (
                  <span
                    className={clsx(
                      'rounded px-1 py-0.2 text-[9px] font-black',
                      isActive ? 'bg-white/20 text-[#fab418]' : 'bg-[#0f2462]/15 text-[#0f2462]'
                    )}
                  >
                    {count}
                  </span>
                )}
                {tab.isNew && (
                  <span className="rounded-[2px] bg-[#ef4444] px-1 text-[9px] font-black text-white">
                    NEW
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => desktopTabsRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
          aria-label="Scroll sports right"
          className="flex h-full w-6 shrink-0 items-center justify-center border-l border-[#0f2462] bg-[#b8b8b8] text-black hover:bg-[#a6a6a6]"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 2b. Sports Category Bar (Mobile Icon-over-Label Strip) */}
      <div className="mob-view scrollbar-hide flex items-center gap-1 overflow-x-auto bg-[#0f2462] px-1.5 py-1.5">
        {SPORT_BAR_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = tabCounts.get(tab.id) || 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectSportTab(tab)}
              className={clsx(
                'relative flex min-w-[66px] shrink-0 flex-col items-center justify-center gap-1 rounded px-2 py-1.5 text-white',
                isActive ? 'border-b-2 border-white bg-[#1a3da6]' : 'hover:bg-white/10'
              )}
            >
              {tab.isNew ? (
                <span className="absolute right-0.5 top-0.5 rounded bg-white px-1 text-[8px] font-black text-[#ef4444]">
                  NEW
                </span>
              ) : count > 0 ? (
                <span className="absolute right-0.5 top-0.5 rounded bg-[#fab418] px-1 text-[8px] font-black text-[#0f2462]">
                  {count}
                </span>
              ) : null}
              <SportIcon sport={tab.iconKey} className="h-4 w-4" light />
              <span className="whitespace-nowrap text-[10px] font-bold uppercase">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Filter Bar (- LIVE, - VIRTUAL, - PREMIUM + View by: TIME/COMPETITION) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dee2e6] bg-white px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'live', label: '- LIVE' },
              { id: 'virtual', label: '- VIRTUAL' },
              { id: 'premium', label: '- PREMIUM' },
            ] as const
          ).map((chip) => {
            const active = filterMode === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilterMode(active ? 'all' : chip.id)}
                className={clsx(
                  'rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase transition',
                  active
                    ? 'border-[#0f2462] bg-[#0f2462] text-white'
                    : 'border-[#343a40] bg-white text-[#212529] hover:bg-[#f2f2f2]'
                )}
              >
                {chip.label}
              </button>
            );
          })}
          {initialLeague && (
            <span className="rounded-full bg-[#1a3da6] px-2.5 py-0.5 text-[11px] font-bold text-white">
              {initialLeague}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="exchange-view-by" className="text-xs font-bold text-[#343a40]">
            View by:
          </label>
          <select
            id="exchange-view-by"
            name="viewBy"
            value={viewBy}
            onChange={(e) => setViewBy(e.target.value as 'TIME' | 'COMPETITION')}
            className="h-[24px] w-[105px] rounded-[4px] bg-[#1a3da6] px-1.5 text-[11px] font-bold text-white focus:outline-none"
          >
            <option value="TIME">TIME</option>
            <option value="COMPETITION">COMPETITION</option>
          </select>
        </div>
      </div>

      {/* Horse Racing / Greyhound Country & Time Strip */}
      {isRacing && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dee2e6] bg-[#f2f2f2] px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            {RACING_COUNTRIES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setRacingCountry(code)}
                className={clsx(
                  'rounded px-2.5 py-0.5 text-[11px] font-bold',
                  racingCountry === code
                    ? 'bg-[#0f2462] text-white'
                    : 'border border-[#8f8f8f] bg-white text-[#212529]'
                )}
              >
                {code}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {filteredMatches.map((m) => (
              <Link
                key={m.id}
                href={`${toExchangeSportPath(m.sportId)}/${m.id}`}
                className="rounded border border-[#1a3da6] bg-white px-2 py-0.5 text-[11px] font-bold text-[#1a3da6] hover:bg-[#1a3da6] hover:text-white"
              >
                {m.startTime.slice(11, 16)}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 4. Exchange Odds Table Header (Desktop) */}
      <div className="web-view flex h-[30px] items-center border-b border-[#dee2e6] bg-white text-[12px] font-bold text-[#343a40]">
        <div className="w-1/2 pl-3">Game</div>
        <div className="grid w-1/2 grid-cols-3 text-center">
          <span>1</span>
          <span>x</span>
          <span>2</span>
        </div>
      </div>

      {/* Exchange Match Rows */}
      <div>
        {filteredMatches.length === 0 ? (
          <div className="space-y-2 border-b border-[#dee2e6] bg-white py-8 text-center">
            <p className="text-xs font-bold text-[#343a40]">No events found in this category.</p>
            <div className="flex justify-center gap-2">
              {filterMode !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className="rounded bg-[#0f2462] px-3 py-1.5 text-[11px] font-bold uppercase text-white hover:bg-[#1a3da6]"
                >
                  Clear Filter
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setFilterMode('all');
                  if (standaloneSportPage) router.push('/');
                  else setActiveTab('inplay');
                }}
                className="rounded bg-[#1a3da6] px-3 py-1.5 text-[11px] font-bold uppercase text-white hover:bg-[#0f2462]"
              >
                Browse In-Play Matches
              </button>
            </div>
          </div>
        ) : viewBy === 'COMPETITION' ? (
          groupedByLeague.map(([league, list]) => (
            <div key={league}>
              <div className="border-b border-[#dee2e6] bg-[#f2f2f2] px-3 py-1 text-[11px] font-black uppercase text-[#0f2462]">
                {league}
              </div>
              {list.map((m) => (
                <MatchItem key={m.id} match={m} />
              ))}
            </div>
          ))
        ) : (
          filteredMatches.map((m) => <MatchItem key={m.id} match={m} />)
        )}
      </div>
    </div>
  );
}
