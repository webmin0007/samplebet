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
} from 'lucide-react';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/bets', label: 'Bets', icon: ClipboardList },
  { href: '/admin/deposits', label: 'Deposits', icon: ArrowDownCircle },
  { href: '/admin/withdrawals', label: 'Withdrawals', icon: ArrowUpCircle },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { href: '/admin/audit', label: 'Audit Log', icon: FileText },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-slate-800 bg-slate-900 text-slate-100">
      <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-4">
        <Shield className="h-5 w-5 text-amber-400" />
        <span className="text-sm font-black uppercase tracking-wider">Admin Panel</span>
      </div>
      <nav className="flex-1 space-y-1 p-2">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (pathname || '').startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 rounded px-3 py-2 text-xs font-semibold transition',
                active
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-800 p-3 text-[10px] text-slate-500">
        Reddy66 Admin · v1.0
      </div>
    </aside>
  );
}
