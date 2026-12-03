'use client';

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

export interface HierarchyStats {
  users_count: number;
  agents_count: number;
  masters_count: number;
  downline_wallet_balance: number;
  downline_exposure: number;
  open_bets: number;
  today_turnover: number;
  pending_deposits: number;
  pending_withdrawals: number;
}

export interface DownlineMember {
  id: string;
  username: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: string;
  parent_id: string | null;
  credit_balance: number;
  commission_pct: number;
  status: string;
  created_at: string;
  wallet_balance?: number;
  wallet_exposure?: number;
}

export interface TurnoverPoint {
  day: string;
  turnover: number;
  bet_count: number;
}

interface HierarchyContextShape {
  stats: HierarchyStats | null;
  turnoverSeries: TurnoverPoint[];
  myCredit: number;
  myRole: string;
  loading: boolean;
  refresh: () => Promise<void>;
  distributeCredit: (toUserId: string, amount: number, note: string) => Promise<{ success: boolean; message?: string }>;
  reclaimCredit: (fromUserId: string, amount: number, note: string) => Promise<{ success: boolean; message?: string }>;
  createDownline: (data: {
    role: 'admin' | 'master' | 'agent' | 'user';
    username: string;
    email: string;
    password: string;
    phone?: string;
    commissionPct?: number;
  }) => Promise<{ success: boolean; message?: string }>;
  listChildren: (role?: string) => Promise<DownlineMember[]>;
  listAllDownline: () => Promise<DownlineMember[]>;
}

const HierarchyContext = createContext<HierarchyContextShape | null>(null);

async function apiPost<T = unknown>(path: string, body: unknown, token: string | null): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function apiGet<T = unknown>(path: string, token: string | null): Promise<T> {
  const res = await fetch(path, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.json();
}

export function HierarchyProvider({ children }: { children: ReactNode }) {
  const { user, isLoggedIn, accessToken } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState<HierarchyStats | null>(null);
  const [turnoverSeries, setTurnoverSeries] = useState<TurnoverPoint[]>([]);
  const [myCredit, setMyCredit] = useState<number>(0);
  const [myRole, setMyRole] = useState<string>('user');
  const [loading, setLoading] = useState<boolean>(true);

  const refresh = useCallback(async () => {
    if (!isLoggedIn || !accessToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiGet<{
        success: boolean;
        stats?: HierarchyStats;
        turnover?: TurnoverPoint[];
        credit_balance?: number;
        role?: string;
      }>('/api/panel/overview', accessToken);
      if (data.success) {
        setStats(data.stats || null);
        setTurnoverSeries(data.turnover || []);
        setMyCredit(data.credit_balance || 0);
        setMyRole(data.role || user.role || 'user');
      }
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, accessToken, user.role]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const distributeCredit = useCallback(
    async (toUserId: string, amount: number, note: string) => {
      const res = await apiPost<{ success: boolean; message?: string }>(
        '/api/panel/credit/distribute',
        { to_user_id: toUserId, amount, note },
        accessToken
      );
      if (res.success) {
        showToast('Credit distributed successfully', 'success');
        refresh();
      }
      return res;
    },
    [accessToken, showToast, refresh]
  );

  const reclaimCredit = useCallback(
    async (fromUserId: string, amount: number, note: string) => {
      const res = await apiPost<{ success: boolean; message?: string }>(
        '/api/panel/credit/reclaim',
        { from_user_id: fromUserId, amount, note },
        accessToken
      );
      if (res.success) {
        showToast('Credit reclaimed successfully', 'success');
        refresh();
      }
      return res;
    },
    [accessToken, showToast, refresh]
  );

  const createDownline = useCallback(
    async (data: Parameters<HierarchyContextShape['createDownline']>[0]) => {
      const res = await apiPost<{ success: boolean; message?: string }>(
        '/api/panel/downline/create',
        data,
        accessToken
      );
      if (res.success) {
        showToast(`${data.role} account created`, 'success');
        refresh();
      }
      return res;
    },
    [accessToken, showToast, refresh]
  );

  const listChildren = useCallback(
    async (role?: string): Promise<DownlineMember[]> => {
      const qs = role ? `?role=${encodeURIComponent(role)}&depth=direct` : '?depth=direct';
      const res = await apiGet<{ success: boolean; members: DownlineMember[] }>(
        `/api/panel/downline/list${qs}`,
        accessToken
      );
      return res.members || [];
    },
    [accessToken]
  );

  const listAllDownline = useCallback(async (): Promise<DownlineMember[]> => {
    const res = await apiGet<{ success: boolean; members: DownlineMember[] }>(
      '/api/panel/downline/list?depth=all',
      accessToken
    );
    return res.members || [];
  }, [accessToken]);

  return (
    <HierarchyContext.Provider
      value={{
        stats,
        turnoverSeries,
        myCredit,
        myRole,
        loading,
        refresh,
        distributeCredit,
        reclaimCredit,
        createDownline,
        listChildren,
        listAllDownline,
      }}
    >
      {children}
    </HierarchyContext.Provider>
  );
}

export function useHierarchy(): HierarchyContextShape {
  const ctx = useContext(HierarchyContext);
  if (!ctx) throw new Error('useHierarchy must be used within HierarchyProvider');
  return ctx;
}
