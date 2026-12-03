'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LogOut, Home, Wallet, ChevronDown, User, Bell } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface PanelHeaderProps {
  roleLabel?: string;
  creditBalance?: number | null;
}

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

function roleBadgeStyle(role: string): string {
  switch (role) {
    case 'super_admin':
      return 'bg-gradient-to-r from-amber-500 to-rose-500 text-white';
    case 'admin':
      return 'bg-gradient-to-r from-slate-700 to-slate-900 text-white';
    case 'master':
      return 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white';
    case 'agent':
      return 'bg-gradient-to-r from-sky-500 to-blue-600 text-white';
    default:
      return 'bg-slate-900 text-white';
  }
}

function roleDisplay(role: string): string {
  if (role === 'super_admin') return 'Super Admin';
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function breadcrumbFor(pathname: string | null): { parent: string; current: string } {
  if (!pathname) return { parent: '', current: 'Dashboard' };
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 1) return { parent: '', current: cap(parts[0]) };
  if (parts.length >= 2) return { parent: cap(parts[0]), current: cap(parts[1]) };
  return { parent: '', current: 'Dashboard' };
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ');
}

export function PanelHeader({ roleLabel, creditBalance }: PanelHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const crumbs = breadcrumbFor(pathname);
  const displayName = user.name || user.username || 'User';
  const initials = (displayName || '?').slice(0, 2).toUpperCase();
  const effectiveRole = roleLabel || user.role || 'user';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/80 px-6 py-3 backdrop-blur-xl">
      {/* Left: breadcrumbs */}
      <div className="flex items-center gap-2 text-[13px]">
        {crumbs.parent && (
          <>
            <span className="font-medium text-slate-400">{crumbs.parent}</span>
            <ChevronDown className="h-3 w-3 -rotate-90 text-slate-300" />
          </>
        )}
        <span className="font-semibold text-slate-800">{crumbs.current}</span>
      </div>

      {/* Right: credit, notifications, user menu */}
      <div className="flex items-center gap-2">
        {creditBalance !== null && creditBalance !== undefined && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200/80 bg-gradient-to-r from-emerald-50 to-teal-50 px-3 py-1.5 panel-card-shadow">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500 shadow-inner">
              <Wallet className="h-3.5 w-3.5 text-white" />
            </div>
            <div className="leading-tight">
              <div className="text-[8.5px] font-bold uppercase tracking-wider text-emerald-700">
                Credit Balance
              </div>
              <div className="text-xs font-black text-emerald-900">{formatInr(creditBalance)}</div>
            </div>
          </div>
        )}

        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        <button
          type="button"
          onClick={() => router.push('/')}
          className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 md:inline-flex"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Site</span>
        </button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 pr-3 transition hover:border-slate-300"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-slate-600 to-slate-900 text-[10px] font-black text-white shadow-sm">
              {initials}
            </div>
            <div className="hidden text-left sm:block">
              <div className="text-[11px] font-bold text-slate-800">{displayName}</div>
              <div
                className={`inline-flex rounded px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider ${roleBadgeStyle(
                  effectiveRole
                )}`}
              >
                {roleDisplay(effectiveRole)}
              </div>
            </div>
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 panel-card-shadow-lg">
              <div className="border-b border-slate-100 px-3 pb-2 pt-1">
                <div className="text-[11px] font-bold text-slate-800">{displayName}</div>
                <div className="text-[10px] text-slate-500">@{user.username || '—'}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  router.push('/my-profile');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[11px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <User className="h-3.5 w-3.5 text-slate-500" />
                My Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  router.push('/');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[11px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <Home className="h-3.5 w-3.5 text-slate-500" />
                Visit Site
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={async () => {
                  setMenuOpen(false);
                  await logout();
                  router.push('/login');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
