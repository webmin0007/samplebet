'use client';

import { Doughnut } from 'react-chartjs-2';
import {
  Chart,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(ArcElement, Tooltip, Legend);

interface DoughnutCardProps {
  title: string;
  labels: string[];
  data: number[];
  colors?: string[];
  height?: number;
}

const DEFAULT_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function DoughnutCard({
  title,
  labels,
  data,
  colors = DEFAULT_COLORS,
  height = 240,
}: DoughnutCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-bold text-slate-800">{title}</h3>
      <div style={{ height }} className="flex items-center justify-center">
        <Doughnut
          data={{
            labels,
            datasets: [
              {
                data,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#ffffff',
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  padding: 12,
                  font: { size: 11 },
                  boxWidth: 12,
                  boxHeight: 12,
                  usePointStyle: true,
                },
              },
            },
          }}
        />
      </div>
    </div>
  );
}
