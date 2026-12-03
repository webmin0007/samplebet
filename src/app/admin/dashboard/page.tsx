'use client';

import { useEffect, useState } from 'react';
import {
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  ClipboardList,
  TrendingUp,
  DollarSign,
  Crown,
  UserCheck,
  AlertCircle,
  Activity,
} from 'lucide-react';
import { KpiCard } from '@/components/admin/KpiCard';
import { LineChartCard } from '@/components/charts/LineChartCard';
import { BarChartCard } from '@/components/charts/BarChartCard';
import { DoughnutCard } from '@/components/charts/DoughnutCard';
import { useAdminHierarchy } from '@/context/AdminHierarchyContext';
import { authedJson } from '@/lib/apiFetch';

interface AdminStats {
  pendingDeposits: number;
  pendingWithdrawals: number;
  openBets: number;
  grossExposure: number;
  activeUsers: number;
  ggr24h: number;
}

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
}

export default function AdminDashboardPage() {
  const { stats: hStats, turnoverSeries, loading: hLoading } = useAdminHierarchy();
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authedJson<{ stats: AdminStats }>('/api/admin/stats')
      .then((r) => setAdminStats(r.stats))
      .catch((e) => setError(e.message));
  }, []);

  const labels = turnoverSeries.map((p) => formatDay(p.day));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">Dashboard</h1>
        <p className="text-xs text-slate-500">Platform-wide overview and live KPIs</p>
      </div>

      {error && (
        <div className="rounded border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Hierarchy KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Total Masters"
          value={hStats?.masters_count ?? '—'}
          icon={Crown}
          accent="violet"
        />
        <KpiCard
          label="Total Agents"
          value={hStats?.agents_count ?? '—'}
          icon={UserCheck}
          accent="amber"
        />
        <KpiCard
          label="Active Users"
          value={adminStats ? adminStats.activeUsers : (hStats?.users_count ?? '—')}
          icon={Users}
          accent="sky"
        />
        <KpiCard
          label="Open Bets"
          value={adminStats ? adminStats.openBets : (hStats?.open_bets ?? '—')}
          icon={ClipboardList}
          accent="violet"
        />
      </div>

      {/* Money KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Gross Exposure"
          value={adminStats ? formatInr(adminStats.grossExposure) : '—'}
          icon={AlertCircle}
          accent="rose"
        />
        <KpiCard
          label="Today Turnover"
          value={formatInr(hStats?.today_turnover ?? 0)}
          icon={TrendingUp}
          accent="emerald"
        />
        <KpiCard
          label="Pending Deposits"
          value={adminStats ? adminStats.pendingDeposits : (hStats?.pending_deposits ?? '—')}
          icon={ArrowDownCircle}
          accent="amber"
        />
        <KpiCard
          label="Pending Withdrawals"
          value={adminStats ? adminStats.pendingWithdrawals : (hStats?.pending_withdrawals ?? '—')}
          icon={ArrowUpCircle}
          accent="rose"
        />
      </div>

      {/* GGR summary */}
      {adminStats && (
        <div className="rounded-lg border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-emerald-100 p-2">
              <DollarSign className="h-5 w-5 text-emerald-700" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                GGR (last 24h)
              </div>
              <div className="text-2xl font-black text-emerald-900">
                {formatInr(adminStats.ggr24h)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts row */}
      {hLoading && turnoverSeries.length === 0 ? (
        <div className="text-sm text-slate-500">Loading charts...</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <LineChartCard
            title="Platform Turnover (last 7 days)"
            labels={labels}
            data={turnoverSeries.map((p) => p.turnover)}
            color="#6366f1"
            formatValue={formatInr}
          />
          <BarChartCard
            title="Bets Placed per Day"
            labels={labels}
            data={turnoverSeries.map((p) => p.bet_count)}
            color="#10b981"
          />
        </div>
      )}

      {/* Composition + quick summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <DoughnutCard
          title="Platform Composition"
          labels={['Masters', 'Agents', 'Players']}
          data={[
            hStats?.masters_count ?? 0,
            hStats?.agents_count ?? 0,
            hStats?.users_count ?? 0,
          ]}
          colors={['#8b5cf6', '#f59e0b', '#06b6d4']}
        />
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-3 text-sm font-bold text-slate-800">
            <Activity className="mr-1 inline h-4 w-4 text-slate-500" />
            Live Liability Check
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Total player wallet balance</span>
              <span className="font-bold text-emerald-700">
                {formatInr(hStats?.downline_wallet_balance ?? 0)}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Live bet exposure</span>
              <span className="font-bold text-rose-700">
                {formatInr(hStats?.downline_exposure ?? 0)}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Open bets right now</span>
              <span className="font-bold text-violet-700">{hStats?.open_bets ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pending approvals (D+W)</span>
              <span className="font-bold text-amber-700">
                {(hStats?.pending_deposits ?? 0) + (hStats?.pending_withdrawals ?? 0)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
