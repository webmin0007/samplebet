import type { ExchangeMarket } from '@/types';

/** Ordered Fancy sub-categories matching the Reddy66 exchange layout. */
export const FANCY_CATEGORIES = [
  'SESSIONS',
  'ODD/EVEN',
  'W/P MARKET',
  'EXTRA MARKET',
  'METER',
] as const;

export type FancyCategory = (typeof FANCY_CATEGORIES)[number];

export interface MatchOddsBuckets {
  /** Primary match_odds markets shown above Fancy (Match Odds first, then e.g. O/U). */
  primaryMatchOdds: ExchangeMarket[];
  /** Bookmaker & Mini Bookmaker markets shown right below Match Odds. */
  bookmakerMarkets: ExchangeMarket[];
  /** Tied Match & secondary markets placed at the bottom below Last Digit cards. */
  bottomMatchOdds: ExchangeMarket[];
}

export interface FancyMarketGroups {
  /** Optional spotlight market for the top `LINE` bar when matched & non-trivial. */
  lineSpotlight: ExchangeMarket | null;
  /** Categorized fancy markets grouped in exact Reddy66 display order. */
  grouped: Record<FancyCategory, ExchangeMarket[]>;
  /** Full list of categorized non-Last-Digit fancy markets for "All" / filtering. */
  allCategorized: ExchangeMarket[];
  /** Present category keys in canonical display order. */
  presentCategories: FancyCategory[];
  /** Full-width 0-9 Last Digit cards displayed below the 2-column Fancy grid. */
  lastDigitMarkets: ExchangeMarket[];
}

/**
 * Splits `match_odds` and `bookmaker` markets into Match Odds (top),
 * Bookmaker/Mini Bookmaker (upper-mid), and Tied Match (bottom) sections.
 */
export function splitExchangeHeaderMarkets(markets: ExchangeMarket[]): MatchOddsBuckets {
  const tiedRegex = /\btied\s*match\b/i;

  const primaryMatchOdds = markets
    .filter((m) => m.type === 'match_odds' && !tiedRegex.test(m.name))
    .sort((a, b) => {
      const aPrimary = a.name.trim().toLowerCase() === 'match odds' ? 0 : 1;
      const bPrimary = b.name.trim().toLowerCase() === 'match odds' ? 0 : 1;
      return aPrimary - bPrimary;
    });

  const bookmakerMarkets = markets
    .filter((m) => m.type === 'bookmaker' && !tiedRegex.test(m.name))
    .sort((a, b) => {
      const aMini = /\bmini\b/i.test(a.name) ? 1 : 0;
      const bMini = /\bmini\b/i.test(b.name) ? 1 : 0;
      return aMini - bMini;
    });

  const bottomMatchOdds = markets.filter(
    (m) => (m.type === 'match_odds' || m.type === 'bookmaker') && tiedRegex.test(m.name)
  );

  return {
    primaryMatchOdds,
    bookmakerMarkets,
    bottomMatchOdds,
  };
}

/**
 * Returns true if a fancy market represents a 0-9 Last Digit card
 * (rendered full-width below the 2-column Fancy subcategory cards).
 */
export function isLastDigitMarket(market: ExchangeMarket): boolean {
  if (market.format !== 'decimal') return false;
  const n = market.name.toLowerCase();
  if (/\blast\s*digit\b/.test(n) || /\bdigit\b/.test(n) || /\blambi\b/.test(n)) {
    return true;
  }
  const digitRunners = market.runners.filter((r) =>
    /^[0-9](\s*(number|digit))?$/i.test(r.name.trim())
  );
  return digitRunners.length >= 6;
}

/**
 * Maps a non-Last-Digit fancy market into one of the five canonical
 * exchange subcategories (`SESSIONS`, `ODD/EVEN`, `W/P MARKET`,
 * `EXTRA MARKET`, `METER`).
 */
