'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  CalendarDays, ChevronLeft, ChevronRight, CircleDot, Flame, Home,
  Play, Star, Trophy, Users,
} from 'lucide-react';
import clsx from 'clsx';
import { MatchItem } from '@/components/MatchItem';
import { SkeletonGate, SkeletonMatchRow } from '@/components/ui/Skeleton';
import { matches } from '@/data/matches';
import { sports, sportSlugs } from '@/data/sports';
import { useSearch } from '@/context/SearchContext';

const sportLeagues: Record<string, string[]> = {
  cricket: [
    'Simulated Reality League / Pakistan Super League SRL',
    'One Day Matches',
    'International Twenty20 Matches',
    'Simulated Reality League / SA T20 League SRL',
    'Pakistan / Quaid e-Azam Trophy',
    'India / Syed Mushtaq Ali Trophy',
    'Australia / Big Bash League',
    'Super Smash T20',
  ],
  football: [
    'English Premier League',
    'UEFA Champions League',
    'La Liga',
    'Serie A',
    'Bundesliga',
    'Indian Super League',
  ],
  tennis: [
    'Australian Open Men Singles',
    'Wimbledon Gentlemen Singles',
    'US Open Women Singles',
    'ATP Challenger Tour',
  ],
  basketball: [
    'NBA Regular Season',
    'EuroLeague Basketball',
    'FIBA World Cup Qualifiers',
  ],
  kabaddi: [
    'Pro Kabaddi League',
    'National Kabaddi Championship',
  ],
  'horse-racing': [
    'Ascot Gold Cup',
    'Dubai World Cup',
    'Melbourne Cup',
    'Cheltenham Gold Cup',
  ],
  'table-tennis': [
    'Czech TT Star Series',
    'TT Cup Ukraine',
    'Liga Pro Men',
    'WTT Champions',
  ],
  'greyhound-racing': [
    'Romford BAGS 500m',
    'Sheffield Sprint 280m',
    'Crayford Standard',
    'Monmore Green 480m',
  ],
  binary: [
    'Crypto 60 Sec Options',
    'Forex Turbo Options',
    'Commodities High/Low',
  ],
  politics: [
    'UK Politics',
    'US Elections',
    'Indian State Elections',
  ],
  baseball: [
    'Major League Baseball (MLB)',
    'Nippon Professional Baseball (NPB)',
  ],
  'ice-hockey': [
    'National Hockey League (NHL)',
    'Finnish Liiga',
  ],
  volleyball: [
    'FIVB Men World Championship',
    'FIVB Volleyball Nations League',
    'Italian SuperLega',
  ],
  sportsbook: [
    'Top Exchange Markets',
    'Live High Stakes',
  ],
  other: [
    'Cock Fight Live Arena',
    'PDC Darts Premier League',
    'World Snooker Championship',
    'BWF Super Series Badminton',
  ],
};

