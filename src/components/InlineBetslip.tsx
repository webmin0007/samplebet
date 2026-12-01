'use client';

import { useState, useEffect } from 'react';
import { Minus, Plus, X, Check } from 'lucide-react';
import clsx from 'clsx';
import { BetSelection } from '@/types';
import { useBetSlip } from '@/context/BetSlipContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

interface InlineBetslipProps {
  selection: BetSelection;
  onClose: () => void;
  maxBet?: number;
  minBet?: number;
}

export function InlineBetslip({
  selection,
  onClose,
  maxBet = 5000,
  minBet = 100,
}: InlineBetslipProps) {
  const { updateStake, updateOdds, placeBets } = useBetSlip();
  const { stakePresets, updateStakePresets } = useWallet();
  const { showToast } = useToast();

  const [odds, setOdds] = useState<number>(selection.odds);
  const [stake, setStake] = useState<number>(selection.stake || 0);
  const [isEditingStakes, setIsEditingStakes] = useState<boolean>(false);
  const presets = stakePresets;

  // Sync internal state with selection prop if selection changes
  useEffect(() => {
    setOdds(selection.odds);
    setStake(selection.stake || 0);
  }, [selection.id, selection.odds, selection.stake]);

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

  const handleSavePreset = (idx: number, newVal: string) => {
    const num = parseInt(newVal, 10) || 100;
    const updated = presets.map((p, i) =>
      i === idx ? { label: num.toLocaleString('en-IN'), value: num } : p
    );
    updateStakePresets(updated);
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

  const isBack = selection.type === 'back';
  const potentialProfit = isBack
    ? ((stake || 0) * (odds - 1)).toFixed(2)
    : (stake || 0).toFixed(2);

  return (
    <div
      className={clsx(
        'w-full px-2.5 py-3 border-y transition-all',
        isBack
          ? 'bg-[#CBE7FB] border-blue-200'
          : 'bg-[#FDDDE4] border-pink-200'
      )}
    >
      {/* Selection Summary Line */}
      <div className="flex items-center justify-between mb-2 text-[11px] font-bold text-gray-900">
        <span className="truncate pr-2">
          {selection.matchTitle}: <span className="underline">{selection.marketLabel}</span>
        </span>
        <span
          className={clsx(
            'px-2 py-0.5 rounded text-[10px] uppercase tracking-wide font-black',
            isBack ? 'bg-[#72BBEF] text-gray-950' : 'bg-[#FAA9BA] text-gray-950'
          )}
        >
          {selection.type}
        </span>
      </div>

      {/* Row 1: Odds Stepper + Stake Input */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Odds Stepper */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-800 mb-1 leading-none">
            Odds
          </label>
          <div className="flex h-9 items-center rounded overflow-hidden shadow-2xs border border-gray-300/80 bg-white">
            <button
              type="button"
              onClick={() => handleAdjustOdds(-1)}
              className="flex h-full w-9 items-center justify-center bg-[#CBD5E1] hover:bg-[#94A3B8] text-gray-800 transition active:scale-95"
              aria-label="Decrease odds"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              step="any"
              value={odds}
              onChange={(e) => handleOddsChange(e.target.value)}
              className="h-full flex-1 bg-white text-center text-sm font-bold text-gray-950 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={() => handleAdjustOdds(1)}
              className="flex h-full w-9 items-center justify-center bg-[#26A5DE] hover:bg-[#0EA5E9] text-white transition active:scale-95"
              aria-label="Increase odds"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Stake Input */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-gray-800 mb-1 leading-none">
            <span>Stake</span>
            <span className="text-[10px] font-medium text-gray-600">
              Max Bet : {maxBet.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="h-9 rounded overflow-hidden shadow-2xs border border-gray-300/80 bg-white">
            <input
              type="number"
              value={stake === 0 ? '' : stake}
              placeholder="0"
              onChange={(e) => handleStakeChange(e.target.value)}
              className="h-full w-full bg-white px-2 text-center text-sm font-bold text-gray-950 placeholder:text-gray-400 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>
      </div>

      {/* Row 2: Quick Stakes (2 rows x 4 cols = 8 dark buttons) */}
      {!isEditingStakes ? (
        <div className="grid grid-cols-4 gap-1.5 mt-2.5">
          {presets.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => handleAddQuickStake(preset.value)}
              className="rounded bg-[#182230] hover:bg-black text-white font-bold text-[11px] py-1.5 text-center transition shadow-2xs active:scale-95"
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : (
        /* Inline Quick Stake Editor */
        <div className="mt-2.5 rounded bg-white/90 p-2 border border-gray-300">
          <div className="flex items-center justify-between mb-1.5 text-[10px] font-bold text-gray-800">
            <span>Edit Quick Stake Values</span>
            <button
              type="button"
              onClick={() => setIsEditingStakes(false)}
              className="flex items-center gap-1 text-[#16A34A] hover:underline"
            >
              <Check className="h-3 w-3" /> Done
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {presets.map((preset, idx) => (
              <input
                key={idx}
                type="number"
                value={preset.value}
                onChange={(e) => handleSavePreset(idx, e.target.value)}
                className="h-7 rounded border border-gray-300 bg-white text-center text-[10px] font-bold text-gray-900 focus:outline-none"
              />
            ))}
          </div>
        </div>
      )}

      {/* Row 3: Utility Action Buttons (MIN, MAX, Edit Stakes, Clear) */}
      <div className="grid grid-cols-4 gap-1.5 mt-2">
        <button
          type="button"
          onClick={handleMin}
          className="rounded bg-[#26A5DE] hover:bg-[#0EA5E9] text-white font-bold text-[11px] py-1.5 text-center transition shadow-2xs active:scale-95"
        >
          MIN
        </button>
        <button
          type="button"
          onClick={handleMax}
          className="rounded bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-[11px] py-1.5 text-center transition shadow-2xs active:scale-95"
        >
          MAX
        </button>
        <button
          type="button"
          onClick={() => setIsEditingStakes((prev) => !prev)}
          className="rounded bg-[#9CA3AF] hover:bg-[#6B7280] text-white font-bold text-[11px] py-1.5 text-center transition shadow-2xs active:scale-95"
        >
          {isEditingStakes ? 'Close' : 'Edit Stakes'}
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="rounded bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-[11px] py-1.5 text-center transition shadow-2xs active:scale-95"
        >
          Clear
        </button>
      </div>

      {/* Row 4: Cancel & Place Bet */}
      <div className="grid grid-cols-2 gap-2 mt-2.5">
        <button
          type="button"
          onClick={onClose}
          className="h-10 rounded bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs uppercase transition shadow-2xs active:scale-95 flex items-center justify-center gap-1"
        >
          <X className="h-4 w-4" />
          <span>Cancel</span>
        </button>
        <button
          type="button"
          onClick={handlePlace}
          className="h-10 rounded bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs transition shadow-2xs active:scale-95 flex flex-col items-center justify-center leading-tight"
        >
          <span className="uppercase text-[11px] font-black">Place Bet</span>
          <span className="text-[10px] font-medium opacity-90">
            Profit : ₹{potentialProfit}
          </span>
        </button>
      </div>
    </div>
  );
}
