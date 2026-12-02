'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Search } from 'lucide-react';
import clsx from 'clsx';
import { SLOTS_GAMES } from '@/data/reddy66';
import { useCasino } from '@/context/CasinoContext';
import { useToast } from '@/context/ToastContext';

const slotProviders = ['All', 'JILI', 'GAMZIX'];

export default function SlotGamesPage() {
  const [selectedProvider, setSelectedProvider] = useState('All');
  const [search, setSearch] = useState('');
  const { launchGame } = useCasino();
  const { showToast } = useToast();

  const filteredSlots = SLOTS_GAMES.filter((g) => {
    const matchesProvider =
      selectedProvider === 'All' || g.provider.toUpperCase() === selectedProvider.toUpperCase();
    const matchesSearch = !search || g.name.toLowerCase().includes(search.toLowerCase());
    return matchesProvider && matchesSearch;
  });

  return (
    <div className="bg-white p-2 space-y-2">
      <div className="flex h-[35px] items-center justify-between bg-[#0f2462] px-3 text-white">
        <h1 className="text-sm font-black uppercase">SLOTS</h1>
        <span className="text-xs font-bold">{filteredSlots.length} Games</span>
      </div>

      <div className="flex flex-col gap-2 border border-[#dee2e6] bg-[#f2f2f2] p-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5">
          {slotProviders.map((provider) => (
            <button
              key={provider}
              type="button"
              onClick={() => setSelectedProvider(provider)}
              className={clsx(
                'px-3 py-1 text-xs font-bold uppercase',
                selectedProvider === provider
                  ? 'bg-[#0f2462] text-white'
                  : 'border border-[#8f8f8f] bg-white text-[#212529]'
              )}
            >
              {provider}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search slots..."
            className="h-8 w-full border border-[#8f8f8f] bg-white pl-8 pr-3 text-xs text-[#212529] focus:border-[#1a3da6] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 min-[921px]:grid-cols-7">
        {filteredSlots.map((slot) => (
          <button
            key={slot.id}
            type="button"
            onClick={async () => {
              const session = await launchGame({
                gameId: slot.id,
                gameName: slot.name,
                provider: slot.provider,
              });
              if (session) {
                showToast(`Session ready: ${slot.name}`, 'success');
              }
            }}
            className="group overflow-hidden border border-[#dee2e6] bg-[#0f2462] text-left shadow-xs"
          >
            <div className="relative h-[86px] w-full overflow-hidden min-[921px]:h-[135px]">
              <Image
                src={slot.img}
                alt={slot.name}
                fill
                className="object-cover transition duration-300 group-hover:scale-105"
                sizes="(max-width: 920px) 33vw, 14vw"
              />
            </div>
            <div className="bg-gradiantStyle flex h-[24px] items-center justify-center px-1">
              <span className="truncate text-center text-[11px] font-bold text-white">
                {slot.name}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
