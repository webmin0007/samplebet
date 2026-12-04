import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OpenSseOptions } from '../fancyodds-http';
import type { OddsTick } from '../types';

const state = vi.hoisted(() => ({
  streamOpenCount: 0,
  lastStreamPath: '',
  activeSseOpts: null as OpenSseOptions | null,
}));

vi.mock('../fancyodds-http', async () => {
  const actual = await vi.importActual<typeof import('../fancyodds-http')>('../fancyodds-http');
  return {
    ...actual,
    fetchJsonIPv4: vi.fn(async (_baseUrl: string, pathAndQuery: string) => {
      if (pathAndQuery === '/v1/me') {
        return {
          status: 200,
          notModified: false,
          data: {
            client: 'Test',
            sports: ['cricket', 'soccer'],
            limits: { maxStreams: 1, maxEventsPerStream: 5, ratePerSec: 10 },
          },
        };
      }
      if (pathAndQuery === '/v1/sports') {
        return {
          status: 200,
          notModified: false,
          data: {
            sports: [
              { id: 'cricket', name: 'Cricket' },
              { id: 'soccer', name: 'Soccer' },
            ],
          },
        };
      }
      if (pathAndQuery === '/v1/events') {
        return {
          status: 200,
          notModified: false,
          data: {
            events: [
              {
                id: 'ev_soc1',
                name: 'Arsenal v Chelsea',
                sport: 'soccer',
                competition: { id: 'cp_epl', name: 'Premier League' },
                state: 'inplay',
                inplay: true,
                marketCount: 1,
              },
            ],
          },
        };
      }
      if (pathAndQuery.startsWith('/v1/odds')) {
        return {
          status: 200,
          notModified: false,
          data: {
            events: [
              {
                id: 'ev_soc1',
                name: 'Arsenal v Chelsea',
                sport: 'soccer',
                competition: { id: 'cp_epl', name: 'Premier League' },
                state: 'inplay',
                inplay: true,
                markets: [
                  {
                    id: 'mk_mo1',
                    name: 'Match Odds',
                    type: 'match_odds',
                    format: 'decimal',
                    status: 'OPEN',
                    runners: [
                      { id: 'r1', name: 'Arsenal', back: [{ price: 1.9, size: 500 }], lay: [{ price: 1.92, size: 500 }] },
                      { id: 'r2', name: 'Chelsea', back: [{ price: 4.1, size: 300 }], lay: [{ price: 4.2, size: 300 }] },
                      { id: 'r3', name: 'The Draw', back: [{ price: 3.5, size: 400 }], lay: [{ price: 3.6, size: 400 }] },
                    ],
                  },
                ],
              },
            ],
            next: 'tok_1',
          },
        };
      }
      if (pathAndQuery === '/v1/events/ev_soc1') {
        return {
          status: 200,
          notModified: false,
          data: {
            id: 'ev_soc1',
            name: 'Arsenal v Chelsea',
            sport: 'soccer',
            competition: { id: 'cp_epl', name: 'Premier League' },
            state: 'inplay',
            inplay: true,
            markets: [
              {
                id: 'mk_mo1',
                name: 'Match Odds',
                type: 'match_odds',
                format: 'decimal',
                status: 'OPEN',
                runners: [
                  { id: 'r1', name: 'Arsenal', back: [{ price: 1.9, size: 500 }], lay: [{ price: 1.92, size: 500 }] },
                  { id: 'r2', name: 'Chelsea', back: [{ price: 4.1, size: 300 }], lay: [{ price: 4.2, size: 300 }] },
                  { id: 'r3', name: 'The Draw', back: [{ price: 3.5, size: 400 }], lay: [{ price: 3.6, size: 400 }] },
                ],
              },
            ],
          },
        };
      }
      if (pathAndQuery === '/v1/events/ev_soc1/results') {
        return {
          status: 200,
          notModified: false,
          data: { event: 'ev_soc1', markets: [] },
        };
      }
      return { status: 404, notModified: false, data: null };
    }),
    openFancyOddsSseStream: vi.fn((opts: OpenSseOptions) => {
      state.streamOpenCount++;
      state.lastStreamPath = opts.pathAndQuery;
      state.activeSseOpts = opts;
      queueMicrotask(() => {
        opts.onOpen?.();
        opts.onFrame({ event: 'ready', data: '{"events":1}' });
        opts.onFrame({
          id: 's.1.1',
          event: 'market-update',
          data: JSON.stringify({
            event: 'ev_soc1',
            market: {
              id: 'mk_mo1',
              name: 'Match Odds',
              type: 'match_odds',
              format: 'decimal',
              status: 'OPEN',
              runners: [
                { id: 'r1', name: 'Arsenal', back: [{ price: 1.95, size: 550 }], lay: [{ price: 1.97, size: 550 }] },
                { id: 'r2', name: 'Chelsea', back: [{ price: 4.1, size: 300 }], lay: [{ price: 4.2, size: 300 }] },
                { id: 'r3', name: 'The Draw', back: [{ price: 3.5, size: 400 }], lay: [{ price: 3.6, size: 400 }] },
              ],
            },
          }),
        });
      });
      return {
        close: () => {},
      };
    }),
  };
});

