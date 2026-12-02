'use client';

import { useCallback, useEffect, useState } from 'react';
import { DateFilterBar, PaginationBar } from '@/components/AccountPageWidgets';
import { authedJson } from '@/lib/apiFetch';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface BonusEntry {
  id: string;
  amount: number | string;
  description: string | null;
  reference_id: string | null;
  balance_after: number | string;
  created_at: string;
}

function isoToday() {
  return new Date().toISOString().split('T')[0];
}
function isoNDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

export default function BonusStatementPage() {
  const { isLoggedIn } = useAuth();
  const { showToast } = useToast();
  const [fromDate, setFromDate] = useState(isoNDaysAgo(30));
  const [toDate, setToDate] = useState(isoToday());
  const [rows, setRows] = useState<BonusEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    try {
      const res = await authedJson<{ bonuses: BonusEntry[] }>(
        `/api/user/bonuses?from=${fromDate}&to=${toDate}`
      );
      setRows(res.bonuses);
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
          Bonus Statement
        </div>

        <DateFilterBar
          fromDate={fromDate}
          toDate={toDate}
          onFromChange={setFromDate}
          onToChange={setToDate}
          onSubmit={load}
          buttonMode="submit"
        />

        <div className="overflow-x-auto p-3">
          <table className="w-full min-w-[640px] border-collapse border border-gray-200 text-center text-xs">
            <thead>
              <tr className="bg-white text-gray-900 divide-x divide-gray-200 border-b border-gray-200">
                <th className="px-2.5 py-2 font-bold">Awarded</th>
                <th className="px-2.5 py-2 font-bold">Description</th>
                <th className="px-2.5 py-2 font-bold">Reference</th>
                <th className="px-2.5 py-2 font-bold">Amount</th>
                <th className="px-2.5 py-2 font-bold">Balance after</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-4 text-gray-600">
                    Loading...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-4 text-gray-600">
                    No bonuses in this range.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-t border-gray-100">
                    <td className="px-2.5 py-1.5">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="px-2.5 py-1.5 text-left">{r.description || '—'}</td>
                    <td className="px-2.5 py-1.5">{r.reference_id || '—'}</td>
                    <td className="px-2.5 py-1.5 text-right font-bold text-emerald-700">
                      +₹{Number(r.amount).toFixed(2)}
                    </td>
                    <td className="px-2.5 py-1.5 text-right">
                      ₹{Number(r.balance_after).toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <PaginationBar />
        </div>
      </div>
    </div>
  );
}
