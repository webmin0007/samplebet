'use client';

import { Star } from 'lucide-react';
import { MatchItem } from '@/components/MatchItem';
import { useSports } from '@/context/SportsContext';

const GROUPS = [
  { id: 'cricket', label: 'Cricket' },
  { id: 'football', label: 'Football' },
  { id: 'tennis', label: 'Tennis' },
];

export default function TopMatchesPage() {
  const { matches, loading } = useSports();

  if (loading && matches.length === 0) {
    return (
      <div className="flex min-h-[200px] items-center justify-center bg-white text-xs font-bold text-[#343a40]">
        Loading top matches...
      </div>
    );
  }

  return (
    <div className="bg-white p-2">
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <div className="flex items-center gap-2 bg-[#0f2462] px-3 py-2 text-xs font-bold uppercase text-white">
          <Star className="h-4 w-4 text-[#fab418]" />
          <span>Top Matches</span>
        </div>

        <div className="divide-y divide-[#dee2e6]">
          {GROUPS.map((group) => {
            const groupMatches = matches.filter((m) => m.sportId === group.id).slice(0, 6);
            if (groupMatches.length === 0) return null;

            return (
              <div key={group.id}>
                <div className="web-view flex h-[30px] items-center border-b border-[#dee2e6] bg-[#f2f2f2] text-xs font-bold text-[#0f2462]">
                  <span className="w-1/2 pl-3 uppercase">{group.label}</span>
                  <div className="grid w-1/2 grid-cols-3 text-center text-[#343a40]">
                    <span>1</span>
                    <span>x</span>
                    <span>2</span>
                  </div>
                </div>
                <div className="mob-view border-b border-[#dee2e6] bg-[#f2f2f2] px-3 py-1.5 text-xs font-bold uppercase text-[#0f2462]">
                  {group.label}
                </div>
                <div>
                  {groupMatches.map((m) => (
                    <MatchItem key={m.id} match={m} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
