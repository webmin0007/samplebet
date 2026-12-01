'use client';

import { Star } from 'lucide-react';
import { matches } from '@/data/matches';
import { MatchRow, MatchCard } from '@/components/MatchItem';

const GROUPS = [
  { id: 'cricket', label: 'Cricket' },
  { id: 'football', label: 'Football' },
  { id: 'tennis', label: 'Tennis' },
];

export default function TopMatchesPage() {
  return (
    <div className="p-2.5 lg:p-4">
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-sm">
        {/* Dark Slate Top Matches Header */}
        <div className="flex items-center gap-2 bg-[#243B47] px-3.5 py-2 text-xs font-bold text-white">
          <Star className="h-4 w-4 text-[#FACC15]" />
          <span>Top Matches</span>
        </div>

        <div className="divide-y divide-gray-200">
          {GROUPS.map((group) => {
            const groupMatches = matches.filter((m) => m.sportId === group.id).slice(0, 6);
            if (groupMatches.length === 0) return null;

            return (
              <div key={group.id}>
                {/* Sport Subheader with 1 / X / 2 columns */}
                <div className="hidden md:grid md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px] items-center border-b border-gray-200 bg-gray-50 px-3 py-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-gray-900">
                    <span>{group.label}</span>
                  </div>
                  <div className="grid grid-cols-3 text-center text-[11px] font-bold text-gray-800">
                    <span>1</span>
                    <span>X</span>
                    <span>2</span>
                  </div>
                </div>
                <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-3 py-1.5 md:hidden">
                  <span className="text-xs font-extrabold text-gray-900">{group.label}</span>
                </div>

                <div>
                  {groupMatches.map((m) => (
                    <div key={m.id}>
                      <MatchRow match={m} />
                      <MatchCard match={m} />
                    </div>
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
