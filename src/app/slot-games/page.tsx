'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Dices, Gamepad2, Search } from 'lucide-react';
import clsx from 'clsx';
import { useToast } from '@/context/ToastContext';
import { useCasino } from '@/context/CasinoContext';

const slotProviders = ['All', 'Jili', 'Popok', 'Spribe', 'Turbo Games', 'Gamzix', 'Betsoft', 'Kingmaker'];

const slotGames = [
  { name: 'Jili Fortune Gems', provider: 'Jili', img: '/assets/extractpics-files/__JILI-extractpics.webp' },
  { name: 'Golden Garuda 1000', provider: 'Jili', img: '/assets/extractpics-files/__GOLDEN-GARUDA-1000-extractpics.webp' },
  { name: 'Roadster Turbo', provider: 'Turbo Games', img: '/assets/extractpics-files/__ROADSTER-extractpics.webp' },
  { name: 'Dhamaka 250x', provider: 'Jili', img: '/assets/extractpics-files/__DHAMAKA-extractpics.webp' },
  { name: 'Golden Kick', provider: 'Turbo Games', img: '/assets/extractpics-files/__GOLDEN-KICK-extractpics.webp' },
  { name: 'Popok Diamond Slots', provider: 'Popok', img: '/assets/extractpics-files/popok-CCGGfJpq-extractpics.webp' },
  { name: 'Spribe Aviator Slots', provider: 'Spribe', img: '/assets/extractpics-files/spribe-DST9OxBz-extractpics.webp' },
  { name: 'Gamzix Fruit Story', provider: 'Gamzix', img: '/assets/extractpics-files/gamzix-new-extractpics.webp' },
  { name: 'Turbo Plinko Slots', provider: 'Turbo Games', img: '/assets/extractpics-files/turbo-ClLQX3OR-extractpics.webp' },
  { name: 'King Midas Gold', provider: 'Kingmaker', img: '/assets/extractpics-files/__4-KINGMIDAS-extractpics.webp' },
  { name: 'Creed Roomz Slots', provider: 'Popok', img: '/assets/extractpics-files/__1-CREED-ROMZ-extractpics.webp' },
  { name: 'Betsoft 3D Treasure', provider: 'Betsoft', img: '/assets/extractpics-files/betsoft-tZSg4Cik-extractpics.webp' },
];

export default function SlotGamesPage() {
  const [selectedProvider, setSelectedProvider] = useState('All');
  const [search, setSearch] = useState('');
  const { showToast } = useToast();
  const { launchGame } = useCasino();

  const filteredSlots = slotGames.filter((g) => {
    const matchesProvider = selectedProvider === 'All' || g.provider === selectedProvider;
    const matchesSearch = !search || g.name.toLowerCase().includes(search.toLowerCase());
    return matchesProvider && matchesSearch;
  });

  return (
    <div className="space-y-3 p-2.5 lg:p-3">
      {/* Header */}
      <div className="flex items-center justify-between rounded-lg bg-[#117A53] px-4 py-3 text-white shadow-sm">
        <div className="flex items-center gap-2.5">
          <Gamepad2 className="h-5 w-5 text-[#FACC15]" />
          <div>
            <h1 className="text-base font-black uppercase tracking-wide">Slot Games Lobby</h1>
            <p className="text-[11px] text-emerald-100">Top video slots, jackpots, and progressive reels</p>
          </div>
        </div>
        <span className="rounded bg-black/20 px-2.5 py-1 text-xs font-bold">
          {filteredSlots.length} Games
        </span>
      </div>

      {/* Provider Tabs & Search Bar */}
      <div className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto">
          {slotProviders.map((provider) => (
            <button
              key={provider}
              onClick={() => setSelectedProvider(provider)}
              className={clsx(
                'shrink-0 rounded-full px-3 py-1 text-xs font-bold transition',
                selectedProvider === provider
                  ? 'bg-[#117A53] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              {provider}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search slots..."
            className="h-8 w-full rounded-full border border-gray-200 bg-gray-50 pl-8 pr-3 text-xs text-gray-800 focus:border-[#117A53] focus:outline-none"
          />
        </div>
      </div>

      {/* Slots Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {filteredSlots.map((slot) => (
          <div
            key={slot.name}
            onClick={async () => {
              const session = await launchGame({
                gameId: slot.name.toLowerCase().replace(/\s+/g, '-'),
                gameName: slot.name,
                provider: slot.provider,
              });
              if (session) {
                showToast(`Session created for ${slot.name} (${session.mode})`, 'success');
              }
            }}
            className="group relative cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-gray-900 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="relative aspect-[336/440] w-full">
              <Image
                src={slot.img}
                alt={slot.name}
                fill
                className="object-cover transition duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, 25vw"
              />
            </div>
            <div className="bg-gray-900/90 p-2 text-center">
              <p className="truncate text-xs font-bold text-white">{slot.name}</p>
              <p className="text-[10px] text-gray-400">{slot.provider}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
