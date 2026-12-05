'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react';
import { Shield } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

type Accent = 'amber' | 'emerald' | 'sky' | 'rose' | 'violet';

interface PanelSidebarProps {
  title: string;
  version?: string;
  nav: NavItem[];
  accent?: Accent;
}

const ACCENT_STYLES: Record<
  Accent,
  { brandBg: string; activeBg: string; activeText: string; bar: string; glow: string; dot: string }
> = {
  amber: {
    brandBg: 'from-amber-400 to-rose-500',
    activeBg: 'from-amber-500/15 to-transparent',
    activeText: 'text-amber-300',
    bar: 'bg-amber-400',
    glow: 'shadow-[0_0_8px_rgba(251,191,36,0.6)]',
    dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]',
  },
  emerald: {
    brandBg: 'from-emerald-400 to-teal-500',
    activeBg: 'from-emerald-500/15 to-transparent',
    activeText: 'text-emerald-300',
    bar: 'bg-emerald-400',
    glow: 'shadow-[0_0_8px_rgba(52,211,153,0.6)]',
    dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]',
  },
  sky: {
    brandBg: 'from-sky-400 to-blue-600',
    activeBg: 'from-sky-500/15 to-transparent',
    activeText: 'text-sky-300',
    bar: 'bg-sky-400',
    glow: 'shadow-[0_0_8px_rgba(56,189,248,0.6)]',
    dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]',
  },
  rose: {
    brandBg: 'from-rose-400 to-pink-600',
    activeBg: 'from-rose-500/15 to-transparent',
    activeText: 'text-rose-300',
    bar: 'bg-rose-400',
    glow: 'shadow-[0_0_8px_rgba(251,113,133,0.6)]',
    dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]',
  },
  violet: {
    brandBg: 'from-violet-400 to-fuchsia-600',
    activeBg: 'from-violet-500/15 to-transparent',
    activeText: 'text-violet-300',
    bar: 'bg-violet-400',
    glow: 'shadow-[0_0_8px_rgba(167,139,250,0.6)]',
    dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]',
  },
};

export function PanelSidebar({ title, version = 'v1.0', nav, accent = 'amber' }: PanelSidebarProps) {
  const pathname = usePathname();
  const s = ACCENT_STYLES[accent];
  const titleParts = title.split(' ');
  const brand = titleParts[0];
  const kind = titleParts.slice(1).join(' ');

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-slate-800/60 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-slate-800/60 px-5 py-5">
        <div className="relative">
          <div className={clsx('absolute inset-0 rounded-lg blur-md opacity-40', `bg-gradient-to-br ${s.brandBg}`)} />
          <div
            className={clsx(
              'relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br shadow-lg',
              s.brandBg
            )}
          >
            <Shield className="h-5 w-5 text-white" />
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Rudra777
          </div>
          <div className={clsx('text-sm font-black tracking-tight', s.activeText)}>
            {brand.toUpperCase()}{' '}
            {kind && <span className="text-slate-300">{kind.toUpperCase()}</span>}
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        <div className="px-3 pb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </div>
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (pathname || '').startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[12.5px] font-medium transition-all',
                active
                  ? `bg-gradient-to-r ${s.activeBg} ${s.activeText} shadow-inner`
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              )}
            >
              {active && (
                <span
                  className={clsx(
                    'absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full',
                    s.bar,
                    s.glow
                  )}
                />
              )}
              <Icon
                className={clsx(
                  'h-4 w-4 transition-colors',
                  active ? s.activeText : 'text-slate-500 group-hover:text-slate-200'
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/60 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <div className={clsx('h-1.5 w-1.5 rounded-full', s.dot)} />
            <span className="font-medium">Live</span>
          </div>
          <div className="text-[9px] text-slate-600">Rudra777 · {version}</div>
        </div>
      </div>
    </aside>
  );
}
