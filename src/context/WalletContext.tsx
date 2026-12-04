'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { Transaction } from '@/types';
import { dummyTransactions } from '@/data/user';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { isLiveSupabaseActive } from '@/lib/env';

export interface StakePresetItem {
  label: string;
  value: number;
}

export const DEFAULT_STAKE_PRESETS: StakePresetItem[] = [
  { label: '100', value: 100 },
  { label: '500', value: 500 },
  { label: '1,000', value: 1000 },
  { label: '5,000', value: 5000 },
  { label: '10,000', value: 10000 },
  { label: '50,000', value: 50000 },
  { label: '1,00,000', value: 100000 },
  { label: '5,00,000', value: 500000 },
];

export interface DepositPayload {
  amount: number;
  method: 'UPI' | 'BANK' | 'CRYPTO' | 'WHATSAPP DEPOSIT';
  providerOption: string;
  utrOrRef?: string;
}

export interface WithdrawalAccountPayload {
  method: 'BANK' | 'CRYPTO';
  providerOption: string;
  displayName?: string;
  accountNumber?: string;
  holderName?: string;
  bankName?: string;
  branchName?: string;
  ifscCode?: string;
  cryptoCurrency?: string;
  walletAddress?: string;
}

interface WalletContextType {
  balance: number;
  bonusBalance: number;
  exposure: number;
  transactions: Transaction[];
  stakePresets: StakePresetItem[];
  isLoadingWallet: boolean;
  refreshWallet: () => Promise<void>;
  applyWalletUpdate: (newBalance: number, newExposure?: number, newTx?: Transaction) => void;
  submitDeposit: (payload: DepositPayload) => Promise<boolean>;
  saveWithdrawalAccount: (payload: WithdrawalAccountPayload) => Promise<boolean>;
  updateStakePresets: (presets: StakePresetItem[]) => Promise<void>;
}

