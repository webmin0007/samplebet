'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { authedJson } from '@/lib/apiFetch';

interface AdminUserRow {
  id: string;
  username: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: 'user' | 'agent' | 'admin';
  status: 'active' | 'suspended' | 'blocked';
  created_at: string;
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  suspended: 'bg-amber-100 text-amber-700',
  blocked: 'bg-rose-100 text-rose-700',
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const pageSize = 25;

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (q) params.set('q', q);
      if (status) params.set('status', status);
      if (role) params.set('role', role);
      const res = await authedJson<{ users: AdminUserRow[]; total: number }>(
        `/api/admin/users?${params.toString()}`
      );
      setUsers(res.users);
      setTotal(res.total);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }, [page, q, status, role]);

  useEffect(() => {
    load();
  }, [load]);

  const columns: Column<AdminUserRow>[] = [
    {
      key: 'username',
      header: 'Username',
      render: (u) => (
        <Link href={`/admin/users/${u.id}`} className="font-bold text-sky-700 hover:underline">
          {u.username}
        </Link>
      ),
    },
    { key: 'full_name', header: 'Full name', render: (u) => u.full_name || '—' },
    { key: 'email', header: 'Email', render: (u) => u.email || '—' },
    { key: 'phone', header: 'Phone', render: (u) => u.phone || '—' },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase">
          {u.role}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <span
          className={clsx(
            'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
            STATUS_COLORS[u.status]
          )}
        >
          {u.status}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Joined',
      render: (u) => new Date(u.created_at).toLocaleDateString(),
    },
  ];

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black text-slate-900">Users</h1>
        <div className="text-xs text-slate-500">{total} total</div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setPage(1);
              load();
            }
          }}
          placeholder="Search username / email / phone"
          className="h-9 flex-1 min-w-[240px] rounded border border-slate-300 bg-white px-3 text-xs"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded border border-slate-300 bg-white px-2 text-xs"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="blocked">Blocked</option>
        </select>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded border border-slate-300 bg-white px-2 text-xs"
        >
          <option value="">All roles</option>
          <option value="user">User</option>
          <option value="agent">Agent</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {err && (
        <div className="rounded border border-rose-200 bg-rose-50 p-2 text-xs font-semibold text-rose-700">
          {err}
        </div>
      )}

      <DataTable<AdminUserRow>
        columns={columns}
        rows={users}
        rowKey={(u) => u.id}
        empty="No users match your filters"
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