export function classifyFancyCategory(market: ExchangeMarket): FancyCategory {
  const n = market.name.toLowerCase();

  if (market.format === 'range' || /\b(meter|khado)\b/i.test(n)) {
    return 'METER';
  }

  if (/\bodd[\s/&-]*even\b/i.test(n) || /\bodd\b.*\beven\b/i.test(n)) {
    return 'ODD/EVEN';
  }

  if (
    /\b(wkt|wicket|wickets|fall of|fow|partnership|batsman|bowler|dismissal)\b/i.test(n) ||
    /\b[a-z]\s+[a-z]+\s+runs?(\s+bhav)?(\s*\(n\))?$/i.test(n) ||
    /\bplayer\b.*\bruns?\b/i.test(n)
  ) {
    return 'W/P MARKET';
  }

  if (
    /\b(fours?|sixes?|boundar(y|ies)|extras?|wides?|no\s*balls?|ducks?|fifties?|50\s*run|100\s*run|highest|most|super\s*over|method|winning)\b/i.test(
      n
    ) ||
    (market.format === 'decimal' && market.runners.length > 2)
  ) {
    return 'EXTRA MARKET';
  }

  return 'SESSIONS';
}

/**
 * Organizes live fancy markets into optional `LINE` spotlight, 2-column
 * subcategories, and full-width `Last Digit` cards matching the screenshots.
 */
export function partitionFancyMarkets(fancyMarkets: ExchangeMarket[]): FancyMarketGroups {
  const grouped: Record<FancyCategory, ExchangeMarket[]> = {
    SESSIONS: [],
    'ODD/EVEN': [],
    'W/P MARKET': [],
    'EXTRA MARKET': [],
    METER: [],
  };

  const lastDigitMarkets: ExchangeMarket[] = [];
  const remainingFancy: ExchangeMarket[] = [];

  for (const m of fancyMarkets) {
    if (isLastDigitMarket(m)) {
      lastDigitMarkets.push(m);
    } else {
      remainingFancy.push(m);
    }
  }

  // Spotlight an innings line market only when there are other fancy markets to populate tabs
  let lineSpotlight: ExchangeMarket | null = null;
  if (remainingFancy.length >= 3) {
    const idx = remainingFancy.findIndex(
      (m) =>
        m.format === 'line' &&
        /\binnings?\b.*\bovers?\b.*\bline\b/i.test(m.name)
    );
    if (idx !== -1) {
      lineSpotlight = remainingFancy[idx];
      remainingFancy.splice(idx, 1);
    }
  }

  for (const m of remainingFancy) {
    const cat = classifyFancyCategory(m);
    grouped[cat].push(m);
  }

  const presentCategories = FANCY_CATEGORIES.filter((c) => grouped[c].length > 0);
  const allCategorized = presentCategories.flatMap((c) => grouped[c]);

  return {
    lineSpotlight,
    grouped,
    allCategorized,
    presentCategories,
    lastDigitMarkets,
  };
}

/**
 * Formats compact MIN / MAX limit hints per market type and fancy name
 * matching exchange table conventions.
 */
export function getMarketLimitsLabel(market: ExchangeMarket): string {
  if (market.type === 'bookmaker') return 'MIN: 100 MAX: 1500K';
  if (market.type === 'match_odds') return 'MIN: 100 MAX: 25K';
  if (isLastDigitMarket(market)) return 'MIN:100 MAX:50K';

  const n = market.name.toLowerCase();
  if (market.format === 'range' || /\bmeter\b/i.test(n)) return 'MIN: 10 MAX: 2K';
  if (/\bline\b/i.test(n)) return 'MIN: 100 MAX: 50K';
  if (/\b6\s*over\b/i.test(n)) return 'MIN: 100 MAX: 300K';
  if (/\b10\s*over\b/i.test(n)) return 'MIN: 100 MAX: 100K';
  if (/\bbhav\b/i.test(n)) return 'MIN: 100 MAX: 50K';
  return 'MIN: 100 MAX: 25K';
}
