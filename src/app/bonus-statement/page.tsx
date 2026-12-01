'use client';

import { useState } from 'react';
import { DateFilterBar, PaginationBar } from '@/components/AccountPageWidgets';
import { useToast } from '@/context/ToastContext';

export default function BonusStatementPage() {
  const { showToast } = useToast();
  const [fromDate, setFromDate] = useState('2026-11-20');
  const [toDate, setToDate] = useState('2026-11-28');

  return (
    <div className="p-2.5 lg:p-4">
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-sm">
        <div className="bg-[#243B47] px-4 py-2.5 text-sm font-bold text-white">
          Bonus Statement
        </div>

        <DateFilterBar
          fromDate={fromDate}
          toDate={toDate}
          onFromChange={setFromDate}
          onToChange={setToDate}
          onSubmit={() => showToast('Bonus statement refreshed', 'success')}
          buttonMode="submit"
        />

        <div className="overflow-x-auto p-3">
          <table className="w-full min-w-[780px] border-collapse border border-gray-200 text-center text-xs">
            <thead>
              <tr className="bg-white text-gray-900 divide-x divide-gray-200 border-b border-gray-200">
                <th className="px-2.5 py-2 font-bold">Bonus Type</th>
                <th className="px-2.5 py-2 font-bold">Approval Req.</th>
                <th className="px-2.5 py-2 font-bold">Awarded Date</th>
                <th className="px-2.5 py-2 font-bold">Awarded Amt.</th>
                <th className="px-2.5 py-2 font-bold">Turnover</th>
                <th className="px-2.5 py-2 font-bold">Installments</th>
                <th className="px-2.5 py-2 font-bold">Redeemed Amt.</th>
                <th className="px-2.5 py-2 font-bold">Status</th>
                <th className="px-2.5 py-2 font-bold">Last Date</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={9} className="px-4 py-4 text-center text-xs text-gray-600">
                  No records available.
                </td>
              </tr>
            </tbody>
          </table>
          <PaginationBar />
        </div>
      </div>
    </div>
  );
}
