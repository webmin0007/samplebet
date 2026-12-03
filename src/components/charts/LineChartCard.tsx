'use client';

import { Line } from 'react-chartjs-2';
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface LineChartCardProps {
  title: string;
  labels: string[];
  data: number[];
  color?: string;
  height?: number;
  formatValue?: (v: number) => string;
}

export function LineChartCard({
  title,
  labels,
  data,
  color = '#6366f1',
  height = 240,
  formatValue,
}: LineChartCardProps) {
  const fmt = formatValue || ((v: number) => v.toLocaleString('en-IN'));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-bold text-slate-800">{title}</h3>
      <div style={{ height }}>
        <Line
          data={{
            labels,
            datasets: [
              {
                label: title,
                data,
                borderColor: color,
                backgroundColor: `${color}22`,
                tension: 0.35,
                fill: true,
                pointRadius: 3,
                pointHoverRadius: 6,
                borderWidth: 2,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => `${title}: ${fmt(Number(ctx.parsed.y) || 0)}`,
                },
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: (value) => fmt(Number(value)),
                  font: { size: 11 },
                },
                grid: { color: '#f1f5f9' },
              },
              x: {
                ticks: { font: { size: 11 } },
                grid: { display: false },
              },
            },
          }}
        />
      </div>
    </div>
  );
}
