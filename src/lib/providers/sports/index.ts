import { getServerEnv } from '@/lib/env';
import { MockSportsProvider } from './mock-provider';
import type { SportsDataProvider } from './types';

let cached: SportsDataProvider | null = null;

export function getSportsProvider(): SportsDataProvider {
  if (cached) return cached;

  const { sportsFeedProvider } = getServerEnv();

  if (sportsFeedProvider === 'api') {
    // Future: return new ApiSportsProvider(getServerEnv().sportsFeedWsUrl, ...).
    // For now we fall through to the mock so the app keeps working until the real
    // provider class is implemented and swapped in here.
    cached = new MockSportsProvider();
    return cached;
  }

  cached = new MockSportsProvider();
  return cached;
}

export type { SportsDataProvider, OddsTick, MatchFilter } from './types';
