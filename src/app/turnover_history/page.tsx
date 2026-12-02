'use client';

import { useCallback, useEffect, useState } from 'react';
import { DateFilterBar, PaginationBar } from '@/components/AccountPageWidgets';
import { authedJson } from '@/lib/apiFetch';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface TurnoverRow {
  id: string;
  matchTitle: string;
  marketLabel: string;
  type: 'back' | 'lay';
  amount: number;
  status: string;
  createdAt: string;
}

function isoToday() {
  return new Date().toISOString().split('T')[0];
}
function isoNDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

export default function TurnoverHistoryPage() {
  const { isLoggedIn } = useAuth();
  const { showToast } = useToast();
  const [fromDate, setFromDate] = useState(isoNDaysAgo(7));
  const [toDate, setToDate] = useState(isoToday());
  const [filterVal, setFilterVal] = useState('All');
  const [rows, setRows] = useState<TurnoverRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    try {
      const res = await authedJson<{ rows: TurnoverRow[]; totalTurnover: number }>(
        `/api/user/turnover?from=${fromDate}&to=${toDate}`
      );
      setRows(res.rows);
      setTotal(res.totalTurnover);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, isLoggedIn, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="p-2.5 lg:p-4">
      <div className="overflow-hidden rounded border border-gray-200 bg-white shadow-sm">
        <div className="bg-[#0f2462] px-4 py-2.5 text-sm font-bold text-white uppercase">
          Turnover History
        </div>

        <DateFilterBar
          fromDate={fromDate}
          toDate={toDate}
          onFromChange={setFromDate}
          onToChange={setToDate}
          onSubmit={load}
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
                <th className="px-2.5 py-2 font-bold">Date</th>
                <th className="px-2.5 py-2 font-bold">Event</th>
                <th className="px-2.5 py-2 font-bold">Market</th>
                <th className="px-2.5 py-2 font-bold">Type</th>
                <th className="px-2.5 py-2 font-bold">Stake</th>
                <th className="px-2.5 py-2 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-4 text-xs text-gray-600">
                    Loading...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-4 text-xs text-gray-600">
                    No records available.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-b border-gray-100 divide-x divide-gray-200">
                    <td className="px-2.5 py-1.5">{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="px-2.5 py-1.5 text-left">{r.matchTitle}</td>
                    <td className="px-2.5 py-1.5">{r.marketLabel}</td>
                    <td className="px-2.5 py-1.5 uppercase">{r.type}</td>
                    <td className="px-2.5 py-1.5 text-right">₹{r.amount.toFixed(2)}</td>
                    <td className="px-2.5 py-1.5 uppercase">{r.status}</td>
                  </tr>
                ))
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr className="bg-gray-50 font-bold">
                  <td colSpan={4} className="px-2.5 py-2 text-right">
                    Total turnover
                  </td>
                  <td className="px-2.5 py-2 text-right">₹{total.toFixed(2)}</td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
          <PaginationBar />
        </div>
      </div>
    </div>
  );
}
