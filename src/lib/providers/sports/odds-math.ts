import type {
  ExchangeMarket,
  ExchangeMarketFormat,
  ExchangePriceCell,
  ExchangeRunner,
  MarketGroup,
  OddsCell,
} from '@/types';

const ROUND_FACTOR = 100;

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * ROUND_FACTOR) / ROUND_FACTOR;
}

/**
 * Normalize Fancy Odds API sport slug (`soccer`, `cricket`, `tennis`, ...)
 * to the app's canonical sport ID (`football`, `cricket`, `tennis`, ...).
 */
export function toAppSportId(sport: string): string {
  const slug = sport.trim().toLowerCase();
  if (slug === 'soccer') return 'football';
  return slug;
}

/**
 * Convert the app's sport ID (`football`, `cricket`, `tennis`, ...)
 * back to the Fancy Odds API sport query parameter (`soccer`, ...).
 */
export function toApiSportId(sportId: string): string {
  const slug = sportId.trim().toLowerCase();
  if (slug === 'football') return 'soccer';
  return slug;
}

const SPORT_META: Record<string, { name: string; icon: string }> = {
  cricket: { name: 'Cricket', icon: '🏏' },
  football: { name: 'Football', icon: '⚽' },
  tennis: { name: 'Tennis', icon: '🎾' },
  kabaddi: { name: 'Kabaddi', icon: '🤼' },
  basketball: { name: 'Basketball', icon: '🏀' },
  esports: { name: 'Esports', icon: '🎮' },
  greyhound: { name: 'Greyhound', icon: '🐕' },
  'horse-racing': { name: 'Horse Racing', icon: '🏇' },
};

export function getSportMeta(appSportId: string, fallbackName?: string): { name: string; icon: string } {
  const key = toAppSportId(appSportId);
  const mapped = SPORT_META[key];
  if (mapped) return mapped;
  const label = fallbackName || key.charAt(0).toUpperCase() + key.slice(1);
  return { name: label, icon: '🏅' };
}

/**
 * Split a Fancy Odds event name like `"Team A v Team B"` or `"Team A vs Team B"` into two sides.
 */
export function splitEventTeams(eventName: string): { teamA: string; teamB: string } {
  const trimmed = (eventName || '').trim();
  if (!trimmed) return { teamA: 'Home', teamB: 'Away' };

  // vs / v / v. / vs. / @ with surrounding whitespace
  const vsMatch = trimmed.match(/^(.*?)\s+(?:vs?\.?|@)\s+(.*)$/i);
  if (vsMatch) {
    return { teamA: vsMatch[1].trim() || trimmed, teamB: vsMatch[2].trim() };
  }

  // Fancy Odds soccer feed commonly uses " - " (hyphen) or en/em dashes
  const dashMatch = trimmed.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (dashMatch) {
    return { teamA: dashMatch[1].trim(), teamB: dashMatch[2].trim() };
  }

  // Handle incomplete feed names with trailing "v" / "vs" (e.g., "WBBL v")
  const cleaned = trimmed.replace(/\s+(?:vs?\.?|@)$/i, '').trim();
  return { teamA: cleaned || trimmed, teamB: '' };
}

/**
 * Fancy Odds rule: only take bets when market status is strictly `'OPEN'`,
 * `stale` is not true, and the runner itself is `'OPEN'` (or omits status).
 */
export function isMarketTradeable(
  market: Pick<ExchangeMarket, 'status' | 'stale'>,
  runner?: Pick<ExchangeRunner, 'status'>
): boolean {
  if (!market || market.status !== 'OPEN' || market.stale) return false;
  if (runner?.status && runner.status !== 'OPEN') return false;
  return true;
}

export function rateToDecimalOdds(rate: number): number {
  if (!Number.isFinite(rate) || rate <= 0) return 1;
  return Math.round((1 + rate / 100) * 10000) / 10000;
}

export interface BetRiskInput {
  format?: ExchangeMarketFormat;
  type: 'back' | 'lay';
  odds: number;
  stake: number;
  line?: number;
  rate?: number;
}

