'use client';

import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ReasonModal } from '@/components/admin/ReasonModal';

interface WithdrawalRequest {
  id: string;
  user_id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  processed_at: string | null;
  profiles?: { username?: string } | { username?: string }[];
  withdrawal_accounts?: {
    method: string;
    provider_option: string;
    account_number: string | null;
    holder_name: string | null;
    bank_name: string | null;
  } | null;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
};

function getUsername(d: WithdrawalRequest): string {
  const p = Array.isArray(d.profiles) ? d.profiles[0] : d.profiles;
  return (p as { username?: string } | undefined)?.username || d.user_id.slice(0, 8);
}

export function PanelWithdrawalsView() {
  const { accessToken } = useAuth();
  const { showToast } = useToast();
  const [rows, setRows] = useState<WithdrawalRequest[]>([]);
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
      const res = await fetch(`/api/panel/withdrawals?${params}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (data.success) {
        setRows(data.withdrawals);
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
    if (!accessToken || !confirm('Approve this withdrawal and debit the player wallet?')) return;
    try {
      const res = await fetch(`/api/panel/withdrawals/${id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (data.success) { showToast('Withdrawal approved', 'success'); load(); }
      else showToast(data.message || 'Failed', 'error');
    } catch { showToast('Network error', 'error'); }
  };

  const reject = async (reason: string) => {
    if (!rejectId || !accessToken) return;
    try {
      const res = await fetch(`/api/panel/withdrawals/${rejectId}/reject`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (data.success) { showToast('Withdrawal rejected', 'success'); setRejectId(null); load(); }
      else showToast(data.message || 'Failed', 'error');
    } catch { showToast('Network error', 'error'); }
  };

  const totalPages = Math.max(1, Math.ceil(total / 25));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black text-slate-900">Withdrawals</h1>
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
              <th className="px-3 py-2">Account</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Requested</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-slate-400">Loading...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-slate-400">No withdrawals found.</td></tr>
            ) : rows.map((d) => {
              const acct = d.withdrawal_accounts;
              return (
                <tr key={d.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-bold text-slate-900">{getUsername(d)}</td>
                  <td className="px-3 py-2 text-right font-bold text-rose-700">₹{Number(d.amount).toFixed(2)}</td>
                  <td className="px-3 py-2 text-slate-700">
                    {acct ? (
                      <div>
                        <div className="font-semibold">{acct.method} / {acct.provider_option}</div>
                        {acct.holder_name && <div className="text-[10px] text-slate-500">{acct.holder_name}</div>}
                        {acct.bank_name && <div className="text-[10px] text-slate-500">{acct.bank_name}</div>}
                        {acct.account_number && (
                          <div className="font-mono text-[10px] text-slate-500">{acct.account_number}</div>
                        )}
                      </div>
                    ) : '—'}
                  </td>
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
              );
            })}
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
        title="Reject withdrawal"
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
