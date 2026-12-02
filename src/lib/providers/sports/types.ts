import type { Match, Sport } from '@/types';

export interface OddsTick {
  type: 'odds_tick' | 'connected' | 'closed';
  matchId: string;
  marketIndex?: number;
  marketLabel?: string;
  backOdds?: number;
  layOdds?: number;
  backStake?: number;
  layStake?: number;
  direction?: 'up' | 'down';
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
