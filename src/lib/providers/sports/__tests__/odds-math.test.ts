import { describe, expect, it } from 'vitest';
import {
  computeBetRiskAndProfit,
  evaluateMarketOutcome,
  isMarketTradeable,
  orderMatchOddsRunners,
  splitEventTeams,
  toApiSportId,
  toAppSportId,
  toPrimaryMarketGroups,
} from '../odds-math';
import type { ExchangeMarket } from '@/types';

describe('odds-math', () => {
  it('normalizes soccer <-> football cleanly', () => {
    expect(toAppSportId('soccer')).toBe('football');
    expect(toAppSportId('CRICKET')).toBe('cricket');
    expect(toApiSportId('football')).toBe('soccer');
    expect(toApiSportId('tennis')).toBe('tennis');
  });

  it('splits event names including trailing v safely', () => {
    expect(splitEventTeams('Pakistan v Sri Lanka')).toEqual({
      teamA: 'Pakistan',
      teamB: 'Sri Lanka',
    });
    expect(splitEventTeams('WBBL v')).toEqual({
      teamA: 'WBBL',
      teamB: '',
    });
  });

  it('treats BALL_RUNNING, SUSPENDED, CLOSED, and stale as non-tradeable', () => {
    expect(isMarketTradeable({ status: 'OPEN', stale: false })).toBe(true);
    expect(isMarketTradeable({ status: 'OPEN', stale: true })).toBe(false);
    expect(isMarketTradeable({ status: 'BALL_RUNNING', stale: false })).toBe(false);
    expect(isMarketTradeable({ status: 'SUSPENDED', stale: false })).toBe(false);
    expect(isMarketTradeable({ status: 'CLOSED', stale: false })).toBe(false);
    expect(
      isMarketTradeable({ status: 'OPEN', stale: false }, { status: 'SUSPENDED' })
    ).toBe(false);
  });

  it('places The Draw at index 1 in Match Odds market groups', () => {
    const soccerMarket: ExchangeMarket = {
      id: 'mk_1',
      name: 'Match Odds',
      type: 'match_odds',
      format: 'decimal',
      status: 'OPEN',
      runners: [
        { id: 'r1', name: 'Arsenal', back: [{ price: 1.85, size: 1000 }], lay: [{ price: 1.87, size: 900 }] },
        { id: 'r2', name: 'Chelsea', back: [{ price: 4.5, size: 500 }], lay: [{ price: 4.7, size: 400 }] },
        { id: 'r3', name: 'The Draw', back: [{ price: 3.6, size: 700 }], lay: [{ price: 3.7, size: 600 }] },
      ],
    };

    const ordered = orderMatchOddsRunners(soccerMarket.runners, 'Arsenal', 'Chelsea');
    expect(ordered.map((r) => r.name)).toEqual(['Arsenal', 'The Draw', 'Chelsea']);

    const groups = toPrimaryMarketGroups([soccerMarket], 'Arsenal', 'Chelsea');
    expect(groups.map((g) => g.label)).toEqual(['Arsenal', 'The Draw', 'Chelsea']);
    expect(groups[1].back.odds).toBe(3.6);

    // Fancy Odd/Even (decimal) must NOT masquerade as primary 1/X/2 Match Odds
    const fancyOddEven: ExchangeMarket = {
      id: 'mk_fancy_oe',
      name: '1st Over Odd/Even',
      type: 'fancy',
      format: 'decimal',
      status: 'OPEN',
      runners: [
        { id: 'f1', name: 'Odd', back: [{ price: 1.96, size: 100 }], lay: [] },
        { id: 'f2', name: 'Even', back: [{ price: 1.96, size: 100 }], lay: [] },
      ],
    };
    expect(toPrimaryMarketGroups([fancyOddEven])).toEqual([]);
  });

  it('computes liability & profit across decimal, rate, line, and range formats', () => {
    expect(computeBetRiskAndProfit({ format: 'decimal', type: 'back', odds: 2.5, stake: 1000 })).toEqual({
      format: 'decimal',
      liability: 1000,
      potentialProfit: 1500,
      displayOdds: 2.5,
    });

    expect(computeBetRiskAndProfit({ format: 'decimal', type: 'lay', odds: 2.5, stake: 1000 })).toEqual({
      format: 'decimal',
      liability: 1500,
      potentialProfit: 1000,
      displayOdds: 2.5,
    });

    expect(computeBetRiskAndProfit({ format: 'rate', type: 'back', odds: 42, rate: 42, stake: 1000 })).toEqual({
      format: 'rate',
      liability: 1000,
      potentialProfit: 420,
      displayOdds: 1.42,
    });

    expect(computeBetRiskAndProfit({ format: 'rate', type: 'lay', odds: 42, rate: 42, stake: 1000 })).toEqual({
      format: 'rate',
      liability: 420,
      potentialProfit: 1000,
      displayOdds: 1.42,
    });

    expect(computeBetRiskAndProfit({ format: 'line', type: 'back', odds: 46, line: 46, rate: 100, stake: 500 })).toEqual({
      format: 'line',
      liability: 500,
      potentialProfit: 500,
      displayOdds: 46,
    });

    expect(computeBetRiskAndProfit({ format: 'line', type: 'lay', odds: 44, line: 44, rate: 90, stake: 500 })).toEqual({
      format: 'line',
      liability: 450,
      potentialProfit: 500,
      displayOdds: 44,
    });

    expect(computeBetRiskAndProfit({ format: 'range', type: 'back', odds: 30, line: 30, rate: 150, stake: 200 })).toEqual({
      format: 'range',
      liability: 200,
      potentialProfit: 300,
      displayOdds: 30,
    });
  });

  it('evaluates settlement outcomes accurately for winner, line, range, void, and unsettle', () => {
    expect(
      evaluateMarketOutcome(
        {
          betType: 'back',
          format: 'line',
          selectionName: '6 Over Run',
          line: 46,
          liability: 100,
          potentialProfit: 100,
        },
        { action: 'SETTLED', result: 46 }
      ).decision
    ).toBe('won');

    expect(
      evaluateMarketOutcome(
        {
          betType: 'lay',
          format: 'line',
          selectionName: '6 Over Run',
          line: 46,
          liability: 100,
          potentialProfit: 100,
        },
        { action: 'SETTLED', result: 46 }
      ).decision
    ).toBe('lost');

    expect(
      evaluateMarketOutcome(
        {
          betType: 'back',
          format: 'range',
          selectionName: 'Khado',
          line: 30,
          rangeWidth: 5,
          liability: 100,
          potentialProfit: 200,
        },
        { action: 'SETTLED', result: 34 }
      ).decision
    ).toBe('won');

    expect(
      evaluateMarketOutcome(
        {
          betType: 'back',
          format: 'range',
          selectionName: 'Khado',
          line: 30,
          rangeWidth: 5,
          liability: 100,
          potentialProfit: 200,
        },
        { action: 'SETTLED', result: 35 }
      ).decision
    ).toBe('lost');

    expect(
      evaluateMarketOutcome(
        {
          betType: 'back',
          format: 'decimal',
          runnerId: 'r1',
          selectionName: 'India',
          liability: 500,
          potentialProfit: 400,
        },
        { action: 'VOIDED' }
      )
    ).toMatchObject({ decision: 'void', payout: 500 });

    expect(
      evaluateMarketOutcome(
        {
          betType: 'back',
          format: 'decimal',
          runnerId: 'r1',
          selectionName: 'India',
          liability: 500,
          potentialProfit: 400,
        },
        { action: 'UNSETTLED' }
      ).decision
    ).toBe('reopen');
  });
});
