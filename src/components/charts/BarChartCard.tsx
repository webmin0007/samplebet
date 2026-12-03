'use client';

import { Bar } from 'react-chartjs-2';
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface BarChartCardProps {
  title: string;
  labels: string[];
  data: number[];
  color?: string;
  height?: number;
  formatValue?: (v: number) => string;
}

export function BarChartCard({
  title,
  labels,
  data,
  color = '#10b981',
  height = 240,
  formatValue,
}: BarChartCardProps) {
  const fmt = formatValue || ((v: number) => v.toLocaleString('en-IN'));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-bold text-slate-800">{title}</h3>
      <div style={{ height }}>
        <Bar
          data={{
            labels,
            datasets: [
              {
                label: title,
                data,
                backgroundColor: color,
                borderRadius: 6,
                maxBarThickness: 36,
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
