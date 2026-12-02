'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isLoggedIn, isAuthLoading, user } = useAuth();

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isLoggedIn) {
      router.replace('/login?redirect=/admin/dashboard');
      return;
    }
    if (user.role !== 'admin') {
      router.replace('/');
    }
  }, [isAuthLoading, isLoggedIn, user.role, router]);

  if (isAuthLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-slate-500">Verifying access...</p>
      </div>
    );
  }

  if (!isLoggedIn || user.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-rose-500">Access denied. Admin role required.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader />
        <main className="flex-1 overflow-auto p-5">{children}</main>
      </div>
    </div>
  );
}
