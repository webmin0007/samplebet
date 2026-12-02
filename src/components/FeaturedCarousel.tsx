'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';

interface GameCard {
  name: string;
  img: string;
  tag?: string;
}

const TAB_GAMES: Record<string, GameCard[]> = {
  Popular: [
    { name: 'ROADSTER', img: '/assets/extractpics-files/__ROADSTER-extractpics.webp' },
    { name: 'ROOSTER KNOCKOUT', img: '/assets/extractpics-files/__ROOSTER-KNOCKOUT-extractpics.webp' },
    { name: 'MONEY HEIST', img: '/assets/extractpics-files/__MONEY-HEIST-extractpics.webp' },
    { name: 'GOLDEN GARUDA 1000', img: '/assets/extractpics-files/__GOLDEN-GARUDA-1000-extractpics.webp' },
    { name: 'INSTANT RUMMY', img: '/assets/extractpics-files/__2-INSTANT-RUMMY-extractpics.webp' },
    { name: 'BLACK JACK', img: '/assets/extractpics-files/__BLACK-JACK-extractpics.webp' },
    { name: 'DHAMAKA', img: '/assets/extractpics-files/__DHAMAKA-extractpics.webp' },
    { name: 'GOLDEN KICK', img: '/assets/extractpics-files/__GOLDEN-KICK-extractpics.webp' },
    { name: 'JILI', img: '/assets/extractpics-files/__JILI-extractpics.webp' },
    { name: 'CREED ROOMZ', img: '/assets/extractpics-files/__1-CREED-ROMZ-extractpics.webp' },
    { name: 'KING MIDAS', img: '/assets/extractpics-files/__4-KINGMIDAS-extractpics.webp' },
  ],
  'New Launch': [
    { name: 'ROADSTER', img: '/assets/extractpics-files/__ROADSTER-extractpics.webp' },
    { name: 'ROOSTER KNOCKOUT', img: '/assets/extractpics-files/__ROOSTER-KNOCKOUT-extractpics.webp' },
    { name: 'MONEY HEIST', img: '/assets/extractpics-files/__MONEY-HEIST-extractpics.webp' },
    { name: 'GOLDEN GARUDA 1000', img: '/assets/extractpics-files/__GOLDEN-GARUDA-1000-extractpics.webp' },
    { name: 'TWIST X', img: '/assets/extractpics-files/fun-games-extractpics.webp' },
    { name: 'INSTANT RUMMY', img: '/assets/extractpics-files/__2-INSTANT-RUMMY-extractpics.webp' },
    { name: 'JHANDI MUNDA', img: '/assets/extractpics-files/_-01-extractpics.webp' },
    { name: 'BLACK JACK MULTIPLAYER 1', img: '/assets/extractpics-files/__BLACK-JACK-extractpics.webp' },
    { name: 'DEAL OR NO DEAL', img: '/assets/extractpics-files/sexy-bcrt-DJVd7-Br-extractpics.webp' },
    { name: 'GOLDEN KICK', img: '/assets/extractpics-files/__GOLDEN-KICK-extractpics.webp' },
    { name: 'DHAMAKA', img: '/assets/extractpics-files/__DHAMAKA-extractpics.webp' },
    { name: 'JILI', img: '/assets/extractpics-files/__JILI-extractpics.webp' },
  ],
  'Indian Games': [
    { name: 'INSTANT RUMMY', img: '/assets/extractpics-files/__2-INSTANT-RUMMY-extractpics.webp' },
    { name: 'JHANDI MUNDA', img: '/assets/extractpics-files/_-01-extractpics.webp' },
    { name: 'DHAMAKA 250X', img: '/assets/extractpics-files/__DHAMAKA-extractpics.webp' },
    { name: 'GOLDEN KICK', img: '/assets/extractpics-files/__GOLDEN-KICK-extractpics.webp' },
    { name: 'ROOSTER KNOCKOUT', img: '/assets/extractpics-files/__ROOSTER-KNOCKOUT-extractpics.webp' },
    { name: 'KING MIDAS', img: '/assets/extractpics-files/__4-KINGMIDAS-extractpics.webp' },
    { name: 'BLACK JACK', img: '/assets/extractpics-files/__BLACK-JACK-extractpics.webp' },
    { name: 'MONEY HEIST', img: '/assets/extractpics-files/__MONEY-HEIST-extractpics.webp' },
    { name: 'CREED ROOMZ TEEN PATTI', img: '/assets/extractpics-files/__1-CREED-ROMZ-extractpics.webp' },
    { name: 'INSTA LIVE', img: '/assets/extractpics-files/INSTA-LIVE-GIF-extractpics.gif' },
  ],
  Roulette: [
    { name: 'EVOLUTION ROULETTE', img: '/assets/extractpics-files/evolution-gaming-new-extractpics.webp' },
    { name: 'EZUGI LIVE ROULETTE', img: '/assets/extractpics-files/ezugi-new-extractpics.webp' },
    { name: 'CREED ROOMZ ROULETTE', img: '/assets/extractpics-files/__1-CREED-ROMZ-extractpics.webp' },
    { name: 'MONEY HEIST ROULETTE', img: '/assets/extractpics-files/__MONEY-HEIST-extractpics.webp' },
    { name: 'GOLDEN GARUDA ROULETTE', img: '/assets/extractpics-files/__GOLDEN-GARUDA-1000-extractpics.webp' },
    { name: 'POPOK MEGA ROULETTE', img: '/assets/extractpics-files/popok-new-extractpics.webp' },
    { name: 'SMARTSOFT ROULETTE', img: '/assets/extractpics-files/smartsoft-new-extractpics.webp' },
    { name: 'MAC88 ROULETTE', img: '/assets/extractpics-files/mac88-new-extractpics.webp' },
  ],
  'AE Sexy': [
    { name: 'SEXY BACCARAT', img: '/assets/extractpics-files/sexy-bcrt-DJVd7-Br-extractpics.webp' },
    { name: 'MAC SEXY LIVE', img: '/assets/extractpics-files/sexy-new-extractpics.webp' },
    { name: 'INSTA LIVE HOST', img: '/assets/extractpics-files/INSTA-LIVE-GIF-extractpics.gif' },
    { name: 'CREED ROOMZ VIP', img: '/assets/extractpics-files/__1-CREED-ROMZ-extractpics.webp' },
    { name: 'MAC EXCITE LIVE', img: '/assets/extractpics-files/mac_excite-new-extractpics.webp' },
    { name: 'EZUGI VIP BACCARAT', img: '/assets/extractpics-files/ezugi-games-B2hQIP4h-extractpics.webp' },
    { name: 'BIKINI GAMES', img: '/assets/extractpics-files/bikini-games-extractpics.webp' },
  ],
  Slots: [
    { name: 'JILI FORTUNE GEMS', img: '/assets/extractpics-files/__JILI-extractpics.webp' },
    { name: 'GOLDEN GARUDA 1000 SLOTS', img: '/assets/extractpics-files/__GOLDEN-GARUDA-1000-extractpics.webp' },
    { name: 'ROADSTER TURBO SLOTS', img: '/assets/extractpics-files/__ROADSTER-extractpics.webp' },
    { name: 'GAMZIX FRUIT STORY', img: '/assets/extractpics-files/gamzix-new-extractpics.webp' },
    { name: 'POPOK DIAMOND SLOTS', img: '/assets/extractpics-files/popok-CCGGfJpq-extractpics.webp' },
    { name: 'SPRIBE MINES & SLOTS', img: '/assets/extractpics-files/spribe-DST9OxBz-extractpics.webp' },
    { name: 'TURBO GAMES PLINKO', img: '/assets/extractpics-files/turbo-ClLQX3OR-extractpics.webp' },
    { name: 'BETSOFT 3D SLOTS', img: '/assets/extractpics-files/betsoft-tZSg4Cik-extractpics.webp' },
    { name: 'KINGMAKER SLOTS', img: '/assets/extractpics-files/kingmaker-D77eyvBl-extractpics.webp' },
  ],
};

