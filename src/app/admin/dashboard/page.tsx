'use client';

import { useEffect, useState } from 'react';
import {
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  ClipboardList,
  TrendingUp,
  DollarSign,
} from 'lucide-react';
import { KpiCard } from '@/components/admin/KpiCard';
import { authedJson } from '@/lib/apiFetch';

interface Stats {
  pendingDeposits: number;
  pendingWithdrawals: number;
  openBets: number;
  grossExposure: number;
  activeUsers: number;
  ggr24h: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authedJson<{ stats: Stats }>('/api/admin/stats')
      .then((r) => setStats(r.stats))
      .catch((e) => setError(e.message));
  }, []);

  const fmt = (n: number) => new Intl.NumberFormat('en-IN').format(n);
  const fmtMoney = (n: number) =>
    `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)}`;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-black text-slate-900">Dashboard</h1>
      {error && (
        <div className="rounded border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          label="Active Users"
          value={stats ? fmt(stats.activeUsers) : '—'}
          icon={Users}
          accent="sky"
        />
        <KpiCard
          label="Open Bets"
          value={stats ? fmt(stats.openBets) : '—'}
          icon={ClipboardList}
          accent="violet"
        />
        <KpiCard
          label="Gross Exposure"
          value={stats ? fmtMoney(stats.grossExposure) : '—'}
          icon={TrendingUp}
          accent="amber"
        />
        <KpiCard
          label="Pending Deposits"
          value={stats ? fmt(stats.pendingDeposits) : '—'}
          icon={ArrowDownCircle}
          accent="emerald"
        />
        <KpiCard
          label="Pending Withdrawals"
          value={stats ? fmt(stats.pendingWithdrawals) : '—'}
          icon={ArrowUpCircle}
          accent="rose"
        />
        <KpiCard
          label="GGR (24h)"
          value={stats ? fmtMoney(stats.ggr24h) : '—'}
          icon={DollarSign}
          accent="emerald"
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <p>
          Use the sidebar to manage users, review & settle bets, approve deposits / withdrawals, and
          audit admin actions. Every state-changing admin action is logged in <strong>Audit Log</strong>.
        </p>
      </div>
    </div>
  );
}
