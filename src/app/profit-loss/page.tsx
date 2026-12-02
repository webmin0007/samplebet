'use client';

import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { DateFilterBar, PaginationBar } from '@/components/AccountPageWidgets';
import { authedJson } from '@/lib/apiFetch';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface PnlRow {
  matchTitle: string;
  marketLabel: string;
  type: 'back' | 'lay';
  odds: number;
  stake: number;
  status: string;
  pnl: number;
  settledAt: string;
}

function isoToday() {
  return new Date().toISOString().split('T')[0];
}
function isoNDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

export default function ProfitLossPage() {
  const { isLoggedIn } = useAuth();
  const { showToast } = useToast();
  const [reportType, setReportType] = useState('Main Profit Loss');
  const [fromDate, setFromDate] = useState(isoNDaysAgo(7));
  const [toDate, setToDate] = useState(isoToday());
  const [rows, setRows] = useState<PnlRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    try {
      const res = await authedJson<{ rows: PnlRow[]; total: number }>(
        `/api/user/pnl?from=${fromDate}&to=${toDate}`
      );
      setRows(res.rows);
      setTotal(res.total);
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
    <div className="p-2.5 lg:p-4 space-y-3">
      <div className="rounded border border-gray-200 bg-white p-3 shadow-sm space-y-2.5">
        <select
          value={reportType}
          onChange={(e) => setReportType(e.target.value)}
          className="h-9 w-full rounded-[4px] border border-gray-300 bg-white px-3 text-xs font-medium text-gray-800 focus:border-[#0f2462] focus:outline-none"
        >
          <option value="Main Profit Loss">Main Profit Loss</option>
        </select>

        <DateFilterBar
          fromDate={fromDate}
          toDate={toDate}
          onFromChange={setFromDate}
          onToChange={setToDate}
          onSubmit={load}
          showQuickDays
        />
      </div>

      <div className="overflow-x-auto rounded border border-gray-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-center text-xs">
          <thead>
            <tr className="bg-[#0f2462] text-white">
              <th className="px-2.5 py-2 font-bold">Settled</th>
              <th className="px-2.5 py-2 font-bold">Event</th>
              <th className="px-2.5 py-2 font-bold">Market</th>
              <th className="px-2.5 py-2 font-bold">Type</th>
              <th className="px-2.5 py-2 font-bold">Stake</th>
              <th className="px-2.5 py-2 font-bold">Status</th>
              <th className="px-2.5 py-2 font-bold">P&amp;L</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-4 text-gray-600">
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-4 text-gray-600">
                  No settled bets in this range.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="px-2.5 py-1.5">{new Date(r.settledAt).toLocaleDateString()}</td>
                  <td className="px-2.5 py-1.5 text-left">{r.matchTitle}</td>
                  <td className="px-2.5 py-1.5">{r.marketLabel}</td>
                  <td className="px-2.5 py-1.5 uppercase">{r.type}</td>
                  <td className="px-2.5 py-1.5 text-right">₹{r.stake.toFixed(2)}</td>
                  <td className="px-2.5 py-1.5 uppercase">{r.status}</td>
                  <td
                    className={clsx(
                      'px-2.5 py-1.5 text-right font-bold',
                      r.pnl > 0 ? 'text-emerald-700' : r.pnl < 0 ? 'text-rose-700' : 'text-gray-600'
                    )}
                  >
                    {r.pnl >= 0 ? '+' : ''}₹{r.pnl.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot>
              <tr className="bg-gray-50 font-bold">
                <td colSpan={6} className="px-2.5 py-2 text-right">
                  Net P&amp;L
                </td>
                <td
                  className={clsx(
                    'px-2.5 py-2 text-right',
                    total > 0 ? 'text-emerald-700' : total < 0 ? 'text-rose-700' : 'text-gray-700'
                  )}
                >
                  {total >= 0 ? '+' : ''}₹{total.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <PaginationBar />
    </div>
  );
}
