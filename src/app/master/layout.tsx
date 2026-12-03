'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Wallet,
  ClipboardList,
  BarChart3,
  FileText,
  ArrowDownCircle,
  ArrowUpCircle,
} from 'lucide-react';
import { PanelSidebar, type NavItem } from '@/components/panel/PanelSidebar';
import { PanelHeader } from '@/components/panel/PanelHeader';
import { useAuth } from '@/context/AuthContext';
import { MasterProvider, useMaster } from '@/context/MasterContext';
import { dashboardFor } from '@/lib/auth/routing';

const NAV: NavItem[] = [
  { href: '/master/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/master/agents', label: 'My Agents', icon: UserPlus },
  { href: '/master/users', label: 'Downline Users', icon: Users },
  { href: '/master/deposits', label: 'Deposits', icon: ArrowDownCircle },
  { href: '/master/withdrawals', label: 'Withdrawals', icon: ArrowUpCircle },
  { href: '/master/credit', label: 'Credit Log', icon: Wallet },
  { href: '/master/bets', label: 'Bets', icon: ClipboardList },
  { href: '/master/reports', label: 'Reports', icon: BarChart3 },
  { href: '/master/audit', label: 'Activity', icon: FileText },
];

function InnerShell({ children }: { children: ReactNode }) {
  const { myCredit, myRole } = useMaster();
  return (
    <div className="font-panel flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 text-slate-800">
      <PanelSidebar title="Master Panel" nav={NAV} accent="emerald" />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader roleLabel={myRole} creditBalance={myCredit} />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}

export default function MasterLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isLoggedIn, isAuthLoading, user } = useAuth();

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isLoggedIn) {
      router.replace('/login?redirect=/master/dashboard');
      return;
    }
    // Masters, admins, and super admins can access
    if (!['master', 'admin', 'super_admin'].includes(user.role || '')) {
      router.replace(dashboardFor(user.role || 'user'));
    }
  }, [isAuthLoading, isLoggedIn, user.role, router]);

  if (isAuthLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-slate-500">Verifying access...</p>
      </div>
    );
  }

  if (!isLoggedIn || !['master', 'admin', 'super_admin'].includes(user.role || '')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-rose-500">
          Access denied. Master role or higher required.
        </p>
      </div>
    );
  }

  return (
    <MasterProvider>
      <InnerShell>{children}</InnerShell>
    </MasterProvider>
  );
}
