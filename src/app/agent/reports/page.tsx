'use client';

import { LineChartCard } from '@/components/charts/LineChartCard';
import { BarChartCard } from '@/components/charts/BarChartCard';
import { DoughnutCard } from '@/components/charts/DoughnutCard';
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

export default function AgentReportsPage() {
  const { turnoverSeries, stats } = useAgentPanel();

  const totalTurnover = turnoverSeries.reduce((s, p) => s + p.turnover, 0);
  const totalBets = turnoverSeries.reduce((s, p) => s + p.bet_count, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">Reports</h1>
        <p className="text-xs text-slate-500">Last 7 days of your players&apos; activity</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-[11px] font-bold uppercase text-slate-500">7-day Turnover</div>
          <div className="mt-1 text-lg font-black text-slate-900">{formatInr(totalTurnover)}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-[11px] font-bold uppercase text-slate-500">Total Bets</div>
          <div className="mt-1 text-lg font-black text-slate-900">{totalBets}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-[11px] font-bold uppercase text-slate-500">Open Liability</div>
          <div className="mt-1 text-lg font-black text-rose-700">
            {formatInr(stats?.downline_exposure ?? 0)}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-[11px] font-bold uppercase text-slate-500">Open Bets</div>
          <div className="mt-1 text-lg font-black text-violet-700">{stats?.open_bets ?? 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LineChartCard
          title="Daily Turnover (INR)"
          labels={turnoverSeries.map((p) => formatDay(p.day))}
          data={turnoverSeries.map((p) => p.turnover)}
          color="#0ea5e9"
          formatValue={formatInr}
        />
        <BarChartCard
          title="Bets per Day"
          labels={turnoverSeries.map((p) => formatDay(p.day))}
          data={turnoverSeries.map((p) => p.bet_count)}
          color="#f59e0b"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div>
          <DoughnutCard
            title="Players vs Exposure"
            labels={['Wallet Balance', 'Exposure']}
            data={[stats?.downline_wallet_balance ?? 0, stats?.downline_exposure ?? 0]}
            colors={['#10b981', '#ef4444']}
          />
        </div>
      </div>
    </div>
  );
}
