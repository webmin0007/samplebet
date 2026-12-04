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
import type { ExchangeMarket, ExchangeMarketResult } from '@/types';

export type FeedConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'simulated';

export interface LiveMarketTick {
  matchId: string;
  marketIndex: number;
  marketLabel: string;
  backOdds: number;
  layOdds: number;
  backStake: number;
  layStake: number;
  suspended?: boolean;
  direction?: 'up' | 'down';
  timestamp: number;
}

export interface LiveEventPatch {
  inplay?: boolean;
  state?: string;
  name?: string;
}

interface LiveFeedContextType {
  connectionStatus: FeedConnectionStatus;
  subscribedMatchId: string | null;
  subscribeMatch: (matchId: string | null) => void;
  getLiveMarketTick: (matchId: string, marketIndex: number) => LiveMarketTick | null;
  getLiveExchangeMarket: (matchId: string, marketId: string) => ExchangeMarket | null;
  getLiveExchangeMarketsForMatch: (matchId: string) => ExchangeMarket[];
  isMarketRemoved: (matchId: string, marketId: string) => boolean;
  getLiveMarketResults: (matchId: string) => ExchangeMarketResult[];
  getEventPatch: (matchId: string) => LiveEventPatch | null;
}

const LiveFeedContext = createContext<LiveFeedContextType | null>(null);

export function LiveFeedProvider({ children }: { children: ReactNode }) {
  const [connectionStatus, setConnectionStatus] = useState<FeedConnectionStatus>('connecting');
  const [subscribedMatchId, setSubscribedMatchId] = useState<string | null>(null);
  const [ticksByMatch, setTicksByMatch] = useState<Record<string, Record<number, LiveMarketTick>>>(
    {}
  );
  const [marketsByMatch, setMarketsByMatch] = useState<
    Record<string, Record<string, ExchangeMarket>>
  >({});
  const [removedByMatch, setRemovedByMatch] = useState<Record<string, Record<string, true>>>({});
  const [resultsByMatch, setResultsByMatch] = useState<
    Record<string, Record<string, ExchangeMarketResult>>
  >({});
  const [eventPatchesByMatch, setEventPatchesByMatch] = useState<Record<string, LiveEventPatch>>(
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

  const handleMarketUpdate = useCallback((matchId: string, market: ExchangeMarket) => {
    if (!matchId || !market?.id) return;
    setMarketsByMatch((prev) => ({
      ...prev,
      [matchId]: {
        ...(prev[matchId] || {}),
        [market.id]: market,
      },
    }));
    setRemovedByMatch((prev) => {
      if (!prev[matchId]?.[market.id]) return prev;
      const nextMatch = { ...prev[matchId] };
      delete nextMatch[market.id];
      return { ...prev, [matchId]: nextMatch };
    });
  }, []);

  const handleMarketRemove = useCallback((matchId: string, marketId: string) => {
    if (!matchId || !marketId) return;
    setRemovedByMatch((prev) => ({
      ...prev,
      [matchId]: {
        ...(prev[matchId] || {}),
        [marketId]: true,
      },
    }));
  }, []);

  const handleMarketResult = useCallback((matchId: string, result: ExchangeMarketResult) => {
    if (!matchId || !result?.marketId) return;
    setResultsByMatch((prev) => ({
      ...prev,
      [matchId]: {
        ...(prev[matchId] || {}),
        [result.marketId]: result,
      },
    }));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const externalWsUrl = envConfig.liveOddsWsUrl;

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

    const streamUrl = subscribedMatchId
      ? `/api/odds/stream?matchId=${encodeURIComponent(subscribedMatchId)}`
      : '/api/odds/stream';

    const evtSource = new EventSource(streamUrl);
    evtSource.onopen = () =>
      setConnectionStatus((prev) => (prev === 'connected' ? 'connected' : 'simulated'));

    evtSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed?.type === 'connected') {
          setConnectionStatus(parsed.provider === 'api' ? 'connected' : 'simulated');
        } else if (parsed?.type === 'odds_tick') {
          handleIncomingTick(parsed as LiveMarketTick);
        } else if (parsed?.type === 'market_update' && parsed.market) {
          handleMarketUpdate(parsed.matchId, parsed.market as ExchangeMarket);
        } else if (parsed?.type === 'market_remove' && parsed.marketRemovedId) {
          handleMarketRemove(parsed.matchId, parsed.marketRemovedId);
        } else if (parsed?.type === 'market_result' && parsed.marketResult) {
          handleMarketResult(parsed.matchId, parsed.marketResult as ExchangeMarketResult);
        } else if (parsed?.type === 'event_update' && parsed.eventPatch) {
          setEventPatchesByMatch((prev) => ({
            ...prev,
            [parsed.matchId]: { ...(prev[parsed.matchId] || {}), ...parsed.eventPatch },
          }));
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
  }, [
    subscribedMatchId,
    handleIncomingTick,
    handleMarketUpdate,
    handleMarketRemove,
    handleMarketResult,
  ]);

  const getLiveMarketTick = useCallback(
    (matchId: string, marketIndex: number): LiveMarketTick | null => {
      return ticksByMatch[matchId]?.[marketIndex] || null;
    },
    [ticksByMatch]
  );

  const getLiveExchangeMarket = useCallback(
    (matchId: string, marketId: string): ExchangeMarket | null => {
      return marketsByMatch[matchId]?.[marketId] || null;
    },
    [marketsByMatch]
  );

  const getLiveExchangeMarketsForMatch = useCallback(
    (matchId: string): ExchangeMarket[] => {
      return Object.values(marketsByMatch[matchId] || {});
    },
    [marketsByMatch]
  );

  const isMarketRemoved = useCallback(
    (matchId: string, marketId: string): boolean => {
      return Boolean(removedByMatch[matchId]?.[marketId]);
    },
    [removedByMatch]
  );

  const getLiveMarketResults = useCallback(
    (matchId: string): ExchangeMarketResult[] => {
      return Object.values(resultsByMatch[matchId] || {});
    },
    [resultsByMatch]
  );

  const getEventPatch = useCallback(
    (matchId: string): LiveEventPatch | null => {
      return eventPatchesByMatch[matchId] || null;
    },
    [eventPatchesByMatch]
  );

  return (
    <LiveFeedContext.Provider
      value={{
        connectionStatus,
        subscribedMatchId,
        subscribeMatch,
        getLiveMarketTick,
        getLiveExchangeMarket,
        getLiveExchangeMarketsForMatch,
        isMarketRemoved,
        getLiveMarketResults,
        getEventPatch,
      }}
    >
      {children}
    </LiveFeedContext.Provider>
  );
}

export function useLiveFeed(): LiveFeedContextType {
  const ctx = useContext(LiveFeedContext);
  if (!ctx) {
    throw new Error('useLiveFeed must be used within LiveFeedProvider');
  }
  return ctx;
}
