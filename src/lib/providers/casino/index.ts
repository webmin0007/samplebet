import { getServerEnv } from '@/lib/env';
import { MockCasinoProvider } from './mock-provider';
import type { CasinoAggregatorProvider } from './types';

let cached: CasinoAggregatorProvider | null = null;

export function getCasinoProvider(): CasinoAggregatorProvider {
  if (cached) return cached;

  const { casinoAggregatorProvider } = getServerEnv();

  if (casinoAggregatorProvider === 'api') {
    // Future: real aggregator client (HMAC + API URL). Falls back to mock
    // until the real provider implementation lands.
    cached = new MockCasinoProvider();
    return cached;
  }

  cached = new MockCasinoProvider();
  return cached;
}

export type { CasinoAggregatorProvider, LaunchGameInput, LaunchGameResult } from './types';
