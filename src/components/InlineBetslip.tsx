'use client';

import { useState, useEffect } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import clsx from 'clsx';
import { BetSelection } from '@/types';
import { useBetSlip } from '@/context/BetSlipContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';
import { computeBetRiskAndProfit } from '@/lib/providers/sports/odds-math';

interface InlineBetslipProps {
  selection: BetSelection;
  onClose: () => void;
  maxBet?: number;
  minBet?: number;
}

export function InlineBetslip({
  selection,
  onClose,
  maxBet = 500000,
  minBet = 100,
}: InlineBetslipProps) {
  const { updateStake, updateOdds, placeBets } = useBetSlip();
  const { stakePresets, updateStakePresets } = useWallet();
  const { showToast } = useToast();

  const roundOdds = (v: number) =>
    selection.format && selection.format !== 'decimal'
      ? Math.round(v * 100) / 100
      : Math.max(1.01, Math.round(v * 100) / 100);

  const [odds, setOdds] = useState<number>(() => roundOdds(selection.odds));
  const [stake, setStake] = useState<number>(selection.stake || 0);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [draftPresets, setDraftPresets] = useState(
    stakePresets.map((p) => ({ label: p.label, value: String(p.value) }))
  );

  useEffect(() => {
    setOdds(roundOdds(selection.odds));
    setStake(selection.stake || 0);
  }, [selection.id, selection.odds, selection.stake, selection.format]);

  useEffect(() => {
    setDraftPresets(stakePresets.map((p) => ({ label: p.label, value: String(p.value) })));
  }, [stakePresets]);

  const handleAdjustOdds = (delta: number) => {
    const newOdds = Math.max(1.01, Number((odds + delta).toFixed(2)));
    setOdds(newOdds);
    updateOdds(selection.id, newOdds);
  };

  const handleOddsChange = (val: string) => {
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      setOdds(num);
      updateOdds(selection.id, num);
    } else if (val === '') {
      setOdds(1.01);
      updateOdds(selection.id, 1.01);
    }
  };

  const handleStakeChange = (val: string) => {
    const num = parseInt(val, 10);
    const newStake = isNaN(num) || num < 0 ? 0 : num;
    setStake(newStake);
    updateStake(selection.id, newStake);
  };

  const handleAddQuickStake = (amount: number) => {
    const newStake = (stake || 0) + amount;
    setStake(newStake);
    updateStake(selection.id, newStake);
  };

  const handleMin = () => {
    setStake(minBet);
    updateStake(selection.id, minBet);
  };

  const handleMax = () => {
    setStake(maxBet);
    updateStake(selection.id, maxBet);
  };

  const handleClear = () => {
    setStake(0);
    updateStake(selection.id, 0);
  };

  const handleReset = () => {
    setOdds(selection.odds);
    updateOdds(selection.id, selection.odds);
    setStake(0);
    updateStake(selection.id, 0);
  };

  const handlePlace = async () => {
    if (!stake || stake <= 0) {
      showToast('Please enter a stake amount', 'error');
      return;
    }
    const res = await placeBets();
    if (res.success) {
      onClose();
    }
  };

  const handleSavePresets = async () => {
    const cleaned = draftPresets.map((p) => {
      const num = parseInt(p.value.replace(/,/g, ''), 10) || 100;
      return { label: p.label.trim() || num.toLocaleString('en-IN'), value: num };
    });
    await updateStakePresets(cleaned);
    setEditModalOpen(false);
    showToast('Button values updated', 'success');
  };

  const isBack = selection.type === 'back';
  const format = selection.format || 'decimal';
  const isLockedPrice = format === 'line' || format === 'range';

  const risk = computeBetRiskAndProfit({
    format,
    type: selection.type,
    odds,
    stake: stake || 0,
    line: selection.line,
    rate: selection.rate,
  });

  const potentialProfit = risk.potentialProfit.toFixed(2);
  const priceLabel =
    format === 'rate'
      ? `Rate (${(1 + (selection.rate ?? odds) / 100).toFixed(2)})`
      : format === 'line'
        ? `Line (${isBack ? 'YES' : 'NO'} @ ${selection.rate ?? 100}%)`
        : format === 'range'
          ? `Range (${selection.line}–${(selection.line ?? 0) + (selection.rangeWidth ?? 1) - 1} @ ${selection.rate ?? 100}%)`
          : 'Odds';

  return (
    <>
      <div
        className={clsx(
          'w-full border-y px-2.5 py-2.5 transition-all',
          isBack ? 'border-[#72bbef] bg-[#A7D8FD]' : 'border-[#faa9ba] bg-[#F9C9D4]'
        )}
      >
        {/* Top Selection Line */}
        <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[#212529]">
          <span className="truncate pr-2">
            {selection.matchTitle}: <span className="underline">{selection.marketLabel}</span>
          </span>
          <span
            className={clsx(
              'rounded px-1.5 py-0.5 text-[10px] font-black uppercase',
              isBack ? 'bg-[#72BBEF] text-black' : 'bg-[#FAA9BA] text-black'
            )}
          >
            {selection.type}
          </span>
        </div>

        {/* Odds Stepper & Stake Input */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor={`betslip-odds-${selection.id}`}
              className="mb-1 block text-[11px] font-bold text-[#212529]"
            >
              {priceLabel}
            </label>
            <div className="flex h-8 items-center overflow-hidden rounded border border-[#8f8f8f] bg-white">
              <button
                type="button"
                disabled={isLockedPrice}
                onClick={() => handleAdjustOdds(format === 'rate' ? -1 : -0.01)}
                className="flex h-full w-7 shrink-0 items-center justify-center bg-[#cccccc] text-black hover:bg-[#bbbbbb] disabled:opacity-40"
                aria-label="Decrease odds"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                id={`betslip-odds-${selection.id}`}
                name="odds"
                type="number"
                step="any"
                readOnly={isLockedPrice}
                value={
                  format === 'rate'
                    ? (selection.rate ?? odds)
                    : isLockedPrice
                      ? (selection.line ?? odds)
                      : odds
                }
                onChange={(e) => {
                  if (!isLockedPrice) handleOddsChange(e.target.value);
                }}
                className="h-full min-w-0 w-full flex-1 bg-white px-1 text-center text-xs font-black text-black focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                disabled={isLockedPrice}
                onClick={() => handleAdjustOdds(format === 'rate' ? 1 : 0.01)}
                className="flex h-full w-7 shrink-0 items-center justify-center bg-[#1a3da6] text-white hover:bg-[#0f2462] disabled:opacity-40"
                aria-label="Increase odds"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-[#212529]">
              <label htmlFor={`betslip-stake-${selection.id}`}>Stake</label>
              <span className="text-[10px] font-semibold text-[#343a40]">
                Max: {maxBet.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              id={`betslip-stake-${selection.id}`}
              name="stake"
              type="number"
              value={stake === 0 ? '' : stake}
              placeholder="0"
              onChange={(e) => handleStakeChange(e.target.value)}
              className="h-8 w-full rounded border border-[#8f8f8f] bg-white px-2 text-center text-xs font-black text-black placeholder:text-gray-400 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
          </div>
        </div>

        {/* 8 Quick Stake Buttons matching reference: bg-[#ccc] border-[#969494] h-[22.6px] */}
        <div className="mt-2 grid grid-cols-4 gap-1">
          {stakePresets.map((preset) => (
            <button
              key={preset.label + preset.value}
              type="button"
              onClick={() => handleAddQuickStake(preset.value)}
              className="h-[24px] rounded border border-[#969494] bg-[#cccccc] text-[11px] font-bold text-black hover:bg-[#bbbbbb]"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Utility Actions Row: Min Stake, Max Stake, Edit Stake, Clear */}
        <div className="mt-2 grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={handleMin}
            className="h-8 rounded bg-[#e8e817] text-[11px] font-bold text-black hover:brightness-95"
          >
            Min Stake
          </button>
          <button
            type="button"
            onClick={handleMax}
            className="h-8 rounded bg-[#1d4ed8] text-[11px] font-bold text-white hover:bg-blue-800"
          >
            Max Stake
          </button>
          <button
            type="button"
            onClick={() => setEditModalOpen(true)}
            className="h-8 rounded bg-[#15803d] text-[11px] font-bold text-white hover:bg-green-800"
          >
            Edit Stake
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="h-8 rounded bg-[#dc2626] text-[11px] font-bold text-white hover:bg-red-700"
          >
            Clear
          </button>
        </div>

        {/* Bottom Actions: Reset / Cancel + Place Bet */}
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            className="h-9 rounded bg-[#dc2626] text-xs font-bold text-white hover:bg-red-700"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded border border-[#8f8f8f] bg-white text-xs font-bold text-[#212529] hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePlace}
            className="flex h-9 flex-col items-center justify-center rounded border border-[#15803d] bg-[#16a34a] text-white hover:bg-green-700"
          >
            <span className="text-[11px] font-black uppercase leading-none">Place Bet</span>
            <span className="text-[9px] font-semibold leading-none">
              +₹{potentialProfit} (Risk ₹{risk.liability.toFixed(0)})
            </span>
          </button>
        </div>
      </div>

      {/* Edit Stake Modal matching reference */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setEditModalOpen(false)}
        >
          <div
            className="w-full max-w-[440px] overflow-hidden rounded bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#dee2e6] px-4 py-2.5">
              <h3 className="text-sm font-bold text-[#212529]">Edit Stake</h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="text-gray-600 hover:text-black"
                aria-label="Close Edit Stake"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-[#0f2462] px-4 py-2 text-xs font-bold text-white">
              Change Button Values
            </div>
            <div className="p-4">
              <div className="mb-2 grid grid-cols-2 gap-2 text-xs font-bold text-[#212529]">
                <span>Price Label</span>
                <span>Price Value</span>
              </div>
              <div className="space-y-2">
                {draftPresets.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        setDraftPresets((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, label: e.target.value } : row))
                        )
                      }
                      className="h-8 rounded border border-[#dee2e6] px-2.5 text-xs text-[#212529] focus:border-[#1a3da6] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={item.value}
                      onChange={(e) =>
                        setDraftPresets((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row))
                        )
                      }
                      className="h-8 rounded border border-[#dee2e6] px-2.5 text-xs text-[#212529] focus:border-[#1a3da6] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="rounded border border-[#dee2e6] bg-[#f2f2f2] px-4 py-1.5 text-xs font-bold text-[#212529]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePresets}
                  className="rounded bg-[#1a3da6] px-5 py-1.5 text-xs font-bold text-white hover:bg-[#0f2462]"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
