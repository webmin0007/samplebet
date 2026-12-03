'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface Bet {
  id: string;
  user_id: string;
  username?: string;
  match_title: string;
  market_label: string;
  selection_name: string;
  bet_type: 'back' | 'lay';
  odds: number;
  stake: number;
  potential_profit: number;
  liability: number;
  status: 'open' | 'won' | 'lost' | 'void' | 'cancelled';
  created_at: string;
  settled_at: string | null;
}

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

const STATUS_FILTER = ['all', 'open', 'won', 'lost', 'void', 'cancelled'] as const;

export default function MasterBetsPage() {
  const { accessToken } = useAuth();
  const [bets, setBets] = useState<Bet[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<typeof STATUS_FILTER[number]>('all');

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    const qs = status === 'all' ? '' : `?status=${status}`;
    const res = await fetch(`/api/panel/downline/bets${qs}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();
    if (data.success) setBets(data.bets || []);
    setLoading(false);
  }, [accessToken, status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-black text-slate-900">Downline Bets</h1>
        <p className="text-xs text-slate-500">All bets placed by your downline</p>
      </div>

      <div className="flex gap-1">
        {STATUS_FILTER.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={`rounded px-3 py-1.5 text-xs font-bold uppercase ${
              status === s
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Date</th>
              <th className="px-3 py-2 text-left font-semibold">User</th>
              <th className="px-3 py-2 text-left font-semibold">Match</th>
              <th className="px-3 py-2 text-left font-semibold">Market / Selection</th>
              <th className="px-3 py-2 text-right font-semibold">Odds</th>
              <th className="px-3 py-2 text-right font-semibold">Stake</th>
              <th className="px-3 py-2 text-right font-semibold">Liability</th>
              <th className="px-3 py-2 text-left font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-3 py-6 text-center text-slate-400">
                  Loading bets...
                </td>
              </tr>
            ) : bets.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-6 text-center text-slate-400">
                  No bets found.
                </td>
              </tr>
            ) : (
              bets.map((b) => (
                <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="whitespace-nowrap px-3 py-2 text-slate-500">
                    {new Date(b.created_at).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-3 py-2 font-semibold text-slate-800">{b.username || '—'}</td>
                  <td className="px-3 py-2 text-slate-700">{b.match_title}</td>
                  <td className="px-3 py-2 text-slate-600">
                    <div>
                      <span
                        className={
                          b.bet_type === 'back'
                            ? 'inline-block rounded bg-sky-100 px-1.5 py-0.5 text-[9px] font-bold text-sky-700'
                            : 'inline-block rounded bg-pink-100 px-1.5 py-0.5 text-[9px] font-bold text-pink-700'
                        }
                      >
                        {b.bet_type.toUpperCase()}
                      </span>{' '}
                      {b.selection_name}
                    </div>
                    <div className="text-[10px] text-slate-400">{b.market_label}</div>
                  </td>
                  <td className="px-3 py-2 text-right font-bold">{Number(b.odds).toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">{formatInr(b.stake)}</td>
                  <td className="px-3 py-2 text-right text-rose-700">{formatInr(b.liability)}</td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        b.status === 'won'
                          ? 'inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700'
                          : b.status === 'lost'
                          ? 'inline-block rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700'
                          : b.status === 'void' || b.status === 'cancelled'
                          ? 'inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600'
                          : 'inline-block rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700'
                      }
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
