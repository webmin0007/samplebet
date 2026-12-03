'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ExchangeLobby } from '@/components/ExchangeLobby';
import {
  DIAMOND_CASINO_GIFS,
  MY_FAVOURITES_GAMES,
  NEW_LAUNCH_GAMES,
  OUR_PROVIDERS_LIST,
  SLOTS_GAMES,
} from '@/data/reddy66';
import { useCasino } from '@/context/CasinoContext';
import { useToast } from '@/context/ToastContext';

export default function HomePage() {
  const { launchGame, activeSession, closeGame } = useCasino();
  const { showToast } = useToast();

  const handleOpenGame = (game: { id: string; name: string; provider: string }) => {
    launchGame({
      gameId: game.id,
      gameName: game.name,
      provider: game.provider,
    });
  };

  return (
    <div className="bg-white">
      {/* 1-4. Featured Match Pills + 22-Tab Sport Bar + Filter Bar + Exchange Table */}
      <ExchangeLobby defaultTab="inplay" />

      {/* 5. Diamond Casino GIF Promo Strip (8 cols desktop, 4x2 mobile) */}
      <section className="grid grid-cols-4 gap-1 bg-white p-1.5 min-[921px]:grid-cols-8">
        {DIAMOND_CASINO_GIFS.map((item) => (
          <Link
            key={item.id}
            href={`/casino?category=${encodeURIComponent(item.category)}&provider=${encodeURIComponent(item.provider)}`}
            className="group relative block h-[70px] overflow-hidden border border-[#dee2e6] bg-[#0f2462] min-[921px]:h-[113px]"
          >
            <Image
              src={item.img}
              alt={item.name}
              fill
              loading="eager"
              unoptimized
              className="web-view object-cover transition duration-300 group-hover:scale-105"
              sizes="12.5vw"
            />
            <Image
              src={item.mobImg}
              alt={item.name}
              fill
              loading="eager"
              unoptimized
              className="mob-view object-cover"
              sizes="25vw"
            />
          </Link>
        ))}
      </section>

      {/* 6. NEW LAUNCH Section (4 cols desktop & mobile + gradient label bar) */}
      <section className="bg-white">
        <div className="flex h-[35px] items-center bg-[#0f2462] px-3">
          <h2 className="animate-provider-pulse text-[18px] font-bold uppercase text-white">
            NEW LAUNCH
          </h2>
        </div>
        <div className="grid grid-cols-4 gap-1.5 p-1.5">
          {NEW_LAUNCH_GAMES.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => handleOpenGame(game)}
              className="group overflow-hidden border border-[#dee2e6] bg-[#0f2462] text-left shadow-xs"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#091844]">
                <Image
                  src={game.img}
                  alt={game.name}
                  fill
                  loading="eager"
                  className="object-contain p-0.5 transition duration-300 group-hover:scale-105"
                  sizes="(max-width: 920px) 25vw, 25vw"
                />
              </div>
              <div className="bg-gradiantStyle flex h-[32px] items-center justify-center px-1 min-[921px]:h-[24px]">
                <span className="truncate text-center text-[11px] font-bold text-white">
                  {game.name}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 7. MY FAVOURITES Section (7 cols desktop, 4 cols mobile + gradient label bar) */}
      <section className="bg-white">
        <div className="flex h-[35px] items-center bg-[#0f2462] px-3">
          <h2 className="animate-provider-pulse text-[18px] font-bold uppercase text-white">
            MY FAVOURITES
          </h2>
        </div>
        <div className="grid grid-cols-4 gap-1.5 p-1.5 min-[921px]:grid-cols-7">
          {MY_FAVOURITES_GAMES.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => handleOpenGame(game)}
              className="group overflow-hidden border border-[#dee2e6] bg-[#0f2462] text-left shadow-xs"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#091844]">
                <Image
                  src={game.img}
                  alt={game.name}
                  fill
                  loading="eager"
                  className="object-contain p-0.5 transition duration-300 group-hover:scale-105"
                  sizes="(max-width: 920px) 25vw, 14vw"
                />
              </div>
              <div className="bg-gradiantStyle flex h-[28px] items-center justify-center px-1 min-[921px]:h-[24px]">
                <span className="truncate text-center text-[11px] font-bold text-white">
                  {game.name}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 8. SLOTS Section (7 cols desktop, 4 cols mobile + gradient label bar) */}
      <section className="bg-white">
        <div className="flex h-[35px] items-center bg-[#0f2462] px-3">
          <h2 className="animate-provider-pulse text-[18px] font-bold uppercase text-white">
            SLOTS
          </h2>
        </div>
        <div className="grid grid-cols-4 gap-1.5 p-1.5 min-[921px]:grid-cols-7">
          {SLOTS_GAMES.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => handleOpenGame(game)}
              className="group overflow-hidden border border-[#dee2e6] bg-[#0f2462] text-left shadow-xs"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#091844]">
                <Image
                  src={game.img}
                  alt={game.name}
                  fill
                  loading="eager"
                  className="object-contain p-0.5 transition duration-300 group-hover:scale-105"
                  sizes="(max-width: 920px) 25vw, 14vw"
                />
              </div>
              <div className="bg-gradiantStyle flex h-[28px] items-center justify-center px-1 min-[921px]:h-[24px]">
                <span className="truncate text-center text-[11px] font-bold text-white">
                  {game.name}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 9. OUR PROVIDERS Section (4 cols desktop, 3 cols mobile, NO bottom text bar) */}
      <section className="bg-white pb-4">
        <div className="flex h-[35px] items-center bg-[#0f2462] px-3">
          <h2 className="animate-provider-pulse text-[18px] font-bold uppercase text-white">
            OUR PROVIDERS
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1.5 min-[921px]:grid-cols-4">
          {OUR_PROVIDERS_LIST.map((provider) => (
            <Link
              key={provider.name}
              href={`/casino?provider=${encodeURIComponent(provider.name)}`}
              className="group relative block aspect-[16/9] overflow-hidden border border-[#dee2e6] bg-[#091844]"
            >
              <Image
                src={provider.img}
                alt={provider.name}
                fill
                loading="eager"
                unoptimized={provider.isGif}
                className="object-contain p-0.5 transition duration-300 group-hover:scale-105"
                sizes="(max-width: 920px) 33vw, 25vw"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Demo Launch Modal if a card is clicked directly on Home */}
      {activeSession && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
          onClick={closeGame}
        >
          <div
            className="w-full max-w-xl border border-[#1a3da6] bg-[#0f2462] p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/20 pb-3">
              <div>
                <h3 className="text-base font-black uppercase text-[#fab418]">
                  {activeSession.gameName}
                </h3>
                <p className="text-[11px] text-white/80">
                  Provider: {activeSession.provider} • Session: {activeSession.sessionToken.slice(0, 12)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeGame}
                className="px-2 py-1 text-sm font-bold text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>
            <div className="my-6 flex flex-col items-center justify-center gap-2 bg-black/40 py-10 text-center">
              <span className="text-4xl">🎰</span>
              <p className="text-sm font-bold">Game Lobby Ready ({activeSession.mode})</p>
              <p className="text-xs text-white/75">{activeSession.provider}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                closeGame();
                showToast('Returned to lobby', 'success');
              }}
              className="w-full bg-[#1a3da6] py-2.5 text-xs font-bold uppercase text-white hover:bg-[#153184]"
            >
              Return to Lobby
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
