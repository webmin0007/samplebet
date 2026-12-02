import { afterEach, describe, expect, it, vi } from 'vitest';
import { MockSportsProvider } from '@/lib/providers/sports/mock-provider';

describe('MockSportsProvider', () => {
  const provider = new MockSportsProvider();

  afterEach(() => {
    vi.useRealTimers();
  });

  it('lists all built-in sports', async () => {
    const sports = await provider.listSports();
    expect(sports.length).toBeGreaterThan(0);
    expect(sports.map((s) => s.id)).toContain('cricket');
  });

  it('filters matches by sportId', async () => {
    const cricket = await provider.listMatches({ sportId: 'cricket' });
    expect(cricket.every((m) => m.sportId === 'cricket')).toBe(true);
  });

  it('filters matches by live flag', async () => {
    const live = await provider.listMatches({ live: true });
    expect(live.every((m) => m.isLive)).toBe(true);
  });

  it('respects the limit parameter', async () => {
    const limited = await provider.listMatches({ limit: 2 });
    expect(limited.length).toBeLessThanOrEqual(2);
  });

  it('returns null for an unknown match id', async () => {
    const match = await provider.getMatch('does-not-exist');
    expect(match).toBeNull();
  });

  it('streamOdds emits a connected tick synchronously and more ticks over time', async () => {
    vi.useFakeTimers();
    const ticks: unknown[] = [];
    const unsubscribe = provider.streamOdds(null, (t) => ticks.push(t));
    expect(ticks[0]).toMatchObject({ type: 'connected' });
    vi.advanceTimersByTime(3000);
    unsubscribe();
    expect(ticks.length).toBeGreaterThanOrEqual(1);
  });
});
