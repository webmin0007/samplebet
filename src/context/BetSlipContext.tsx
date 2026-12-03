'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { BetSelection, PlacedBet } from '@/types';
import { dummyBets } from '@/data/user';
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import { useToast } from '@/context/ToastContext';
import { isLiveSupabaseActive } from '@/lib/env';
import { computeBetRiskAndProfit } from '@/lib/providers/sports/odds-math';

interface BetSlipContextType {
  selections: BetSelection[];
  placedBets: PlacedBet[];
  multiMarketIds: string[];
  activeInlineSelectionId: string | null;
  oneClickEnabled: boolean;
  oneClickStake: number;
  isPlacingBet: boolean;
  setActiveInlineSelectionId: (id: string | null) => void;
  setOneClickEnabled: (enabled: boolean) => void;
  setOneClickStake: (stake: number) => void;
  addSelection: (selection: BetSelection) => void;
  removeSelection: (id: string) => void;
  clearSelections: () => void;
  updateStake: (id: string, stake: number) => void;
  updateOdds: (id: string, odds: number) => void;
  toggleMultiMarket: (matchId: string) => void;
  isMultiMarket: (matchId: string) => boolean;
  placeBets: () => Promise<{ success: boolean; message: string }>;
  isSelected: (matchId: string, marketLabel: string, type: 'back' | 'lay') => boolean;
  refreshBets: () => Promise<void>;
}

const BetSlipContext = createContext<BetSlipContextType | null>(null);

