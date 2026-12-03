'use client';

import { useCallback, useEffect, useState } from 'react';
import { UserPlus, Wallet, Search, Undo2 } from 'lucide-react';
import { CreateDownlineModal } from '@/components/panel/CreateDownlineModal';
import { CreditDistributeModal } from '@/components/panel/CreditDistributeModal';
import { CreditReclaimModal } from '@/components/panel/CreditReclaimModal';
import { useAdminHierarchy, type DownlineMember } from '@/context/AdminHierarchyContext';

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export default function AdminMastersPage() {
  const { listChildren, createDownline, distributeCredit, reclaimCredit, myCredit, myRole } = useAdminHierarchy();
  const [masters, setMasters] = useState<DownlineMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [creditTarget, setCreditTarget] = useState<DownlineMember | null>(null);
  const [reclaimTarget, setReclaimTarget] = useState<DownlineMember | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listChildren('master');
    setMasters(list);
    setLoading(false);
  }, [listChildren]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = masters.filter((m) => {
    const q = search.toLowerCase();
    return (
      !q ||
      m.username.toLowerCase().includes(q) ||
      (m.email || '').toLowerCase().includes(q) ||
      (m.phone || '').toLowerCase().includes(q)
    );
  });

  const isSuperAdmin = myRole === 'super_admin';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-slate-900">Masters</h1>
          <p className="text-xs text-slate-500">
            Masters directly under you · They create & manage their own agents
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-1.5 rounded bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-700"
        >
          <UserPlus className="h-4 w-4" />
          Create Master
        </button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search masters..."
          className="w-full rounded border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs focus:border-violet-500 focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Username</th>
              <th className="px-3 py-2 text-left font-semibold">Email</th>
              <th className="px-3 py-2 text-left font-semibold">Phone</th>
              <th className="px-3 py-2 text-right font-semibold">Credit</th>
              <th className="px-3 py-2 text-right font-semibold">Commission</th>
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
                  No masters yet.
                </td>
              </tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-bold text-slate-900">{m.username}</td>
                  <td className="px-3 py-2 text-slate-600">{m.email || '—'}</td>
                  <td className="px-3 py-2 text-slate-600">{m.phone || '—'}</td>
                  <td className="px-3 py-2 text-right font-bold text-violet-700">
                    {formatInr(m.credit_balance)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-700">{m.commission_pct}%</td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        m.status === 'active'
                          ? 'inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700'
                          : 'inline-block rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700'
                      }
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCreditTarget(m)}
                        className="inline-flex items-center gap-1 rounded bg-violet-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-violet-700"
                      >
                        <Wallet className="h-3 w-3" />
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setReclaimTarget(m)}
                        disabled={m.credit_balance <= 0}
                        className="inline-flex items-center gap-1 rounded bg-amber-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Undo2 className="h-3 w-3" />
                        Reclaim
                      </button>
                    </div>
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
        role="master"
        onSubmit={async (data) => {
          const res = await createDownline({
            role: 'master',
            username: data.username,
            email: data.email,
            password: data.password,
            phone: data.phone,
            commissionPct: data.commissionPct,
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
        availableCredit={isSuperAdmin ? null : myCredit}
        onSubmit={async (amount, note) => {
          if (!creditTarget) return { success: false };
          return distributeCredit(creditTarget.id, amount, note);
        }}
      />

      <CreditReclaimModal
        open={reclaimTarget !== null}
        onClose={() => {
          setReclaimTarget(null);
          load();
        }}
        fromUsername={reclaimTarget?.username || ''}
        fromCreditBalance={reclaimTarget?.credit_balance || 0}
        onSubmit={async (amount, note) => {
          if (!reclaimTarget) return { success: false };
          return reclaimCredit(reclaimTarget.id, amount, note);
        }}
      />
    </div>
  );
}
