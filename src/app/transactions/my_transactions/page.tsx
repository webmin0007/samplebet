'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { DateFilterBar, PaginationBar } from '@/components/AccountPageWidgets';
import { authedJson } from '@/lib/apiFetch';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface DepositRequest {
  id: string;
  amount: number | string;
  method: string;
  provider_option: string;
  utr_or_ref: string | null;
  status: string;
  created_at: string;
}

interface WithdrawalRequest {
  id: string;
  amount: number | string;
  status: string;
  created_at: string;
}

type Row = {
  id: string;
  date: string;
  kind: 'Deposit' | 'Withdraw';
  method: string;
  amount: number;
  status: string;
  ref: string;
};

function isoToday() {
  return new Date().toISOString().split('T')[0];
}
function isoNDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

export default function MyTransactionsPage() {
  const { isLoggedIn } = useAuth();
  const { showToast } = useToast();
  const [fromDate, setFromDate] = useState(isoNDaysAgo(30));
  const [toDate, setToDate] = useState(isoToday());
  const [filterType, setFilterType] = useState('All');
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    try {
      const res = await authedJson<{
        depositRequests: DepositRequest[];
        withdrawalRequests: WithdrawalRequest[];
      }>('/api/transactions');
      setDeposits(res.depositRequests || []);
      setWithdrawals(res.withdrawalRequests || []);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const rows = useMemo<Row[]>(() => {
    const deps: Row[] = deposits.map((d) => ({
      id: d.id,
      date: d.created_at,
      kind: 'Deposit',
      method: d.method,
      amount: Number(d.amount),
      status: d.status,
      ref: d.utr_or_ref || '—',
    }));
    const wds: Row[] = withdrawals.map((w) => ({
      id: w.id,
      date: w.created_at,
      kind: 'Withdraw',
      method: 'Bank / Crypto',
      amount: Number(w.amount),
      status: w.status,
      ref: '—',
    }));
    const all = [...deps, ...wds].filter((r) => {
      if (filterType !== 'All' && r.kind !== filterType) return false;
      const d = r.date.slice(0, 10);
      return d >= fromDate && d <= toDate;
    });
    return all.sort((a, b) => (a.date > b.date ? -1 : 1));
  }, [deposits, withdrawals, filterType, fromDate, toDate]);

  return (
    <div className="p-2.5 lg:p-4 space-y-3">
      <DateFilterBar
        fromDate={fromDate}
        toDate={toDate}
        onFromChange={setFromDate}
        onToChange={setToDate}
        onSubmit={load}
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

        <div className="overflow-x-auto p-3">
          <table className="w-full min-w-[640px] text-center text-xs">
            <thead>
              <tr className="bg-[#0f2462] text-white">
                <th className="px-2.5 py-2 font-bold">Date</th>
                <th className="px-2.5 py-2 font-bold">Type</th>
                <th className="px-2.5 py-2 font-bold">Method</th>
                <th className="px-2.5 py-2 font-bold">Reference</th>
                <th className="px-2.5 py-2 font-bold">Amount</th>
                <th className="px-2.5 py-2 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-4 text-gray-600">
                    Loading...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-4 text-gray-600">
                    No records in this range.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={`${r.kind}-${r.id}`} className="border-t border-gray-100">
                    <td className="px-2.5 py-1.5">{new Date(r.date).toLocaleDateString()}</td>
                    <td className="px-2.5 py-1.5 uppercase">{r.kind}</td>
                    <td className="px-2.5 py-1.5">{r.method}</td>
                    <td className="px-2.5 py-1.5">{r.ref}</td>
                    <td className="px-2.5 py-1.5 text-right">₹{r.amount.toFixed(2)}</td>
                    <td
                      className={clsx(
                        'px-2.5 py-1.5 uppercase font-semibold',
                        r.status === 'approved'
                          ? 'text-emerald-700'
                          : r.status === 'rejected'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                      )}
                    >
                      {r.status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PaginationBar />
    </div>
  );
}
