'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Match } from '@/types';

export function MatchScorecard({ match }: { match: Match }) {
  const [open, setOpen] = useState(true);
  const s = match.sportId;

  return (
    <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between bg-[#FACC15] px-3 py-1.5 text-[11px] font-bold uppercase text-gray-800"
      >
        <span>SCORECARD</span>
        {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {open && (
        <div className="bg-[#0B1736] text-white">
          {s === 'cricket' && (
            <div className="p-2.5 text-[11px] space-y-2 bg-gradient-to-b from-[#081A4B] via-[#0B2A26] to-[#134224]">
              {/* Top Score Row */}
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2">
                <div>
                  <p className="font-extrabold text-sm text-white">{match.teamA.slice(0, 3).toUpperCase()}</p>
                  <p className="font-bold text-xs">
                    {match.score || '356/10 (116.3)'} <span className="font-normal text-gray-300 ml-1">CRR: 3.06</span>
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-yellow-300">
                    {match.isLive ? 'LIVE INNINGS' : 'UPCOMING'}
                  </p>
                  <p className="text-[10px] text-gray-300">{match.league}</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-sm text-white">{match.teamB.slice(0, 3).toUpperCase()}</p>
                  <p className="font-bold text-xs">
                    <span className="font-normal text-gray-300 mr-1">CRR: 2.52</span> 116/6 (46.0)
                  </p>
                </div>
              </div>

              {/* Over Balls */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                <div className="flex items-center gap-1">
                  <span className="rounded bg-black/50 px-1.5 py-0.5 font-semibold">Over 46</span>
                  {['0', '0', '0', '0', '0', 'w'].map((b, i) => (
                    <span
                      key={i}
                      className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-900/90 text-[9px] font-bold text-white"
                    >
                      {b}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="rounded bg-black/50 px-1.5 py-0.5 font-semibold">Over 45</span>
                  {['0', '0', '0', '0', '0', '0'].map((b, i) => (
                    <span
                      key={i}
                      className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-900/90 text-[9px] font-bold text-white"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              {/* Batsmen & Bowler Table */}
              <div className="grid grid-cols-[1fr_32px_32px_28px_28px_42px] gap-1 text-[10px] pt-1">
                <span className="font-bold text-gray-300">Batsmen</span>
                <span className="text-center font-bold text-gray-300">R</span>
                <span className="text-center font-bold text-gray-300">B</span>
                <span className="text-center font-bold text-gray-300">4s</span>
                <span className="text-center font-bold text-gray-300">6s</span>
                <span className="text-right font-bold text-gray-300">SR</span>

                <span className="font-semibold text-emerald-300 truncate">{match.teamB.split(' ')[0]} Batter 1*</span>
                <span className="text-center">42</span>
                <span className="text-center">28</span>
                <span className="text-center">5</span>
                <span className="text-center">1</span>
                <span className="text-right">150.00</span>

                <span className="font-semibold text-white truncate">{match.teamB.split(' ')[0]} Batter 2</span>
                <span className="text-center">18</span>
                <span className="text-center">14</span>
                <span className="text-center">2</span>
                <span className="text-center">0</span>
                <span className="text-right">128.57</span>
              </div>
            </div>
          )}

          {s === 'football' && (
            <div className="p-3 bg-[#111111]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-400 text-xs font-black text-gray-900">
                    {match.teamA.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{match.teamA}</p>
                    <p className="text-[10px] text-gray-400">19&apos; Goal Scorer</p>
                  </div>
                </div>

                <div className="text-center">
                  <span className="rounded bg-[#3F2E12] px-2 py-0.5 text-[10px] font-bold text-[#FACC15]">
                    {match.isLive ? '1st | 31:21' : 'PRE-MATCH'}
                  </span>
                  <p className="mt-1 text-xl font-black tracking-wider text-white">
                    {match.score || '1 : 1'}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 text-right">
                  <div>
                    <p className="text-xs font-bold text-white">{match.teamB}</p>
                    <p className="text-[10px] text-gray-400">13&apos; Goal Scorer</p>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-black text-gray-900">
                    {match.teamB.slice(0, 2).toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Match Timeline */}
              <div className="mt-3 border-t border-white/10 pt-2">
                <div className="flex items-center justify-between text-[9px] text-gray-400">
                  <span>{match.teamA.slice(0, 3).toUpperCase()}</span>
                  <span>15&apos;</span>
                  <span>30&apos;</span>
                  <span className="font-bold text-white">HT</span>
                  <span>60&apos;</span>
                  <span>75&apos;</span>
                  <span>(2x45 Min) FT</span>
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-gray-800 overflow-hidden flex">
                  <div className="h-full w-1/3 bg-sky-500" />
                  <div className="h-full w-1/6 bg-rose-500" />
                </div>
              </div>
            </div>
          )}

          {s === 'tennis' && (
            <div className="p-3 bg-[#151515]">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-bold text-white">{match.teamA}</span>
                <div className="text-center">
                  <span className="rounded bg-gray-800 px-2 py-0.5 text-[10px] font-semibold text-gray-300">
                    S2 1:2 | Game 4
                  </span>
                  <p className="mt-0.5 text-sm font-black text-white">15 : 15</p>
                </div>
                <span className="font-bold text-white text-right">{match.teamB}</span>
              </div>

              <div className="grid grid-cols-[1fr_28px_28px_28px] gap-1 border-t border-white/10 pt-2 text-[11px]">
                <span className="text-[10px] text-gray-400">Best of 3</span>
                <span className="text-center text-[10px] text-gray-400">1</span>
                <span className="text-center text-[10px] text-gray-400">2</span>
                <span className="text-center text-[10px] font-bold text-white">T</span>

                <span className="truncate text-gray-200">{match.teamA}</span>
                <span className="text-center text-gray-300">3</span>
                <span className="text-center text-gray-300">1</span>
                <span className="text-center font-bold text-white">0</span>

                <span className="truncate text-gray-200">{match.teamB}</span>
                <span className="text-center text-gray-300">6</span>
                <span className="text-center text-gray-300">2</span>
                <span className="text-center font-bold text-white">1</span>
              </div>
            </div>
          )}

          {s !== 'cricket' && s !== 'football' && s !== 'tennis' && (
            <div className="flex items-center justify-between bg-[#141824] p-3 text-xs">
              <span className="font-bold text-white">{match.teamA}</span>
              <span className="rounded bg-white/10 px-3 py-1 font-extrabold text-[#FACC15]">
                {match.score || (match.isLive ? 'LIVE' : 'UPCOMING')}
              </span>
              <span className="font-bold text-white">{match.teamB}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
