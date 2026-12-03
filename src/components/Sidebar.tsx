'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSports } from '@/context/SportsContext';
import { useToast } from '@/context/ToastContext';
import {
  SIDEBAR_OTHER_GAMES,
  SIDEBAR_SPORTS_ITEMS,
} from '@/data/reddy66';

export function Sidebar() {
  const { isLoggedIn } = useAuth();
  const { matches } = useSports();
  const { showToast } = useToast();
  const [othersOpen, setOthersOpen] = useState(true);
  const [allSportsOpen, setAllSportsOpen] = useState(true);
  const [expandedSports, setExpandedSports] = useState<Record<string, boolean>>({});

  // Build real competition lists from active matches when available
  const liveCompetitionsBySport = useMemo(() => {
    const map = new Map<string, string[]>();
    const seen = new Map<string, Set<string>>();
    for (const m of matches) {
      if (!m.league) continue;
      let set = seen.get(m.sportId);
      if (!set) {
        set = new Set<string>();
        seen.set(m.sportId, set);
      }
      if (!set.has(m.league)) {
        set.add(m.league);
        const list = map.get(m.sportId) || [];
        list.push(m.league);
        map.set(m.sportId, list);
      }
    }
    return map;
  }, [matches]);

  const sportCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of matches) {
      counts.set(m.sportId, (counts.get(m.sportId) || 0) + 1);
    }
    return counts;
  }, [matches]);

  const toggleSport = (id: string) => {
    setExpandedSports((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="web-view w-[230.4px] shrink-0 self-stretch border-r border-[#dee2e6] bg-[#f8f9fa]">
      <div className="sticky top-0 bg-white">
        {/* Logged-in Stacked Deposit / Withdraw CTAs */}
        {isLoggedIn && (
          <div className="space-y-1 border-b border-[#dee2e6] bg-[#f2f2f2] p-1.5">
            <Link
              href="/transactions/deposit"
              className="flex h-[34px] w-full items-center justify-center bg-[#008000] text-xs font-bold uppercase text-white hover:bg-green-700"
            >
              Deposit
            </Link>
            <Link
              href="/transactions/withdraw"
              className="flex h-[34px] w-full items-center justify-center bg-[#FF0000] text-xs font-bold uppercase text-white hover:bg-red-700"
            >
              Withdraw
            </Link>
          </div>
        )}

        {/* Others Accordion */}
        <div>
          <button
            type="button"
            onClick={() => setOthersOpen((p) => !p)}
            className="flex w-full items-center justify-between bg-[#1a3da6] px-3 py-2 text-xs font-bold text-white"
          >
            <span>Others</span>
            {othersOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {othersOpen && (
            <div>
              {SIDEBAR_OTHER_GAMES.map((game) => (
                <Link
                  key={game.name}
                  href={`/casino?search=${encodeURIComponent(game.query)}`}
                  className="block border-b border-[#8f8f8f] bg-[#f2f2f2] px-3 py-2 text-[11px] font-bold uppercase text-[#212529] transition hover:bg-[#cccccc]"
                >
                  {game.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* All Sports Accordion */}
        <div>
          <button
            type="button"
            onClick={() => setAllSportsOpen((p) => !p)}
            className="flex w-full items-center justify-between bg-[#1a3da6] px-3 py-2 text-xs font-bold text-white"
          >
            <span>All Sports</span>
            {allSportsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {allSportsOpen && (
            <div>
              {SIDEBAR_SPORTS_ITEMS.map((sport) => {
                const isExpanded = !!expandedSports[sport.id];
                const liveCount = sportCounts.get(sport.id) || 0;
                const liveComps = liveCompetitionsBySport.get(sport.id);
                const competitions =
                  liveComps && liveComps.length > 0 ? liveComps.slice(0, 12) : sport.competitions;

                return (
                  <div key={sport.id} className="border-b border-[#dee2e6]">
                    <div className="flex items-center justify-between px-3 py-1.5 hover:bg-[#f2f2f2]">
                      <Link
                        href={sport.href}
                        className="flex flex-1 items-center gap-1.5 text-xs font-bold text-[#212529] hover:text-[#1a3da6]"
                      >
                        <span>{sport.label}</span>
                        {liveCount > 0 && (
                          <span className="rounded bg-[#0f2462]/10 px-1 py-0.2 text-[10px] font-bold text-[#0f2462]">
                            {liveCount}
                          </span>
                        )}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleSport(sport.id)}
                        aria-label={`Toggle ${sport.label} competitions`}
                        className="flex h-4 w-4 items-center justify-center border border-[#8f8f8f] text-[11px] font-bold leading-none text-[#343a40] hover:bg-[#cccccc]"
                      >
                        {isExpanded ? '-' : '+'}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-[#dee2e6] bg-[#f2f2f2]">
                        {competitions.map((comp) => (
                          <Link
                            key={comp}
                            href={`${sport.href}?league=${encodeURIComponent(comp)}`}
                            className="block truncate border-b border-[#dee2e6]/70 py-1.5 pl-6 pr-2 text-[11px] font-medium text-[#343a40] hover:bg-[#dee2e6] hover:text-[#0f2462]"
                            title={comp}
                          >
                            {comp}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Social Widget */}
        <div className="border-t border-[#dee2e6] p-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#343a40]">
            FOLLOW US
          </p>
          <button
            type="button"
            onClick={() => showToast('Opening official WhatsApp channel (demo)', 'success')}
            className="flex h-[34px] w-full items-center justify-center gap-2 rounded-lg text-xs font-bold text-white shadow-sm transition hover:opacity-95"
            style={{ background: 'linear-gradient(to right, #0f2462, #1a3da6)' }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-[#25D366]" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            <span>Follow on Whatsapp</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
