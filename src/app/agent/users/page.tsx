'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { UserPlus, Wallet, Search } from 'lucide-react';
import { CreateDownlineModal } from '@/components/panel/CreateDownlineModal';
import { CreditDistributeModal } from '@/components/panel/CreditDistributeModal';
import { useAgentPanel, type DownlineMember } from '@/context/AgentContext';

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export default function AgentUsersPage() {
  const { listChildren, createDownline, distributeCredit, myCredit } = useAgentPanel();
  const [players, setPlayers] = useState<DownlineMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [creditTarget, setCreditTarget] = useState<DownlineMember | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listChildren('user');
    setPlayers(list);
    setLoading(false);
  }, [listChildren]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = players.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q ||
      p.username.toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.phone || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-slate-900">My Players</h1>
          <p className="text-xs text-slate-500">Players you&apos;ve created and manage</p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-1.5 rounded bg-sky-600 px-3 py-2 text-xs font-bold text-white hover:bg-sky-700"
        >
          <UserPlus className="h-4 w-4" />
          Create Player
        </button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by username, email, phone..."
          className="w-full rounded border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs focus:border-sky-500 focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Username</th>
              <th className="px-3 py-2 text-left font-semibold">Email</th>
              <th className="px-3 py-2 text-left font-semibold">Phone</th>
              <th className="px-3 py-2 text-right font-semibold">Wallet</th>
              <th className="px-3 py-2 text-right font-semibold">Exposure</th>
              <th className="px-3 py-2 text-left font-semibold">Status</th>
              <th className="px-3 py-2 text-right font-semibold">Actions</th>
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
                  No players yet. Click &quot;Create Player&quot; to add one.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-bold text-slate-900">
                    <Link href={`/agent/users/${p.id}`} className="text-sky-700 hover:underline">
                      {p.username}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-slate-600">{p.email || '—'}</td>
                  <td className="px-3 py-2 text-slate-600">{p.phone || '—'}</td>
                  <td className="px-3 py-2 text-right font-bold text-emerald-700">
                    {formatInr(p.wallet_balance || 0)}
                  </td>
                  <td className="px-3 py-2 text-right text-rose-700">
                    {formatInr(p.wallet_exposure || 0)}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        p.status === 'active'
                          ? 'inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700'
                          : 'inline-block rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700'
                      }
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => setCreditTarget(p)}
                      className="inline-flex items-center gap-1 rounded bg-sky-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-sky-700"
                    >
                      <Wallet className="h-3 w-3" />
                      Deposit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <CreateDownlineModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          load();
        }}
        role="user"
        onSubmit={async (data) => {
          const res = await createDownline({
            role: 'user',
            username: data.username,
            email: data.email,
            password: data.password,
            phone: data.phone,
          });
          return res;
        }}
      />

      <CreditDistributeModal
        open={creditTarget !== null}
        onClose={() => {
          setCreditTarget(null);
          load();
        }}
        recipientUsername={creditTarget?.username || ''}
        availableCredit={myCredit}
        onSubmit={async (amount, note) => {
          if (!creditTarget) return { success: false };
          return distributeCredit(creditTarget.id, amount, note);
        }}
      />
    </div>
  );
}