export function BetSlipProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn, accessToken } = useAuth();
  const { balance, exposure, applyWalletUpdate } = useWallet();
  const { showToast } = useToast();

  const [selections, setSelections] = useState<BetSelection[]>([]);
  const [placedBets, setPlacedBets] = useState<PlacedBet[]>(dummyBets);
  const [multiMarketIds, setMultiMarketIds] = useState<string[]>([]);
  const [activeInlineSelectionId, setActiveInlineSelectionId] = useState<string | null>(null);
  const [oneClickEnabled, setOneClickEnabled] = useState<boolean>(false);
  const [oneClickStake, setOneClickStake] = useState<number>(100);
  const [isPlacingBet, setIsPlacingBet] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem('reddy66_multi_markets');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setMultiMarketIds(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleMultiMarket = useCallback(
    (matchId: string) => {
      setMultiMarketIds((prev) => {
        const exists = prev.includes(matchId);
        const next = exists ? prev.filter((id) => id !== matchId) : [...prev, matchId];
        try {
          localStorage.setItem('reddy66_multi_markets', JSON.stringify(next));
        } catch {
          // ignore
        }
        showToast(exists ? 'Removed from Multi Markets' : 'Added to Multi Markets', 'success');
        return next;
      });
    },
    [showToast]
  );

  const isMultiMarket = useCallback(
    (matchId: string) => multiMarketIds.includes(matchId),
    [multiMarketIds]
  );

  const refreshBets = useCallback(async () => {
    if (!isLiveSupabaseActive() || !isLoggedIn || !accessToken) return;
    try {
      const res = await fetch('/api/bets', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = await res.json();
      if (json?.success && Array.isArray(json.bets)) {
        setPlacedBets(json.bets);
      }
    } catch {
      // keep current state on network failure
    }
  }, [isLoggedIn, accessToken]);

  useEffect(() => {
    if (isLiveSupabaseActive() && isLoggedIn) {
      refreshBets();
    } else if (!isLiveSupabaseActive()) {
      setPlacedBets(dummyBets);
    }
  }, [isLoggedIn, refreshBets]);

  const addSelection = useCallback((selection: BetSelection) => {
    setSelections((prev) => {
      const existingIndex = prev.findIndex(
        (s) =>
          s.matchId === selection.matchId &&
          s.marketLabel === selection.marketLabel &&
          s.type === selection.type
      );
      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex] = selection;
        return updated;
      }
      return [...prev, selection];
    });
  }, []);

  const removeSelection = useCallback((id: string) => {
    setSelections((prev) => prev.filter((s) => s.id !== id));
    setActiveInlineSelectionId((prev) => (prev === id ? null : prev));
  }, []);

  const clearSelections = useCallback(() => {
    setSelections([]);
    setActiveInlineSelectionId(null);
  }, []);

  const updateStake = useCallback((id: string, stake: number) => {
    setSelections((prev) => prev.map((s) => (s.id === id ? { ...s, stake } : s)));
  }, []);

  const updateOdds = useCallback((id: string, odds: number) => {
    setSelections((prev) => prev.map((s) => (s.id === id ? { ...s, odds } : s)));
  }, []);

  const placeBets = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    if (selections.length === 0) {
      showToast('Choose an event first', 'error');
      return { success: false, message: 'Choose an event first' };
    }

    const zeroStake = selections.some((s) => !s.stake || s.stake <= 0);
    if (zeroStake) {
      showToast('Add a valid stake to each pick', 'error');
      return { success: false, message: 'Add a valid stake to each pick' };
    }

    const totalLiability = selections.reduce((sum, s) => {
      const risk = computeBetRiskAndProfit({
        format: s.format,
        type: s.type,
        odds: s.odds,
        stake: s.stake || 0,
        line: s.line,
        rate: s.rate,
      });
      return sum + risk.liability;
    }, 0);

    if (totalLiability > balance) {
      showToast('Insufficient available balance', 'error');
      return { success: false, message: 'Insufficient available balance' };
    }

    setIsPlacingBet(true);
    try {
      const res = await fetch('/api/bets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ selections }),
      });
      const json = await res.json();

      if (!json.success) {
        showToast(json.message || 'Unable to place bet', 'error');
        return { success: false, message: json.message || 'Unable to place bet' };
      }

      const newPlacedBets: PlacedBet[] = json.placedBets || [];
      setPlacedBets((prev) => [...newPlacedBets, ...prev]);

      const nextBalance =
        typeof json.balance === 'number' ? json.balance : balance - totalLiability;
      applyWalletUpdate(nextBalance, exposure + totalLiability, {
        id: `txn-${Date.now()}`,
        type: 'bet',
        amount: totalLiability,
        description: `Bet: ${selections.map((s) => s.marketLabel).join(', ')}`,
        date: new Date().toISOString().slice(0, 10),
        balance: nextBalance,
      });

      setSelections([]);
      setActiveInlineSelectionId(null);
      showToast(`${newPlacedBets.length} bet(s) placed successfully!`, 'success');
      return { success: true, message: `${newPlacedBets.length} bet(s) placed successfully!` };
    } catch {
      showToast('Network error while placing bet', 'error');
      return { success: false, message: 'Network error while placing bet' };
    } finally {
      setIsPlacingBet(false);
    }
  }, [selections, balance, exposure, accessToken, applyWalletUpdate, showToast]);

  const isSelected = useCallback(
    (matchId: string, marketLabel: string, type: 'back' | 'lay') => {
      return selections.some(
        (s) => s.matchId === matchId && s.marketLabel === marketLabel && s.type === type
      );
    },
    [selections]
  );

  return (
    <BetSlipContext.Provider
      value={{
        selections,
        placedBets,
        multiMarketIds,
        activeInlineSelectionId,
        oneClickEnabled,
        oneClickStake,
        isPlacingBet,
        setActiveInlineSelectionId,
        setOneClickEnabled,
        setOneClickStake,
        addSelection,
        removeSelection,
        clearSelections,
        updateStake,
        updateOdds,
        toggleMultiMarket,
        isMultiMarket,
        placeBets,
        isSelected,
        refreshBets,
      }}
    >
      {children}
    </BetSlipContext.Provider>
  );
}

export function useBetSlip() {
  const ctx = useContext(BetSlipContext);
  if (!ctx) throw new Error('useBetSlip must be used within BetSlipProvider');
  return ctx;
}
