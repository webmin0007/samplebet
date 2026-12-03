'use client';

import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ReasonModal } from '@/components/admin/ReasonModal';

interface Deposit {
  id: string;
  user_id: string;
  amount: number;
  method: string;
  provider_option: string;
  utr_or_ref: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  processed_at: string | null;
  profiles?: { username?: string; email?: string } | { username?: string; email?: string }[];
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
};

function getUsername(d: Deposit): string {
  const p = Array.isArray(d.profiles) ? d.profiles[0] : d.profiles;
  return p?.username || d.user_id.slice(0, 8);
}

export function PanelDepositsView() {
  const { accessToken } = useAuth();
  const { showToast } = useToast();
  const [rows, setRows] = useState<Deposit[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(false);
  const [rejectId, setRejectId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: '25' });
      if (status) params.set('status', status);
      const res = await fetch(`/api/panel/deposits?${params}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (data.success) {
        setRows(data.deposits);
        setTotal(data.total);
      } else {
        showToast(data.message || 'Failed to load', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    } finally {
      setLoading(false);
    }
  }, [accessToken, page, status, showToast]);

  useEffect(() => { load(); }, [load]);

  const approve = async (id: string) => {
    if (!accessToken || !confirm('Approve this deposit and credit the player wallet?')) return;
    try {
      const res = await fetch(`/api/panel/deposits/${id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (data.success) { showToast('Deposit approved', 'success'); load(); }
      else showToast(data.message || 'Failed', 'error');
    } catch { showToast('Network error', 'error'); }
  };

  const reject = async (reason: string) => {
    if (!rejectId || !accessToken) return;
    try {
      const res = await fetch(`/api/panel/deposits/${rejectId}/reject`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (data.success) { showToast('Deposit rejected', 'success'); setRejectId(null); load(); }
      else showToast(data.message || 'Failed', 'error');
    } catch { showToast('Network error', 'error'); }
  };

  const totalPages = Math.max(1, Math.ceil(total / 25));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black text-slate-900">Deposits</h1>
        <div className="text-xs text-slate-500">{total} total</div>
      </div>

      <select
        value={status}
        onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        className="h-9 rounded border border-slate-300 bg-white px-2 text-xs"
      >
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
        <option value="">All</option>
      </select>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50">
            <tr className="text-left text-[10px] font-bold uppercase text-slate-500">
              <th className="px-3 py-2">Player</th>
              <th className="px-3 py-2 text-right">Amount</th>
              <th className="px-3 py-2">Method</th>
              <th className="px-3 py-2">UTR / Ref</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Requested</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-400">Loading...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-400">No deposits found.</td></tr>
            ) : rows.map((d) => (
              <tr key={d.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-3 py-2 font-bold text-slate-900">{getUsername(d)}</td>
                <td className="px-3 py-2 text-right font-bold text-emerald-700">₹{Number(d.amount).toFixed(2)}</td>
                <td className="px-3 py-2 text-slate-700">{d.method} / {d.provider_option}</td>
                <td className="px-3 py-2 font-mono text-[10px] text-slate-600">{d.utr_or_ref || '—'}</td>
                <td className="px-3 py-2">
                  <span className={clsx('rounded-full px-2 py-0.5 text-[10px] font-bold uppercase', STATUS_COLORS[d.status])}>
                    {d.status}
                  </span>
                </td>
                <td className="px-3 py-2 text-slate-500 whitespace-nowrap">
                  {new Date(d.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="px-3 py-2">
                  {d.status === 'pending' ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() => approve(d.id)}
                        className="rounded bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setRejectId(d.id)}
                        className="rounded bg-rose-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400">
                      {d.processed_at ? new Date(d.processed_at).toLocaleDateString('en-IN') : '—'}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <button
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
          className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-semibold disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-xs text-slate-500">Page {page} of {totalPages}</span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
          className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-semibold disabled:opacity-50"
        >
          Next
        </button>
      </div>

      <ReasonModal
        title="Reject deposit"
        open={rejectId !== null}
        onConfirm={reject}
        onClose={() => setRejectId(null)}
        confirmLabel="Reject"
        placeholder="Reason for rejection"
        requireReason
      />
    </div>
  );
}
