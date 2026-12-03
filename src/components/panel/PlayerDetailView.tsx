'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface PlayerDetail {
  profile: {
    id: string;
    username: string;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    role: string;
    status: string;
    created_at: string;
    credit_balance?: number;
    commission_pct?: number;
  };
  wallet: {
    balance: number;
    exposure: number;
    bonus_balance: number;
    currency: string;
  } | null;
  recentBets: Array<{
    id: string;
    match_title: string;
    market_label: string;
    bet_type: string;
    odds: number;
    stake: number;
    status: string;
    created_at: string;
  }>;
  recentTransactions: Array<{
    id: string;
    amount: number;
    type: string;
    description: string | null;
    balance_after: number;
    created_at: string;
  }>;
}

function fmt(n: number) {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)}`;
}

interface Props {
  userId: string;
  backHref: string;
}

export function PlayerDetailView({ userId, backHref }: Props) {
  const router = useRouter();
  const { accessToken } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<PlayerDetail | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [settingStatus, setSettingStatus] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken) return;
    try {
      const res = await fetch(`/api/panel/users/${userId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = await res.json();
      if (json.success) setData(json);
      else setErr(json.message || 'Failed to load');
    } catch {
      setErr('Network error');
    }
  }, [accessToken, userId]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (status: string) => {
    if (!accessToken) return;
    setSettingStatus(true);
    try {
      const res = await fetch(`/api/panel/users/${userId}/status`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(`Status set to ${status}`, 'success');
        load();
      } else {
        showToast(json.message || 'Failed', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    } finally {
      setSettingStatus(false);
    }
  };

  if (err) return <div className="rounded border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{err}</div>;
  if (!data) return <div className="text-xs text-slate-500">Loading...</div>;

  const p = data.profile;
  const w = data.wallet;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <button
          onClick={() => router.push(backHref)}
          className="flex h-8 w-8 items-center justify-center rounded bg-white hover:bg-slate-100"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h1 className="text-xl font-black text-slate-900">{p.username}</h1>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase">{p.role}</span>
        <span
          className={
            p.status === 'active'
              ? 'rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700'
              : p.status === 'suspended'
              ? 'rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700'
              : 'rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700'
          }
        >
          {p.status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-bold text-slate-900">Profile</h2>
          <dl className="grid grid-cols-2 gap-y-2 text-xs">
            <dt className="font-semibold text-slate-500">Full name</dt>
            <dd className="text-slate-800">{p.full_name || '—'}</dd>
            <dt className="font-semibold text-slate-500">Email</dt>
            <dd className="text-slate-800">{p.email || '—'}</dd>
            <dt className="font-semibold text-slate-500">Phone</dt>
            <dd className="text-slate-800">{p.phone || '—'}</dd>
            {p.commission_pct !== undefined && (
              <>
                <dt className="font-semibold text-slate-500">Commission</dt>
                <dd className="text-slate-800">{p.commission_pct}%</dd>
              </>
            )}
            <dt className="font-semibold text-slate-500">Joined</dt>
            <dd className="text-slate-800">{new Date(p.created_at).toLocaleDateString('en-IN')}</dd>
          </dl>
          <div className="mt-4 flex gap-2">
            <button
              disabled={p.status === 'active' || settingStatus}
              onClick={() => setStatus('active')}
              className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40 hover:bg-emerald-700"
            >
              Activate
            </button>
            <button
              disabled={p.status === 'suspended' || settingStatus}
              onClick={() => setStatus('suspended')}
              className="rounded bg-amber-500 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40 hover:bg-amber-600"
            >
              Suspend
            </button>
            <button
              disabled={p.status === 'blocked' || settingStatus}
              onClick={() => setStatus('blocked')}
              className="rounded bg-rose-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40 hover:bg-rose-700"
            >
              Block
            </button>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-bold text-slate-900">Wallet</h2>
          {w ? (
            <dl className="grid grid-cols-2 gap-y-2 text-xs">
              <dt className="font-semibold text-slate-500">Balance</dt>
              <dd className="font-bold text-emerald-700">{fmt(Number(w.balance))}</dd>
              <dt className="font-semibold text-slate-500">Exposure</dt>
              <dd className="font-bold text-rose-700">{fmt(Number(w.exposure))}</dd>
              <dt className="font-semibold text-slate-500">Bonus</dt>
              <dd className="text-slate-800">{fmt(Number(w.bonus_balance))}</dd>
            </dl>
          ) : (
            <p className="text-xs text-slate-500">No wallet provisioned.</p>
          )}
          {p.credit_balance !== undefined && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <dl className="grid grid-cols-2 gap-y-1 text-xs">
                <dt className="font-semibold text-slate-500">Credit Balance</dt>
                <dd className="font-bold text-amber-700">{fmt(Number(p.credit_balance))}</dd>
              </dl>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Recent bets</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead>
              <tr className="text-left text-[10px] font-bold uppercase text-slate-500">
                <th className="px-2 py-1.5">Date</th>
                <th className="px-2 py-1.5">Match</th>
                <th className="px-2 py-1.5">Market</th>
                <th className="px-2 py-1.5">Type</th>
                <th className="px-2 py-1.5 text-right">Odds</th>
                <th className="px-2 py-1.5 text-right">Stake</th>
                <th className="px-2 py-1.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentBets.length === 0 ? (
                <tr><td colSpan={7} className="px-2 py-4 text-center text-slate-400">No bets yet.</td></tr>
              ) : (
                data.recentBets.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="px-2 py-1.5 whitespace-nowrap text-slate-500">
                      {new Date(b.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-2 py-1.5">{b.match_title}</td>
                    <td className="px-2 py-1.5">{b.market_label}</td>
                    <td className="px-2 py-1.5 uppercase">{b.bet_type}</td>
                    <td className="px-2 py-1.5 text-right">{Number(b.odds).toFixed(2)}</td>
                    <td className="px-2 py-1.5 text-right">{fmt(Number(b.stake))}</td>
                    <td className="px-2 py-1.5">
                      <span className={
                        b.status === 'won' ? 'text-emerald-700 font-bold' :
                        b.status === 'lost' ? 'text-rose-700 font-bold' :
                        b.status === 'open' ? 'text-amber-700 font-bold' :
                        'text-slate-500'
                      }>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Recent transactions</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead>
              <tr className="text-left text-[10px] font-bold uppercase text-slate-500">
                <th className="px-2 py-1.5">Date</th>
                <th className="px-2 py-1.5">Type</th>
                <th className="px-2 py-1.5">Description</th>
                <th className="px-2 py-1.5 text-right">Amount</th>
                <th className="px-2 py-1.5 text-right">Balance after</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.length === 0 ? (
                <tr><td colSpan={5} className="px-2 py-4 text-center text-slate-400">No transactions yet.</td></tr>
              ) : (
                data.recentTransactions.map((t) => (
                  <tr key={t.id} className="border-t border-slate-100">
                    <td className="px-2 py-1.5 whitespace-nowrap text-slate-500">
                      {new Date(t.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-2 py-1.5 uppercase font-semibold text-slate-700">{t.type}</td>
                    <td className="px-2 py-1.5 text-slate-600">{t.description || '—'}</td>
                    <td className="px-2 py-1.5 text-right font-bold">
                      {Number(t.amount) >= 0 ? (
                        <span className="text-emerald-700">+{fmt(Number(t.amount))}</span>
                      ) : (
                        <span className="text-rose-700">{fmt(Number(t.amount))}</span>
                      )}
                    </td>
                    <td className="px-2 py-1.5 text-right">{fmt(Number(t.balance_after))}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
