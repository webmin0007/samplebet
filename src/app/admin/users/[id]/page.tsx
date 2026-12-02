'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { authedJson } from '@/lib/apiFetch';
import { useToast } from '@/context/ToastContext';

interface UserDetail {
  profile: {
    id: string;
    username: string;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    role: string;
    status: string;
    created_at: string;
  };
  wallet: {
    balance: number | string;
    exposure: number | string;
    bonus_balance: number | string;
    currency: string;
  } | null;
  recentBets: Array<{
    id: string;
    match_title: string;
    market_label: string;
    bet_type: string;
    odds: number | string;
    stake: number | string;
    status: string;
    created_at: string;
  }>;
  recentTransactions: Array<{
    id: string;
    amount: number | string;
    type: string;
    description: string | null;
    balance_after: number | string;
    created_at: string;
  }>;
}

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [data, setData] = useState<UserDetail | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await authedJson<UserDetail>(`/api/admin/users/${params.id}`);
      setData(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed');
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (status: string) => {
    try {
      await authedJson(`/api/admin/users/${params.id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      showToast(`User status set to ${status}`, 'success');
      load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    }
  };

  const adjustBalance = async () => {
    const amount = Number(delta);
    if (!Number.isFinite(amount) || amount === 0) {
      showToast('Enter a non-zero amount', 'error');
      return;
    }
    try {
      await authedJson(`/api/admin/users/${params.id}/adjust-balance`, {
        method: 'POST',
        body: JSON.stringify({ delta: amount, reason }),
      });
      showToast(`Balance adjusted by ${amount}`, 'success');
      setDelta('');
      setReason('');
      load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    }
  };

  if (err)
    return (
      <div className="rounded border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{err}</div>
    );
  if (!data) return <div className="text-xs text-slate-500">Loading...</div>;

  const p = data.profile;
  const w = data.wallet;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <button
          onClick={() => router.back()}
          className="flex h-8 w-8 items-center justify-center rounded bg-white hover:bg-slate-100"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h1 className="text-xl font-black text-slate-900">{p.username}</h1>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase">
          {p.role}
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase">
          {p.status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-bold text-slate-900">Profile</h2>
          <dl className="grid grid-cols-2 gap-y-2 text-xs">
            <dt className="font-semibold text-slate-500">User ID</dt>
            <dd className="text-slate-800">{p.id}</dd>
            <dt className="font-semibold text-slate-500">Full name</dt>
            <dd className="text-slate-800">{p.full_name || '—'}</dd>
            <dt className="font-semibold text-slate-500">Email</dt>
            <dd className="text-slate-800">{p.email || '—'}</dd>
            <dt className="font-semibold text-slate-500">Phone</dt>
            <dd className="text-slate-800">{p.phone || '—'}</dd>
            <dt className="font-semibold text-slate-500">Joined</dt>
            <dd className="text-slate-800">{new Date(p.created_at).toLocaleString()}</dd>
          </dl>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setStatus('active')}
              disabled={p.status === 'active'}
              className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
            >
              Activate
            </button>
            <button
              onClick={() => setStatus('suspended')}
              disabled={p.status === 'suspended'}
              className="rounded bg-amber-500 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
            >
              Suspend
            </button>
            <button
              onClick={() => setStatus('blocked')}
              disabled={p.status === 'blocked'}
              className="rounded bg-rose-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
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
              <dd className="text-slate-800">
                {w.currency} {Number(w.balance).toFixed(2)}
              </dd>
              <dt className="font-semibold text-slate-500">Exposure</dt>
              <dd className="text-slate-800">
                {w.currency} {Number(w.exposure).toFixed(2)}
              </dd>
              <dt className="font-semibold text-slate-500">Bonus</dt>
              <dd className="text-slate-800">
                {w.currency} {Number(w.bonus_balance).toFixed(2)}
              </dd>
            </dl>
          ) : (
            <p className="text-xs text-slate-500">No wallet provisioned.</p>
          )}

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
            <p className="text-[11px] font-bold uppercase text-slate-500">Manual adjustment</p>
            <input
              type="number"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              placeholder="Amount (negative to debit)"
              className="h-9 w-full rounded border border-slate-300 px-3 text-xs"
            />
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason (required for audit)"
              className="h-9 w-full rounded border border-slate-300 px-3 text-xs"
            />
            <button
              onClick={adjustBalance}
              className="w-full rounded bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-700"
            >
              Apply adjustment
            </button>
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Recent bets</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead>
              <tr className="text-left text-[10px] font-bold uppercase text-slate-500">
                <th className="px-2 py-1.5">Match</th>
                <th className="px-2 py-1.5">Market</th>
                <th className="px-2 py-1.5">Type</th>
                <th className="px-2 py-1.5 text-right">Odds</th>
                <th className="px-2 py-1.5 text-right">Stake</th>
                <th className="px-2 py-1.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentBets.map((b) => (
                <tr key={b.id} className="border-t border-slate-100">
                  <td className="px-2 py-1.5">
                    <Link href={`/admin/bets?userId=${p.id}`} className="text-sky-700 hover:underline">
                      {b.match_title}
                    </Link>
                  </td>
                  <td className="px-2 py-1.5">{b.market_label}</td>
                  <td className="px-2 py-1.5 uppercase">{b.bet_type}</td>
                  <td className="px-2 py-1.5 text-right">{Number(b.odds).toFixed(2)}</td>
                  <td className="px-2 py-1.5 text-right">{Number(b.stake).toFixed(2)}</td>
                  <td className="px-2 py-1.5 uppercase">{b.status}</td>
                </tr>
              ))}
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
                <th className="px-2 py-1.5">When</th>
                <th className="px-2 py-1.5">Type</th>
                <th className="px-2 py-1.5">Description</th>
                <th className="px-2 py-1.5 text-right">Amount</th>
                <th className="px-2 py-1.5 text-right">Balance after</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.map((t) => (
                <tr key={t.id} className="border-t border-slate-100">
                  <td className="px-2 py-1.5">{new Date(t.created_at).toLocaleString()}</td>
                  <td className="px-2 py-1.5 uppercase">{t.type}</td>
                  <td className="px-2 py-1.5">{t.description || '—'}</td>
                  <td className="px-2 py-1.5 text-right">{Number(t.amount).toFixed(2)}</td>
                  <td className="px-2 py-1.5 text-right">{Number(t.balance_after).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
