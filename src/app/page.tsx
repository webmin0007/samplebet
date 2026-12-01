'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle, ChevronLeft, ChevronRight, CircleDot, Flame, Spade, Trophy,
} from 'lucide-react';
import clsx from 'clsx';
import { FeaturedCarousel } from '@/components/FeaturedCarousel';
import { MatchItem } from '@/components/MatchItem';
import { SkeletonCard, SkeletonGate, SkeletonMatchRow } from '@/components/ui/Skeleton';
import { matches } from '@/data/matches';
import { useSearch } from '@/context/SearchContext';

const providerBanners = [
  { name: 'Mac88 Gaming', img: '/assets/extractpics-files/mac88-gaming-DCq_pLPU-extractpics.webp' },
  { name: 'Mac Excite', img: '/assets/extractpics-files/mac_excite-Dufxt4za-extractpics.webp' },
  { name: 'Popok', img: '/assets/extractpics-files/popok-CCGGfJpq-extractpics.webp' },
  { name: 'Evolution', img: '/assets/extractpics-files/evolution-gaming-new-extractpics.webp' },
  { name: 'Fun Games', img: '/assets/extractpics-files/fun-games-MLxgehVx-extractpics.webp' },
  { name: 'Spribe', img: '/assets/extractpics-files/spribe-DST9OxBz-extractpics.webp' },
  { name: 'Kingmaker', img: '/assets/extractpics-files/kingmaker-D77eyvBl-extractpics.webp' },
  { name: 'Turbo', img: '/assets/extractpics-files/turbo-ClLQX3OR-extractpics.webp' },
];

const casinoLobbyList = [
  { name: 'MAC88 VIRTUAL', img: '/assets/extractpics-files/mac88-virtual-new-extractpics.webp' },
  { name: 'MAC EXCITE', img: '/assets/extractpics-files/mac_excite-new-extractpics.webp' },
  { name: 'EZUGI', img: '/assets/extractpics-files/ezugi-new-extractpics.webp' },
  { name: 'TURBO GAMES', img: '/assets/extractpics-files/turbo-games-extractpics.webp' },
  { name: 'INSTA LIVE', img: '/assets/extractpics-files/INSTA-LIVE-GIF-extractpics.gif' },
  { name: 'JILI', img: '/assets/extractpics-files/Jili-new-extractpics.webp' },
  { name: 'GAMZIX', img: '/assets/extractpics-files/gamzix-new-extractpics.webp' },
  { name: 'MAC88 CASINO', img: '/assets/extractpics-files/mac88-new-extractpics.webp' },
  { name: 'CREED ROOMZ', img: '/assets/extractpics-files/__1-CREED-ROMZ-extractpics.webp' },
  { name: 'SMARTSOFT', img: '/assets/extractpics-files/smartsoft-new-extractpics.webp' },
  { name: 'SPRIBE', img: '/assets/extractpics-files/spribe-new-extractpics.webp' },
  { name: 'EVOLUTION', img: '/assets/extractpics-files/evolution-gaming-new-extractpics.webp' },
  { name: 'POPOK', img: '/assets/extractpics-files/popok-new-extractpics.webp' },
  { name: 'KINGMIDAS', img: '/assets/extractpics-files/__4-KINGMIDAS-extractpics.webp' },
];

