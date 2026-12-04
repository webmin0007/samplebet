import { describe, expect, it } from 'vitest';
import type { ExchangeMarket } from '@/types';
import {
  classifyFancyCategory,
  getMarketLimitsLabel,
  isLastDigitMarket,
  partitionFancyMarkets,
  splitExchangeHeaderMarkets,
} from '@/lib/providers/sports/fancy-grouping';

function makeMarket(
  overrides: Partial<ExchangeMarket> & { id: string; name: string }
): ExchangeMarket {
  return {
    type: 'fancy',
    format: 'line',
    status: 'OPEN',
    runners: [
      {
        id: `${overrides.id}-r1`,
        name: overrides.name,
        back: [{ price: 48, size: 100 }],
        lay: [{ price: 46, size: 100 }],
      },
    ],
    ...overrides,
  };
}

describe('fancy-grouping helpers', () => {
  it('splits match_odds, bookmaker, mini bookmaker, and tied match cleanly', () => {
    const markets: ExchangeMarket[] = [
      makeMarket({ id: 'm1', name: 'Tied Match', type: 'match_odds', format: 'decimal' }),
      makeMarket({ id: 'm1b', name: 'Tied Match', type: 'bookmaker', format: 'rate' }),
      makeMarket({ id: 'm2', name: 'Mini Bookmaker', type: 'bookmaker', format: 'rate' }),
      makeMarket({ id: 'm3', name: 'Bookmaker', type: 'bookmaker', format: 'rate' }),
      makeMarket({ id: 'm4', name: 'Match Odds', type: 'match_odds', format: 'decimal' }),
      makeMarket({ id: 'm5', name: 'Over/Under 2.5 Goals', type: 'match_odds', format: 'decimal' }),
    ];

    const buckets = splitExchangeHeaderMarkets(markets);

    expect(buckets.primaryMatchOdds.map((m) => m.name)).toEqual([
      'Match Odds',
      'Over/Under 2.5 Goals',
    ]);
    expect(buckets.bookmakerMarkets.map((m) => m.name)).toEqual([
      'Bookmaker',
      'Mini Bookmaker',
    ]);
    expect(buckets.bottomMatchOdds.map((m) => m.id)).toEqual(['m1', 'm1b']);
  });

  it('classifies fancy markets across SESSIONS, ODD/EVEN, W/P MARKET, EXTRA MARKET, METER', () => {
    expect(classifyFancyCategory(makeMarket({ id: 'f1', name: '6 Over Runs ADKR (N)' }))).toBe(
      'SESSIONS'
    );
    expect(
      classifyFancyCategory(makeMarket({ id: 'f2', name: 'Only 5 Over Odd/Even ADKR' }))
    ).toBe('ODD/EVEN');
    expect(
      classifyFancyCategory(makeMarket({ id: 'f3', name: 'Fall of 2nd wkt Runs ADKR (N)' }))
    ).toBe('W/P MARKET');
    expect(
      classifyFancyCategory(makeMarket({ id: 'f4', name: 'F Allen Runs (N)' }))
    ).toBe('W/P MARKET');
    expect(
      classifyFancyCategory(makeMarket({ id: 'f5', name: 'Match Total Sixes' }))
    ).toBe('EXTRA MARKET');
    expect(
      classifyFancyCategory(
        makeMarket({ id: 'f6', name: 'M Tromp Meter', format: 'range' })
      )
    ).toBe('METER');
  });

  it('detects 0-9 Last Digit decimal cards while preserving 2-runner Odd/Even decimal markets', () => {
    const digitRunners = Array.from({ length: 10 }, (_, d) => ({
      id: `d-${d}`,
      name: `${d} Number`,
      back: [{ price: 9.8, size: 100000 }],
      lay: [],
    }));
    const lastDigit = makeMarket({
      id: 'ld-1',
      name: '6 Over ADKR Last Digit',
      type: 'fancy',
      format: 'decimal',
      runners: digitRunners,
    });
    const oddEvenDecimal = makeMarket({
      id: 'oe-1',
      name: '1st Over Odd/Even',
      type: 'fancy',
      format: 'decimal',
      runners: [
        { id: 'odd', name: 'Odd', back: [{ price: 1.95, size: 50000 }], lay: [] },
        { id: 'even', name: 'Even', back: [{ price: 1.95, size: 50000 }], lay: [] },
      ],
    });

    expect(isLastDigitMarket(lastDigit)).toBe(true);
    expect(isLastDigitMarket(oddEvenDecimal)).toBe(false);
  });

  it('partitions lineSpotlight, categorized groups, and full-width lastDigitMarkets', () => {
    const fancyList: ExchangeMarket[] = [
      makeMarket({ id: 'l1', name: '2nd Innings 5 Overs Line' }),
      makeMarket({ id: 's1', name: '6 Over Runs ADKR (N)' }),
      makeMarket({ id: 'w1', name: 'Fall of 2nd wkt Runs ADKR (N)' }),
      makeMarket({ id: 'm1', name: 'M Tromp Meter', format: 'range' }),
      makeMarket({
        id: 'd1',
        name: '10 Over ADKR Last Digit',
        format: 'decimal',
        runners: Array.from({ length: 10 }, (_, i) => ({
          id: `r-${i}`,
          name: `${i} Number`,
          back: [{ price: 9.8, size: 100000 }],
          lay: [],
        })),
      }),
    ];

    const groups = partitionFancyMarkets(fancyList);

    expect(groups.lineSpotlight?.id).toBe('l1');
    expect(groups.grouped.SESSIONS.map((m) => m.id)).toEqual(['s1']);
    expect(groups.grouped['W/P MARKET'].map((m) => m.id)).toEqual(['w1']);
    expect(groups.grouped.METER.map((m) => m.id)).toEqual(['m1']);
    expect(groups.lastDigitMarkets.map((m) => m.id)).toEqual(['d1']);
    expect(groups.presentCategories).toEqual(['SESSIONS', 'W/P MARKET', 'METER']);
  });

  it('keeps line market inside SESSIONS when total non-digit fancy count is below 3', () => {
    const smallList: ExchangeMarket[] = [
      makeMarket({ id: 'l1', name: '1st Innings 6 Overs Line' }),
      makeMarket({ id: 's1', name: '10 Over Runs' }),
    ];

    const groups = partitionFancyMarkets(smallList);
    expect(groups.lineSpotlight).toBeNull();
    expect(groups.grouped.SESSIONS.map((m) => m.id)).toEqual(['l1', 's1']);
  });

  it('formats standard exchange min/max limit hints cleanly', () => {
    expect(
      getMarketLimitsLabel(
        makeMarket({ id: 'a', name: 'Match Odds', type: 'match_odds', format: 'decimal' })
      )
    ).toBe('MIN: 100 MAX: 25K');
    expect(
      getMarketLimitsLabel(
        makeMarket({ id: 'b', name: 'Bookmaker', type: 'bookmaker', format: 'rate' })
      )
    ).toBe('MIN: 100 MAX: 1500K');
    expect(
      getMarketLimitsLabel(
        makeMarket({ id: 'c', name: '6 Over ADKR Last Digit', format: 'decimal' })
      )
    ).toBe('MIN:100 MAX:50K');
    expect(
      getMarketLimitsLabel(makeMarket({ id: 'd', name: 'M Tromp Meter', format: 'range' }))
    ).toBe('MIN: 10 MAX: 2K');
  });
});
