'use client';

import Image from 'next/image';
import {
  Bomb, CreditCard, Crown, Disc, DoorOpen, Flame, Gamepad2, Grid2X2,
  Layers, PawPrint, Plane, Search, Shield, Spade, Split, Ticket,
  Tv, Zap,
} from 'lucide-react';
import clsx from 'clsx';
import { casinoGames, casinoProviders, casinoSubCategories } from '@/data/casino';
import { SkeletonCard, SkeletonGate } from '@/components/ui/Skeleton';
import { useCasino } from '@/context/CasinoContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

const iconMap: Record<string, React.ElementType> = {
  grid: Grid2X2,
  paw: PawPrint,
  zap: Zap,
  cards: CreditCard,
  dice: Gamepad2,
  disc: Disc,
  layers: Layers,
  split: Split,
  shield: Shield,
  'arrow-up-down': Flame,
  tv: Tv,
  spade: Spade,
  ticket: Ticket,
  bomb: Bomb,
  plane: Plane,
  crown: Crown,
  door: DoorOpen,
};

export default function CasinoPage() {
  const {
    selectedProvider,
    setSelectedProvider,
    selectedSubCategory: selectedSubCat,
    setSelectedSubCategory: setSelectedSubCat,
    searchQuery,
    setSearchQuery,
    activeSession,
    launchGame,
    closeGame,
  } = useCasino();
  const { balance } = useWallet();
  const { showToast } = useToast();

  const filteredGames = casinoGames.filter((game) => {
    const matchesProvider =
      selectedProvider === 'ALL' || game.provider === selectedProvider;
    const matchesSubCat =
      selectedSubCat === 'all' || game.subCategory === selectedSubCat;
    const matchesSearch =
      !searchQuery ||
      game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (game.provider && game.provider.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesProvider && matchesSubCat && matchesSearch;
  });

  return (
    <div className="space-y-3 p-2.5 lg:p-4">
      <SkeletonGate fallback={<CasinoLoading />}>
        {/* Title Bar + Search Games */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-black uppercase tracking-tight text-gray-900">
            CASINO
          </h1>
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Games"
              className="h-9 w-full rounded border border-gray-300 bg-white px-3 pr-8 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#00B4D8] focus:outline-none"
            />
            <Search className="absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* 1. Provider Tabs Row (Top) */}
        <div className="scrollbar-hide flex items-center gap-1 overflow-x-auto border-b border-gray-200 bg-white p-1 rounded-t-md shadow-sm">
          {casinoProviders.map((prov) => {
            const active = selectedProvider === prov;
            return (
              <button
                key={prov}
                onClick={() => setSelectedProvider(prov)}
                className={clsx(
                  'shrink-0 rounded px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide transition-colors',
                  active
                    ? 'bg-[#00B4D8] text-white shadow-sm'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                {prov}
              </button>
            );
          })}
        </div>

        {/* 2. Sub-Category Icon Bar (Bottom) */}
        <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto rounded-b-md border border-t-0 border-gray-200 bg-[#F8F9FA] p-2 shadow-sm">
          {casinoSubCategories.map((sub) => {
            const Icon = iconMap[sub.icon] ?? Grid2X2;
            const active = selectedSubCat === sub.id;
            return (
              <button
                key={sub.id}
                onClick={() => setSelectedSubCat(sub.id)}
                className={clsx(
                  'flex h-16 min-w-[72px] shrink-0 flex-col items-center justify-center gap-1 rounded-md px-2 py-1 text-center transition-all',
                  active
                    ? 'bg-[#00B4D8] text-white shadow-md'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                )}
              >
                <Icon className={clsx('h-4 w-4', active ? 'text-white' : 'text-gray-600')} />
                <span className="text-[10px] font-bold leading-tight line-clamp-1">
                  {sub.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* 3. Games Grid (6 cols on lg) */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filteredGames.length > 0 ? (
            filteredGames.map((game) => (
              <div
                key={game.id}
                onClick={() => {
                  launchGame({
                    gameId: game.id,
                    gameName: game.name,
                    provider: game.provider,
                  });
                }}
                className={clsx(
                  'group relative flex h-[120px] cursor-pointer flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br p-2.5 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-xl',
                  game.gradient
                )}
              >
                {/* Background Artwork Image if available, otherwise gradient + emoji */}
                {game.image ? (
                  <>
                    <Image
                      src={game.image}
                      alt={game.name}
                      fill
                      className="object-cover transition duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                      unoptimized={game.image.endsWith('.gif')}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  </>
                ) : (
                  <span className="absolute right-2 top-4 text-4xl opacity-30 transition group-hover:scale-125 group-hover:opacity-50">
                    {game.emoji}
                  </span>
                )}

                {/* Top: Badges & Multiplier */}
                <div className="relative z-10 flex items-center justify-between">
                  {game.badge ? (
                    <span className="rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider backdrop-blur-sm">
                      {game.badge}
                    </span>
                  ) : (
                    <span />
                  )}
                  {game.multiplier && (
                    <span className="rounded bg-gradient-to-r from-amber-400 to-yellow-500 px-1.5 py-0.5 text-[10px] font-black text-gray-950 shadow">
                      {game.multiplier}
                    </span>
                  )}
                </div>

                {/* Bottom title */}
                <div className="relative z-10">
                  <p className="text-[11px] font-black uppercase leading-tight tracking-wide drop-shadow-md">
                    {game.name}
                  </p>
                </div>

                {/* Hover Play button overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 backdrop-blur-[1px] transition-opacity group-hover:opacity-100">
                  <span className="rounded-full bg-[#FACC15] px-3 py-1 text-xs font-black text-gray-900 shadow-md">
                    PLAY DEMO
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full rounded-lg border border-gray-200 bg-white py-14 text-center">
              <p className="text-sm font-bold text-gray-700">No games found</p>
              <p className="mt-1 text-xs text-gray-500">Try changing provider or search terms.</p>
            </div>
          )}
        </div>
      </SkeletonGate>

      {/* Casino Game Launch / Demo Modal */}
      {activeSession && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
          onClick={closeGame}
        >
          <div
            className="w-full max-w-2xl rounded-xl border border-gray-700 bg-gray-900 p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h2 className="text-base font-extrabold tracking-wide text-amber-400">
                  {activeSession.gameName}
                </h2>
                <p className="text-[10px] text-gray-400">
                  Provider: {activeSession.provider} • Session: {activeSession.sessionToken.slice(0, 12)}...
                </p>
              </div>
              <button
                onClick={closeGame}
                className="rounded p-1 text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            {activeSession.launchUrl && activeSession.mode === 'aggregator' ? (
              <iframe
                src={activeSession.launchUrl}
                title={activeSession.gameName}
                className="my-4 h-[420px] w-full rounded-lg border border-gray-800 bg-black"
                allowFullScreen
              />
            ) : (
              <div className="my-6 flex flex-col items-center justify-center gap-3 rounded-lg bg-black/50 py-10">
                <span className="text-5xl">🎰</span>
                <p className="text-sm font-bold text-gray-200">
                  {activeSession.mode === 'demo' ? 'Seamless Wallet Session Ready (Demo)' : 'Connected'}
                </p>
                <p className="text-xs text-gray-400">
                  Balance: ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} • Provider: {activeSession.provider}
                </p>
              </div>
            )}
            <button
              onClick={() => {
                closeGame();
                showToast('Session closed safely', 'success');
              }}
              className="w-full rounded-lg bg-[#00B4D8] py-2.5 text-xs font-bold text-white hover:bg-[#0096B4]"
            >
              Return to Lobby
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CasinoLoading() {
  return (
    <div className="space-y-3">
      <div className="skeleton h-10 w-48 rounded" />
      <div className="skeleton h-12 w-full rounded" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}