export interface BetRiskResult {
  format: ExchangeMarketFormat;
  liability: number;
  potentialProfit: number;
  displayOdds: number;
}

/**
 * Compute risk (wallet debit / exposure) and profit across all 4 Fancy Odds formats:
 * - `decimal`: standard decimal odds (price = decimal, size = liquidity)
 * - `rate`: bookmaker bhav (price = profit per 100; e.g. 42 means 1.42 decimal)
 * - `line`: session Yes/No (price = runs line, size = rate profit per 100)
 * - `range`: Khado back-only (price = start run, width = winning span, size = rate per 100)
 */
export function computeBetRiskAndProfit(input: BetRiskInput): BetRiskResult {
  const format: ExchangeMarketFormat = input.format || 'decimal';
  const stake = Math.max(0, Number(input.stake) || 0);
  const odds = Number(input.odds) || 0;

  if (format === 'rate') {
    const rateVal = Math.max(0, input.rate ?? odds);
    const ratio = rateVal / 100;
    const liability = input.type === 'back' ? roundCurrency(stake) : roundCurrency(stake * Math.max(0.01, ratio));
    const potentialProfit = input.type === 'back' ? roundCurrency(stake * ratio) : roundCurrency(stake);
    return {
      format,
      liability,
      potentialProfit,
      displayOdds: roundCurrency(1 + ratio),
    };
  }

  if (format === 'line' || format === 'range') {
    const effectiveRate = input.rate && input.rate > 0 ? input.rate : 100;
    const ratio = effectiveRate / 100;
    const liability = input.type === 'back' ? roundCurrency(stake) : roundCurrency(stake * ratio);
    const potentialProfit = input.type === 'back' ? roundCurrency(stake * ratio) : roundCurrency(stake);
    return {
      format,
      liability,
      potentialProfit,
      displayOdds: input.line ?? odds,
    };
  }

  // Standard decimal format
  const profitMultiplier = Math.max(0, odds - 1);
  const liability =
    input.type === 'back'
      ? roundCurrency(stake)
      : roundCurrency(stake * Math.max(0.01, profitMultiplier));
  const potentialProfit =
    input.type === 'back' ? roundCurrency(stake * profitMultiplier) : roundCurrency(stake);

  return {
    format: 'decimal',
    liability,
    potentialProfit,
    displayOdds: odds,
  };
}

function emptyOddsCell(): OddsCell {
  return { odds: 0, stake: 0, suspended: true };
}

function cellToOddsCell(
  cell: ExchangePriceCell | undefined,
  format: ExchangeMarketFormat,
  tradeable: boolean
): OddsCell {
  if (!cell || !Number.isFinite(cell.price) || cell.price <= 0) {
    return emptyOddsCell();
  }
  const odds =
    format === 'rate'
      ? roundCurrency(1 + cell.price / 100)
      : roundCurrency(cell.price);
  return {
    odds,
    stake: Math.round(cell.size || 0),
    suspended: !tradeable,
  };
}

function isDrawRunner(runner: ExchangeRunner): boolean {
  const n = runner.name.trim().toLowerCase();
  return n === 'the draw' || n === 'draw' || n === 'x';
}

/**
 * Order runners so `1` = Home/TeamA, `X` = Draw (if 3 runners), `2` = Away/TeamB.
 * Fancy Odds soccer Match Odds returns `[TeamA, TeamB, 'The Draw']`, whereas our lobby expects `'The Draw'` in slot 1.
 */
export function orderMatchOddsRunners(
  runners: ExchangeRunner[],
  teamA?: string,
  teamB?: string
): ExchangeRunner[] {
  if (runners.length <= 1) return runners;

  const drawIndex = runners.findIndex(isDrawRunner);
  if (drawIndex !== -1 && runners.length === 3) {
    const drawRunner = runners[drawIndex];
    const sides = runners.filter((_, idx) => idx !== drawIndex);
    if (teamA && teamB) {
      const aNorm = teamA.trim().toLowerCase();
      const s0Norm = sides[0].name.trim().toLowerCase();
      const s1Norm = sides[1].name.trim().toLowerCase();
      if (!s0Norm.includes(aNorm) && s1Norm.includes(aNorm)) {
        return [sides[1], drawRunner, sides[0]];
      }
    }
    return [sides[0], drawRunner, sides[1]];
  }

  return runners;
}

