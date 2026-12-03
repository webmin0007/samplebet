'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { MatchItem } from '@/components/MatchItem';
import { MatchBetslipSidebar } from '@/components/MatchBetslipSidebar';
import { useSports } from '@/context/SportsContext';
import { useSearch } from '@/context/SearchContext';

export default function SportsbookPage() {
  const [selectedSport, setSelectedSport] = useState<string>('all');
  const { query } = useSearch();
  const { matches, sports, loading } = useSports();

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
    <div className="bg-white p-2">
      <div className="grid grid-cols-1 gap-2 min-[921px]:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-2">
          {/* Sportsbook Header Bar */}
          <div className="flex items-center justify-between bg-[#0f2462] px-3 py-2 text-white">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#fab418] px-2 py-0.5 text-[11px] font-black uppercase text-black">
                PREMIUM
              </span>
              <h1 className="text-sm font-black uppercase tracking-wide">Sportsbook</h1>
            </div>
            <span className="text-xs font-bold text-[#fab418]">{filteredMatches.length} Events</span>
          </div>

          {/* Sport Filter Tabs */}
          <div className="scrollbar-hide flex items-center gap-1 overflow-x-auto bg-[#cccccc] p-1">
            <button
              type="button"
              onClick={() => setSelectedSport('all')}
              className={clsx(
                'shrink-0 px-3 py-1.5 text-xs font-bold uppercase',
                selectedSport === 'all' ? 'bg-[#0f2462] text-white' : 'bg-white text-black hover:bg-[#f2f2f2]'
              )}
            >
              All ({matches.length})
            </button>
            {sports.slice(0, 14).map((s) => {
              const count = matches.filter((m) => m.sportId === s.id).length;
              if (count === 0) return null;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSport(s.id)}
                  className={clsx(
                    'shrink-0 px-3 py-1.5 text-xs font-bold uppercase',
                    selectedSport === s.id
                      ? 'bg-[#0f2462] text-white'
                      : 'bg-white text-black hover:bg-[#f2f2f2]'
                  )}
                >
                  {s.name} ({count})
                </button>
              );
            })}
          </div>

          {loading && matches.length === 0 ? (
            <div className="py-12 text-center text-xs font-bold text-[#343a40]">Loading events...</div>
          ) : (
            <>
              {liveMatches.length > 0 && (
                <section className="border border-[#dee2e6] bg-white">
                  <div className="flex items-center justify-between bg-[#1a3da6] px-3 py-1.5 text-white">
                    <span className="text-xs font-black uppercase">Live Now ({liveMatches.length})</span>
                    <span className="text-[11px] font-bold text-[#fab418]">Instant Odds</span>
                  </div>
                  <div className="web-view flex h-[30px] items-center border-b border-[#dee2e6] bg-[#f2f2f2] text-xs font-bold text-[#343a40]">
                    <div className="w-1/2 pl-3">Game</div>
                    <div className="grid w-1/2 grid-cols-3 text-center">
                      <span>1</span>
                      <span>x</span>
                      <span>2</span>
                    </div>
                  </div>
                  {liveMatches.map((m) => (
                    <MatchItem key={m.id} match={m} />
                  ))}
                </section>
              )}

              <section className="border border-[#dee2e6] bg-white">
                <div className="bg-[#0f2462] px-3 py-1.5 text-xs font-black uppercase text-white">
                  Upcoming Events ({upcomingMatches.length})
                </div>
                <div className="web-view flex h-[30px] items-center border-b border-[#dee2e6] bg-[#f2f2f2] text-xs font-bold text-[#343a40]">
                  <div className="w-1/2 pl-3">Game</div>
                  <div className="grid w-1/2 grid-cols-3 text-center">
                    <span>1</span>
                    <span>x</span>
                    <span>2</span>
                  </div>
                </div>
                {upcomingMatches.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#343a40]">No upcoming events.</div>
                ) : (
                  upcomingMatches.map((m) => <MatchItem key={m.id} match={m} />)
                )}
              </section>
            </>
          )}
        </div>

        <div className="web-view self-start min-[921px]:sticky min-[921px]:top-[108px]">
          <MatchBetslipSidebar />
        </div>
      </div>
    </div>
  );
}
