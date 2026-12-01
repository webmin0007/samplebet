'use client';

import { useState } from 'react';
import { DateFilterBar, EmptyRangeState, PaginationBar } from '@/components/AccountPageWidgets';
import { useToast } from '@/context/ToastContext';

export default function ProfitLossPage() {
  const { showToast } = useToast();
  const [reportType, setReportType] = useState('Main Profit Loss');
  const [sportType, setSportType] = useState('Sports');
  const [fromDate, setFromDate] = useState('2026-11-21');
  const [toDate, setToDate] = useState('2026-11-28');

  return (
    <div className="p-2.5 lg:p-4 space-y-3">
      <div className="rounded border border-gray-200 bg-white p-3 shadow-sm space-y-2.5">
        <select
          value={reportType}
          onChange={(e) => setReportType(e.target.value)}
          className="h-9 w-full rounded border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 focus:border-[#243B47] focus:outline-none"
        >
          <option value="Main Profit Loss">Main Profit Loss</option>
          <option value="Casino Profit Loss">Casino Profit Loss</option>
        </select>

        <select
          value={sportType}
          onChange={(e) => setSportType(e.target.value)}
          className="h-9 w-full rounded border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 focus:border-[#243B47] focus:outline-none"
        >
          <option value="Sports">Sports</option>
          <option value="Cricket">Cricket</option>
          <option value="Football">Football</option>
          <option value="Tennis">Tennis</option>
        </select>

        <DateFilterBar
          fromDate={fromDate}
          toDate={toDate}
          onFromChange={setFromDate}
          onToChange={setToDate}
          onSubmit={() => showToast('Profit & Loss updated', 'success')}
          showQuickDays
        />
      </div>

      <EmptyRangeState />
      <PaginationBar />
    </div>
  );
}
