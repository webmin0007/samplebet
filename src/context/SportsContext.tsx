'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Match, Sport } from '@/types';

interface SportsContextType {
  matches: Match[];
  sports: Sport[];
  loading: boolean;
  refresh: () => void;
}

const SportsContext = createContext<SportsContextType | null>(null);

const POLL_INTERVAL_MS = 60_000;

export function SportsProvider({ children }: { children: ReactNode }) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [mRes, sRes] = await Promise.all([
        fetch('/api/sports/matches'),
        fetch('/api/sports/list'),
      ]);
      const [mJson, sJson] = await Promise.all([mRes.json(), sRes.json()]);
      if (mJson.success) setMatches(mJson.matches);
      if (sJson.success) setSports(sJson.sports);
    } catch {
      // keep existing data on network error
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    fetchData().then(() => {
      timerRef.current = setTimeout(refresh, POLL_INTERVAL_MS);
    });
  }, [fetchData]);

  useEffect(() => {
    refresh();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [refresh]);

  return (
    <SportsContext.Provider value={{ matches, sports, loading, refresh }}>
      {children}
    </SportsContext.Provider>
  );
}

export function useSports() {
  const ctx = useContext(SportsContext);
  if (!ctx) throw new Error('useSports must be used within SportsProvider');
  return ctx;
}
