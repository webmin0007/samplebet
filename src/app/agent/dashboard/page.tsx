'use client';

import { Users, Wallet, TrendingUp, Activity, Clock, ArrowDownCircle, ArrowUpCircle, AlertCircle } from 'lucide-react';
import { KpiCard } from '@/components/admin/KpiCard';
import { LineChartCard } from '@/components/charts/LineChartCard';
import { BarChartCard } from '@/components/charts/BarChartCard';
import { useAgentPanel } from '@/context/AgentContext';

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

export default function AgentDashboardPage() {
  const { stats, turnoverSeries, loading, myCredit } = useAgentPanel();

  if (loading && !stats) {
    return <div className="text-sm text-slate-500">Loading dashboard...</div>;
  }

  const labels = turnoverSeries.map((p) => formatDay(p.day));
  const turnovers = turnoverSeries.map((p) => p.turnover);
  const betCounts = turnoverSeries.map((p) => p.bet_count);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">Agent Dashboard</h1>
        <p className="text-xs text-slate-500">Your players and today&apos;s activity</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label="My Players"
          value={stats?.users_count ?? 0}
          icon={Users}
          accent="sky"
        />
        <KpiCard
          label="My Credit"
          value={formatInr(myCredit)}
          icon={Wallet}
          accent="emerald"
        />
        <KpiCard
          label="Player Balances"
          value={formatInr(stats?.downline_wallet_balance ?? 0)}
          icon={Wallet}
          accent="violet"
        />
        <KpiCard
          label="Current Exposure"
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
          accent="amber"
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
          icon={ArrowUpCircle}
          accent="rose"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LineChartCard
          title="Turnover (last 7 days)"
          labels={labels}
          data={turnovers}
          color="#0ea5e9"
          formatValue={formatInr}
        />
        <BarChartCard
          title="Bets Placed per Day"
          labels={labels}
          data={betCounts}
          color="#f59e0b"
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-slate-800">Clock-at-a-glance</h3>
        <div className="grid grid-cols-2 gap-3 text-xs lg:grid-cols-4">
          <div className="flex items-center gap-2 rounded bg-slate-50 p-3">
            <Clock className="h-4 w-4 text-slate-500" />
            <div>
              <div className="font-semibold text-slate-500">Server time</div>
              <div className="font-bold text-slate-900">
                {new Date().toLocaleTimeString('en-IN')}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded bg-slate-50 p-3">
            <Clock className="h-4 w-4 text-slate-500" />
            <div>
              <div className="font-semibold text-slate-500">Date</div>
              <div className="font-bold text-slate-900">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long' })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
