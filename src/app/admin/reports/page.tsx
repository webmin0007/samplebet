'use client';

import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { authedJson } from '@/lib/apiFetch';

type Tab = 'pnl' | 'turnover' | 'exposure';

interface PnlRow {
  date: string;
  betDebit: number;
  betCredit: number;
  deposit: number;
  withdrawal: number;
  rollback: number;
  ggr: number;
}

interface TurnoverRow {
  userId: string;
  username: string | null;
  betCount: number;
  turnover: number;
}

interface ExposureRow {
  userId: string;
  username: string | null;
  balance: number;
  exposure: number;
  bonusBalance: number;
}

export default function AdminReportsPage() {
  const [tab, setTab] = useState<Tab>('pnl');
  const [days, setDays] = useState(7);
  const [pnl, setPnl] = useState<PnlRow[]>([]);
  const [pnlTotals, setPnlTotals] = useState<PnlRow | null>(null);
  const [turnover, setTurnover] = useState<TurnoverRow[]>([]);
  const [exposure, setExposure] = useState<ExposureRow[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(null);
    try {
      if (tab === 'pnl') {
        const res = await authedJson<{ rows: PnlRow[]; totals: PnlRow }>(
          `/api/admin/reports/pnl?days=${days}`
        );
        setPnl(res.rows);
        setPnlTotals(res.totals);
      } else if (tab === 'turnover') {
        const res = await authedJson<{ rows: TurnoverRow[] }>(
          `/api/admin/reports/turnover?days=${days}`
        );
        setTurnover(res.rows);
      } else {
        const res = await authedJson<{ rows: ExposureRow[] }>(`/api/admin/reports/exposure`);
        setExposure(res.rows);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load');
    }
  }, [tab, days]);

  useEffect(() => {
    load();
  }, [load]);

  const money = (n: number) =>
    `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)}`;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-black text-slate-900">Reports</h1>

      <div className="flex items-center gap-2 border-b border-slate-200">
        {(['pnl', 'turnover', 'exposure'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={clsx(
              'border-b-2 px-3 py-2 text-xs font-bold uppercase',
              tab === t
                ? 'border-amber-500 text-amber-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            )}
          >
            {t === 'pnl' ? 'Daily P&L' : t === 'turnover' ? 'User turnover' : 'Open exposure'}
          </button>
        ))}

        {tab !== 'exposure' && (
          <div className="ml-auto flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">Days</label>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
            >
              <option value={1}>1</option>
              <option value={7}>7</option>
              <option value={30}>30</option>
              <option value={90}>90</option>
            </select>
          </div>
        )}
      </div>

      {err && (
        <div className="rounded border border-rose-200 bg-rose-50 p-2 text-xs font-semibold text-rose-700">
          {err}
        </div>
      )}

      {tab === 'pnl' && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50">
              <tr className="text-left text-[10px] font-bold uppercase text-slate-500">
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2 text-right">Stakes (debit)</th>
                <th className="px-3 py-2 text-right">Payouts (credit)</th>
                <th className="px-3 py-2 text-right">Rollback</th>
                <th className="px-3 py-2 text-right">Deposits</th>
                <th className="px-3 py-2 text-right">Withdrawals</th>
                <th className="px-3 py-2 text-right">GGR</th>
              </tr>
            </thead>
            <tbody>
              {pnl.map((r) => (
                <tr key={r.date} className="border-t border-slate-100">
                  <td className="px-3 py-1.5">{r.date}</td>
                  <td className="px-3 py-1.5 text-right">{money(r.betDebit)}</td>
                  <td className="px-3 py-1.5 text-right">{money(r.betCredit)}</td>
                  <td className="px-3 py-1.5 text-right">{money(r.rollback)}</td>
                  <td className="px-3 py-1.5 text-right">{money(r.deposit)}</td>
                  <td className="px-3 py-1.5 text-right">{money(r.withdrawal)}</td>
                  <td
                    className={clsx(
                      'px-3 py-1.5 text-right font-bold',
                      r.ggr >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    )}
                  >
                    {money(r.ggr)}
                  </td>
                </tr>
              ))}
              {pnlTotals && (
                <tr className="border-t border-slate-200 bg-slate-50 font-bold">
                  <td className="px-3 py-2">Totals</td>
                  <td className="px-3 py-2 text-right">{money(pnlTotals.betDebit)}</td>
                  <td className="px-3 py-2 text-right">{money(pnlTotals.betCredit)}</td>
                  <td className="px-3 py-2 text-right">{money(pnlTotals.rollback)}</td>
                  <td className="px-3 py-2 text-right">{money(pnlTotals.deposit)}</td>
                  <td className="px-3 py-2 text-right">{money(pnlTotals.withdrawal)}</td>
                  <td
                    className={clsx(
                      'px-3 py-2 text-right',
                      pnlTotals.ggr >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    )}
                  >
                    {money(pnlTotals.ggr)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'turnover' && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50">
              <tr className="text-left text-[10px] font-bold uppercase text-slate-500">
                <th className="px-3 py-2">User</th>
                <th className="px-3 py-2 text-right">Bets</th>
                <th className="px-3 py-2 text-right">Turnover</th>
              </tr>
            </thead>
            <tbody>
              {turnover.map((r) => (
                <tr key={r.userId} className="border-t border-slate-100">
                  <td className="px-3 py-1.5">{r.username || r.userId.slice(0, 8)}</td>
                  <td className="px-3 py-1.5 text-right">{r.betCount}</td>
                  <td className="px-3 py-1.5 text-right font-bold">{money(r.turnover)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'exposure' && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50">
              <tr className="text-left text-[10px] font-bold uppercase text-slate-500">
                <th className="px-3 py-2">User</th>
                <th className="px-3 py-2 text-right">Balance</th>
                <th className="px-3 py-2 text-right">Exposure</th>
                <th className="px-3 py-2 text-right">Bonus</th>
              </tr>
            </thead>
            <tbody>
              {exposure.map((r) => (
                <tr key={r.userId} className="border-t border-slate-100">
                  <td className="px-3 py-1.5">{r.username || r.userId.slice(0, 8)}</td>
                  <td className="px-3 py-1.5 text-right">{money(r.balance)}</td>
                  <td className="px-3 py-1.5 text-right font-bold text-amber-700">
                    {money(r.exposure)}
                  </td>
                  <td className="px-3 py-1.5 text-right">{money(r.bonusBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
