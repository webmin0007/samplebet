'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Rocket, ShieldCheck } from 'lucide-react';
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
    <div className="space-y-2 bg-white p-2">
      <div className="flex items-center justify-between bg-[#0f2462] px-3 py-2 text-white">
        <div className="flex items-center gap-2.5">
          <Link href="/casino" className="p-1 hover:bg-white/10">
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

      <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto bg-[#0c121e] p-2">
        <span className="shrink-0 text-[10px] font-bold uppercase text-gray-400">History:</span>
        {recentMultipliers.map((m, i) => (
          <span key={i} className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${m.color}`}>
            {m.val}
          </span>
        ))}
      </div>

      <div className="relative flex h-[320px] flex-col items-center justify-center overflow-hidden bg-[#0e1626]">
        <div className="z-10 text-center">
          {gameStatus === 'crashed' ? (
            <div className="animate-pulse">
              <p className="text-sm font-black uppercase tracking-widest text-red-500">FLEW AWAY!</p>
              <p className="text-5xl font-black text-red-500">{multiplier.toFixed(2)}x</p>
            </div>
          ) : (
            <div>
              <p className="text-5xl font-black text-white">{multiplier.toFixed(2)}x</p>
              <div className="mt-2 flex items-center justify-center gap-1.5 text-xs font-bold text-red-400">
                <Rocket className="h-4 w-4 animate-bounce" />
                <span>IN FLIGHT</span>
              </div>
            </div>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1a3da6] via-[#ef4444] to-[#fab418]" />
      </div>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <div className="border border-[#dee2e6] bg-white p-3">
          <div className="flex items-center justify-between border-b border-[#dee2e6] pb-2">
            <span className="text-xs font-bold text-[#212529]">Bet #1</span>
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
              type="number"
              value={betAmount}
              onChange={(e) => setBetAmount(Math.max(10, Number(e.target.value)))}
              className="h-10 flex-1 border border-[#8f8f8f] bg-white px-3 text-center text-sm font-bold text-black focus:outline-none"
            />
            {hasBet && gameStatus === 'flying' ? (
              <button
                type="button"
                onClick={handleCashOut}
                className="h-10 flex-1 bg-[#fab418] px-4 text-sm font-black uppercase text-black"
              >
                Cash Out ₹{Math.round(betAmount * multiplier).toLocaleString('en-IN')}
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePlaceBet}
                disabled={gameStatus === 'crashed'}
                className="h-10 flex-1 bg-[#008000] px-4 text-sm font-black uppercase text-white disabled:opacity-50"
              >
                Bet ₹{betAmount}
              </button>
            )}
          </div>
        </div>

        <div className="border border-[#dee2e6] bg-white p-3">
          <div className="flex items-center justify-between border-b border-[#dee2e6] pb-2">
            <span className="text-xs font-bold text-[#212529]">Auto Cash Out</span>
            <span className="text-[11px] font-bold text-[#167122]">Active</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              type="text"
              defaultValue="2.00x"
              className="h-10 flex-1 border border-[#8f8f8f] bg-white px-2 text-center text-xs font-bold text-black"
            />
            <button
              type="button"
              onClick={() => showToast('Auto Cash Out configured for 2.00x', 'success')}
              className="h-10 flex-1 bg-[#0f2462] text-xs font-bold uppercase text-white hover:bg-[#1a3da6]"
            >
              Set Auto Cash Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
