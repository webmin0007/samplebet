'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import clsx from 'clsx';
import { casinoCategories, casinoGames, casinoProviders } from '@/data/casino';
import { useCasino } from '@/context/CasinoContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

function CasinoLobbyContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams?.get('category') || 'ALL';
  const initialProvider = searchParams?.get('provider') || 'ALL';
  const initialSearch = searchParams?.get('search') || '';

  const {
    selectedProvider,
    setSelectedProvider,
    searchQuery,
    setSearchQuery,
    activeSession,
    launchGame,
    closeGame,
  } = useCasino();
  const { balance } = useWallet();
  const { showToast } = useToast();

  const [selectedCat, setSelectedCat] = useState<string>(initialCategory.toUpperCase());

  useEffect(() => {
    setSelectedCat((searchParams?.get('category') || 'ALL').toUpperCase());
    setSelectedProvider((searchParams?.get('provider') || 'ALL').toUpperCase());
    setSearchQuery(searchParams?.get('search') || '');
  }, [searchParams, setSelectedProvider, setSearchQuery]);

  const filteredGames = casinoGames.filter((game) => {
    const matchesCat =
      selectedCat === 'ALL' ||
      game.category.toUpperCase() === selectedCat ||
      (selectedCat === 'LIVE CASINO' &&
        (game.category.toUpperCase() === 'LIVE CASINO' ||
          game.category.toUpperCase() === 'TEENPATTI' ||
          game.category.toUpperCase() === 'ROULETTE' ||
          game.category.toUpperCase() === 'BACCARAT' ||
          game.category.toUpperCase() === 'DRAGON TIGER' ||
          game.category.toUpperCase() === 'ANDAR BAHAR'));
    const matchesProvider =
      selectedProvider === 'ALL' ||
      (game.provider && game.provider.toUpperCase() === selectedProvider.toUpperCase());
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      game.name.toLowerCase().includes(q) ||
      (game.provider && game.provider.toLowerCase().includes(q));
    return matchesCat && matchesProvider && matchesSearch;
  });

  return (
    <div className="bg-white">
      {/* Top Category Filter Bar */}
      <div className="scrollbar-hide flex items-center gap-1 overflow-x-auto bg-[#0f2462] px-2 py-1.5">
        {casinoCategories.map((cat) => {
          const active = selectedCat === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={clsx(
                'shrink-0 px-3 py-1.5 text-xs font-bold uppercase transition',
                active
                  ? 'bg-[#fab418] text-black'
                  : 'bg-[#1a3da6] text-white hover:bg-white/20'
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Secondary Provider Filter Strip + Search Games */}
      <div className="flex flex-col gap-2 border-b border-[#dee2e6] bg-[#f2f2f2] p-2 min-[921px]:flex-row min-[921px]:items-center min-[921px]:justify-between">
        <div className="scrollbar-hide flex flex-1 items-center gap-1 overflow-x-auto pb-1 min-[921px]:pb-0">
          {casinoProviders.map((prov) => {
            const active = selectedProvider.toUpperCase() === prov;
            return (
              <button
                key={prov}
                type="button"
                onClick={() => setSelectedProvider(prov)}
                className={clsx(
                  'shrink-0 border px-2.5 py-1 text-[11px] font-bold uppercase',
                  active
                    ? 'border-[#0f2462] bg-[#0f2462] text-white'
                    : 'border-[#8f8f8f] bg-white text-[#212529] hover:bg-[#cccccc]'
                )}
              >
                {prov}
              </button>
            );
          })}
        </div>

        <div className="relative w-full shrink-0 min-[921px]:w-56">
          <input
            id="casino-search-input"
            name="casinoSearch"
            type="text"
            aria-label="Search casino games"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Games..."
            className="h-8 w-full border border-[#8f8f8f] bg-white px-2.5 pr-8 text-xs text-[#212529] placeholder:text-gray-500 focus:border-[#1a3da6] focus:outline-none"
          />
          <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
        </div>
      </div>

      {/* Games Grid (6 cols desktop, 3-4 cols mobile + gradient title bar) */}
      <div className="grid grid-cols-3 gap-1.5 p-2 sm:grid-cols-4 min-[921px]:grid-cols-6">
        {filteredGames.length > 0 ? (
          filteredGames.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() =>
                launchGame({
                  gameId: game.id,
                  gameName: game.name,
                  provider: game.provider,
                })
              }
              className="group overflow-hidden border border-[#dee2e6] bg-[#0f2462] text-left shadow-xs"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#091844]">
                {game.image ? (
                  <Image
                    src={game.image}
                    alt={game.name}
                    fill
                    loading="eager"
                    unoptimized={game.image.endsWith('.gif')}
                    className="object-contain p-0.5 transition duration-300 group-hover:scale-105"
                    sizes="(max-width: 920px) 33vw, 16vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-3xl">
                    {game.emoji}
                  </div>
                )}
                {game.badge && (
                  <span className="absolute right-1 top-1 rounded bg-[#fab418] px-1.5 py-0.5 text-[9px] font-black uppercase text-black shadow">
                    {game.badge}
                  </span>
                )}
              </div>
              <div className="bg-gradiantStyle flex h-[26px] items-center justify-center px-1">
                <span className="truncate text-center text-[11px] font-bold text-white">
                  {game.name}
                </span>
              </div>
            </button>
          ))
        ) : (
          <div className="col-span-full border border-[#dee2e6] bg-white py-14 text-center">
            <p className="text-sm font-bold text-[#212529]">No games found</p>
            <p className="mt-1 text-xs text-[#343a40]">
              Try selecting ALL category/provider or clearing search.
            </p>
          </div>
        )}
      </div>

      {/* Game Launch Modal */}
      {activeSession && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
          onClick={closeGame}
        >
          <div
            className="w-full max-w-2xl border border-[#1a3da6] bg-[#0f2462] p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/20 pb-3">
              <div>
                <h2 className="text-base font-black uppercase text-[#fab418]">
                  {activeSession.gameName}
                </h2>
                <p className="text-[11px] text-white/80">
                  Provider: {activeSession.provider} • Session: {activeSession.sessionToken.slice(0, 12)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeGame}
                className="px-2 py-1 text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>
            {activeSession.launchUrl && activeSession.mode === 'aggregator' ? (
              <iframe
                src={activeSession.launchUrl}
                title={activeSession.gameName}
                className="my-4 h-[420px] w-full bg-black"
                allowFullScreen
              />
            ) : (
              <div className="my-6 flex flex-col items-center justify-center gap-3 bg-black/40 py-10">
                <span className="text-5xl">🎰</span>
                <p className="text-sm font-bold">
                  {activeSession.mode === 'demo' ? 'Seamless Wallet Session Ready (Demo)' : 'Connected'}
                </p>
                <p className="text-xs text-white/75">
                  Balance: ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} • Provider:{' '}
                  {activeSession.provider}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                closeGame();
                showToast('Session closed safely', 'success');
              }}
              className="w-full bg-[#1a3da6] py-2.5 text-xs font-bold uppercase text-white hover:bg-[#153184]"
            >
              Return to Casino
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CasinoPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#343a40]">Loading casino...</div>}>
      <CasinoLobbyContent />
    </Suspense>
  );
}
