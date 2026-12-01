'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Play, Rocket, ShieldCheck, Zap } from 'lucide-react';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

const recentMultipliers = [
  { val: '1.24x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
  { val: '2.85x', color: 'text-purple-400 bg-purple-950/60 border-purple-800' },
  { val: '1.08x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
  { val: '14.20x', color: 'text-rose-400 bg-rose-950/60 border-rose-800' },
  { val: '3.15x', color: 'text-purple-400 bg-purple-950/60 border-purple-800' },
  { val: '1.52x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
  { val: '5.60x', color: 'text-purple-400 bg-purple-950/60 border-purple-800' },
  { val: '1.92x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
  { val: '8.44x', color: 'text-rose-400 bg-rose-950/60 border-rose-800' },
  { val: '2.10x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
];

export default function AviatorPage() {
  const { balance, applyWalletUpdate } = useWallet();
  const { showToast } = useToast();
  const [multiplier, setMultiplier] = useState(1.0);
  const [gameStatus, setGameStatus] = useState<'betting' | 'flying' | 'crashed'>('flying');
  const [betAmount, setBetAmount] = useState(100);
  const [hasBet, setHasBet] = useState(false);
  const [hasCashedOut, setHasCashedOut] = useState(false);

  useEffect(() => {
    let animId: NodeJS.Timeout;
    if (gameStatus === 'flying') {
      animId = setInterval(() => {
        setMultiplier((prev) => {
          if (prev >= 4.25) {
            setGameStatus('crashed');
            setHasBet(false);
            return prev;
          }
          return Number((prev + 0.05).toFixed(2));
        });
      }, 100);
    } else if (gameStatus === 'crashed') {
      animId = setTimeout(() => {
        setMultiplier(1.0);
        setHasCashedOut(false);
        setGameStatus('flying');
      }, 3000);
    }

    return () => clearInterval(animId);
  }, [gameStatus]);

  const handlePlaceBet = () => {
    if (betAmount <= 0) {
      showToast('Enter valid bet amount', 'error');
      return;
    }
    if (betAmount > balance) {
      showToast('Insufficient wallet balance', 'error');
      return;
    }
    applyWalletUpdate(balance - betAmount);
    setHasBet(true);
    setHasCashedOut(false);
    showToast(`Bet of ₹${betAmount} placed!`, 'success');
  };

  const handleCashOut = () => {
    if (!hasBet || hasCashedOut) return;
    const winAmount = Math.round(betAmount * multiplier);
    applyWalletUpdate(balance + winAmount);
    setHasCashedOut(true);
    setHasBet(false);
    showToast(`Cashed out at ${multiplier.toFixed(2)}x! Won ₹${winAmount.toLocaleString('en-IN')}`, 'success');
  };

  return (
    <div className="space-y-3 p-2.5 lg:p-3">
      {/* Top Header */}
      <div className="flex items-center justify-between rounded-lg bg-[#117A53] px-4 py-2.5 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/casino" className="rounded p-1 hover:bg-white/10">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-red-400" />
            <h1 className="text-base font-extrabold uppercase tracking-wider">Aviator Crash Game</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <ShieldCheck className="h-4 w-4 text-emerald-200" />
          <span>Provably Fair</span>
        </div>
      </div>

      {/* Multipliers History Ribbon */}
      <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto rounded-lg border border-gray-800 bg-[#0c121e] p-2">
        <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-gray-400">
          History:
        </span>
        {recentMultipliers.map((m, i) => (
          <span
            key={i}
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${m.color}`}
          >
            {m.val}
          </span>
        ))}
      </div>

      {/* Aviator Arena Screen */}
      <div className="relative flex h-[340px] flex-col items-center justify-center overflow-hidden rounded-xl border border-gray-800 bg-[#0e1626] shadow-xl">
        {/* Dynamic Curved Path / Grid lines */}
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <div className="h-full w-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        </div>

        {/* Center Multiplier Counter */}
        <div className="z-10 text-center">
          {gameStatus === 'crashed' ? (
            <div className="animate-pulse">
              <p className="text-sm font-extrabold uppercase tracking-widest text-red-500">
                FLEW AWAY!
              </p>
              <p className="text-5xl font-black text-red-500 md:text-6xl">
                {multiplier.toFixed(2)}x
              </p>
            </div>
          ) : (
            <div>
              <p className="text-5xl font-black text-white md:text-7xl">
                {multiplier.toFixed(2)}x
              </p>
              <div className="mt-2 flex items-center justify-center gap-1.5 text-xs font-bold text-red-400">
                <Rocket className="h-4 w-4 animate-bounce" />
                <span>IN FLIGHT</span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Runway Baseline */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500" />
      </div>

      {/* Betting Panels Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Panel 1 */}
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <span className="text-xs font-bold text-gray-700">Bet #1</span>
            <div className="flex gap-1.5">
              {[100, 200, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setBetAmount(amt)}
                  className="rounded bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-gray-700 hover:bg-gray-200"
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1">
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(Math.max(10, Number(e.target.value)))}
                className="h-11 w-full rounded-md border border-gray-300 bg-gray-50 px-3 text-center text-sm font-bold text-gray-900 focus:outline-none"
              />
            </div>

            {hasBet && gameStatus === 'flying' ? (
              <button
                onClick={handleCashOut}
                className="h-11 flex-1 rounded-md bg-[#FACC15] px-4 text-sm font-black uppercase text-gray-900 shadow-md transition hover:bg-yellow-400"
              >
                Cash Out ₹{Math.round(betAmount * multiplier).toLocaleString('en-IN')}
              </button>
            ) : (
              <button
                onClick={handlePlaceBet}
                disabled={gameStatus === 'crashed'}
                className="h-11 flex-1 rounded-md bg-[#22C55E] px-4 text-sm font-black uppercase text-white shadow-md transition hover:bg-green-600 disabled:opacity-50"
              >
                Bet ₹{betAmount}
              </button>
            )}
          </div>
        </div>

        {/* Panel 2 (Auto Settings) */}
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <span className="text-xs font-bold text-gray-700">Auto Cash Out</span>
            <span className="text-[11px] font-semibold text-emerald-600">Active</span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Target Multiplier</label>
              <input
                type="text"
                defaultValue="2.00x"
                className="h-9 w-full rounded border border-gray-200 bg-gray-50 px-2 text-center text-xs font-bold text-gray-800"
              />
            </div>
            <div className="flex-1 pt-3">
              <button
                onClick={() => showToast('Auto Cash Out configured for 2.00x', 'success')}
                className="h-9 w-full rounded bg-gray-900 text-xs font-bold text-white shadow-sm hover:bg-gray-800"
              >
                Set Auto Cash Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