export function findPrimaryMatchOddsMarket(markets: ExchangeMarket[]): ExchangeMarket | undefined {
  if (!markets || markets.length === 0) return undefined;
  return (
    markets.find(
      (m) => m.type === 'match_odds' && m.name.trim().toLowerCase() === 'match odds'
    ) || markets.find((m) => m.type === 'match_odds')
  );
}

/**
 * Project a match's primary `Match Odds` market into the lobby `1 / X / 2` `MarketGroup[]` array.
 */
export function toPrimaryMarketGroups(
  markets: ExchangeMarket[],
  teamA?: string,
  teamB?: string
): MarketGroup[] {
  const primary = findPrimaryMatchOddsMarket(markets);
  if (!primary) return [];

  const ordered = orderMatchOddsRunners(primary.runners, teamA, teamB).slice(0, 3);
  return ordered.map((runner) => {
    const tradeable = isMarketTradeable(primary, runner);
    return {
      label: runner.name,
      runnerId: runner.id,
      marketId: primary.id,
      format: primary.format,
      back: cellToOddsCell(runner.back[0], primary.format, tradeable),
      lay: cellToOddsCell(runner.lay[0], primary.format, tradeable),
    };
  });
}

export interface SettlementEvalInput {
  betType: 'back' | 'lay';
  format: ExchangeMarketFormat;
  runnerId?: string;
  selectionName: string;
  line?: number;
  rangeWidth?: number;
  liability: number;
  potentialProfit: number;
}

export interface ResultOutcomeInput {
  action: 'SETTLED' | 'CORRECTED' | 'VOIDED' | 'UNSETTLED';
  winner?: { id: string; name: string };
  result?: number;
}

export interface SettlementDecision {
  decision: 'won' | 'lost' | 'void' | 'reopen' | 'pending';
  payout: number;
  reason: string;
}

function normName(v?: string): string {
  return (v || '').trim().toLowerCase();
}

/**
 * Evaluate a single bet against a Fancy Odds settlement event/result entry.
 */
export function evaluateMarketOutcome(
  bet: SettlementEvalInput,
  outcome: ResultOutcomeInput
): SettlementDecision {
  if (outcome.action === 'VOIDED') {
    return {
      decision: 'void',
      payout: roundCurrency(bet.liability),
      reason: 'Market voided by feed',
    };
  }

  if (outcome.action === 'UNSETTLED') {
    return {
      decision: 'reopen',
      payout: 0,
      reason: 'Market unsettled by feed',
    };
  }

  let isWin: boolean | null = null;

  if (bet.format === 'line') {
    if (typeof outcome.result === 'number' && typeof bet.line === 'number') {
      isWin = bet.betType === 'back' ? outcome.result >= bet.line : outcome.result < bet.line;
    }
  } else if (bet.format === 'range') {
    if (typeof outcome.result === 'number' && typeof bet.line === 'number') {
      const width = Math.max(1, bet.rangeWidth ?? 1);
      isWin = outcome.result >= bet.line && outcome.result <= bet.line + width - 1;
    }
  } else if (outcome.winner) {
    const matchedRunner =
      Boolean(bet.runnerId && outcome.winner.id === bet.runnerId) ||
      normName(outcome.winner.name) === normName(bet.selectionName);
    isWin = bet.betType === 'back' ? matchedRunner : !matchedRunner;
  }

  if (isWin === null) {
    return {
      decision: 'pending',
      payout: 0,
      reason: 'Incomplete settlement data',
    };
  }

  return isWin
    ? {
        decision: 'won',
        payout: roundCurrency(bet.liability + bet.potentialProfit),
        reason: outcome.action === 'CORRECTED' ? 'Settled (corrected)' : 'Settled as won',
      }
    : {
        decision: 'lost',
        payout: 0,
        reason: outcome.action === 'CORRECTED' ? 'Settled (corrected loss)' : 'Settled as lost',
      };
}
