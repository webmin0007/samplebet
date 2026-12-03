'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useAuth } from '@/context/AuthContext';
import { AdminHierarchyProvider } from '@/context/AdminHierarchyContext';
import { dashboardFor } from '@/lib/auth/routing';

const ALLOWED = ['admin', 'super_admin'];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isLoggedIn, isAuthLoading, user } = useAuth();

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isLoggedIn) {
      router.replace('/login?redirect=/admin/dashboard');
      return;
    }
    if (!ALLOWED.includes(user.role || '')) {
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

  if (!isLoggedIn || !ALLOWED.includes(user.role || '')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-rose-500">Access denied. Admin role required.</p>
      </div>
    );
  }

  return (
    <AdminHierarchyProvider>
      <div className="font-panel flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-800">
        <AdminSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader />
          <main className="flex-1 overflow-auto p-6">{children}</main>
        </div>
      </div>
    </AdminHierarchyProvider>
  );
}
