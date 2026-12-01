'use client';

import { useState } from 'react';
import { DateFilterBar } from '@/components/AccountPageWidgets';
import { useToast } from '@/context/ToastContext';

export default function AccountStatementPage() {
  const { showToast } = useToast();
  const [fromDate, setFromDate] = useState('2026-11-21');
  const [toDate, setToDate] = useState('2026-11-28');

  return (
    <div className="p-2.5 lg:p-4 space-y-3">
      <DateFilterBar
        fromDate={fromDate}
        toDate={toDate}
        onFromChange={setFromDate}
        onToChange={setToDate}
        onSubmit={() => showToast('Statement refreshed', 'success')}
        showQuickDays
      />

      <div className="overflow-x-auto rounded border border-gray-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="bg-[#243B47] text-white divide-x divide-white/20">
              <th className="px-3 py-2 text-center font-bold">DATE</th>
              <th className="px-3 py-2 text-center font-bold">Credit</th>
              <th className="px-3 py-2 text-center font-bold">Debit</th>
              <th className="px-3 py-2 text-center font-bold">Balance</th>
              <th className="px-3 py-2 text-center font-bold">Transaction ID</th>
              <th className="px-3 py-2 text-center font-bold">Sports</th>
              <th className="px-3 py-2 text-center font-bold">Remark</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={7} className="px-4 py-4 text-center text-xs font-medium text-gray-600">
                No data available
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
