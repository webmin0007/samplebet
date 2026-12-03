'use client';

import { Users, UserCheck, Wallet, TrendingUp, Clock, AlertCircle, Activity, ArrowDownCircle } from 'lucide-react';
import { KpiCard } from '@/components/admin/KpiCard';
import { LineChartCard } from '@/components/charts/LineChartCard';
import { BarChartCard } from '@/components/charts/BarChartCard';
import { DoughnutCard } from '@/components/charts/DoughnutCard';
import { useMaster } from '@/context/MasterContext';

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

function formatDay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
}

export default function MasterDashboardPage() {
  const { stats, turnoverSeries, loading } = useMaster();

  if (loading && !stats) {
    return <div className="text-sm text-slate-500">Loading dashboard...</div>;
  }

  const labels = turnoverSeries.map((p) => formatDay(p.day));
  const turnovers = turnoverSeries.map((p) => p.turnover);
  const betCounts = turnoverSeries.map((p) => p.bet_count);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">Master Dashboard</h1>
        <p className="text-xs text-slate-500">Overview of your entire downline</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label="Agents"
          value={stats?.agents_count ?? 0}
          icon={UserCheck}
          accent="amber"
        />
        <KpiCard
          label="Total Players"
          value={stats?.users_count ?? 0}
          icon={Users}
          accent="sky"
        />
        <KpiCard
          label="Downline Balance"
          value={formatInr(stats?.downline_wallet_balance ?? 0)}
          icon={Wallet}
          accent="emerald"
        />
        <KpiCard
          label="Live Exposure"
          value={formatInr(stats?.downline_exposure ?? 0)}
          icon={AlertCircle}
          accent="rose"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label="Open Bets"
          value={stats?.open_bets ?? 0}
          icon={Activity}
          accent="violet"
        />
        <KpiCard
          label="Today Turnover"
          value={formatInr(stats?.today_turnover ?? 0)}
          icon={TrendingUp}
          accent="emerald"
        />
        <KpiCard
          label="Pending Deposits"
          value={stats?.pending_deposits ?? 0}
          icon={ArrowDownCircle}
          accent="amber"
        />
        <KpiCard
          label="Pending Withdrawals"
          value={stats?.pending_withdrawals ?? 0}
          icon={Clock}
          accent="rose"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LineChartCard
          title="Turnover (last 7 days)"
          labels={labels}
          data={turnovers}
          color="#10b981"
          formatValue={formatInr}
        />
        <BarChartCard
          title="Bets Placed per Day"
          labels={labels}
          data={betCounts}
          color="#6366f1"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <DoughnutCard
            title="Downline Composition"
            labels={['Agents', 'Players']}
            data={[stats?.agents_count ?? 0, stats?.users_count ?? 0]}
            colors={['#f59e0b', '#06b6d4']}
          />
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-3 text-sm font-bold text-slate-800">Quick Summary</h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Total agents under you</span>
              <span className="font-bold text-slate-900">{stats?.agents_count ?? 0}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Total downline players</span>
              <span className="font-bold text-slate-900">{stats?.users_count ?? 0}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Total downline wallet balance</span>
              <span className="font-bold text-emerald-700">{formatInr(stats?.downline_wallet_balance ?? 0)}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Open bet liability (exposure)</span>
              <span className="font-bold text-rose-700">{formatInr(stats?.downline_exposure ?? 0)}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Today turnover</span>
              <span className="font-bold text-slate-900">{formatInr(stats?.today_turnover ?? 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Open bets right now</span>
              <span className="font-bold text-violet-700">{stats?.open_bets ?? 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
