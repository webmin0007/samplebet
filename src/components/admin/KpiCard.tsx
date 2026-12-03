import type { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: 'amber' | 'emerald' | 'rose' | 'sky' | 'violet';
  delta?: {
    value: string;
    direction?: 'up' | 'down' | 'flat';
  };
  hint?: string;
}

const ACCENTS: Record<
  NonNullable<KpiCardProps['accent']>,
  { icon: string; iconBg: string; ring: string; chip: string; glow: string }
> = {
  amber: {
    icon: 'text-amber-600',
    iconBg: 'bg-gradient-to-br from-amber-100 to-amber-50',
    ring: 'ring-amber-100',
    chip: 'bg-amber-50 text-amber-700',
    glow: 'from-amber-500/10',
  },
  emerald: {
    icon: 'text-emerald-600',
    iconBg: 'bg-gradient-to-br from-emerald-100 to-emerald-50',
    ring: 'ring-emerald-100',
    chip: 'bg-emerald-50 text-emerald-700',
    glow: 'from-emerald-500/10',
  },
  rose: {
    icon: 'text-rose-600',
    iconBg: 'bg-gradient-to-br from-rose-100 to-rose-50',
    ring: 'ring-rose-100',
    chip: 'bg-rose-50 text-rose-700',
    glow: 'from-rose-500/10',
  },
  sky: {
    icon: 'text-sky-600',
    iconBg: 'bg-gradient-to-br from-sky-100 to-sky-50',
    ring: 'ring-sky-100',
    chip: 'bg-sky-50 text-sky-700',
    glow: 'from-sky-500/10',
  },
  violet: {
    icon: 'text-violet-600',
    iconBg: 'bg-gradient-to-br from-violet-100 to-violet-50',
    ring: 'ring-violet-100',
    chip: 'bg-violet-50 text-violet-700',
    glow: 'from-violet-500/10',
  },
};

export function KpiCard({ label, value, icon: Icon, accent = 'sky', delta, hint }: KpiCardProps) {
  const a = ACCENTS[accent];
  const directionIcon =
    delta?.direction === 'up' ? '▲' : delta?.direction === 'down' ? '▼' : '•';
  const deltaColor =
    delta?.direction === 'up'
      ? 'text-emerald-600'
      : delta?.direction === 'down'
      ? 'text-rose-600'
      : 'text-slate-500';

  return (
    <div
      className={clsx(
        'group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white p-4 transition-all duration-200',
        'hover:-translate-y-0.5 hover:border-slate-300 hover:panel-card-shadow-lg',
        'panel-card-shadow'
      )}
    >
      {/* Decorative corner gradient */}
      <div
        className={clsx(
          'pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br to-transparent opacity-60 blur-2xl transition-opacity group-hover:opacity-100',
          a.glow
        )}
      />

      <div className="relative flex items-start justify-between">
        <div
          className={clsx(
            'flex h-10 w-10 items-center justify-center rounded-lg ring-1 ring-inset',
            a.iconBg,
            a.ring
          )}
        >
          <Icon className={clsx('h-5 w-5', a.icon)} />
        </div>
        {delta && (
          <div
            className={clsx(
              'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
              a.chip,
              deltaColor
            )}
          >
            <span className="text-[8px]">{directionIcon}</span>
            <span>{delta.value}</span>
          </div>
        )}
      </div>

      <div className="relative mt-3">
        <div className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-slate-500">
          {label}
        </div>
        <div className="mt-0.5 text-2xl font-black tracking-tight text-slate-900">
          {value}
        </div>
        {hint && <div className="mt-0.5 text-[10.5px] font-medium text-slate-400">{hint}</div>}
      </div>
    </div>
  );
}
