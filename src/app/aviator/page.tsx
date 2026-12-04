'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Rocket, ShieldCheck } from 'lucide-react';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

const INITIAL_HISTORY = [
  { val: '1.24x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
  { val: '2.85x', color: 'text-purple-400 bg-purple-950/60 border-purple-800' },
  { val: '1.08x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
  { val: '14.20x', color: 'text-rose-400 bg-rose-950/60 border-rose-800' },
  { val: '3.15x', color: 'text-purple-400 bg-purple-950/60 border-purple-800' },
  { val: '1.52x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
  { val: '5.60x', color: 'text-purple-400 bg-purple-950/60 border-purple-800' },
  { val: '1.92x', color: 'text-blue-400 bg-blue-950/60 border-blue-800' },
];

export default function AviatorPage() {
  const { balance, applyWalletUpdate } = useWallet();
  const { showToast } = useToast();
  const [multiplier, setMultiplier] = useState(1.0);
  const [gameStatus, setGameStatus] = useState<'betting' | 'flying' | 'crashed'>('flying');
  const [history, setHistory] = useState(INITIAL_HISTORY);

  // Bet #1 state
  const [betAmount, setBetAmount] = useState(100);
  const [hasBet, setHasBet] = useState(false);

  // Bet #2 state
  const [betAmount2, setBetAmount2] = useState(200);
  const [hasBet2, setHasBet2] = useState(false);
  const [autoCashTarget, setAutoCashTarget] = useState(2.0);
  const [autoCashEnabled, setAutoCashEnabled] = useState(false);

  useEffect(() => {
    let animId: ReturnType<typeof setTimeout>;
    if (gameStatus === 'flying') {
      animId = setInterval(() => {
        setMultiplier((prev) => {
          if (prev >= 4.25) {
            setGameStatus('crashed');
            setHasBet(false);
            setHasBet2(false);
            setHistory((h) => [
              { val: `${prev.toFixed(2)}x`, color: 'text-purple-400 bg-purple-950/60 border-purple-800' },
              ...h.slice(0, 7),
            ]);
            return prev;
          }
          return Number((prev + 0.05).toFixed(2));
        });
      }, 100);
    } else if (gameStatus === 'crashed') {
      animId = setTimeout(() => {
        setMultiplier(1.0);
        setGameStatus('flying');
      }, 3000);
    }

    return () => clearInterval(animId);
  }, [gameStatus]);

  useEffect(() => {
    if (autoCashEnabled && hasBet2 && gameStatus === 'flying' && multiplier >= autoCashTarget) {
      const winAmount = Math.round(betAmount2 * autoCashTarget);
      applyWalletUpdate(balance + winAmount);
      setHasBet2(false);
      showToast(`Auto Cashed Bet #2 at ${autoCashTarget.toFixed(2)}x! Won ₹${winAmount.toLocaleString('en-IN')}`, 'success');
    }
  }, [autoCashEnabled, hasBet2, gameStatus, multiplier, autoCashTarget, betAmount2, balance, applyWalletUpdate, showToast]);

  const placeBet = (slot: 1 | 2) => {
    const amt = slot === 1 ? betAmount : betAmount2;
    if (amt <= 0) {
      showToast('Enter valid bet amount', 'error');
      return;
    }
    if (amt > balance) {
      showToast('Insufficient wallet balance', 'error');
      return;
    }
    applyWalletUpdate(balance - amt);
    if (slot === 1) setHasBet(true);
    else setHasBet2(true);
    showToast(`Bet #${slot} of ₹${amt} placed!`, 'success');
  };

  const cashOut = (slot: 1 | 2) => {
    const active = slot === 1 ? hasBet : hasBet2;
    const amt = slot === 1 ? betAmount : betAmount2;
    if (!active) return;
    const winAmount = Math.round(amt * multiplier);
    applyWalletUpdate(balance + winAmount);
    if (slot === 1) setHasBet(false);
    else setHasBet2(false);
    showToast(`Cashed out Bet #${slot} at ${multiplier.toFixed(2)}x! Won ₹${winAmount.toLocaleString('en-IN')}`, 'success');
  };

  // Compute normalized flight curve coordinates (0..1)
  const progress = Math.min(1, Math.max(0, (multiplier - 1) / 3.25));
  const planeX = 12 + progress * 76;
  const planeY = 82 - Math.pow(progress, 0.8) * 62;

  return (
    <div className="space-y-2 bg-white p-2">
      <div className="flex items-center justify-between bg-[#0f2462] px-3 py-2 text-white">
        <div className="flex items-center gap-2.5">
          <Link href="/casino" aria-label="Back to casino" className="p-1 hover:bg-white/10">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-2">
            <Rocket className="h-4 w-4 text-[#ef4444]" />
            <h1 className="text-sm font-black uppercase">Aviator</h1>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <ShieldCheck className="h-4 w-4 text-[#fab418]" />
          <span>Provably Fair</span>
        </div>
      </div>

      {/* Wrapped Recent Multipliers Strip (no clipping on mobile) */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[#0c121e] p-2">
        <span className="shrink-0 text-[10px] font-bold uppercase text-gray-400">History:</span>
        {history.map((m, i) => (
          <span key={i} className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${m.color}`}>
            {m.val}
          </span>
        ))}
      </div>

      {/* Animated Flight Canvas */}
      <div className="relative flex h-[280px] flex-col items-center justify-center overflow-hidden bg-gradient-to-tr from-[#090e1a] via-[#111c36] to-[#1a1336] sm:h-[320px]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="aviatorFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </linearGradient>
          </defs>
          {gameStatus !== 'crashed' && (
            <>
              <path
                d={`M 6 92 Q ${6 + (planeX - 6) * 0.55} 90 ${planeX} ${planeY} L ${planeX} 92 Z`}
                fill="url(#aviatorFill)"
              />
              <path
                d={`M 6 92 Q ${6 + (planeX - 6) * 0.55} 90 ${planeX} ${planeY}`}
                fill="none"
                stroke="#ef4444"
                strokeWidth="1.2"
              />
            </>
          )}
        </svg>

        {gameStatus !== 'crashed' && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-100"
            style={{ left: `${planeX}%`, top: `${planeY}%` }}
          >
            <Rocket className="h-7 w-7 rotate-12 text-[#ef4444] drop-shadow-[0_0_10px_rgba(239,68,68,0.9)]" />
          </div>
        )}

        <div className="z-10 text-center">
          {gameStatus === 'crashed' ? (
            <div className="animate-pulse">
              <p className="text-sm font-black uppercase tracking-widest text-red-500">FLEW AWAY!</p>
              <p className="text-5xl font-black text-red-500">{multiplier.toFixed(2)}x</p>
            </div>
          ) : (
            <div>
              <p className="text-5xl font-black text-white drop-shadow">{multiplier.toFixed(2)}x</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-red-400">
                IN FLIGHT
              </p>
            </div>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1a3da6] via-[#ef4444] to-[#fab418]" />
      </div>

      {/* Dual Bet Controls (#1 & #2) */}
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <div className="border border-[#dee2e6] bg-white p-3">
          <div className="flex items-center justify-between border-b border-[#dee2e6] pb-2">
            <label htmlFor="aviator-bet-1" className="text-xs font-bold text-[#212529]">Bet #1</label>
            <div className="flex gap-1.5">
              {[100, 200, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setBetAmount(amt)}
                  className="border border-[#969494] bg-[#cccccc] px-2 py-0.5 text-[11px] font-bold text-black hover:bg-[#bbbbbb]"
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              id="aviator-bet-1"
              name="betAmount1"
              type="number"
              value={betAmount}
              onChange={(e) => setBetAmount(Math.max(10, Number(e.target.value)))}
              className="h-10 min-w-0 flex-1 border border-[#8f8f8f] bg-white px-3 text-center text-sm font-bold text-black focus:outline-none"
            />
            {hasBet && gameStatus === 'flying' ? (
              <button
                type="button"
                onClick={() => cashOut(1)}
                className="h-10 flex-1 bg-[#fab418] px-4 text-sm font-black uppercase text-black"
              >
                Cash Out ₹{Math.round(betAmount * multiplier).toLocaleString('en-IN')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => placeBet(1)}
                disabled={gameStatus === 'crashed'}
                className="h-10 flex-1 bg-[#008000] px-4 text-sm font-black uppercase text-white disabled:opacity-50"
              >
                Bet ₹{betAmount}
              </button>
            )}
          </div>
        </div>

        <div className="border border-[#dee2e6] bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dee2e6] pb-2">
            <label htmlFor="aviator-bet-2" className="text-xs font-bold text-[#212529]">Bet #2</label>
            <div className="flex items-center gap-1.5 text-[11px]">
              <input
                id="aviator-autocash-toggle"
                name="autoCashEnabled"
                type="checkbox"
                checked={autoCashEnabled}
                onChange={(e) => setAutoCashEnabled(e.target.checked)}
                className="accent-[#0f2462]"
              />
              <label htmlFor="aviator-autocash-target" className="font-bold text-[#343a40]">
                Auto @
              </label>
              <input
                id="aviator-autocash-target"
                name="autoCashTarget"
                type="number"
                step="0.1"
                min="1.1"
                value={autoCashTarget}
                onChange={(e) => setAutoCashTarget(Math.max(1.1, Number(e.target.value) || 2))}
                className="h-6 w-14 border border-[#8f8f8f] px-1 text-center text-xs font-bold"
              />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              id="aviator-bet-2"
              name="betAmount2"
              type="number"
              value={betAmount2}
              onChange={(e) => setBetAmount2(Math.max(10, Number(e.target.value)))}
              className="h-10 min-w-0 flex-1 border border-[#8f8f8f] bg-white px-3 text-center text-sm font-bold text-black focus:outline-none"
            />
            {hasBet2 && gameStatus === 'flying' ? (
              <button
                type="button"
                onClick={() => cashOut(2)}
                className="h-10 flex-1 bg-[#fab418] px-4 text-sm font-black uppercase text-black"
              >
                Cash Out ₹{Math.round(betAmount2 * multiplier).toLocaleString('en-IN')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => placeBet(2)}
                disabled={gameStatus === 'crashed'}
                className="h-10 flex-1 bg-[#0f2462] px-4 text-sm font-black uppercase text-white hover:bg-[#1a3da6] disabled:opacity-50"
              >
                Bet ₹{betAmount2}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
