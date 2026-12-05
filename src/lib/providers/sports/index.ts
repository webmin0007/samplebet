import { FancyOddsProvider } from './fancyodds-provider';
import type { SportsDataProvider } from './types';

let cached: SportsDataProvider | null = null;

export function getSportsProvider(): SportsDataProvider {
  if (cached) return cached;
  cached = new FancyOddsProvider();
  return cached;
}

export type { SportsDataProvider, OddsTick, MatchFilter } from './types';
