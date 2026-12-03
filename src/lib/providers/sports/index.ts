import { getServerEnv } from '@/lib/env';
import { MockSportsProvider } from './mock-provider';
import { FancyOddsProvider } from './fancyodds-provider';
import type { SportsDataProvider } from './types';

let cached: SportsDataProvider | null = null;

export function getSportsProvider(): SportsDataProvider {
  if (cached) return cached;

  const { sportsFeedProvider } = getServerEnv();

  if (sportsFeedProvider === 'api') {
    cached = new FancyOddsProvider();
    return cached;
  }

  cached = new MockSportsProvider();
  return cached;
}

export type { SportsDataProvider, OddsTick, MatchFilter } from './types';
