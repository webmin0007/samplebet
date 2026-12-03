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
import { AgentProvider, useAgentPanel } from '@/context/AgentContext';
import { dashboardFor } from '@/lib/auth/routing';

const NAV: NavItem[] = [
  { href: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/agent/users', label: 'My Players', icon: UserPlus },
  { href: '/agent/deposits', label: 'Deposits', icon: ArrowDownCircle },
  { href: '/agent/withdrawals', label: 'Withdrawals', icon: ArrowUpCircle },
  { href: '/agent/credit', label: 'Credit Log', icon: Wallet },
  { href: '/agent/bets', label: 'Player Bets', icon: ClipboardList },
  { href: '/agent/reports', label: 'Reports', icon: BarChart3 },
  { href: '/agent/audit', label: 'Activity', icon: FileText },
];

function InnerShell({ children }: { children: ReactNode }) {
  const { myCredit, myRole } = useAgentPanel();
  return (
    <div className="font-panel flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-sky-50/30 text-slate-800">
      <PanelSidebar title="Agent Panel" nav={NAV} accent="sky" />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader roleLabel={myRole} creditBalance={myCredit} />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}

const ALLOWED_ROLES = ['agent', 'master', 'admin', 'super_admin'];

export default function AgentLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isLoggedIn, isAuthLoading, user } = useAuth();

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isLoggedIn) {
      router.replace('/login?redirect=/agent/dashboard');
      return;
    }
    if (!ALLOWED_ROLES.includes(user.role || '')) {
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

  if (!isLoggedIn || !ALLOWED_ROLES.includes(user.role || '')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-rose-500">
          Access denied. Agent role or higher required.
        </p>
      </div>
    );
  }

  return (
    <AgentProvider>
      <InnerShell>{children}</InnerShell>
    </AgentProvider>
  );
}
