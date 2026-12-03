'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Tv } from 'lucide-react';
import { Match } from '@/types';
import { getMatchWidgetUrls, openLiveTvPopup } from '@/lib/widgets/scoreWidget';

export function MatchScorecard({ match }: { match: Match }) {
  const [open, setOpen] = useState(true);
  const s = match.sportId;
  const widgetUrls = getMatchWidgetUrls(match.id);

  return (
    <div id="scorecard" className="overflow-hidden border border-[#dee2e6] bg-white">
      <div className="flex items-center justify-between bg-[#0f2462] px-3 py-1.5 text-xs font-bold uppercase text-white">
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="flex items-center gap-1.5"
        >
          <span>SCORECARD</span>
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {widgetUrls && (
          <div className="flex items-center gap-1.5">
            <a
              href={widgetUrls.scorecardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-black text-white hover:bg-white/25"
            >
              <span>Live Scorecard</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => openLiveTvPopup(widgetUrls.liveTvUrl)}
              className="flex items-center gap-1 rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black text-black hover:brightness-95"
            >
              <Tv className="h-3 w-3" />
              <span>Live TV</span>
            </button>
          </div>
        )}
      </div>

      {open && (
        <div className="bg-[#0B1736] text-white">
          {match.id.startsWith('ev_') ? (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#081A4B] via-[#0f2462] to-[#134224] px-4 py-3 text-xs">
              <div>
                <p className="text-sm font-black text-white">
                  {match.teamB ? `${match.teamA} v ${match.teamB}` : match.teamA}
                </p>
                <p className="mt-0.5 text-[11px] text-gray-300">{match.league}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 text-right">
                <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                  {match.isLive ? 'IN PLAY' : 'UPCOMING'}
                </span>
                {match.score && (
                  <p className="text-xs font-bold text-[#a7f3d0]">{match.score}</p>
                )}
                {widgetUrls && (
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <a
                      href={widgetUrls.scorecardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-white/30 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase text-white hover:bg-white/20"
                    >
                      <span>Open Scorecard</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openLiveTvPopup(widgetUrls.liveTvUrl)}
                      className="inline-flex items-center gap-1 rounded bg-[#ef4444] px-2.5 py-1 text-[10px] font-black uppercase text-white hover:bg-red-600"
                    >
                      <Tv className="h-3 w-3" />
                      <span>Watch Live TV</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {s === 'cricket' && (
            <div className="space-y-2 bg-gradient-to-b from-[#081A4B] via-[#0B2A26] to-[#134224] p-3 text-[11px]">
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2">
                <div>
                  <p className="text-sm font-black text-white">{match.teamA}</p>
                  <p className="font-bold text-xs">
                    {match.score || '245/6 (78.4)'}{' '}
                    <span className="ml-1 font-normal text-gray-300">CRR: 3.12</span>
                  </p>
                </div>
                <div className="text-center">
                  <span className="rounded bg-[#fab418] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                    {match.isLive ? 'BALL CHALU' : 'PRE-MATCH'}
                  </span>
                  <p className="mt-1 text-[10px] text-gray-300">{match.league}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-white">{match.teamB}</p>
                  <p className="font-bold text-xs">
                    <span className="mr-1 font-normal text-gray-300">RRR: 6.45</span> 116/4 (18.2)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                <div className="flex items-center gap-1">
                  <span className="rounded bg-black/50 px-1.5 py-0.5 font-semibold">Recent Balls</span>
                  {['4', '1', '0', 'wd', '6', '1'].map((b, i) => (
                    <span
                      key={i}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1a3da6] text-[10px] font-black text-white"
                    >
                      {b}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="rounded bg-black/50 px-1.5 py-0.5 font-semibold">Over 18</span>
                  {['1', '0', '4', '2', 'W', '0'].map((b, i) => (
                    <span
                      key={i}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-[10px] font-bold text-white"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-[1fr_32px_32px_28px_28px_42px] gap-1 pt-1 text-[10px]">
                <span className="font-bold text-gray-300">Batsmen</span>
                <span className="text-center font-bold text-gray-300">R</span>
                <span className="text-center font-bold text-gray-300">B</span>
                <span className="text-center font-bold text-gray-300">4s</span>
                <span className="text-center font-bold text-gray-300">6s</span>
                <span className="text-right font-bold text-gray-300">SR</span>

                <span className="truncate font-semibold text-[#fab418]">
                  {match.teamA.split(' ')[0]} Batter 1*
                </span>
                <span className="text-center">48</span>
                <span className="text-center">31</span>
                <span className="text-center">6</span>
                <span className="text-center">1</span>
                <span className="text-right">154.84</span>

                <span className="truncate font-semibold text-white">
                  {match.teamA.split(' ')[0]} Batter 2
                </span>
                <span className="text-center">22</span>
                <span className="text-center">19</span>
                <span className="text-center">2</span>
                <span className="text-center">0</span>
                <span className="text-right">115.79</span>
              </div>
            </div>
          )}

          {s === 'football' && (
            <div className="bg-[#111111] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fab418] text-xs font-black text-black">
                    {match.teamA.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{match.teamA}</p>
                    <p className="text-[10px] text-gray-400">19&apos; Goal Scorer</p>
                  </div>
                </div>

                <div className="text-center">
                  <span className="rounded bg-[#3F2E12] px-2 py-0.5 text-[10px] font-bold text-[#fab418]">
                    {match.isLive ? '1st | 31:21' : 'PRE-MATCH'}
                  </span>
                  <p className="mt-1 text-xl font-black tracking-wider text-white">
                    {match.score || '1 : 0'}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 text-right">
                  <div>
                    <p className="text-xs font-bold text-white">{match.teamB}</p>
                    <p className="text-[10px] text-gray-400">{match.league}</p>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-black text-black">
                    {match.teamB.slice(0, 2).toUpperCase()}
                  </div>
                </div>
              </div>

              <div className="mt-3 border-t border-white/10 pt-2">
                <div className="flex items-center justify-between text-[9px] text-gray-400">
                  <span>KO</span>
                  <span>15&apos;</span>
                  <span>30&apos;</span>
                  <span className="font-bold text-white">HT</span>
                  <span>60&apos;</span>
                  <span>75&apos;</span>
                  <span>FT</span>
                </div>
                <div className="mt-1 flex h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
                  <div className="h-full w-1/3 bg-[#1a3da6]" />
                  <div className="h-full w-1/6 bg-[#fab418]" />
                </div>
              </div>
            </div>
          )}

          {s === 'tennis' && (
            <div className="bg-[#151515] p-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-bold text-white">{match.teamA}</span>
                <div className="text-center">
                  <span className="rounded bg-gray-800 px-2 py-0.5 text-[10px] font-semibold text-gray-300">
                    {match.isLive ? 'Best of 3 • Set 2' : 'PRE-MATCH'}
                  </span>
                  <p className="mt-0.5 text-sm font-black text-[#fab418]">
                    {match.score || '6-3, 4-5'}
                  </p>
                </div>
                <span className="text-right font-bold text-white">{match.teamB}</span>
              </div>

              <div className="grid grid-cols-[1fr_28px_28px_28px] gap-1 border-t border-white/10 pt-2 text-[11px]">
                <span className="text-[10px] text-gray-400">Best of 3</span>
                <span className="text-center text-[10px] text-gray-400">1</span>
                <span className="text-center text-[10px] text-gray-400">2</span>
                <span className="text-center text-[10px] font-bold text-white">T</span>

                <span className="truncate text-gray-200">{match.teamA}</span>
                <span className="text-center text-gray-300">6</span>
                <span className="text-center text-gray-300">4</span>
                <span className="text-center font-bold text-white">1</span>

                <span className="truncate text-gray-200">{match.teamB}</span>
                <span className="text-center text-gray-300">3</span>
                <span className="text-center text-gray-300">5</span>
                <span className="text-center font-bold text-white">0</span>
              </div>
            </div>
          )}

          {s !== 'cricket' && s !== 'football' && s !== 'tennis' && (
            <div className="flex items-center justify-between bg-[#0f2462] p-3 text-xs">
              <span className="font-bold text-white">{match.teamA}</span>
              <span className="rounded bg-white/15 px-3 py-1 font-black text-[#fab418]">
                {match.score || (match.isLive ? 'LIVE IN-PLAY' : 'UPCOMING')}
              </span>
              <span className="font-bold text-white">{match.teamB}</span>
            </div>
          )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
