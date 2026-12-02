'use client';

import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { authedJson } from '@/lib/apiFetch';
import { useToast } from '@/context/ToastContext';

interface AdminBet {
  id: string;
  user_id: string;
  match_title: string;
  market_label: string;
  bet_type: 'back' | 'lay';
  odds: number | string;
  stake: number | string;
  potential_profit: number | string;
  liability: number | string;
  status: 'open' | 'won' | 'lost' | 'void' | 'cancelled';
  created_at: string;
  profiles?: { username?: string } | { username?: string }[];
}

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-sky-100 text-sky-700',
  won: 'bg-emerald-100 text-emerald-700',
  lost: 'bg-rose-100 text-rose-700',
  void: 'bg-slate-200 text-slate-700',
  cancelled: 'bg-slate-200 text-slate-700',
};

export default function AdminBetsPage() {
  const { showToast } = useToast();
  const [bets, setBets] = useState<AdminBet[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('open');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const pageSize = 25;

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (status) params.set('status', status);
      const res = await authedJson<{ bets: AdminBet[]; total: number }>(
        `/api/admin/bets?${params.toString()}`
      );
      setBets(res.bets);
      setTotal(res.total);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const settle = async (betId: string, outcome: 'won' | 'lost' | 'void') => {
    if (!confirm(`Mark bet as ${outcome.toUpperCase()}? This cannot be undone.`)) return;
    try {
      await authedJson(`/api/admin/bets/${betId}/settle`, {
        method: 'POST',
        body: JSON.stringify({ outcome }),
      });
      showToast(`Bet settled: ${outcome}`, 'success');
      load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    }
  };

  const columns: Column<AdminBet>[] = [
    {
      key: 'user',
      header: 'User',
      render: (b) => {
        const p = Array.isArray(b.profiles) ? b.profiles[0] : b.profiles;
        return p?.username || b.user_id.slice(0, 8);
      },
    },
    { key: 'match_title', header: 'Match' },
    { key: 'market_label', header: 'Market' },
    {
      key: 'bet_type',
      header: 'Type',
      render: (b) => (
        <span
          className={clsx(
            'rounded px-1.5 py-0.5 text-[10px] font-bold uppercase',
            b.bet_type === 'back' ? 'bg-sky-100 text-sky-700' : 'bg-rose-100 text-rose-700'
          )}
        >
          {b.bet_type}
        </span>
      ),
    },
    { key: 'odds', header: 'Odds', render: (b) => Number(b.odds).toFixed(2) },
    { key: 'stake', header: 'Stake', render: (b) => Number(b.stake).toFixed(2) },
    {
      key: 'liability',
      header: 'Liability',
      render: (b) => Number(b.liability).toFixed(2),
    },
    {
      key: 'status',
      header: 'Status',
      render: (b) => (
        <span
          className={clsx(
            'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
            STATUS_COLORS[b.status]
          )}
        >
          {b.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (b) =>
        b.status === 'open' ? (
          <div className="flex gap-1">
            <button
              onClick={() => settle(b.id, 'won')}
              className="rounded bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-emerald-700"
            >
              Won
            </button>
            <button
              onClick={() => settle(b.id, 'lost')}
              className="rounded bg-rose-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
            >
              Lost
            </button>
            <button
              onClick={() => settle(b.id, 'void')}
              className="rounded bg-slate-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-slate-700"
            >
              Void
            </button>
          </div>
        ) : (
          <span className="text-[10px] text-slate-400">settled</span>
        ),
    },
  ];

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black text-slate-900">Bets</h1>
        <div className="text-xs text-slate-500">{total} total</div>
      </div>

      <div className="flex gap-2">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded border border-slate-300 bg-white px-2 text-xs"
        >
          <option value="">All</option>
          <option value="open">Open</option>
          <option value="won">Won</option>
          <option value="lost">Lost</option>
          <option value="void">Void</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {err && (
        <div className="rounded border border-rose-200 bg-rose-50 p-2 text-xs font-semibold text-rose-700">
          {err}
        </div>
      )}

      <DataTable<AdminBet>
        columns={columns}
        rows={bets}
        rowKey={(b) => b.id}
        empty="No bets"
        loading={loading}
      />

      <div className="flex items-center justify-between">
        <button
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
          className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-semibold disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-xs text-slate-500">
          Page {page} of {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
          className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-semibold disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