describe('FancyOddsProvider with mocked IPv4 HTTP+SSE transport', () => {
  const originalProvider = process.env.SPORTS_FEED_PROVIDER;
  const originalUrl = process.env.SPORTS_FEED_WS_URL;
  const originalKey = process.env.SPORTS_FEED_API_KEY;

  afterEach(async () => {
    const mod = await import('../fancyodds-provider');
    mod.getFancyOddsManager().dispose();
    state.streamOpenCount = 0;
    state.lastStreamPath = '';
    state.activeSseOpts = null;
    process.env.SPORTS_FEED_PROVIDER = originalProvider;
    process.env.SPORTS_FEED_WS_URL = originalUrl;
    process.env.SPORTS_FEED_API_KEY = originalKey;
    vi.resetModules();
  });

  it('normalizes soccer->football, hydrates /v1/odds, fetches full match, and multiplexes 1 SSE stream', async () => {
    process.env.SPORTS_FEED_PROVIDER = 'api';
    process.env.SPORTS_FEED_WS_URL = 'https://api-sandbox.fancyodds.live';
    process.env.SPORTS_FEED_API_KEY = 'test_key';

    const { FancyOddsProvider } = await import('../fancyodds-provider');
    const provider = new FancyOddsProvider();

    const sports = await provider.listSports();
    expect(sports.map((s) => s.id)).toContain('football');

    const matches = await provider.listMatches({ sportId: 'football' });
    expect(matches).toHaveLength(1);
    expect(matches[0].markets.map((m) => m.label)).toEqual(['Arsenal', 'The Draw', 'Chelsea']);

    const fullMatch = await provider.getMatch('ev_soc1');
    expect(fullMatch?.exchangeMarkets).toHaveLength(1);

    const ticksA: OddsTick[] = [];
    const ticksB: OddsTick[] = [];
    const unsubA = provider.streamOdds('ev_soc1', (t) => ticksA.push(t));
    const unsubB = provider.streamOdds(null, (t) => ticksB.push(t));

    await new Promise((r) => setTimeout(r, 450));
    unsubA();
    unsubB();

    expect(state.streamOpenCount).toBe(1);
    expect(state.lastStreamPath).toBe('/v1/stream?events=ev_soc1');
    expect(
      ticksA.some((t) => t.type === 'odds_tick' && t.backOdds === 1.95 && t.marketIndex === 0)
    ).toBe(true);
    expect(
      ticksB.some((t) => t.type === 'market_update' && t.market?.id === 'mk_mo1')
    ).toBe(true);
  });
});
