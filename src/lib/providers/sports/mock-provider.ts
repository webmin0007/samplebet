import { matches } from '@/data/matches';
import { sports } from '@/data/sports';
import type { Match, Sport } from '@/types';
import type { MatchFilter, OddsTick, SportsDataProvider } from './types';

export class MockSportsProvider implements SportsDataProvider {
  async listSports(): Promise<Sport[]> {
    return sports;
  }

  async listMatches(filter?: MatchFilter): Promise<Match[]> {
    let out = matches;
    if (filter?.sportId) out = out.filter((m) => m.sportId === filter.sportId);
    if (filter?.live !== undefined) out = out.filter((m) => m.isLive === filter.live);
    if (filter?.limit) out = out.slice(0, filter.limit);
    return out;
  }

  async getMatch(id: string): Promise<Match | null> {
    return matches.find((m) => m.id === id) || null;
  }

  streamOdds(matchId: string | null, onTick: (tick: OddsTick) => void): () => void {
    const target = matchId
      ? matches.filter((m) => m.id === matchId)
      : matches.filter((m) => m.isLive).slice(0, 8);

    onTick({ type: 'connected', matchId: matchId || 'all', timestamp: Date.now() });

    if (target.length === 0) {
      return () => {};
    }

    const timer = setInterval(() => {
      const m = target[Math.floor(Math.random() * target.length)];
      const mktIdx = Math.floor(Math.random() * m.markets.length);
      const mkt = m.markets[mktIdx];
      if (!mkt || mkt.back.suspended) return;

      const deltas = [-0.02, -0.01, 0.01, 0.02];
      const delta = deltas[Math.floor(Math.random() * deltas.length)];
      const newBack = Math.max(1.02, Number((mkt.back.odds + delta).toFixed(2)));
      const newLay = Math.max(
        Number((newBack + 0.02).toFixed(2)),
        Number((mkt.lay.odds + delta).toFixed(2))
      );

      onTick({
        type: 'odds_tick',
        matchId: m.id,
        marketIndex: mktIdx,
        marketLabel: mkt.label,
        backOdds: newBack,
        layOdds: newLay,
        backStake: mkt.back.stake,
        layStake: mkt.lay.stake,
        direction: delta > 0 ? 'up' : 'down',
        timestamp: Date.now(),
      });
    }, 2500);

    return () => clearInterval(timer);
  }
}
