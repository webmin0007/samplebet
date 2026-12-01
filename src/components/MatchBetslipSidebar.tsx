'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Pencil } from 'lucide-react';
import clsx from 'clsx';
import { useBetSlip } from '@/context/BetSlipContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';

export function MatchBetslipSidebar() {
  const {
    placedBets,
    oneClickEnabled,
    oneClickStake,
    setOneClickEnabled,
    setOneClickStake,
  } = useBetSlip();
  const { balance, bonusBalance, exposure, stakePresets, updateStakePresets } = useWallet();
  const { showToast } = useToast();

  const [streamOpen, setStreamOpen] = useState(true);
  const [creditOpen, setCreditOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'openbets' | 'editstakes'>('openbets');

  return (
    <aside className="space-y-2.5">
      {/* LIVE STREAM Collapsible Box */}
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-xs">
        <button
          type="button"
          onClick={() => setStreamOpen((p) => !p)}
          className="flex w-full items-center justify-between bg-[#FDE047] px-3 py-2 text-[11px] font-bold uppercase text-gray-800"
        >
          <span>LIVE STREAM</span>
          {streamOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        {streamOpen && (
          <div className="bg-gray-50 px-3 py-4 text-center text-xs text-gray-700">
            {balance <= 0
              ? 'Please add balance to your account to watch live stream'
              : 'Live Stream Player Ready (Demo Mode)'}
          </div>
        )}
      </div>

      {/* AVAILABLE CREDIT Collapsible Box */}
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-xs">
        <button
          type="button"
          onClick={() => setCreditOpen((p) => !p)}
          className="flex w-full items-center justify-between bg-[#FDE047] px-3 py-2 text-[11px] font-bold uppercase text-gray-800"
        >
          <span>AVAILABLE CREDIT: {balance.toLocaleString('en-IN')}</span>
          {creditOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        {creditOpen && (
          <div className="p-2 space-y-1.5">
            <div className="rounded bg-gray-100 px-3 py-1.5">
              <p className="text-[9px] font-semibold uppercase text-gray-500">BALANCE</p>
              <p className="text-xs font-bold text-gray-900">
                {balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded bg-gray-100 px-3 py-1.5">
                <p className="text-[9px] font-semibold uppercase text-gray-500">FREE CASH</p>
                <p className="text-xs font-bold text-gray-900">{bonusBalance.toFixed(2)}</p>
              </div>
              <div className="rounded bg-gray-100 px-3 py-1.5">
                <p className="text-[9px] font-semibold uppercase text-gray-500">NET EXPOSURE</p>
                <p className="text-xs font-bold text-gray-900">{exposure}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 1 Click Betting Enabled Bar */}
      <div className="overflow-hidden rounded bg-[#FDE047] shadow-xs">
        <label className="flex cursor-pointer items-center justify-between px-3 py-2">
          <span className="flex items-center gap-2 text-xs font-bold text-gray-900">
            <input
              type="checkbox"
              checked={oneClickEnabled}
              onChange={(e) => setOneClickEnabled(e.target.checked)}
              className="h-4 w-4 rounded accent-[#2563EB]"
            />
            <span>1 Click Betting Enabled</span>
          </span>
          {oneClickEnabled && <Pencil className="h-3.5 w-3.5 text-gray-700" />}
        </label>
        {oneClickEnabled && (
          <div className="grid grid-cols-4 gap-1 bg-white p-1.5">
            {[100, 500, 1000, 5000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setOneClickStake(val)}
                className={clsx(
                  'rounded py-1 text-[11px] font-bold transition',
                  oneClickStake === val
                    ? 'bg-gray-950 text-white'
                    : 'border border-gray-200 bg-white text-gray-800 hover:bg-gray-100'
                )}
              >
                {val}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Open Bets / Edit Stakes Tabs */}
      <div className="rounded border border-gray-200 bg-white p-2 shadow-xs">
        <div className="grid grid-cols-2 gap-1 mb-2">
          <button
            type="button"
            onClick={() => setActiveTab('openbets')}
            className={clsx(
              'rounded py-1.5 text-[11px] font-bold transition',
              activeTab === 'openbets'
                ? 'bg-[#FDE047] text-gray-900 shadow-2xs'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            )}
          >
            Open Bets {placedBets.filter((b) => b.status === 'open').length > 0 ? `(${placedBets.filter((b) => b.status === 'open').length})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('editstakes')}
            className={clsx(
              'rounded py-1.5 text-[11px] font-bold transition',
              activeTab === 'editstakes'
                ? 'bg-[#FDE047] text-gray-900 shadow-2xs'
                : 'bg-[#FDE047]/60 text-gray-800 hover:bg-[#FDE047]'
            )}
          >
            Edit Stakes
          </button>
        </div>

        {/* Open Bets Tab */}
        {activeTab === 'openbets' && (
          <div className="space-y-1.5">
            {placedBets.filter((b) => b.status === 'open').length === 0 ? (
              <div className="rounded bg-gray-100 py-4 text-center text-xs text-gray-600">
                There is no open bets
              </div>
            ) : (
              placedBets
                .filter((b) => b.status === 'open')
                .slice(0, 5)
                .map((b) => (
                  <div key={b.id} className="rounded border border-gray-100 bg-gray-50 p-2 text-[11px]">
                    <p className="font-bold text-gray-900 truncate">{b.matchTitle}</p>
                    <div className="flex justify-between text-gray-600">
                      <span>{b.marketLabel} ({b.type.toUpperCase()}) @ {b.odds}</span>
                      <span className="font-bold text-gray-900">₹{b.stake}</span>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}

        {/* Edit Stakes Tab */}
        {activeTab === 'editstakes' && (
          <div className="space-y-2 p-1 text-xs">
            <div className="grid grid-cols-2 gap-1.5">
              {stakePresets.slice(0, 6).map((s, idx) => (
                <input
                  key={idx}
                  type="number"
                  value={s.value}
                  onChange={(e) => {
                    const num = parseInt(e.target.value, 10) || 100;
                    const updated = stakePresets.map((item, i) =>
                      i === idx ? { label: num.toLocaleString('en-IN'), value: num } : item
                    );
                    updateStakePresets(updated);
                  }}
                  className="h-8 rounded border border-gray-300 px-2 text-xs text-gray-800"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                showToast('Stakes updated', 'success');
                setActiveTab('openbets');
              }}
              className="h-8 w-full rounded bg-[#243B47] text-xs font-bold text-white hover:bg-[#1b2d36]"
            >
              Save Stakes
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
