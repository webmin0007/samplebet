'use client';

import { useState } from 'react';
import { DateFilterBar, EmptyRangeState, PaginationBar } from '@/components/AccountPageWidgets';
import { useToast } from '@/context/ToastContext';

export default function MyTransactionsPage() {
  const { showToast } = useToast();
  const [fromDate, setFromDate] = useState('2026-11-21');
  const [toDate, setToDate] = useState('2026-11-28');
  const [filterType, setFilterType] = useState('All');

  return (
    <div className="p-2.5 lg:p-4 space-y-3">
      <DateFilterBar
        fromDate={fromDate}
        toDate={toDate}
        onFromChange={setFromDate}
        onToChange={setToDate}
        onSubmit={() => showToast('Transactions refreshed', 'success')}
        showQuickDays
      />

      <div className="rounded border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-3 py-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full bg-transparent text-xs font-bold text-gray-800 focus:outline-none cursor-pointer"
          >
            <option value="All">All</option>
            <option value="Deposit">Deposit</option>
            <option value="Withdraw">Withdraw</option>
          </select>
        </div>
      </div>

      <EmptyRangeState />
      <PaginationBar />
    </div>
  );
}
