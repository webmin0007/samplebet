'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import { envConfig } from '@/lib/env';

export type FeedConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'simulated';

export interface LiveMarketTick {
  matchId: string;
  marketIndex: number;
  marketLabel: string;
  backOdds: number;
  layOdds: number;
  backStake: number;
  layStake: number;
  direction: 'up' | 'down';
  timestamp: number;
}

interface LiveFeedContextType {
  connectionStatus: FeedConnectionStatus;
  subscribedMatchId: string | null;
  subscribeMatch: (matchId: string | null) => void;
  getLiveMarketTick: (matchId: string, marketIndex: number) => LiveMarketTick | null;
}

const LiveFeedContext = createContext<LiveFeedContextType | null>(null);

export function LiveFeedProvider({ children }: { children: ReactNode }) {
  const [connectionStatus, setConnectionStatus] = useState<FeedConnectionStatus>('connecting');
  const [subscribedMatchId, setSubscribedMatchId] = useState<string | null>(null);
  const [ticksByMatch, setTicksByMatch] = useState<Record<string, Record<number, LiveMarketTick>>>(
    {}
  );
  const wsRef = useRef<WebSocket | null>(null);

  const subscribeMatch = useCallback((matchId: string | null) => {
    setSubscribedMatchId(matchId);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && matchId) {
      wsRef.current.send(JSON.stringify({ action: 'subscribe', matchId }));
    }
  }, []);

  const handleIncomingTick = useCallback((tick: LiveMarketTick) => {
    if (tick.matchId === undefined || tick.marketIndex === undefined) return;
    setTicksByMatch((prev) => ({
      ...prev,
      [tick.matchId]: {
        ...(prev[tick.matchId] || {}),
        [tick.marketIndex]: tick,
      },
    }));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const externalWsUrl = envConfig.liveOddsWsUrl;

    // 1. Connect to external paid Sports WebSocket if configured in .env.local
    if (externalWsUrl) {
      setConnectionStatus('connecting');
      const ws = new WebSocket(externalWsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionStatus('connected');
        if (subscribedMatchId) {
          ws.send(JSON.stringify({ action: 'subscribe', matchId: subscribedMatchId }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data?.type === 'odds_tick') {
            handleIncomingTick(data as LiveMarketTick);
          }
        } catch {
          // ignore malformed tick
        }
      };

      ws.onerror = () => setConnectionStatus('disconnected');
      ws.onclose = () => setConnectionStatus('disconnected');

      return () => {
        ws.close();
        wsRef.current = null;
      };
    }

    // 2. Built-in SSE live odds feed (/api/odds/stream) when no external WSS URL is set
    const streamUrl = subscribedMatchId
      ? `/api/odds/stream?matchId=${encodeURIComponent(subscribedMatchId)}`
      : '/api/odds/stream';

    const evtSource = new EventSource(streamUrl);
    evtSource.onopen = () => setConnectionStatus('simulated');
    evtSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed?.type === 'connected') {
          setConnectionStatus('simulated');
        } else if (parsed?.type === 'odds_tick') {
          handleIncomingTick(parsed as LiveMarketTick);
        }
      } catch {
        // ignore parse errors
      }
    };
    evtSource.onerror = () => {
      setConnectionStatus('disconnected');
    };

    return () => {
      evtSource.close();
    };
  }, [subscribedMatchId, handleIncomingTick]);

  const getLiveMarketTick = useCallback(
    (matchId: string, marketIndex: number): LiveMarketTick | null => {
      return ticksByMatch[matchId]?.[marketIndex] || null;
    },
    [ticksByMatch]
  );

  return (
    <LiveFeedContext.Provider
      value={{
        connectionStatus,
        subscribedMatchId,
        subscribeMatch,
        getLiveMarketTick,
      }}
    >
      {children}
    </LiveFeedContext.Provider>
  );
}

export function useLiveFeed() {
  const ctx = useContext(LiveFeedContext);
  if (!ctx) throw new Error('useLiveFeed must be used within LiveFeedProvider');
  return ctx;
}
