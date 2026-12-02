'use client';

import { useRouter } from 'next/navigation';
import { LogOut, Home } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function AdminHeader() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3">
      <div className="text-sm font-semibold text-slate-800">
        Welcome, <span className="text-amber-600">{user.name || user.username}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-1 rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Site</span>
        </button>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push('/login');
          }}
          className="flex items-center gap-1 rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
