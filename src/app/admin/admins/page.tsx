'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, Wallet, Search, Undo2, ShieldAlert } from 'lucide-react';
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

export default function AdminAdminsPage() {
  const router = useRouter();
  const { listChildren, createDownline, distributeCredit, reclaimCredit, myRole, loading: ctxLoading } =
    useAdminHierarchy();
  const [admins, setAdmins] = useState<DownlineMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [creditTarget, setCreditTarget] = useState<DownlineMember | null>(null);
  const [reclaimTarget, setReclaimTarget] = useState<DownlineMember | null>(null);

  const isSuperAdmin = myRole === 'super_admin';

  const load = useCallback(async () => {
    if (!isSuperAdmin) return;
    setLoading(true);
    const list = await listChildren('admin');
    setAdmins(list);
    setLoading(false);
  }, [listChildren, isSuperAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  // Non-super-admins shouldn't be on this page
  useEffect(() => {
    if (!ctxLoading && myRole && myRole !== 'super_admin') {
      router.replace('/admin/dashboard');
    }
  }, [ctxLoading, myRole, router]);

  if (ctxLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-slate-500">Loading...</p>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-2 text-center">
        <ShieldAlert className="h-10 w-10 text-rose-500" />
        <p className="text-sm font-bold text-rose-600">Super Admin only</p>
        <p className="text-xs text-slate-500">
          Only the super admin can create and manage platform admins.
        </p>
      </div>
    );
  }

  const filtered = admins.filter((a) => {
    const q = search.toLowerCase();
    return (
      !q ||
      a.username.toLowerCase().includes(q) ||
      (a.email || '').toLowerCase().includes(q) ||
      (a.phone || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-slate-900">Admins</h1>
          <p className="text-xs text-slate-500">
            Platform admins · They manage masters, bets, deposits & withdrawals
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-1.5 rounded bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700"
        >
          <UserPlus className="h-4 w-4" />
          Create Admin
        </button>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-xs font-semibold text-amber-800">
          <strong>Super Admin privilege:</strong> Admins created here have full operational access —
          they can settle bets, approve deposits/withdrawals and manage all masters/agents/users
          below them. Credit distributed to admins has no upper limit (you create credit).
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search admins..."
          className="w-full rounded border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs focus:border-amber-500 focus:outline-none"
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
                  No admins yet. Click &quot;Create Admin&quot; to add one.
                </td>
              </tr>
            ) : (
              filtered.map((a) => (
                <tr key={a.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 font-bold text-slate-900">{a.username}</td>
                  <td className="px-3 py-2 text-slate-600">{a.email || '—'}</td>
                  <td className="px-3 py-2 text-slate-600">{a.phone || '—'}</td>
                  <td className="px-3 py-2 text-right font-bold text-amber-700">
                    {formatInr(a.credit_balance)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-700">{a.commission_pct}%</td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        a.status === 'active'
                          ? 'inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700'
                          : 'inline-block rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700'
                      }
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCreditTarget(a)}
                        className="inline-flex items-center gap-1 rounded bg-amber-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-amber-700"
                      >
                        <Wallet className="h-3 w-3" />
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setReclaimTarget(a)}
                        disabled={a.credit_balance <= 0}
                        className="inline-flex items-center gap-1 rounded bg-slate-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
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
        role="admin"
        onSubmit={async (data) => {
          const res = await createDownline({
            role: 'admin',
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
        availableCredit={null}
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