const WalletContext = createContext<WalletContextType | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const { user, isLoggedIn, accessToken, syncLocalUser } = useAuth();
  const { showToast } = useToast();

  const [balance, setBalance] = useState<number>(user.balance);
  const [bonusBalance, setBonusBalance] = useState<number>(0);
  const [exposure, setExposure] = useState<number>(user.exposure);
  const [transactions, setTransactions] = useState<Transaction[]>(dummyTransactions);
  const [stakePresets, setStakePresets] = useState<StakePresetItem[]>(DEFAULT_STAKE_PRESETS);
  const [isLoadingWallet, setIsLoadingWallet] = useState<boolean>(false);

  // Sync local demo user balance when user changes
  useEffect(() => {
    if (!isLiveSupabaseActive()) {
      setBalance(user.balance);
      setExposure(user.exposure);
    }
  }, [user.balance, user.exposure]);

  // Load saved stake presets from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem('lotus777_stake_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 8) {
          setStakePresets(
            parsed.map((p) => ({
              label: p.label || String(p.value),
              value: Number(p.value) || 100,
            }))
          );
        }
      }
    } catch {
      // ignore
    }
  }, []);

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const refreshWallet = useCallback(async () => {
    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;
    if (!supabase || !isLoggedIn || !UUID_REGEX.test(user.id)) return;

    setIsLoadingWallet(true);
    try {
      const { data: walletRow } = await supabase
        .from('wallets')
        .select('balance, bonus_balance, exposure')
        .eq('user_id', user.id)
        .single();

      if (walletRow) {
        setBalance(Number(walletRow.balance));
        setBonusBalance(Number(walletRow.bonus_balance));
        setExposure(Number(walletRow.exposure));
      }

      if (accessToken) {
        const res = await fetch('/api/transactions', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const json = await res.json();
        if (json?.success && Array.isArray(json.transactions)) {
          setTransactions(
            json.transactions.map((t: Record<string, unknown>) => ({
              id: String(t.id),
              type: t.type as Transaction['type'],
              amount: Math.abs(Number(t.amount)),
              description: String(t.description || ''),
              date: String(t.created_at || '').slice(0, 10),
              balance: Number(t.balance_after || 0),
            }))
          );
        }
      }
    } finally {
      setIsLoadingWallet(false);
    }
  }, [isLoggedIn, user.id, accessToken]);

  // Subscribe to Supabase Realtime wallet changes (instant balance sync on API webhook updates)
  useEffect(() => {
    const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;
    if (!supabase || !isLoggedIn) return;

    refreshWallet();

    const channel = supabase
      .channel(`wallet-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'wallets',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const next = payload.new as { balance?: number; bonus_balance?: number; exposure?: number };
          if (typeof next.balance === 'number') setBalance(Number(next.balance));
          if (typeof next.bonus_balance === 'number') setBonusBalance(Number(next.bonus_balance));
          if (typeof next.exposure === 'number') setExposure(Number(next.exposure));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isLoggedIn, user.id, refreshWallet]);

  const applyWalletUpdate = useCallback(
    (newBalance: number, newExposure?: number, newTx?: Transaction) => {
      setBalance(newBalance);
      if (typeof newExposure === 'number') {
        setExposure(newExposure);
      }
      if (newTx) {
        setTransactions((prev) => [newTx, ...prev]);
      }
      syncLocalUser({
        balance: newBalance,
        ...(typeof newExposure === 'number' ? { exposure: newExposure } : {}),
      });
    },
    [syncLocalUser]
  );

  const submitDeposit = useCallback(
    async (payload: DepositPayload): Promise<boolean> => {
      if (!payload.amount || payload.amount <= 0) {
        showToast('Please enter a valid deposit amount', 'error');
        return false;
      }

      try {
        const res = await fetch('/api/transactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({
            action: 'deposit_request',
            amount: payload.amount,
            method: payload.method,
            providerOption: payload.providerOption,
            utrOrRef: payload.utrOrRef,
          }),
        });
        const json = await res.json();
        if (!json.success) {
          showToast(json.message || 'Deposit request failed', 'error');
          return false;
        }
        showToast(
          `Deposit request of ₹${payload.amount.toLocaleString('en-IN')} (${payload.method}) submitted!`,
          'success'
        );
        return true;
      } catch {
        showToast('Unable to submit deposit request', 'error');
        return false;
      }
    },
    [accessToken, showToast]
  );

  const saveWithdrawalAccount = useCallback(
    async (payload: WithdrawalAccountPayload): Promise<boolean> => {
      try {
        const res = await fetch('/api/transactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({
            action: 'withdrawal_account',
            account: payload,
          }),
        });
        const json = await res.json();
        if (!json.success) {
          showToast(json.message || 'Failed to save withdrawal account', 'error');
          return false;
        }
        showToast(`${payload.method} withdrawal account saved`, 'success');
        return true;
      } catch {
        showToast('Unable to save withdrawal account', 'error');
        return false;
      }
    },
    [accessToken, showToast]
  );

  const updateStakePresets = useCallback(
    async (presets: StakePresetItem[]) => {
      setStakePresets(presets);
      try {
        localStorage.setItem('lotus777_stake_settings', JSON.stringify(presets));
      } catch {
        // ignore
      }

      const supabase = isLiveSupabaseActive() ? getSupabaseBrowserClient() : null;
      if (supabase && isLoggedIn) {
        await supabase
          .from('stake_settings')
          .upsert({ user_id: user.id, presets, updated_at: new Date().toISOString() });
      }
    },
    [isLoggedIn, user.id]
  );

  return (
    <WalletContext.Provider
      value={{
        balance,
        bonusBalance,
        exposure,
        transactions,
        stakePresets,
        isLoadingWallet,
        refreshWallet,
        applyWalletUpdate,
        submitDeposit,
        saveWithdrawalAccount,
        updateStakePresets,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
}
