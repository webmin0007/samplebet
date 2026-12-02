'use client';

import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { ReasonModal } from '@/components/admin/ReasonModal';
import { authedJson } from '@/lib/apiFetch';
import { useToast } from '@/context/ToastContext';

interface AdminDeposit {
  id: string;
  user_id: string;
  amount: number | string;
  method: string;
  provider_option: string;
  utr_or_ref: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  processed_at: string | null;
  profiles?: { username?: string } | { username?: string }[];
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
};

export default function AdminDepositsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<AdminDeposit[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(false);
  const [rejectId, setRejectId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: '25' });
      if (status) params.set('status', status);
      const res = await authedJson<{ deposits: AdminDeposit[]; total: number }>(
        `/api/admin/deposits?${params.toString()}`
      );
      setRows(res.deposits);
      setTotal(res.total);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed to load', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, status, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const approve = async (id: string) => {
    if (!confirm('Approve this deposit and credit the user wallet?')) return;
    try {
      await authedJson(`/api/admin/deposits/${id}/approve`, { method: 'POST' });
      showToast('Deposit approved', 'success');
      load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    }
  };

  const reject = async (reason: string) => {
    if (!rejectId) return;
    try {
      await authedJson(`/api/admin/deposits/${rejectId}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      showToast('Deposit rejected', 'success');
      setRejectId(null);
      load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed', 'error');
    }
  };

  const columns: Column<AdminDeposit>[] = [
    {
      key: 'user',
      header: 'User',
      render: (d) => {
        const p = Array.isArray(d.profiles) ? d.profiles[0] : d.profiles;
        return p?.username || d.user_id.slice(0, 8);
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (d) => `₹${Number(d.amount).toFixed(2)}`,
    },
    { key: 'method', header: 'Method' },
    { key: 'provider_option', header: 'Option' },
    { key: 'utr_or_ref', header: 'UTR / Ref', render: (d) => d.utr_or_ref || '—' },
    {
      key: 'status',
      header: 'Status',
      render: (d) => (
        <span
          className={clsx(
            'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
            STATUS_COLORS[d.status]
          )}
        >
          {d.status}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Requested',
      render: (d) => new Date(d.created_at).toLocaleString(),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (d) =>
        d.status === 'pending' ? (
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
            {d.processed_at ? new Date(d.processed_at).toLocaleDateString() : ''}
          </span>
        ),
    },
  ];

  const totalPages = Math.max(1, Math.ceil(total / 25));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black text-slate-900">Deposits</h1>
        <div className="text-xs text-slate-500">{total} total</div>
      </div>

      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value);
          setPage(1);
        }}
        className="h-9 rounded border border-slate-300 bg-white px-2 text-xs"
      >
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
        <option value="">All</option>
      </select>

      <DataTable<AdminDeposit>
        columns={columns}
        rows={rows}
        rowKey={(d) => d.id}
        empty="No deposits"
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