export default function SportPage() {
  const params = useParams();
  const router = useRouter();
  const sportSlug = typeof params?.sport === 'string' ? params.sport : '';
  const { query } = useSearch();
  const [selectedLeague, setSelectedLeague] = useState<string | null>(null);

  if (!sportSlugs.includes(sportSlug)) {
    return (
      <div className="flex flex-col items-center justify-center p-8 py-24">
        <h1 className="text-3xl font-extrabold text-gray-900">404</h1>
        <p className="mt-2 text-sm text-gray-500">Sport not found</p>
        <Link
          href="/"
          className="mt-4 rounded-lg bg-[#117A53] px-4 py-2 text-xs font-bold text-white"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const currentSport = sports.find((s) => s.id === sportSlug);
  const sportName = currentSport?.name ?? sportSlug;
  const leagues = sportLeagues[sportSlug] ?? ['Premier Division', 'Championship Series'];

  const sportMatches = matches.filter((m) => {
    const isSport = m.sportId === sportSlug;
    const matchesQuery =
      !query ||
      m.teamA.toLowerCase().includes(query.toLowerCase()) ||
      m.teamB.toLowerCase().includes(query.toLowerCase()) ||
      m.league.toLowerCase().includes(query.toLowerCase());
    const matchesLeague = !selectedLeague || m.league.includes(selectedLeague);
    return isSport && matchesQuery && matchesLeague;
  });

  const inPlayMatches = sportMatches.filter((m) => m.isLive);
  const upcomingMatches = sportMatches.filter((m) => !m.isLive);

  return (
    <div className="p-2.5 lg:p-3">
      {/* 2-Column Split: Sub-Leagues Nav on Left, Matches on Right */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[230px_1fr]">
        {/* Left Sub-Leagues Navigation (matching Screenshot 1 & 3) */}
        <div className="space-y-1 rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
          >
            <Star className="h-4 w-4 text-amber-500" />
            <span>Top Matches</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
          >
            <Home className="h-4 w-4 text-[#117A53]" />
            <span>Sports</span>
          </Link>

          {/* Current Active Sport */}
          <div className="flex items-center justify-between rounded bg-gray-900 px-3 py-2 text-xs font-bold text-white">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              {sportName}
            </span>
          </div>

          {/* Previous Back Button */}
          <button
            onClick={() => {
              if (selectedLeague) setSelectedLeague(null);
              else router.push('/');
            }}
            className="flex w-full items-center gap-2 rounded bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          {/* League Items List */}
          <div className="divide-y divide-gray-100 pt-1">
            {leagues.map((league) => (
              <button
                key={league}
                onClick={() => setSelectedLeague(selectedLeague === league ? null : league)}
                className={clsx(
                  'flex w-full items-center justify-between px-2.5 py-2 text-left text-[11px] font-medium transition',
                  selectedLeague === league
                    ? 'bg-emerald-50 font-bold text-[#117A53]'
                    : 'text-gray-700 hover:bg-gray-50'
                )}
              >
                <span className="line-clamp-2 leading-snug">{league}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Main Sport Events Area */}
        <div className="space-y-3">
          <SkeletonGate
            fallback={
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonMatchRow key={i} />
                ))}
              </div>
            }
          >
            {/* Top Fantasy Sports Banner (Screenshot 3) */}
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-2 bg-[#117A53] px-3 py-1.5 text-white">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white/30" />
                <h2 className="text-xs font-bold tracking-wide">Fantasy Sports</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 bg-black">
                <div className="relative aspect-[954/500] w-full overflow-hidden">
                  <Image
                    src="/assets/extractpics-files/MY-FANTASY-02-extractpics.gif"
                    alt="My Fantasy 11"
                    fill
                    className="object-cover"
                    unoptimized
                    priority
                  />
                </div>
                <div className="relative aspect-[954/500] w-full overflow-hidden">
                  <Image
                    src="/assets/extractpics-files/ROOSTER-KNOCKOUT-extractpics.gif"
                    alt="Rooster Knockout"
                    fill
                    className="object-cover"
                    unoptimized
                    priority
                  />
                </div>
              </div>
            </div>

            {/* In-play Events Section (Screenshot 3) */}
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-2 bg-[#0F3A4B] px-3 py-2 text-white">
                <Play className="h-3.5 w-3.5 fill-white text-[#0F3A4B]" />
                <h2 className="text-xs font-bold uppercase tracking-wider">In-play</h2>
              </div>

              {/* Table Column Header Row */}
              <div className="hidden md:grid md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px] items-center border-b border-gray-200 bg-white px-3 py-2 text-[11px] font-bold text-gray-700">
                <div className="flex items-center gap-2">
                  <CircleDot className="h-4 w-4 text-red-600" />
                  <span>{sportName}</span>
                </div>
                <div className="grid grid-cols-3 text-center">
                  <span>1</span>
                  <span>X</span>
                  <span>2</span>
                </div>
              </div>

              {/* In-Play Matches */}
              {inPlayMatches.length > 0 ? (
                <div>
                  {inPlayMatches.map((match) => (
                    <MatchItem key={match.id} match={match} />
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-gray-500">
                  No live {sportName} matches at this moment.
                </div>
              )}
            </div>

            {/* Upcoming Events Section (Screenshot 1) */}
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-2 bg-[#0F3A4B] px-3 py-2 text-white">
                <CalendarDays className="h-4 w-4" />
                <h2 className="text-xs font-bold uppercase tracking-wider">Upcoming Events</h2>
              </div>

              {upcomingMatches.length > 0 ? (
                <div>
                  {/* Table Column Header Row */}
                  <div className="hidden md:grid md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px] items-center border-b border-gray-200 bg-white px-3 py-2 text-[11px] font-bold text-gray-700">
                    <div className="flex items-center gap-2">
                      <CircleDot className="h-4 w-4 text-red-600" />
                      <span>{sportName}</span>
                    </div>
                    <div className="grid grid-cols-3 text-center">
                      <span>1</span>
                      <span>X</span>
                      <span>2</span>
                    </div>
                  </div>
                  {upcomingMatches.map((match) => (
                    <MatchItem key={match.id} match={match} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CalendarDays className="h-10 w-10 text-gray-800 mb-2" />
                  <p className="text-xs font-semibold text-gray-700">
                    No Upcoming Events events found...
                  </p>
                </div>
              )}
            </div>
          </SkeletonGate>
        </div>
      </div>
    </div>
  );
}
