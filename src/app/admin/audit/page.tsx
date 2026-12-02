'use client';

import { useCallback, useEffect, useState } from 'react';
import { authedJson } from '@/lib/apiFetch';

interface AuditEntry {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor?: { username?: string } | { username?: string }[];
}

export default function AdminAuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: '50' });
      if (action) params.set('action', action);
      const res = await authedJson<{ entries: AuditEntry[]; total: number }>(
        `/api/admin/audit?${params.toString()}`
      );
      setEntries(res.entries);
      setTotal(res.total);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed');
    }
  }, [page, action]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / 50));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-black text-slate-900">Audit Log</h1>

      <select
        value={action}
        onChange={(e) => {
          setAction(e.target.value);
          setPage(1);
        }}
        className="h-9 rounded border border-slate-300 bg-white px-2 text-xs"
      >
        <option value="">All actions</option>
        <option value="settle_bet">Settle bet</option>
        <option value="approve_deposit">Approve deposit</option>
        <option value="reject_deposit">Reject deposit</option>
        <option value="approve_withdrawal">Approve withdrawal</option>
        <option value="reject_withdrawal">Reject withdrawal</option>
        <option value="admin_adjust_balance">Adjust balance</option>
        <option value="admin_set_user_status">Set user status</option>
      </select>

      {err && (
        <div className="rounded border border-rose-200 bg-rose-50 p-2 text-xs font-semibold text-rose-700">
          {err}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50">
            <tr className="text-left text-[10px] font-bold uppercase text-slate-500">
              <th className="px-3 py-2">When</th>
              <th className="px-3 py-2">Actor</th>
              <th className="px-3 py-2">Action</th>
              <th className="px-3 py-2">Target</th>
              <th className="px-3 py-2">Metadata</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => {
              const actor = Array.isArray(e.actor) ? e.actor[0] : e.actor;
              return (
                <tr key={e.id} className="border-t border-slate-100 align-top">
                  <td className="px-3 py-2 whitespace-nowrap">
                    {new Date(e.created_at).toLocaleString()}
                  </td>
                  <td className="px-3 py-2">{actor?.username || '—'}</td>
                  <td className="px-3 py-2 font-semibold">{e.action}</td>
                  <td className="px-3 py-2">
                    {e.target_type}
                    {e.target_id ? ` · ${e.target_id.slice(0, 8)}` : ''}
                  </td>
                  <td className="px-3 py-2">
                    <pre className="max-w-md overflow-x-auto whitespace-pre-wrap break-all text-[10px] text-slate-600">
                      {JSON.stringify(e.metadata, null, 2)}
                    </pre>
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
