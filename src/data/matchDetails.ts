import { Match } from '@/types';

export interface PremiumSelection {
  label: string;
  odds: number;
  suspended?: boolean;
}

export interface PremiumMarketGroup {
  id: string;
  title: string;
  category: 'Match' | 'Innings' | 'Over' | 'Player' | 'Other';
  selections: PremiumSelection[];
}

export interface ExtraExchangeRow {
  label: string;
  back: { odds: number; stake: number; suspended?: boolean }[];
  lay: { odds: number; stake: number; suspended?: boolean }[];
  suspendedText?: string;
}

export interface ExtraExchangeMarket {
  id: string;
  title: string;
  minMax: string;
  cashout?: boolean;
  rows: ExtraExchangeRow[];
}

export interface MatchDetailData {
  sportType: 'cricket' | 'football' | 'tennis' | 'other';
  premiumTheme: 'yellow' | 'purple';
  extraMarkets: ExtraExchangeMarket[];
  premiumMarkets: PremiumMarketGroup[];
  cricketCombos?: { title: string; subtitle: string; odds: number }[];
  cricketLines?: { label: string; back: number; backStake: number; lay: number; layStake: number; suspended?: boolean }[];
}

export function getMatchDetailData(match: Match): MatchDetailData {
  const s = match.sportId;

  if (s === 'cricket') {
    return {
      sportType: 'cricket',
      premiumTheme: 'yellow',
      extraMarkets: [],
      cricketCombos: [
        {
          title: `${match.teamB} Combo`,
          subtitle: 'Top Batter 40+ Runs • 30+ Runs • Top Bowler 3+ Wickets',
          odds: 28,
        },
        {
          title: 'Match Combo',
          subtitle: `Top ${match.teamA} Batter In Match • Most Fours • Most Sixes`,
          odds: 17,
        },
        {
          title: match.teamA,
          subtitle: 'Player Of The Match',
          odds: 11,
        },
        {
          title: `${match.teamB} Combo`,
          subtitle: 'Captain Player Of The Match',
          odds: 15,
        },
      ],
      cricketLines: [
        { label: '1st Innings 6 Overs Line', back: 44, backStake: 200, lay: 55, layStake: 200, suspended: true },
        { label: '1st Innings 20 Overs Line', back: 157, backStake: 300, lay: 184, layStake: 300, suspended: true },
      ],
      premiumMarkets: [
        {
          id: 'pm-c-1',
          title: 'Winner (incl. super over)',
          category: 'Match',
          selections: [
            { label: match.teamA, odds: 1.63 },
            { label: match.teamB, odds: 2.10 },
          ],
        },
        {
          id: 'pm-c-2',
          title: 'Will there be a tie',
          category: 'Match',
          selections: [
            { label: 'yes', odds: 13.50 },
            { label: 'no', odds: 1.02, suspended: true },
          ],
        },
        {
          id: 'pm-c-3',
          title: 'Team with top bowler',
          category: 'Player',
          selections: [
            { label: match.teamA, odds: 1.76 },
            { label: match.teamB, odds: 1.95 },
          ],
        },
        {
          id: 'pm-c-4',
          title: '1st Innings - any player to score 100',
          category: 'Innings',
          selections: [{ label: 'yes', odds: 8.20 }],
        },
        {
          id: 'pm-c-5',
          title: `1st Innings - ${match.teamA} total in the highest scoring over`,
          category: 'Over',
          selections: [
            { label: 'over 18.5', odds: 1.84 },
            { label: 'under 18.5', odds: 1.86 },
          ],
        },
        {
          id: 'pm-c-6',
          title: 'Player of the match',
          category: 'Player',
          selections: [
            { label: `${match.teamA} Captain`, odds: 6.50 },
            { label: `${match.teamB} Opener`, odds: 7.20 },
          ],
        },
        {
          id: 'pm-c-7',
          title: 'Top batter',
          category: 'Player',
          selections: [
            { label: `${match.teamA} #1`, odds: 3.40 },
            { label: `${match.teamB} #1`, odds: 3.80 },
          ],
        },
        {
          id: 'pm-c-8',
          title: 'Total fours',
          category: 'Other',
          selections: [
            { label: 'Over 28.5', odds: 1.90 },
            { label: 'Under 28.5', odds: 1.90 },
          ],
        },
      ],
    };
  }

  if (s === 'football') {
    return {
      sportType: 'football',
      premiumTheme: 'purple',
      extraMarkets: [
        {
          id: 'fb-ht',
          title: 'Half Time',
          minMax: 'MIN:100 MAX:25K',
          rows: [
            {
              label: match.teamA,
              back: [
                { odds: 5.60, stake: 521000 },
                { odds: 5.70, stake: 141000 },
                { odds: 5.80, stake: 162000 },
              ],
              lay: [
                { odds: 6.20, stake: 38000 },
                { odds: 6.40, stake: 212000 },
                { odds: 6.60, stake: 458000 },
              ],
            },
            {
              label: match.teamB,
              back: [
                { odds: 5.10, stake: 210000 },
                { odds: 5.20, stake: 160000 },
                { odds: 5.30, stake: 145000 },
              ],
              lay: [
                { odds: 5.50, stake: 390000 },
                { odds: 5.60, stake: 53000 },
                { odds: 5.70, stake: 112000 },
              ],
            },
            {
              label: 'The Draw',
              back: [
                { odds: 1.51, stake: 1757000 },
                { odds: 1.52, stake: 291000 },
                { odds: 1.53, stake: 145000 },
              ],
              lay: [
                { odds: 1.56, stake: 505000 },
                { odds: 1.57, stake: 1077000 },
                { odds: 1.58, stake: 609000 },
              ],
            },
          ],
        },
        {
          id: 'fb-ou25',
          title: 'Over/Under 2.5 Goals',
          minMax: 'MIN:100 MAX:25K',
          cashout: true,
          rows: [
            {
              label: 'Under 2.5 Goals',
              back: [
                { odds: 8.80, stake: 119000 },
                { odds: 9.00, stake: 120000 },
                { odds: 9.20, stake: 55000 },
              ],
              lay: [
                { odds: 9.60, stake: 81000 },
                { odds: 9.80, stake: 115000 },
                { odds: 10.00, stake: 217000 },
              ],
            },
            {
              label: 'Over 2.5 Goals',
              back: [
                { odds: 1.09, stake: 1107000 },
                { odds: 1.10, stake: 4458000 },
                { odds: 1.11, stake: 25845000 },
              ],
              lay: [
                { odds: 1.12, stake: 747000 },
                { odds: 1.13, stake: 4068000 },
                { odds: 1.14, stake: 5755000 },
              ],
            },
          ],
        },
        {
          id: 'fb-ou35',
          title: 'Over/Under 3.5 Goals',
          minMax: 'MIN:100 MAX:25K',
          cashout: true,
          rows: [
            {
              label: 'Under 3.5 Goals',
              back: [
                { odds: 2.72, stake: 84000 },
                { odds: 2.74, stake: 120000 },
                { odds: 2.76, stake: 41000 },
              ],
              lay: [
                { odds: 2.80, stake: 64000 },
                { odds: 2.82, stake: 98000 },
                { odds: 2.84, stake: 150000 },
              ],
            },
            {
              label: 'Over 3.5 Goals',
              back: [
                { odds: 1.54, stake: 230000 },
                { odds: 1.55, stake: 185000 },
                { odds: 1.56, stake: 92000 },
              ],
              lay: [
                { odds: 1.59, stake: 140000 },
                { odds: 1.60, stake: 210000 },
                { odds: 1.62, stake: 310000 },
              ],
            },
          ],
        },
      ],
      premiumMarkets: [
        {
          id: 'pm-f-1',
          title: 'Match Result',
          category: 'Match',
          selections: [
            { label: match.teamA, odds: 2.95 },
            { label: 'Draw', odds: 2.90 },
            { label: match.teamB, odds: 2.25 },
          ],
        },
        {
          id: 'pm-f-2',
          title: 'Match Result and Both Teams To Score',
          category: 'Match',
          selections: [
            { label: `${match.teamA} and Yes`, odds: 2.95 },
            { label: 'Draw and Yes', odds: 2.90 },
            { label: `${match.teamB} and Yes`, odds: 2.25 },
          ],
        },
        {
          id: 'pm-f-3',
          title: 'Match Result and Total Goals Over / Under 4.50',
          category: 'Over',
          selections: [
            { label: `${match.teamA} and Over 4.5`, odds: 6.00 },
            { label: `${match.teamA} and Under 4.5`, odds: 5.10 },
            { label: 'Draw and Over 4.5', odds: 10.00 },
          ],
        },
        {
          id: 'pm-f-4',
          title: 'No Draw Both Teams To Score - Yes/No',
          category: 'Other',
          selections: [
            { label: 'Yes', odds: 1.34 },
            { label: 'No', odds: 2.70 },
          ],
        },
        {
          id: 'pm-f-5',
          title: 'Draw No Bet',
          category: 'Match',
          selections: [
            { label: match.teamA, odds: 2.15 },
            { label: match.teamB, odds: 1.68 },
          ],
        },
      ],
    };
  }

  if (s === 'tennis') {
    return {
      sportType: 'tennis',
      premiumTheme: 'yellow',
      extraMarkets: [],
      premiumMarkets: [
        {
          id: 'pm-t-1',
          title: 'Winner',
          category: 'Match',
          selections: [
            { label: match.teamA, odds: 4.69 },
            { label: match.teamB, odds: 1.15 },
          ],
        },
        {
          id: 'pm-t-2',
          title: `${match.teamA} to win a set`,
          category: 'Innings',
          selections: [
            { label: 'yes', odds: 2.80 },
            { label: 'no', odds: 1.38 },
          ],
        },
        {
          id: 'pm-t-3',
          title: 'Will there be a tiebreak',
          category: 'Other',
          selections: [
            { label: 'yes', odds: 3.65 },
            { label: 'no', odds: 1.24 },
          ],
        },
        {
          id: 'pm-t-4',
          title: 'Both players to win a set',
          category: 'Innings',
          selections: [
            { label: 'yes', odds: 2.80 },
            { label: 'no', odds: 1.38 },
          ],
        },
        {
          id: 'pm-t-5',
          title: 'Game handicap',
          category: 'Other',
          selections: [
            { label: `${match.teamA} (+3.5)`, odds: 1.92 },
            { label: `${match.teamB} (-3.5)`, odds: 1.85 },
          ],
        },
      ],
    };
  }

  // Fallback for all other sports (Basketball, Kabaddi, Baseball, Table Tennis, etc.)
  return {
    sportType: 'other',
    premiumTheme: 'yellow',
    extraMarkets: [],
    premiumMarkets: [
      {
        id: 'pm-o-1',
        title: 'Winner (Incl. Overtime)',
        category: 'Match',
        selections: [
          { label: match.teamA, odds: match.markets[0]?.back.odds || 1.85 },
          { label: match.teamB, odds: match.markets[match.markets.length - 1]?.back.odds || 1.95 },
        ],
      },
      {
        id: 'pm-o-2',
        title: 'Handicap Betting',
        category: 'Other',
        selections: [
          { label: `${match.teamA} (-1.5)`, odds: 1.90 },
          { label: `${match.teamB} (+1.5)`, odds: 1.90 },
        ],
      },
    ],
  };
}
