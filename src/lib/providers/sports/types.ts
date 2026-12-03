import type { ExchangeMarket, ExchangeMarketResult, Match, Sport } from '@/types';

export interface OddsTick {
  type: 'odds_tick' | 'connected' | 'closed' | 'market_update' | 'market_remove' | 'market_result' | 'event_update';
  provider?: 'api' | 'mock';
  matchId: string;
  marketIndex?: number;
  marketLabel?: string;
  backOdds?: number;
  layOdds?: number;
  backStake?: number;
  layStake?: number;
  suspended?: boolean;
  direction?: 'up' | 'down';
  market?: ExchangeMarket;
  marketRemovedId?: string;
  marketResult?: ExchangeMarketResult;
  eventPatch?: {
    inplay?: boolean;
    state?: string;
    name?: string;
  };
  timestamp: number;
}

export interface MatchFilter {
  sportId?: string;
  live?: boolean;
  limit?: number;
}

export interface SportsDataProvider {
  listSports(): Promise<Sport[]>;
  listMatches(filter?: MatchFilter): Promise<Match[]>;
  getMatch(id: string): Promise<Match | null>;
  streamOdds(matchId: string | null, onTick: (tick: OddsTick) => void): () => void;
}
