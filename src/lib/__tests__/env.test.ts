import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('env', () => {
  const original = { ...process.env };

  beforeEach(() => {
    vi.resetModules();
    delete process.env.NEXT_PUBLIC_APP_MODE;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.NEXT_PUBLIC_ALLOW_DEMO_LOGIN;
    delete process.env.SPORTS_FEED_PROVIDER;
    delete process.env.CASINO_AGGREGATOR_PROVIDER;
  });

  afterEach(() => {
    process.env = { ...original };
  });

  it('isSupabaseConfigured returns false when url is a placeholder', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://your-project-id.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'real-key';
    const { isSupabaseConfigured } = await import('@/lib/env');
    expect(isSupabaseConfigured()).toBe(false);
  });

  it('isSupabaseConfigured returns true when both url and key look real', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://abc123.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'eyJ.real-jwt';
    const { isSupabaseConfigured } = await import('@/lib/env');
    expect(isSupabaseConfigured()).toBe(true);
  });

  it('getServerEnv locks sports feed to api and defaults casino aggregator to mock', async () => {
    const { getServerEnv } = await import('@/lib/env');
    const env = getServerEnv();
    expect(env.sportsFeedProvider).toBe('api');
    expect(env.casinoAggregatorProvider).toBe('mock');
  });

  it('allowDemoLogin flag parses "true" string as boolean true', async () => {
    process.env.NEXT_PUBLIC_ALLOW_DEMO_LOGIN = 'true';
    const { envConfig } = await import('@/lib/env');
    expect(envConfig.allowDemoLogin).toBe(true);
  });

  it('allowDemoLogin flag defaults to false when unset', async () => {
    const { envConfig } = await import('@/lib/env');
    expect(envConfig.allowDemoLogin).toBe(false);
  });
});
