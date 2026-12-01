'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Flame, Trophy } from 'lucide-react';
import clsx from 'clsx';
import { MatchItem } from '@/components/MatchItem';
import { matches } from '@/data/matches';
import { sports } from '@/data/sports';
import { useSearch } from '@/context/SearchContext';

export default function SportsbookPage() {
  const [selectedSport, setSelectedSport] = useState<string>('all');
  const { query } = useSearch();

  const filteredMatches = matches.filter((m) => {
    const matchesSport = selectedSport === 'all' || m.sportId === selectedSport;
    const matchesQuery =
      !query ||
      m.teamA.toLowerCase().includes(query.toLowerCase()) ||
      m.teamB.toLowerCase().includes(query.toLowerCase()) ||
      m.league.toLowerCase().includes(query.toLowerCase());
    return matchesSport && matchesQuery;
  });

  const liveMatches = filteredMatches.filter((m) => m.isLive);
  const upcomingMatches = filteredMatches.filter((m) => !m.isLive);

  return (
    <div className="space-y-3 p-2.5 lg:p-3">
      {/* Sportsbook Header Bar */}
      <div className="flex items-center justify-between rounded-lg bg-[#117A53] px-4 py-3 text-white shadow-sm">
        <div className="flex items-center gap-2.5">
          <Trophy className="h-5 w-5 text-[#FACC15]" />
          <div>
            <h1 className="text-base font-black uppercase tracking-wide">Sportsbook Exchange</h1>
            <p className="text-[11px] text-emerald-100">Live sports odds, real-time Back & Lay liquidity</p>
          </div>
        </div>
        <span className="rounded bg-black/20 px-2.5 py-1 text-xs font-bold">
          {filteredMatches.length} Matches
        </span>
      </div>

      {/* Sport Selector Pills */}
      <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
        <button
          onClick={() => setSelectedSport('all')}
          className={clsx(
            'shrink-0 rounded-full px-3.5 py-1 text-xs font-bold transition',
            selectedSport === 'all'
              ? 'bg-[#117A53] text-white shadow-sm'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          )}
        >
          All Sports ({matches.length})
        </button>
        {sports.slice(0, 10).map((s) => {
          const count = matches.filter((m) => m.sportId === s.id).length;
          if (count === 0) return null;
          return (
            <button
              key={s.id}
              onClick={() => setSelectedSport(s.id)}
              className={clsx(
                'shrink-0 rounded-full px-3 py-1 text-xs font-bold transition',
                selectedSport === s.id
                  ? 'bg-[#117A53] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              {s.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Live In-Play Section */}
      {liveMatches.length > 0 && (
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-200 bg-[#114B36] px-3.5 py-2 text-white">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
              </span>
              <h2 className="text-xs font-extrabold uppercase tracking-wider">
                Live In-Play Markets ({liveMatches.length})
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-emerald-200">Instant Execution</span>
          </div>

          <div className="hidden md:grid md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px] items-center border-b border-gray-200 bg-gray-50/80 px-3 py-1 text-[11px] font-bold text-gray-600">
            <div />
            <div className="grid grid-cols-3 text-center">
              <span>1</span>
              <span>X</span>
              <span>2</span>
            </div>
          </div>

          <div>
            {liveMatches.map((m) => (
              <MatchItem key={m.id} match={m} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Matches Section */}
      <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 bg-gray-800 px-3.5 py-2 text-white">
          <h2 className="text-xs font-extrabold uppercase tracking-wider">
            Upcoming Fixtures ({upcomingMatches.length})
          </h2>
        </div>

        <div className="hidden md:grid md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px] items-center border-b border-gray-200 bg-gray-50/80 px-3 py-1 text-[11px] font-bold text-gray-600">
          <div />
          <div className="grid grid-cols-3 text-center">
            <span>1</span>
            <span>X</span>
            <span>2</span>
          </div>
        </div>

        <div>
          {upcomingMatches.map((m) => (
            <MatchItem key={m.id} match={m} />
          ))}
        </div>
      </section>
    </div>
  );
}
