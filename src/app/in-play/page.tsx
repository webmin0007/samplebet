'use client';

import { useState } from 'react';
import { CircleDot, Flame, Play } from 'lucide-react';
import clsx from 'clsx';
import { MatchItem } from '@/components/MatchItem';
import { SkeletonGate, SkeletonMatchRow } from '@/components/ui/Skeleton';
import { matches } from '@/data/matches';
import { useSearch } from '@/context/SearchContext';

const sportTabs = [
  { id: 'all', label: 'All Sports' },
  { id: 'cricket', label: 'Cricket' },
  { id: 'football', label: 'Football' },
  { id: 'tennis', label: 'Tennis' },
  { id: 'basketball', label: 'Basketball' },
  { id: 'kabaddi', label: 'Kabaddi' },
];

export default function InPlayPage() {
  const { query } = useSearch();
  const [selectedSport, setSelectedSport] = useState('all');

  const liveMatches = matches.filter((m) => {
    const isLive = m.isLive;
    const matchesSport = selectedSport === 'all' || m.sportId === selectedSport;
    const matchesQuery =
      !query ||
      m.teamA.toLowerCase().includes(query.toLowerCase()) ||
      m.teamB.toLowerCase().includes(query.toLowerCase()) ||
      m.league.toLowerCase().includes(query.toLowerCase());
    return isLive && matchesSport && matchesQuery;
  });

  return (
    <div className="space-y-3 p-2.5 lg:p-4">
      {/* Live Title Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-600 animate-pulse-live" />
          <h1 className="text-lg font-black uppercase tracking-tight text-gray-900">
            In-Play Live Events
          </h1>
          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-extrabold text-red-600">
            {liveMatches.length} Active
          </span>
        </div>
      </div>

      {/* Sport Filter Pills */}
      <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto pb-1">
        {sportTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedSport(tab.id)}
            className={clsx(
              'shrink-0 rounded-full border px-3.5 py-1 text-xs font-bold transition',
              selectedSport === tab.id
                ? 'border-[#117A53] bg-[#117A53] text-white shadow-sm'
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <SkeletonGate
        fallback={
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonMatchRow key={i} />
            ))}
          </div>
        }
      >
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          {/* Header Row */}
          <div className="hidden md:grid md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px] items-center border-b border-gray-200 bg-gray-50 px-3 py-2 text-[11px] font-bold text-gray-700">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-red-600" />
              <span>Event / Teams</span>
            </div>
            <div className="grid grid-cols-3 text-center">
              <span>1</span>
              <span>X</span>
              <span>2</span>
            </div>
          </div>

          {liveMatches.length > 0 ? (
            <div>
              {liveMatches.map((match) => (
                <MatchItem key={match.id} match={match} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <CircleDot className="mx-auto h-8 w-8 text-gray-300" />
              <p className="mt-2 text-sm font-semibold text-gray-700">
                No live matches found in this category
              </p>
              <p className="text-xs text-gray-400">Check upcoming fixtures on the home page.</p>
            </div>
          )}
        </div>
      </SkeletonGate>
    </div>
  );
}
