'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  BarChart3,
  Users,
  ClipboardList,
  ArrowDownCircle,
  ArrowUpCircle,
  FileText,
  Shield,
  LayoutDashboard,
  Crown,
  Network,
  Wallet,
  ShieldCheck,
  Sparkles,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface NavEntry {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  superOnly?: boolean;
}

interface NavGroup {
  heading: string;
  items: NavEntry[];
}

const GROUPS: NavGroup[] = [
  {
    heading: 'Overview',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/hierarchy', label: 'Hierarchy Tree', icon: Network },
    ],
  },
  {
    heading: 'Downline',
    items: [
      { href: '/admin/admins', label: 'Admins', icon: ShieldCheck, superOnly: true },
      { href: '/admin/masters', label: 'Masters', icon: Crown },
      { href: '/admin/users', label: 'All Users', icon: Users },
    ],
  },
  {
    heading: 'Operations',
    items: [
      { href: '/admin/bets', label: 'Bets', icon: ClipboardList },
      { href: '/admin/deposits', label: 'Deposits', icon: ArrowDownCircle },
      { href: '/admin/withdrawals', label: 'Withdrawals', icon: ArrowUpCircle },
      { href: '/admin/credit', label: 'Credit Log', icon: Wallet },
    ],
  },
  {
    heading: 'Analytics',
    items: [
      { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
      { href: '/admin/audit', label: 'Audit Log', icon: FileText },
    ],
  },
  {
    heading: 'Platform',
    items: [
      { href: '/admin/settings', label: 'Settings', icon: Settings, superOnly: true },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isSuperAdmin = user.role === 'super_admin';

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-slate-800/60 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-slate-800/60 px-5 py-5">
        <div className="relative">
          <div className="absolute inset-0 rounded-lg bg-amber-500/30 blur-md" />
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 shadow-lg shadow-amber-500/20">
            <Shield className="h-5 w-5 text-white" />
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Rudra777
          </div>
          <div className="text-sm font-black tracking-tight panel-brand-gradient">
            {isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN PANEL'}
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {GROUPS.map((group) => {
          const visibleItems = group.items.filter((i) => !i.superOnly || isSuperAdmin);
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.heading}>
              <div className="px-3 pb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
                {group.heading}
              </div>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href || (pathname || '').startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={clsx(
                        'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[12.5px] font-medium transition-all',
                        active
                          ? 'bg-gradient-to-r from-amber-500/15 to-transparent text-amber-300 shadow-inner shadow-amber-500/5'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                      )}
                      <Icon
                        className={clsx(
                          'h-4 w-4 transition-colors',
                          active ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-200'
                        )}
                      />
                      <span>{item.label}</span>
                      {item.superOnly && (
                        <Sparkles className="ml-auto h-3 w-3 text-amber-500/70" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/60 px-4 py-3">
        <div className="flex items-center gap-2 text-[10px] text-slate-500">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
          <span className="font-medium">All systems operational</span>
        </div>
      </div>
    </aside>
  );
}
