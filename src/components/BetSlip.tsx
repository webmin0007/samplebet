'use client';

import { useBetSlip } from '@/context/BetSlipContext';
import { useToast } from '@/context/ToastContext';
import { computeBetRiskAndProfit } from '@/lib/providers/sports/odds-math';
import { ShoppingCart, Trash2, X } from 'lucide-react';
import clsx from 'clsx';

const quickStakes = [100, 500, 1000, 5000, 10000];

export function BetSlip() {
  const {
    selections,
    removeSelection,
    clearSelections,
    updateStake,
    placeBets,
  } = useBetSlip();
  const { showToast } = useToast();

  const totalStake = selections.reduce((sum, s) => {
    const risk = computeBetRiskAndProfit({
      format: s.format,
      type: s.type,
      odds: s.odds,
      stake: s.stake || 0,
      line: s.line,
      rate: s.rate,
    });
    return sum + risk.liability;
  }, 0);
  const totalProfit = selections.reduce((sum, s) => {
    if (s.stake <= 0) return sum;
    const risk = computeBetRiskAndProfit({
      format: s.format,
      type: s.type,
      odds: s.odds,
      stake: s.stake,
      line: s.line,
      rate: s.rate,
    });
    return sum + risk.potentialProfit;
  }, 0);

  const handlePlaceBets = async () => {
    const result = await placeBets();
    if (!result.success) {
      showToast(result.message, 'error');
    }
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-[#117A53] px-3.5 py-2.5 text-white">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-4 w-4" />
          <h3 className="text-xs font-bold uppercase tracking-wider">Bet Slip</h3>
          {selections.length > 0 && (
            <span className="rounded-full bg-[#FACC15] px-1.5 py-0.2 text-[10px] font-black text-gray-950">
              {selections.length}
            </span>
          )}
        </div>
        {selections.length > 0 && (
          <button
            onClick={clearSelections}
            className="flex items-center gap-1 text-[11px] font-semibold text-red-200 hover:text-white"
          >
            <Trash2 className="h-3 w-3" />
            Clear All
          </button>
        )}
      </div>

      {/* Selections List */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {selections.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <ShoppingCart className="mb-2 h-10 w-10 text-gray-300" />
            <p className="text-xs font-bold text-gray-600">Your bet slip is empty</p>
            <p className="mt-1 text-[11px] text-gray-400">
              Click on odds to add selections.
            </p>
          </div>
        ) : (
          selections.map((sel) => (
            <div
              key={sel.id}
              className="rounded-lg border border-gray-200 bg-gray-50/70 p-2.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-gray-900">
                    {sel.matchTitle}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[11px] text-gray-500">
                      Market: {sel.marketLabel}
                    </span>
                    <span
                      className={clsx(
                        'rounded px-1.5 py-0.5 text-[9px] font-black uppercase',
                        sel.type === 'back'
                          ? 'bg-[#72BBEF] text-gray-950'
                          : 'bg-[#FAA9BA] text-gray-950'
                      )}
                    >
                      {sel.type.toUpperCase()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => removeSelection(sel.id)}
                  className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700"
                  aria-label="Remove"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-2 flex items-center gap-2">
                <div className="rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-bold text-gray-900 shadow-sm">
                  {sel.odds.toFixed(2)}
                </div>
                <input
                  type="number"
                  min={0}
                  value={sel.stake || ''}
                  onChange={(e) =>
                    updateStake(sel.id, Number(e.target.value) || 0)
                  }
                  placeholder="Stake (₹)"
                  className="h-8 flex-1 rounded border border-gray-300 bg-white px-2 text-xs font-bold text-gray-900 focus:border-[#117A53] focus:outline-none"
                />
              </div>

              {/* Quick stakes */}
              <div className="mt-1.5 flex gap-1">
                {quickStakes.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => updateStake(sel.id, amt)}
                    className="flex-1 rounded border border-gray-300 bg-white py-1 text-[10px] font-bold text-gray-700 hover:border-[#117A53] hover:text-[#117A53]"
                  >
                    +{amt >= 1000 ? `${amt / 1000}K` : amt}
                  </button>
                ))}
              </div>

              {sel.stake > 0 && (
                <p className="mt-1.5 text-[11px] font-semibold text-[#117A53]">
                  Profit: ₹
                  {computeBetRiskAndProfit({
                    format: sel.format,
                    type: sel.type,
                    odds: sel.odds,
                    stake: sel.stake,
                    line: sel.line,
                    rate: sel.rate,
                  }).potentialProfit.toFixed(2)}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer / Place Bet */}
      {selections.length > 0 && (
        <div className="border-t border-gray-200 bg-gray-50 p-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Total Liability</span>
            <span className="font-bold text-gray-900">₹{totalStake.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Potential Profit</span>
            <span className="font-bold text-[#117A53]">₹{totalProfit.toFixed(2)}</span>
          </div>
          <button
            onClick={handlePlaceBets}
            className="h-9 w-full rounded bg-[#117A53] text-xs font-bold text-white shadow transition hover:bg-[#0E6544]"
          >
            Place Bet
          </button>
        </div>
      )}
    </div>
  );
}

export function MobileBetSlipSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] rounded-t-xl border-t border-gray-200 bg-white shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        <div className="flex justify-center py-1.5 bg-[#117A53]">
          <div className="h-1 w-8 rounded-full bg-white/40" />
        </div>
        <div className="flex-1 overflow-hidden">
          <BetSlip />
        </div>
      </div>
    </div>
  );
}