export default function HomePage() {
  const [eventMode, setEventMode] = useState<'all' | 'live' | 'virtual'>('all');
  const { query } = useSearch();

  const filterMatch = (m: (typeof matches)[number]) => {
    const matchesSearch =
      !query ||
      m.teamA.toLowerCase().includes(query.toLowerCase()) ||
      m.teamB.toLowerCase().includes(query.toLowerCase()) ||
      m.league.toLowerCase().includes(query.toLowerCase());
    if (eventMode === 'live') return matchesSearch && m.isLive;
    return matchesSearch;
  };

  const liveCricket = matches.filter((m) => m.sportId === 'cricket' && m.isLive && filterMatch(m));
  const liveTableTennis = matches.filter((m) => m.sportId === 'table-tennis' && m.isLive && filterMatch(m));
  const liveOther = matches.filter((m) => m.sportId !== 'cricket' && m.sportId !== 'table-tennis' && m.isLive && filterMatch(m));
  
  const upcomingCricket = matches.filter((m) => m.sportId === 'cricket' && !m.isLive && filterMatch(m));
  const upcomingOther = matches.filter((m) => m.sportId !== 'cricket' && !m.isLive && filterMatch(m));

  return (
    <div className="space-y-3 p-2.5 lg:p-3">
      <SkeletonGate fallback={<HomeSkeleton />}>
        {/* 1. Provider Logo Strip (2 rows x 4 cols with authentic banners) */}
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {providerBanners.map((p) => (
            <Link
              key={p.name}
              href="/casino"
              className="relative h-11 overflow-hidden rounded-md border border-gray-200 bg-gray-900 shadow-sm transition hover:opacity-95"
            >
              <Image
                src={p.img}
                alt={p.name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, 25vw"
              />
            </Link>
          ))}
        </section>

        {/* 2. Featured Games Carousel (Auto-slide, pause on hover, bottom slider & buttons) */}
        <FeaturedCarousel />

        {/* 3. Fantasy Sports Animated Banner Section (100% matched to Lotus365) */}
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 bg-[#117A53] px-3 py-1.5 text-white">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white/30" />
            <h2 className="text-xs font-bold tracking-wide">Fantasy Sports</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 bg-black">
            <Link
              href="/sports/cricket"
              className="relative aspect-[954/500] w-full overflow-hidden transition hover:opacity-95"
            >
              <Image
                src="/assets/extractpics-files/MY-FANTASY-02-extractpics.gif"
                alt="My Fantasy 11"
                fill
                className="object-cover"
                unoptimized
                priority
              />
            </Link>
            <Link
              href="/casino"
              className="relative aspect-[954/500] w-full overflow-hidden transition hover:opacity-95"
            >
              <Image
                src="/assets/extractpics-files/ROOSTER-KNOCKOUT-extractpics.gif"
                alt="Rooster Knockout"
                fill
                className="object-cover"
                unoptimized
                priority
              />
            </Link>
          </div>
        </section>

        {/* In-play Header Bar (Screenshot 1 & 3) */}
        <div className="flex items-center gap-2 rounded-t-lg bg-[#114B36] px-3 py-2 text-white shadow-sm">
          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-white">
            <div className="ml-0.5 h-0 w-0 border-y-[4px] border-y-transparent border-l-[6px] border-l-[#114B36]" />
          </div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider">In-play</h2>
        </div>

        {/* 4. Live Cricket Group */}
        <SportEventsGroup
          title="Cricket"
          icon={CircleDot}
          iconColor="text-red-700"
          matchesList={liveCricket.length > 0 ? liveCricket : matches.filter((m) => m.sportId === 'cricket').slice(0, 6)}
          eventMode={eventMode}
          onChangeMode={setEventMode}
        />

        {/* 5. Live Table Tennis Group (Exact match to Lotus365 Screenshot 1) */}
        <SportEventsGroup
          title="Table Tennis"
          icon={Flame}
          iconColor="text-red-600"
          matchesList={liveTableTennis}
          eventMode={eventMode}
          onChangeMode={setEventMode}
        />

        {/* 6. Other Live Sports (Football, Tennis, Greyhound, Basketball, Binary, etc.) */}
        {liveOther.length > 0 && (
          <SportEventsGroup
            title="Other Live Sports"
            icon={Trophy}
            iconColor="text-amber-600"
            matchesList={liveOther}
            eventMode={eventMode}
            onChangeMode={setEventMode}
          />
        )}

        {/* 7. Casino Lobby (2 rows x 7 cols with authentic tiles, Screenshot 5) */}
        <section className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Spade className="h-4 w-4 text-gray-800" />
              <h2 className="text-sm font-bold text-gray-900">Casino Lobby</h2>
            </div>
            <div className="flex items-center gap-1">
              <Link
                href="/casino"
                className="grid h-6 w-6 place-items-center rounded border border-gray-200 text-gray-500 hover:bg-gray-100"
                aria-label="Previous"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/casino"
                className="grid h-6 w-6 place-items-center rounded border border-gray-200 text-gray-500 hover:bg-gray-100"
                aria-label="Next"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {casinoLobbyList.map((tile) => (
              <Link
                key={tile.name}
                href="/casino"
                className="group relative h-[86px] overflow-hidden rounded-lg border border-gray-200 shadow-sm transition hover:scale-[1.02]"
              >
                <Image
                  src={tile.img}
                  alt={tile.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 14vw"
                  unoptimized={tile.img.endsWith('.gif')}
                />
              </Link>
            ))}
          </div>
        </section>

        {/* 8. Upcoming Events (Orange #CD5E27 header bar) */}
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center gap-2 bg-[#CD5E27] px-3 py-2 text-white">
            <AlertCircle className="h-4 w-4" />
            <h2 className="text-sm font-bold">Upcoming Events</h2>
          </div>

          <div className="divide-y divide-gray-200">
            <SportEventsGroup
              title="Cricket"
              icon={CircleDot}
              iconColor="text-red-700"
              matchesList={upcomingCricket}
              eventMode={eventMode}
              onChangeMode={setEventMode}
              embedded
            />
            <SportEventsGroup
              title="Football & Other Upcoming"
              icon={Trophy}
              iconColor="text-emerald-700"
              matchesList={upcomingOther.slice(0, 8)}
              eventMode={eventMode}
              onChangeMode={setEventMode}
              embedded
            />
          </div>
        </section>
      </SkeletonGate>
    </div>
  );
}

function SportEventsGroup({
  title,
  icon: Icon,
  iconColor,
  matchesList,
  eventMode,
  onChangeMode,
  embedded = false,
}: {
  title: string;
  icon: React.ElementType;
  iconColor: string;
  matchesList: (typeof matches)[number][];
  eventMode: 'all' | 'live' | 'virtual';
  onChangeMode: (mode: 'all' | 'live' | 'virtual') => void;
  embedded?: boolean;
}) {
  if (matchesList.length === 0) return null;

  return (
    <section
      className={clsx(
        !embedded && 'overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 py-2">
        <div className="flex items-center gap-2">
          {title === 'Table Tennis' ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
              <circle cx="11" cy="9" r="6.5" fill="#DC2626" />
              <path d="M15.5 13.5l4 6.5c.4.6 1.2.7 1.8.3.6-.4.7-1.2.3-1.8l-4-6.5" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="5" cy="17" r="2.2" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.8" />
            </svg>
          ) : (
            <Icon className={clsx('h-4 w-4', iconColor)} />
          )}
          <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onChangeMode(eventMode === 'live' ? 'all' : 'live')}
            className={clsx(
              'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition',
              eventMode === 'live'
                ? 'border-[#117A53] bg-[#117A53] text-white'
                : 'border-gray-400 text-gray-700 hover:border-gray-700'
            )}
          >
            + Live
          </button>
          <button
            onClick={() => onChangeMode(eventMode === 'virtual' ? 'all' : 'virtual')}
            className={clsx(
              'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition',
              eventMode === 'virtual'
                ? 'border-[#117A53] bg-[#117A53] text-white'
                : 'border-gray-400 text-gray-700 hover:border-gray-700'
            )}
          >
            + Virtual
          </button>
          <button
            onClick={() => onChangeMode('all')}
            className="rounded-full border border-gray-400 px-2.5 py-0.5 text-[11px] font-semibold text-gray-700 hover:border-gray-700"
          >
            + Premium
          </button>
        </div>
      </div>

      {/* Column Headers 1, X, 2 (Screenshot 1 & 3) */}
      <div className="hidden md:grid md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px] items-center border-b border-gray-200 bg-gray-50/80 px-3 py-1 text-[11px] font-bold text-gray-600">
        <div />
        <div className="grid grid-cols-3 text-center">
          <span>1</span>
          <span>X</span>
          <span>2</span>
        </div>
      </div>

      <div>
        {matchesList.map((match) => (
          <MatchItem key={match.id} match={match} />
        ))}
      </div>
    </section>
  );
}

function HomeSkeleton() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonMatchRow key={i} />
        ))}
      </div>
    </div>
  );
}
