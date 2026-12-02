'use client';

import { useState } from 'react';
import { DateFilterBar, PaginationBar } from '@/components/AccountPageWidgets';
import { useBetSlip } from '@/context/BetSlipContext';
import { useToast } from '@/context/ToastContext';

export default function MyBetsPage() {
  const { placedBets } = useBetSlip();
  const { showToast } = useToast();
  const [betStatus, setBetStatus] = useState<'Open' | 'Settled' | 'Void'>('Open');
  const [selectGame, setSelectGame] = useState<'All' | 'Sports' | 'Sportsbook' | 'Premium' | 'Casino'>('Sports');
  const [fromDate, setFromDate] = useState('2026-11-20');
  const [toDate, setToDate] = useState('2026-11-28');

  const filteredBets = placedBets.filter((b) => {
    if (betStatus === 'Open') return b.status === 'open';
    if (betStatus === 'Settled') return b.status === 'won' || b.status === 'lost';
    return b.status === 'void';
  });

  return (
    <div className="p-2.5 lg:p-4 space-y-3">
      {/* Top Filter Card */}
      <div className="rounded border border-gray-200 bg-white p-3 shadow-sm space-y-2.5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-500">Bet Status</label>
            <select
              value={betStatus}
              onChange={(e) => setBetStatus(e.target.value as 'Open' | 'Settled' | 'Void')}
              className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 focus:border-[#0f2462] focus:outline-none"
            >
              <option value="Open">Open</option>
              <option value="Settled">Settled</option>
              <option value="Void">Void</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-500">Select Games</label>
            <select
              value={selectGame}
              onChange={(e) =>
                setSelectGame(e.target.value as 'All' | 'Sports' | 'Sportsbook' | 'Premium' | 'Casino')
              }
              className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 focus:border-[#0f2462] focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Sports">Sports</option>
              <option value="Sportsbook">Sportsbook</option>
              <option value="Premium">Premium</option>
              <option value="Casino">Casino</option>
            </select>
          </div>
        </div>

        <DateFilterBar
          fromDate={fromDate}
          toDate={toDate}
          onFromChange={setFromDate}
          onToChange={setToDate}
          onSubmit={() => showToast('Bets refreshed', 'success')}
          showQuickDays
        />
      </div>

      {/* Matched Bet Table */}
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-sm">
        <div className="bg-[#0f2462] px-3 py-2 text-xs font-bold text-white uppercase">
          Matched Bet
        </div>

        {filteredBets.length === 0 ? (
          <div className="px-4 py-4 text-xs font-bold text-gray-800">
            No Bets Found
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredBets.map((bet) => (
              <div key={bet.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-gray-900">{bet.matchTitle}</p>
                  <p className="text-[11px] text-gray-500">
                    {bet.marketLabel} • {bet.type.toUpperCase()} @ {bet.odds}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">₹{bet.stake.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] font-semibold text-emerald-600">
                    +{bet.potentialProfit.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PaginationBar />
    </div>
  );
}
