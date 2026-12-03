'use client';

import Link from 'next/link';
import { Star } from 'lucide-react';
import { useBetSlip } from '@/context/BetSlipContext';
import { useSports } from '@/context/SportsContext';
import { MatchItem } from '@/components/MatchItem';

export default function MultiMarketsPage() {
  const { multiMarketIds, toggleMultiMarket } = useBetSlip();
  const { matches } = useSports();
  const pinnedMatches = matches.filter((m) => multiMarketIds.includes(m.id));

  return (
    <div className="bg-white p-2">
      <div className="overflow-hidden border border-[#dee2e6] bg-white">
        <div className="flex items-center justify-between bg-[#0f2462] px-3 py-2 text-white">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 fill-[#fab418] text-[#fab418]" />
            <h1 className="text-sm font-black uppercase">Multi Markets</h1>
          </div>
          <span className="text-xs font-bold">{pinnedMatches.length} Selected</span>
        </div>

        {pinnedMatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <Star className="mb-3 h-10 w-10 text-[#cccccc]" />
            <p className="text-sm font-bold text-[#212529]">
              Please select markets to display in multi markets
            </p>
            <p className="mt-1 text-xs text-[#343a40]">
              Click the Star icon on any match detail page to pin markets here.
            </p>
            <Link
              href="/exchange_sports/cricket"
              className="mt-4 bg-[#1a3da6] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#0f2462]"
            >
              Browse Cricket Markets
            </Link>
          </div>
        ) : (
          <div>
            <div className="web-view flex h-[30px] items-center border-b border-[#dee2e6] bg-[#f2f2f2] text-xs font-bold text-[#343a40]">
              <span className="w-1/2 pl-3">Game</span>
              <div className="grid w-1/2 grid-cols-3 text-center">
                <span>1</span>
                <span>x</span>
                <span>2</span>
              </div>
            </div>
            {pinnedMatches.map((m) => (
              <div key={m.id} className="relative">
                <div className="flex items-center justify-between bg-[#f2f2f2] px-3 py-1 border-b border-[#dee2e6]">
                  <span className="text-[11px] font-bold uppercase text-[#0f2462]">
                    {m.sportId} • {m.league}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleMultiMarket(m.id)}
                    className="text-[11px] font-bold text-[#dc2626] hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <MatchItem match={m} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
