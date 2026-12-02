'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export interface ActiveCasinoSession {
  gameId: string;
  gameName: string;
  provider: string;
  sessionToken: string;
  mode: string;
  launchUrl: string | null;
}

interface CasinoContextType {
  selectedProvider: string;
  selectedSubCategory: string;
  searchQuery: string;
  activeSession: ActiveCasinoSession | null;
  isLaunching: boolean;
  setSelectedProvider: (provider: string) => void;
  setSelectedSubCategory: (subCategory: string) => void;
  setSearchQuery: (query: string) => void;
  launchGame: (game: { gameId: string; gameName: string; provider?: string }) => Promise<ActiveCasinoSession | null>;
  closeGame: () => void;
}

const CasinoContext = createContext<CasinoContextType | null>(null);

export function CasinoProvider({ children }: { children: ReactNode }) {
  const { accessToken } = useAuth();
  const { showToast } = useToast();

  const [selectedProvider, setSelectedProvider] = useState<string>('ALL');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSession, setActiveSession] = useState<ActiveCasinoSession | null>(null);
  const [isLaunching, setIsLaunching] = useState<boolean>(false);

  const launchGame = useCallback(
    async (game: {
      gameId: string;
      gameName: string;
      provider?: string;
    }): Promise<ActiveCasinoSession | null> => {
      setIsLaunching(true);
      try {
        const res = await fetch('/api/casino/launch', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify(game),
        });
        const json = await res.json();
        if (!json.success) {
          showToast(json.message || 'Unable to launch game', 'error');
          return null;
        }

        const session: ActiveCasinoSession = {
          gameId: json.gameId,
          gameName: json.gameName,
          provider: json.provider || game.provider || 'Aggregator',
          sessionToken: json.sessionToken,
          mode: json.mode || 'demo',
          launchUrl: json.launchUrl || null,
        };
        setActiveSession(session);
        return session;
      } catch {
        showToast('Failed to connect to casino game server', 'error');
        return null;
      } finally {
        setIsLaunching(false);
      }
    },
    [accessToken, showToast]
  );

  const closeGame = useCallback(() => {
    setActiveSession(null);
  }, []);

  return (
    <CasinoContext.Provider
      value={{
        selectedProvider,
        selectedSubCategory,
        searchQuery,
        activeSession,
        isLaunching,
        setSelectedProvider,
        setSelectedSubCategory,
        setSearchQuery,
        launchGame,
        closeGame,
      }}
    >
      {children}
    </CasinoContext.Provider>
  );
}

export function useCasino() {
  const ctx = useContext(CasinoContext);
  if (!ctx) throw new Error('useCasino must be used within CasinoProvider');
  return ctx;
}
