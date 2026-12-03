'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useMaster, type DownlineMember } from '@/context/MasterContext';

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export default function MasterUsersPage() {
  const { listAllDownline } = useMaster();
  const [users, setUsers] = useState<DownlineMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listAllDownline();
    setUsers(list.filter((m) => m.role === 'user'));
    setLoading(false);
  }, [listAllDownline]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      !q ||
      u.username.toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-black text-slate-900">Downline Players</h1>
        <p className="text-xs text-slate-500">All players under your entire master downline</p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search players..."
          className="w-full rounded border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Username</th>
              <th className="px-3 py-2 text-left font-semibold">Email</th>
              <th className="px-3 py-2 text-left font-semibold">Phone</th>
              <th className="px-3 py-2 text-right font-semibold">Wallet Balance</th>
              <th className="px-3 py-2 text-right font-semibold">Exposure</th>
              <th className="px-3 py-2 text-left font-semibold">Status</th>
              <th className="px-3 py-2 text-left font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-400">
                  Loading...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-400">
                  No players found.
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-bold text-slate-900">
                    <Link href={`/master/users/${u.id}`} className="text-emerald-700 hover:underline">
                      {u.username}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-slate-600">{u.email || '—'}</td>
                  <td className="px-3 py-2 text-slate-600">{u.phone || '—'}</td>
                  <td className="px-3 py-2 text-right font-bold text-emerald-700">
                    {formatInr(u.wallet_balance || 0)}
                  </td>
                  <td className="px-3 py-2 text-right text-rose-700">
                    {formatInr(u.wallet_exposure || 0)}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        u.status === 'active'
                          ? 'inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700'
                          : 'inline-block rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700'
                      }
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-slate-500">
                    {new Date(u.created_at).toLocaleDateString('en-IN')}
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
