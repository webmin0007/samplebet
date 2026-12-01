'use client';

import { useState } from 'react';
import { DateFilterBar, PaginationBar } from '@/components/AccountPageWidgets';
import { useToast } from '@/context/ToastContext';

export default function TurnoverHistoryPage() {
  const { showToast } = useToast();
  const [fromDate, setFromDate] = useState('2026-11-20');
  const [toDate, setToDate] = useState('2026-11-28');
  const [filterVal, setFilterVal] = useState('All');

  return (
    <div className="p-2.5 lg:p-4">
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-sm">
        <div className="bg-[#243B47] px-4 py-2.5 text-sm font-bold text-white">
          Turnover History
        </div>

        <DateFilterBar
          fromDate={fromDate}
          toDate={toDate}
          onFromChange={setFromDate}
          onToChange={setToDate}
          onSubmit={() => showToast('Turnover history refreshed', 'success')}
          showAllSelect
          selectValue={filterVal}
          onSelectChange={setFilterVal}
          selectOptions={['All', 'Sports', 'Casino']}
          buttonMode="submit"
        />

        <div className="overflow-x-auto p-3">
          <table className="w-full min-w-[740px] border-collapse border border-gray-200 text-center text-xs">
            <thead>
              <tr className="bg-white text-gray-900 divide-x divide-gray-200 border-b border-gray-200">
                <th className="px-2.5 py-2 font-bold">event date</th>
                <th className="px-2.5 py-2 font-bold">Event name</th>
                <th className="px-2.5 py-2 font-bold">Transaction Type</th>
                <th className="px-2.5 py-2 font-bold">Market</th>
                <th className="px-2.5 py-2 font-bold">Market Type</th>
                <th className="px-2.5 py-2 font-bold">Amount</th>
                <th className="px-2.5 py-2 font-bold">turnover balance</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={7} className="px-4 py-4 text-center text-xs text-gray-600">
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