const FEATURED_TABS = ['Popular', 'New Launch', 'Indian Games', 'Roulette', 'AE Sexy', 'Slots'];

export function FeaturedCarousel() {
  const [activeTab, setActiveTab] = useState('Popular');
  const [isPaused, setIsPaused] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [thumbWidthRatio, setThumbWidthRatio] = useState(0.2);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const games = TAB_GAMES[activeTab] || TAB_GAMES['Popular'];

  // Handle scroll progress update
  const updateScrollProgress = useCallback(() => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll <= 0) {
      setScrollProgress(0);
      setThumbWidthRatio(1);
    } else {
      setScrollProgress(scrollLeft / maxScroll);
      setThumbWidthRatio(Math.max(0.15, Math.min(1, clientWidth / scrollWidth)));
    }
  }, []);

  // Update on activeTab change and resize
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = 0;
    }
    updateScrollProgress();
  }, [activeTab, updateScrollProgress]);

  // Auto-slide effect every 2.6 seconds
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const { scrollLeft, scrollWidth, clientWidth } = container;
      const maxScroll = scrollWidth - clientWidth;

      if (scrollLeft >= maxScroll - 15) {
        // Return to start
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: 220, behavior: 'smooth' });
      }
    }, 2600);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Manual scroll actions
  const scrollLeftAction = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -260, behavior: 'smooth' });
    }
  };

  const scrollRightAction = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 260, behavior: 'smooth' });
    }
  };

  // Click on scrollbar track to jump
  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current || !scrollContainerRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const maxScroll = scrollContainerRef.current.scrollWidth - scrollContainerRef.current.clientWidth;
    scrollContainerRef.current.scrollTo({
      left: ratio * maxScroll,
      behavior: 'smooth',
    });
  };

  return (
    <section className="overflow-hidden rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      {/* Category Tabs Header */}
      <div className="scrollbar-hide flex items-center gap-6 overflow-x-auto border-b border-gray-200 pb-2">
        {FEATURED_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                'relative shrink-0 pb-1.5 text-xs font-bold transition-colors',
                isActive
                  ? 'text-gray-900 border-b-2 border-[#117A53]'
                  : 'text-gray-500 hover:text-gray-800'
              )}
            >
              {tab === 'New Launch' && (
                <span className={clsx(isActive ? 'text-[#E05E1B]' : 'text-gray-500')}>
                  {tab}
                </span>
              )}
              {tab !== 'New Launch' && tab}
            </button>
          );
        })}
      </div>

      {/* Cards Row (Auto-slides, pause on hover/touch) */}
      <div
        ref={scrollContainerRef}
        onScroll={updateScrollProgress}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="mt-3 flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide scroll-smooth"
      >
        {games.map((card, idx) => (
          <Link
            key={`${card.name}-${idx}`}
            href="/casino"
            className="group relative h-[180px] w-[138px] shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Image
              src={card.img}
              alt={card.name}
              fill
              className="object-cover transition duration-300 group-hover:scale-105"
              sizes="138px"
            />
          </Link>
        ))}
      </div>

      {/* Bottom Track Slider & Navigation Arrows (Exact Lotus365 match) */}
      <div className="mt-2.5 flex items-center gap-2 px-1">
        {/* Left Arrow Button < */}
        <button
          onClick={scrollLeftAction}
          aria-label="Previous games"
          className="grid h-4 w-4 place-items-center text-gray-500 hover:text-gray-900 transition"
        >
          <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 24 24">
            <path d="M16 4l-8 8 8 8z" />
          </svg>
        </button>

        {/* Custom Scrollbar Track with Thumb */}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          className="relative h-1.5 flex-1 cursor-pointer rounded-full bg-gray-200"
        >
          <div
            className="absolute top-0 h-full rounded-full bg-gray-400 transition-all duration-150"
            style={{
              width: `${thumbWidthRatio * 100}%`,
              left: `${scrollProgress * (1 - thumbWidthRatio) * 100}%`,
            }}
          />
        </div>

        {/* Right Arrow Button > */}
        <button
          onClick={scrollRightAction}
          aria-label="Next games"
          className="grid h-4 w-4 place-items-center text-gray-500 hover:text-gray-900 transition"
        >
          <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 24 24">
            <path d="M8 4l8 8-8 8z" />
          </svg>
        </button>
      </div>
    </section>
  );
}
