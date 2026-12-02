import { Match } from '@/types';

export const matches: Match[] = [
  // ─── Lotus365 Featured Cricket Matches ───
  {
    id: 'match-sa-vic',
    sportId: 'cricket',
    league: 'Sheffield Shield',
    teamA: 'South Australia',
    teamB: 'Victoria',
    isLive: true,
    score: '245/6 (78.4)',
    startTime: '2026-11-27T10:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.95, stake: 25000, suspended: false },
        lay: { odds: 1.98, stake: 22000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.95, stake: 20000, suspended: false },
        lay: { odds: 1.98, stake: 18000, suspended: false },
      },
    ],
  },
  {
    id: 'match-nd-cs',
    sportId: 'cricket',
    league: 'Plunket Shield',
    teamA: 'Northern Districts',
    teamB: 'Central Stags',
    isLive: true,
    score: '310/8 (92.0)',
    startTime: '2026-11-27T08:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.75, stake: 18000, suspended: false },
        lay: { odds: 1.78, stake: 15000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.20, stake: 14000, suspended: false },
        lay: { odds: 2.24, stake: 12000, suspended: false },
      },
    ],
  },
  {
    id: 'match-omr-eca',
    sportId: 'cricket',
    league: 'Academy Premier League',
    teamA: 'Omr Checker',
    teamB: 'Elite Cricket Academy',
    isLive: false,
    startTime: '2026-11-27T14:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.88, stake: 12000, suspended: false },
        lay: { odds: 1.92, stake: 10000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.05, stake: 9000, suspended: false },
        lay: { odds: 2.10, stake: 7000, suspended: false },
      },
    ],
  },
  {
    id: 'match-as-ps-srl',
    sportId: 'cricket',
    league: 'Simulated Reality League',
    teamA: 'Adelaide Strikers SRL',
    teamB: 'Perth Scorchers SRL',
    isLive: true,
    score: '142/3 (15.2)',
    startTime: '2026-11-27T11:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.68, stake: 30000, suspended: false },
        lay: { odds: 1.70, stake: 28000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.35, stake: 18000, suspended: false },
        lay: { odds: 2.40, stake: 15000, suspended: false },
      },
    ],
  },
  {
    id: 'match-mo-bp-so',
    sportId: 'cricket',
    league: 'Super Over Special',
    teamA: 'MANCHESTER ORIGINALS SO',
    teamB: 'BIRMINGHAM PHOENIX SO',
    isLive: true,
    score: '18/1 (1.0)',
    startTime: '2026-11-27T11:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.90, stake: 40000, suspended: false },
        lay: { odds: 1.94, stake: 35000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.90, stake: 38000, suspended: false },
        lay: { odds: 1.94, stake: 32000, suspended: false },
      },
    ],
  },
  // ─── Cricket (8 matches) ───
  {
    id: 'match-1',
    sportId: 'cricket',
    league: 'Premier Cricket League',
    teamA: 'Mumbai Strikers',
    teamB: 'Delhi Capitals XI',
    isLive: true,
    score: '185/4 (32.2)',
    startTime: '2026-11-26T15:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.85, stake: 15000, suspended: false },
        lay: { odds: 1.87, stake: 12000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.10, stake: 10000, suspended: false },
        lay: { odds: 2.12, stake: 8000, suspended: false },
      },
    ],
  },
  {
    id: 'match-2',
    sportId: 'cricket',
    league: 'Premier Cricket League',
    teamA: 'Chennai Blazers',
    teamB: 'Kolkata Riders',
    isLive: true,
    score: '92/3 (14.5)',
    startTime: '2026-11-26T15:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.55, stake: 20000, suspended: false },
        lay: { odds: 1.57, stake: 18000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.60, stake: 8000, suspended: false },
        lay: { odds: 2.63, stake: 6000, suspended: false },
      },
    ],
  },
  {
    id: 'match-3',
    sportId: 'cricket',
    league: 'Premier Cricket League',
    teamA: 'Rajasthan Kings',
    teamB: 'Punjab Warriors',
    isLive: false,
    startTime: '2026-11-27T09:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.72, stake: 12000, suspended: false },
        lay: { odds: 1.74, stake: 10000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.25, stake: 9000, suspended: false },
        lay: { odds: 2.28, stake: 7000, suspended: false },
      },
    ],
  },
  {
    id: 'match-4',
    sportId: 'cricket',
    league: 'Super Smash T20',
    teamA: 'Hyderabad Falcons',
    teamB: 'Bangalore Wolves',
    isLive: true,
    score: '48/1 (5.3)',
    startTime: '2026-11-26T19:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.00, stake: 11000, suspended: false },
        lay: { odds: 2.02, stake: 9500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.90, stake: 11500, suspended: false },
        lay: { odds: 1.92, stake: 10000, suspended: false },
      },
    ],
  },
  {
    id: 'match-5',
    sportId: 'cricket',
    league: 'Super Smash T20',
    teamA: 'Lucknow Titans',
    teamB: 'Gujarat Storm',
    isLive: false,
    startTime: '2026-11-27T14:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.45, stake: 25000, suspended: false },
        lay: { odds: 1.47, stake: 22000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.90, stake: 7000, suspended: true },
        lay: { odds: 2.93, stake: 5000, suspended: true },
      },
    ],
  },
  {
    id: 'match-6',
    sportId: 'cricket',
    league: 'Champions Trophy',
    teamA: 'Indus Valley XI',
    teamB: 'Deccan Chargers',
    isLive: false,
    startTime: '2026-11-28T10:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.95, stake: 14000, suspended: false },
        lay: { odds: 1.97, stake: 12500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.95, stake: 14000, suspended: false },
        lay: { odds: 1.97, stake: 12500, suspended: false },
      },
    ],
  },
  {
    id: 'match-7',
    sportId: 'cricket',
    league: 'Champions Trophy',
    teamA: 'Coastal Orcas',
    teamB: 'Mountain Lions XI',
    isLive: false,
    startTime: '2026-11-28T14:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.30, stake: 8000, suspended: false },
        lay: { odds: 2.33, stake: 6500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.65, stake: 16000, suspended: true },
        lay: { odds: 1.67, stake: 14000, suspended: true },
      },
    ],
  },
  {
    id: 'match-8',
    sportId: 'cricket',
    league: 'Premier Cricket League',
    teamA: 'Eastern Thunder',
    teamB: 'Western Blaze',
    isLive: true,
    score: '210/7 (42.1)',
    startTime: '2026-11-26T10:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.40, stake: 30000, suspended: false },
        lay: { odds: 1.42, stake: 28000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 3.10, stake: 5000, suspended: false },
        lay: { odds: 3.14, stake: 4000, suspended: false },
      },
    ],
  },

  // ─── Football (6 matches) ───
  {
    id: 'match-9',
    sportId: 'football',
    league: 'National Super League',
    teamA: 'Northern United',
    teamB: 'Coastal City FC',
    isLive: true,
    score: '1 - 0',
    startTime: '2026-11-26T17:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.65, stake: 18000, suspended: false },
        lay: { odds: 1.67, stake: 16000, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 3.80, stake: 5000, suspended: false },
        lay: { odds: 3.85, stake: 4000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 4.50, stake: 3000, suspended: false },
        lay: { odds: 4.55, stake: 2500, suspended: false },
      },
    ],
  },
  {
    id: 'match-10',
    sportId: 'football',
    league: 'National Super League',
    teamA: 'Riverside Hawks',
    teamB: 'Summit Eagles',
    isLive: false,
    startTime: '2026-11-27T18:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.15, stake: 10000, suspended: false },
        lay: { odds: 2.18, stake: 8500, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 3.40, stake: 6000, suspended: false },
        lay: { odds: 3.45, stake: 5000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 3.20, stake: 7000, suspended: false },
        lay: { odds: 3.24, stake: 5500, suspended: false },
      },
    ],
  },
  {
    id: 'match-11',
    sportId: 'football',
    league: 'Continental Cup',
    teamA: 'Metro Titans',
    teamB: 'Harbor Sharks',
    isLive: true,
    score: '2 - 2',
    startTime: '2026-11-26T20:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.50, stake: 8000, suspended: false },
        lay: { odds: 2.53, stake: 6500, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 2.90, stake: 7000, suspended: false },
        lay: { odds: 2.93, stake: 6000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.50, stake: 8000, suspended: false },
        lay: { odds: 2.53, stake: 6500, suspended: false },
      },
    ],
  },
  {
    id: 'match-12',
    sportId: 'football',
    league: 'Continental Cup',
    teamA: 'Capital Dynamos',
    teamB: 'Island Rovers FC',
    isLive: false,
    startTime: '2026-11-27T21:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.40, stake: 22000, suspended: false },
        lay: { odds: 1.42, stake: 20000, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 4.80, stake: 3000, suspended: true },
        lay: { odds: 4.85, stake: 2500, suspended: true },
      },
      {
        label: '2',
        back: { odds: 5.50, stake: 2000, suspended: false },
        lay: { odds: 5.55, stake: 1500, suspended: false },
      },
    ],
  },
  {
    id: 'match-13',
    sportId: 'football',
    league: 'Premier Football Division',
    teamA: 'Thunder Bay Bolts',
    teamB: 'Crimson Phoenix',
    isLive: false,
    startTime: '2026-11-28T16:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.80, stake: 14000, suspended: false },
        lay: { odds: 1.82, stake: 12000, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 3.60, stake: 5500, suspended: false },
        lay: { odds: 3.65, stake: 4500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 3.90, stake: 4000, suspended: false },
        lay: { odds: 3.95, stake: 3500, suspended: false },
      },
    ],
  },
  {
    id: 'match-14',
    sportId: 'football',
    league: 'Premier Football Division',
    teamA: 'Galaxy Lions',
    teamB: 'Emerald Jaguars',
    isLive: true,
    score: '0 - 1',
    startTime: '2026-11-26T18:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 3.40, stake: 6000, suspended: false },
        lay: { odds: 3.45, stake: 5000, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 3.50, stake: 5500, suspended: true },
        lay: { odds: 3.55, stake: 4500, suspended: true },
      },
      {
        label: '2',
        back: { odds: 1.95, stake: 13000, suspended: false },
        lay: { odds: 1.97, stake: 11000, suspended: false },
      },
    ],
  },

  // ─── Tennis (4 matches) ───
  {
    id: 'match-15',
    sportId: 'tennis',
    league: 'Grand Slam Open',
    teamA: 'Alpine Aces',
    teamB: 'Valley Vipers',
    isLive: true,
    score: '6-3, 4-5',
    startTime: '2026-11-26T12:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.70, stake: 10000, suspended: false },
        lay: { odds: 1.72, stake: 8500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.30, stake: 7000, suspended: false },
        lay: { odds: 2.33, stake: 5500, suspended: false },
      },
    ],
  },
  {
    id: 'match-16',
    sportId: 'tennis',
    league: 'Grand Slam Open',
    teamA: 'Silver Serve',
    teamB: 'Golden Volley',
    isLive: false,
    startTime: '2026-11-27T11:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.50, stake: 16000, suspended: false },
        lay: { odds: 1.52, stake: 14000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.70, stake: 6000, suspended: true },
        lay: { odds: 2.73, stake: 5000, suspended: true },
      },
    ],
  },
  {
    id: 'match-17',
    sportId: 'tennis',
    league: 'Masters Series',
    teamA: 'Court Kings',
    teamB: 'Net Blazers',
    isLive: false,
    startTime: '2026-11-27T15:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.10, stake: 9000, suspended: false },
        lay: { odds: 2.13, stake: 7500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.80, stake: 11000, suspended: false },
        lay: { odds: 1.82, stake: 9500, suspended: false },
      },
    ],
  },
  {
    id: 'match-18',
    sportId: 'tennis',
    league: 'Masters Series',
    teamA: 'Baseline Bombers',
    teamB: 'Drop Shot Divas',
    isLive: true,
    score: '3-6, 6-4, 2-1',
    startTime: '2026-11-26T14:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.90, stake: 12000, suspended: false },
        lay: { odds: 1.92, stake: 10500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.00, stake: 11000, suspended: false },
        lay: { odds: 2.02, stake: 9500, suspended: false },
      },
    ],
  },

  // ─── Basketball (3 matches) ───
  {
    id: 'match-19',
    sportId: 'basketball',
    league: 'Elite Hoops League',
    teamA: 'Skyline Scorchers',
    teamB: 'Iron Fortress',
    isLive: true,
    score: '78 - 72 (Q3)',
    startTime: '2026-11-26T20:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.60, stake: 14000, suspended: false },
        lay: { odds: 1.62, stake: 12500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.45, stake: 7500, suspended: false },
        lay: { odds: 2.48, stake: 6000, suspended: false },
      },
    ],
  },
  {
    id: 'match-20',
    sportId: 'basketball',
    league: 'Elite Hoops League',
    teamA: 'Neon Raptors',
    teamB: 'Steel Wolves',
    isLive: false,
    startTime: '2026-11-27T19:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.75, stake: 11000, suspended: false },
        lay: { odds: 1.77, stake: 9500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.15, stake: 9000, suspended: false },
        lay: { odds: 2.18, stake: 7500, suspended: false },
      },
    ],
  },
  {
    id: 'match-21',
    sportId: 'basketball',
    league: 'Pro Basketball Cup',
    teamA: 'Volt Strikers',
    teamB: 'Shadow Panthers',
    isLive: false,
    startTime: '2026-11-28T18:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.35, stake: 8000, suspended: true },
        lay: { odds: 2.38, stake: 6500, suspended: true },
      },
      {
        label: '2',
        back: { odds: 1.62, stake: 15000, suspended: false },
        lay: { odds: 1.64, stake: 13000, suspended: false },
      },
    ],
  },

  // ─── Kabaddi (2 matches) ───
  {
    id: 'match-22',
    sportId: 'kabaddi',
    league: 'Pro Kabaddi League',
    teamA: 'Bengal Bulldogs',
    teamB: 'Jaipur Gladiators',
    isLive: true,
    score: '28 - 24',
    startTime: '2026-11-26T21:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.55, stake: 13000, suspended: false },
        lay: { odds: 1.57, stake: 11000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.55, stake: 7000, suspended: false },
        lay: { odds: 2.58, stake: 5500, suspended: false },
      },
    ],
  },
  {
    id: 'match-23',
    sportId: 'kabaddi',
    league: 'Pro Kabaddi League',
    teamA: 'Patna Pirates',
    teamB: 'Haryana Hammers',
    isLive: false,
    startTime: '2026-11-27T20:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.85, stake: 10000, suspended: false },
        lay: { odds: 1.87, stake: 8500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.05, stake: 10000, suspended: true },
        lay: { odds: 2.08, stake: 8000, suspended: true },
      },
    ],
  },

  // ─── Horse Racing (4 matches) ───
  {
    id: 'match-24',
    sportId: 'horse-racing',
    league: 'Ascot 14:30 Handicap',
    teamA: 'Red Rum Spirit',
    teamB: 'Desert Orchid Flight',
    isLive: true,
    startTime: '2026-11-26T14:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.90, stake: 20000, suspended: false },
        lay: { odds: 1.92, stake: 18000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.00, stake: 19000, suspended: false },
        lay: { odds: 2.02, stake: 17000, suspended: false },
      },
    ],
  },
  {
    id: 'match-hr-2',
    sportId: 'horse-racing',
    league: 'Cheltenham Gold Cup Trial',
    teamA: 'Galopin Pride',
    teamB: 'Bravemansgame Hero',
    isLive: false,
    startTime: '2026-11-27T15:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.75, stake: 15000, suspended: false },
        lay: { odds: 1.78, stake: 12000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.20, stake: 11000, suspended: false },
        lay: { odds: 2.24, stake: 9000, suspended: false },
      },
    ],
  },
  {
    id: 'match-hr-3',
    sportId: 'horse-racing',
    league: 'Dubai World Cup 2000m',
    teamA: 'Thunder Snow Express',
    teamB: 'California Storm',
    isLive: false,
    startTime: '2026-11-28T18:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.10, stake: 14000, suspended: false },
        lay: { odds: 2.14, stake: 10000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.80, stake: 18000, suspended: false },
        lay: { odds: 1.83, stake: 16000, suspended: false },
      },
    ],
  },
  {
    id: 'match-hr-4',
    sportId: 'horse-racing',
    league: 'Melbourne Cup 3200m',
    teamA: 'Without A Fight',
    teamB: 'Gold Trip King',
    isLive: false,
    startTime: '2026-11-29T10:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.95, stake: 25000, suspended: false },
        lay: { odds: 1.98, stake: 22000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.95, stake: 24000, suspended: false },
        lay: { odds: 1.98, stake: 21000, suspended: false },
      },
    ],
  },

  // ─── Table Tennis (9 matches - matched to Lotus365 live fixtures) ───
  {
    id: 'match-tt-1',
    sportId: 'table-tennis',
    league: 'Czech TT Star Series',
    teamA: 'Kosmal, Dawid',
    teamB: 'Jendrzejewski, Patryk',
    isLive: true,
    score: 'Set 2 (8-7)',
    startTime: '2026-11-26T12:05:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.55, stake: 8000, suspended: false },
        lay: { odds: 1.58, stake: 6500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.45, stake: 5000, suspended: false },
        lay: { odds: 2.50, stake: 4200, suspended: false },
      },
    ],
  },
  {
    id: 'match-tt-2',
    sportId: 'table-tennis',
    league: 'Czech TT Star Series',
    teamA: 'Lebek, Marian',
    teamB: 'Baron, Mariusz',
    isLive: true,
    score: 'Set 1 (10-9)',
    startTime: '2026-11-26T12:05:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.90, stake: 7500, suspended: false },
        lay: { odds: 1.94, stake: 6000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.92, stake: 7200, suspended: false },
        lay: { odds: 1.96, stake: 5800, suspended: false },
      },
    ],
  },
  {
    id: 'match-tt-3',
    sportId: 'table-tennis',
    league: 'Liga Pro Men',
    teamA: 'Cyrnek, Piotr',
    teamB: 'Wloczko, Krzysztof',
    isLive: true,
    score: 'Set 3 (11-9, 7-11, 4-2)',
    startTime: '2026-11-26T12:10:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.38, stake: 12000, suspended: false },
        lay: { odds: 1.40, stake: 9500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.80, stake: 4500, suspended: false },
        lay: { odds: 2.88, stake: 3800, suspended: false },
      },
    ],
  },
  {
    id: 'match-tt-4',
    sportId: 'table-tennis',
    league: 'Liga Pro Men',
    teamA: 'Iwasyszyn, Wojciech',
    teamB: 'Sulkowski, Bartosz',
    isLive: true,
    score: 'Set 1 (4-8)',
    startTime: '2026-11-26T12:10:00',
    markets: [
      {
        label: '1',
        back: { odds: 3.05, stake: 3500, suspended: false },
        lay: { odds: 3.15, stake: 2800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.33, stake: 15000, suspended: false },
        lay: { odds: 1.35, stake: 12500, suspended: false },
      },
    ],
  },
  {
    id: 'match-tt-5',
    sportId: 'table-tennis',
    league: 'Czech TT Cup',
    teamA: 'Ptak, Wiktor',
    teamB: 'Oracz, Lukasz',
    isLive: true,
    score: 'Set 2 (11-8, 5-6)',
    startTime: '2026-11-26T12:10:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.68, stake: 9200, suspended: false },
        lay: { odds: 1.71, stake: 7800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.05, stake: 6400, suspended: false },
        lay: { odds: 2.10, stake: 5100, suspended: false },
      },
    ],
  },
  {
    id: 'match-tt-6',
    sportId: 'table-tennis',
    league: 'Czech TT Star Series',
    teamA: 'Stefek, Dominik',
    teamB: 'Strelec, Adam',
    isLive: true,
    score: 'Set 1 (6-7)',
    startTime: '2026-11-26T12:10:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.10, stake: 5800, suspended: false },
        lay: { odds: 2.15, stake: 4600, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.64, stake: 11000, suspended: false },
        lay: { odds: 1.67, stake: 9200, suspended: false },
      },
    ],
  },
  {
    id: 'match-tt-7',
    sportId: 'table-tennis',
    league: 'Czech TT Star Series',
    teamA: 'Pawlik, Dominik',
    teamB: 'Precek, Erik',
    isLive: true,
    score: 'Set 2 (11-6, 3-2)',
    startTime: '2026-11-26T12:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.62, stake: 10500, suspended: false },
        lay: { odds: 1.65, stake: 8800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.15, stake: 6200, suspended: false },
        lay: { odds: 2.20, stake: 4900, suspended: false },
      },
    ],
  },
  {
    id: 'match-tt-8',
    sportId: 'table-tennis',
    league: 'TT Cup Ukraine',
    teamA: 'Valenta, Jan',
    teamB: 'Hasmanda, Rostislav',
    isLive: false,
    startTime: '2026-11-26T16:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.82, stake: 6000, suspended: false },
        lay: { odds: 1.86, stake: 4800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.98, stake: 5500, suspended: false },
        lay: { odds: 2.02, stake: 4300, suspended: false },
      },
    ],
  },
  {
    id: 'match-tt-9',
    sportId: 'table-tennis',
    league: 'WTT Champions',
    teamA: 'Trefny, Jan',
    teamB: 'Klement, Milan',
    isLive: false,
    startTime: '2026-11-27T10:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.48, stake: 13000, suspended: false },
        lay: { odds: 1.51, stake: 10500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.65, stake: 4800, suspended: false },
        lay: { odds: 2.72, stake: 3900, suspended: false },
      },
    ],
  },

  // ─── Greyhound Racing (4 matches) ───
  {
    id: 'match-gh-1',
    sportId: 'greyhound-racing',
    league: 'Romford BAGS 500m',
    teamA: 'Trap 1 - Swift Fox',
    teamB: 'Trap 2 - Ballymac Sky',
    isLive: true,
    startTime: '2026-11-26T12:20:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.20, stake: 8000, suspended: false },
        lay: { odds: 2.25, stake: 6500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.70, stake: 12000, suspended: false },
        lay: { odds: 1.74, stake: 9800, suspended: false },
      },
    ],
  },
  {
    id: 'match-gh-2',
    sportId: 'greyhound-racing',
    league: 'Sheffield Sprint 280m',
    teamA: 'Trap 1 - Droopys Jet',
    teamB: 'Trap 2 - King Elvis',
    isLive: true,
    startTime: '2026-11-26T12:35:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.85, stake: 11000, suspended: false },
        lay: { odds: 1.88, stake: 8900, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.05, stake: 9000, suspended: false },
        lay: { odds: 2.10, stake: 7300, suspended: false },
      },
    ],
  },
  {
    id: 'match-gh-3',
    sportId: 'greyhound-racing',
    league: 'Crayford Standard',
    teamA: 'Trap 1 - Laughil Blake',
    teamB: 'Trap 2 - Forest Gold',
    isLive: false,
    startTime: '2026-11-26T18:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.65, stake: 14000, suspended: false },
        lay: { odds: 1.68, stake: 11200, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.30, stake: 6500, suspended: false },
        lay: { odds: 2.36, stake: 5200, suspended: false },
      },
    ],
  },
  {
    id: 'match-gh-4',
    sportId: 'greyhound-racing',
    league: 'Monmore Green 480m',
    teamA: 'Trap 1 - Coolavanny Blitz',
    teamB: 'Trap 2 - Belles On Fire',
    isLive: false,
    startTime: '2026-11-27T14:45:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.95, stake: 9500, suspended: false },
        lay: { odds: 1.99, stake: 7800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.90, stake: 10200, suspended: false },
        lay: { odds: 1.94, stake: 8200, suspended: false },
      },
    ],
  },

  // ─── Binary (4 markets) ───
  {
    id: 'match-bin-1',
    sportId: 'binary',
    league: 'Crypto 60 Sec Options',
    teamA: 'BTC/USD Above $96,500',
    teamB: 'BTC/USD Below $96,500',
    isLive: true,
    score: '$96,540 (+0.4%)',
    startTime: '2026-11-26T12:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.88, stake: 35000, suspended: false },
        lay: { odds: 1.92, stake: 28000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.88, stake: 34000, suspended: false },
        lay: { odds: 1.92, stake: 27000, suspended: false },
      },
    ],
  },
  {
    id: 'match-bin-2',
    sportId: 'binary',
    league: 'Forex Turbo Options',
    teamA: 'EUR/USD Above 1.0540',
    teamB: 'EUR/USD Below 1.0540',
    isLive: true,
    score: '1.0542 (+0.02%)',
    startTime: '2026-11-26T12:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.86, stake: 24000, suspended: false },
        lay: { odds: 1.90, stake: 19000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.90, stake: 21000, suspended: false },
        lay: { odds: 1.94, stake: 17000, suspended: false },
      },
    ],
  },
  {
    id: 'match-bin-3',
    sportId: 'binary',
    league: 'Commodities High/Low',
    teamA: 'Gold XAU Above $2,650',
    teamB: 'Gold XAU Below $2,650',
    isLive: false,
    startTime: '2026-11-26T17:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.85, stake: 18000, suspended: false },
        lay: { odds: 1.89, stake: 14500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.92, stake: 16000, suspended: false },
        lay: { odds: 1.96, stake: 13000, suspended: false },
      },
    ],
  },
  {
    id: 'match-bin-4',
    sportId: 'binary',
    league: 'Crypto 60 Sec Options',
    teamA: 'ETH/USDT Bullish Surge',
    teamB: 'ETH/USDT Bearish Retrace',
    isLive: false,
    startTime: '2026-11-27T08:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.84, stake: 22000, suspended: false },
        lay: { odds: 1.88, stake: 18000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.92, stake: 19000, suspended: false },
        lay: { odds: 1.96, stake: 15500, suspended: false },
      },
    ],
  },

  // ─── Politics (4 markets) ───
  {
    id: 'match-pol-1',
    sportId: 'politics',
    league: 'UK Politics',
    teamA: 'Labour Party Majority',
    teamB: 'Conservative Party Majority',
    isLive: true,
    startTime: '2026-11-26T12:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.42, stake: 45000, suspended: false },
        lay: { odds: 1.45, stake: 38000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.85, stake: 16000, suspended: false },
        lay: { odds: 2.95, stake: 12500, suspended: false },
      },
    ],
  },
  {
    id: 'match-pol-2',
    sportId: 'politics',
    league: 'US Elections',
    teamA: 'Democratic Party Nominee',
    teamB: 'Republican Party Nominee',
    isLive: true,
    startTime: '2026-11-26T12:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.92, stake: 55000, suspended: false },
        lay: { odds: 1.96, stake: 46000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.94, stake: 52000, suspended: false },
        lay: { odds: 1.98, stake: 43000, suspended: false },
      },
    ],
  },
  {
    id: 'match-pol-3',
    sportId: 'politics',
    league: 'Indian State Elections',
    teamA: 'Delhi Assembly - AAP Clean Sweep',
    teamB: 'Delhi Assembly - BJP Coalition',
    isLive: false,
    startTime: '2026-11-27T10:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.70, stake: 32000, suspended: false },
        lay: { odds: 1.74, stake: 26000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.20, stake: 21000, suspended: false },
        lay: { odds: 2.26, stake: 17500, suspended: false },
      },
    ],
  },
  {
    id: 'match-pol-4',
    sportId: 'politics',
    league: 'UK Politics',
    teamA: 'London Mayoral - Sadiq Khan',
    teamB: 'London Mayoral - Challenger',
    isLive: false,
    startTime: '2026-11-28T12:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.55, stake: 19000, suspended: false },
        lay: { odds: 1.58, stake: 15500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.50, stake: 9800, suspended: false },
        lay: { odds: 2.58, stake: 7900, suspended: false },
      },
    ],
  },

  // ─── Baseball (4 matches) ───
  {
    id: 'match-bb-1',
    sportId: 'baseball',
    league: 'Major League Baseball (MLB)',
    teamA: 'New York Yankees',
    teamB: 'Boston Red Sox',
    isLive: true,
    score: 'Top 6th (4-3)',
    startTime: '2026-11-26T12:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.75, stake: 18000, suspended: false },
        lay: { odds: 1.78, stake: 15000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.15, stake: 12000, suspended: false },
        lay: { odds: 2.20, stake: 9800, suspended: false },
      },
    ],
  },
  {
    id: 'match-bb-2',
    sportId: 'baseball',
    league: 'Major League Baseball (MLB)',
    teamA: 'Los Angeles Dodgers',
    teamB: 'San Francisco Giants',
    isLive: true,
    score: 'Bot 4th (2-1)',
    startTime: '2026-11-26T12:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.52, stake: 26000, suspended: false },
        lay: { odds: 1.55, stake: 21500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.60, stake: 8800, suspended: false },
        lay: { odds: 2.68, stake: 7200, suspended: false },
      },
    ],
  },
  {
    id: 'match-bb-3',
    sportId: 'baseball',
    league: 'Major League Baseball (MLB)',
    teamA: 'Houston Astros',
    teamB: 'Texas Rangers',
    isLive: false,
    startTime: '2026-11-27T04:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.88, stake: 14000, suspended: false },
        lay: { odds: 1.91, stake: 11500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.98, stake: 12500, suspended: false },
        lay: { odds: 2.02, stake: 10200, suspended: false },
      },
    ],
  },
  {
    id: 'match-bb-4',
    sportId: 'baseball',
    league: 'Nippon Professional Baseball (NPB)',
    teamA: 'Tokyo Yomiuri Giants',
    teamB: 'Hanshin Tigers',
    isLive: false,
    startTime: '2026-11-27T11:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.68, stake: 15500, suspended: false },
        lay: { odds: 1.72, stake: 12800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.25, stake: 8500, suspended: false },
        lay: { odds: 2.32, stake: 6900, suspended: false },
      },
    ],
  },

  // ─── Ice Hockey (4 matches) ───
  {
    id: 'match-ih-1',
    sportId: 'ice-hockey',
    league: 'National Hockey League (NHL)',
    teamA: 'Edmonton Oilers',
    teamB: 'Florida Panthers',
    isLive: true,
    score: 'Period 2 (2-1)',
    startTime: '2026-11-26T12:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.10, stake: 16000, suspended: false },
        lay: { odds: 2.14, stake: 13500, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 4.20, stake: 6000, suspended: false },
        lay: { odds: 4.35, stake: 4800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.80, stake: 10500, suspended: false },
        lay: { odds: 2.86, stake: 8700, suspended: false },
      },
    ],
  },
  {
    id: 'match-ih-2',
    sportId: 'ice-hockey',
    league: 'National Hockey League (NHL)',
    teamA: 'Toronto Maple Leafs',
    teamB: 'Boston Bruins',
    isLive: true,
    score: 'Period 3 (3-3)',
    startTime: '2026-11-26T12:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.35, stake: 14000, suspended: false },
        lay: { odds: 2.40, stake: 11800, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 3.90, stake: 7200, suspended: false },
        lay: { odds: 4.05, stake: 5900, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.60, stake: 12000, suspended: false },
        lay: { odds: 2.66, stake: 9900, suspended: false },
      },
    ],
  },
  {
    id: 'match-ih-3',
    sportId: 'ice-hockey',
    league: 'National Hockey League (NHL)',
    teamA: 'New York Rangers',
    teamB: 'Carolina Hurricanes',
    isLive: false,
    startTime: '2026-11-27T05:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.20, stake: 13000, suspended: false },
        lay: { odds: 2.25, stake: 10800, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 4.10, stake: 6500, suspended: false },
        lay: { odds: 4.25, stake: 5200, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.70, stake: 11000, suspended: false },
        lay: { odds: 2.76, stake: 9100, suspended: false },
      },
    ],
  },
  {
    id: 'match-ih-4',
    sportId: 'ice-hockey',
    league: 'Finnish Liiga',
    teamA: 'Tappara',
    teamB: 'Ilves',
    isLive: false,
    startTime: '2026-11-27T19:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.95, stake: 9000, suspended: false },
        lay: { odds: 1.99, stake: 7500, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 4.30, stake: 4500, suspended: false },
        lay: { odds: 4.45, stake: 3600, suspended: false },
      },
      {
        label: '2',
        back: { odds: 3.10, stake: 6800, suspended: false },
        lay: { odds: 3.18, stake: 5500, suspended: false },
      },
    ],
  },

  // ─── Volleyball (4 matches) ───
  {
    id: 'match-vb-1',
    sportId: 'volleyball',
    league: 'FIVB Men World Championship',
    teamA: 'Poland',
    teamB: 'Brazil',
    isLive: true,
    score: 'Set 3 (25-22, 21-25, 14-11)',
    startTime: '2026-11-26T12:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.65, stake: 22000, suspended: false },
        lay: { odds: 1.68, stake: 18500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.25, stake: 13000, suspended: false },
        lay: { odds: 2.30, stake: 10800, suspended: false },
      },
    ],
  },
  {
    id: 'match-vb-2',
    sportId: 'volleyball',
    league: 'FIVB Volleyball Nations League',
    teamA: 'Italy',
    teamB: 'USA',
    isLive: true,
    score: 'Set 2 (25-23, 18-19)',
    startTime: '2026-11-26T12:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.80, stake: 17000, suspended: false },
        lay: { odds: 1.84, stake: 14200, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.05, stake: 14500, suspended: false },
        lay: { odds: 2.10, stake: 12000, suspended: false },
      },
    ],
  },
  {
    id: 'match-vb-3',
    sportId: 'volleyball',
    league: 'FIVB Volleyball Nations League',
    teamA: 'Japan',
    teamB: 'France',
    isLive: false,
    startTime: '2026-11-27T13:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.95, stake: 12000, suspended: false },
        lay: { odds: 1.99, stake: 9800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.90, stake: 13000, suspended: false },
        lay: { odds: 1.94, stake: 10500, suspended: false },
      },
    ],
  },
  {
    id: 'match-vb-4',
    sportId: 'volleyball',
    league: 'Italian SuperLega',
    teamA: 'Trentino Volley',
    teamB: 'Sir Safety Perugia',
    isLive: false,
    startTime: '2026-11-27T20:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.10, stake: 9500, suspended: false },
        lay: { odds: 2.15, stake: 7800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.75, stake: 14000, suspended: false },
        lay: { odds: 1.78, stake: 11500, suspended: false },
      },
    ],
  },

  // ─── Extra Basketball Matches ───
  {
    id: 'match-bk-4',
    sportId: 'basketball',
    league: 'NBA Regular Season',
    teamA: 'Los Angeles Lakers',
    teamB: 'Golden State Warriors',
    isLive: true,
    score: 'Q3 (74-71)',
    startTime: '2026-11-26T12:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.95, stake: 28000, suspended: false },
        lay: { odds: 1.99, stake: 23000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.90, stake: 29000, suspended: false },
        lay: { odds: 1.94, stake: 24000, suspended: false },
      },
    ],
  },
  {
    id: 'match-bk-5',
    sportId: 'basketball',
    league: 'NBA Regular Season',
    teamA: 'Denver Nuggets',
    teamB: 'Phoenix Suns',
    isLive: false,
    startTime: '2026-11-27T08:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.62, stake: 22000, suspended: false },
        lay: { odds: 1.65, stake: 18000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.35, stake: 11000, suspended: false },
        lay: { odds: 2.42, stake: 9000, suspended: false },
      },
    ],
  },

  // ─── Extra Kabaddi Matches ───
  {
    id: 'match-kb-3',
    sportId: 'kabaddi',
    league: 'Pro Kabaddi League',
    teamA: 'Patna Pirates',
    teamB: 'Jaipur Pink Panthers',
    isLive: true,
    score: '24 - 21 (H2)',
    startTime: '2026-11-26T12:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.80, stake: 19000, suspended: false },
        lay: { odds: 1.83, stake: 16000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.10, stake: 14000, suspended: false },
        lay: { odds: 2.15, stake: 11500, suspended: false },
      },
    ],
  },
  {
    id: 'match-kb-4',
    sportId: 'kabaddi',
    league: 'Pro Kabaddi League',
    teamA: 'U Mumba',
    teamB: 'Haryana Steelers',
    isLive: false,
    startTime: '2026-11-27T21:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.92, stake: 12000, suspended: false },
        lay: { odds: 1.96, stake: 9800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.94, stake: 11500, suspended: false },
        lay: { odds: 1.98, stake: 9400, suspended: false },
      },
    ],
  },

  // ─── Other Sports & Special Markets (4 matches) ───
  {
    id: 'match-oth-1',
    sportId: 'other',
    league: 'Cock Fight Live Arena',
    teamA: 'Red Thunder Rooster',
    teamB: 'Black Talon Striker',
    isLive: true,
    score: 'Round 2',
    startTime: '2026-11-26T12:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.85, stake: 25000, suspended: false },
        lay: { odds: 1.88, stake: 21000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.95, stake: 22000, suspended: false },
        lay: { odds: 1.99, stake: 18000, suspended: false },
      },
    ],
  },
  {
    id: 'match-oth-2',
    sportId: 'other',
    league: 'PDC Darts Premier League',
    teamA: 'Michael van Gerwen',
    teamB: 'Luke Littler',
    isLive: true,
    score: 'Leg 7 (4-3)',
    startTime: '2026-11-26T12:45:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.92, stake: 14000, suspended: false },
        lay: { odds: 1.96, stake: 11500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.90, stake: 15500, suspended: false },
        lay: { odds: 1.94, stake: 12500, suspended: false },
      },
    ],
  },
  {
    id: 'match-oth-3',
    sportId: 'other',
    league: 'World Snooker Championship',
    teamA: "Ronnie O'Sullivan",
    teamB: 'Judd Trump',
    isLive: false,
    startTime: '2026-11-27T14:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.78, stake: 19000, suspended: false },
        lay: { odds: 1.82, stake: 15000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.10, stake: 11000, suspended: false },
        lay: { odds: 2.16, stake: 9000, suspended: false },
      },
    ],
  },
  {
    id: 'match-oth-4',
    sportId: 'other',
    league: 'BWF Super Series Badminton',
    teamA: 'Viktor Axelsen',
    teamB: 'Lakshya Sen',
    isLive: false,
    startTime: '2026-11-27T17:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.55, stake: 22000, suspended: false },
        lay: { odds: 1.58, stake: 18000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.50, stake: 8500, suspended: false },
        lay: { odds: 2.58, stake: 7000, suspended: false },
      },
    ],
  },

  // ─── Rugby (2 matches) ───
  {
    id: 'match-rugby-1',
    sportId: 'rugby',
    league: 'Six Nations Championship',
    teamA: 'Ireland',
    teamB: 'France',
    isLive: true,
    score: '18 - 14 (54m)',
    startTime: '2026-11-26T16:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.72, stake: 24000, suspended: false },
        lay: { odds: 1.76, stake: 19500, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 16.0, stake: 1500, suspended: false },
        lay: { odds: 17.5, stake: 1100, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.25, stake: 16000, suspended: false },
        lay: { odds: 2.30, stake: 13500, suspended: false },
      },
    ],
  },
  {
    id: 'match-rugby-2',
    sportId: 'rugby',
    league: 'Super Rugby Pacific',
    teamA: 'Crusaders',
    teamB: 'Blues',
    isLive: false,
    startTime: '2026-11-27T12:35:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.90, stake: 18000, suspended: false },
        lay: { odds: 1.94, stake: 15000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.95, stake: 17000, suspended: false },
        lay: { odds: 1.99, stake: 14000, suspended: false },
      },
    ],
  },

  // ─── MMA (2 matches) ───
  {
    id: 'match-mma-1',
    sportId: 'mma',
    league: 'UFC Main Card',
    teamA: 'Islam Makhachev',
    teamB: 'Arman Tsarukyan',
    isLive: true,
    score: 'Round 2',
    startTime: '2026-11-26T22:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.45, stake: 42000, suspended: false },
        lay: { odds: 1.48, stake: 36000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.80, stake: 18000, suspended: false },
        lay: { odds: 2.86, stake: 15000, suspended: false },
      },
    ],
  },
  {
    id: 'match-mma-2',
    sportId: 'mma',
    league: 'Bellator Fight Night',
    teamA: 'Usman Nurmagomedov',
    teamB: 'Paul Hughes',
    isLive: false,
    startTime: '2026-11-28T20:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.38, stake: 31000, suspended: false },
        lay: { odds: 1.41, stake: 25000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 3.10, stake: 12000, suspended: false },
        lay: { odds: 3.18, stake: 9800, suspended: false },
      },
    ],
  },

  // ─── Darts (2 matches) ───
  {
    id: 'match-darts-1',
    sportId: 'darts',
    league: 'PDC Darts Premier League',
    teamA: 'Luke Humphries',
    teamB: 'Luke Littler',
    isLive: true,
    score: 'Legs 5 - 4',
    startTime: '2026-11-26T21:15:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.98, stake: 22000, suspended: false },
        lay: { odds: 2.02, stake: 18500, suspended: false },
      },
      {
        label: '2',
        back: { odds: 1.88, stake: 24000, suspended: false },
        lay: { odds: 1.92, stake: 20500, suspended: false },
      },
    ],
  },
  {
    id: 'match-darts-2',
    sportId: 'darts',
    league: 'PDC World Championship',
    teamA: 'Michael van Gerwen',
    teamB: 'Gary Anderson',
    isLive: false,
    startTime: '2026-11-27T20:00:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.65, stake: 19000, suspended: false },
        lay: { odds: 1.68, stake: 16000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.30, stake: 12000, suspended: false },
        lay: { odds: 2.36, stake: 9800, suspended: false },
      },
    ],
  },

  // ─── Futsal (2 matches) ───
  {
    id: 'match-futsal-1',
    sportId: 'futsal',
    league: 'UEFA Futsal Champions League',
    teamA: 'Barcelona Futsal',
    teamB: 'Sporting CP Futsal',
    isLive: true,
    score: '2 - 2 (28m)',
    startTime: '2026-11-26T19:30:00',
    markets: [
      {
        label: '1',
        back: { odds: 2.05, stake: 15000, suspended: false },
        lay: { odds: 2.10, stake: 12000, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 3.90, stake: 6200, suspended: false },
        lay: { odds: 4.05, stake: 5000, suspended: false },
      },
      {
        label: '2',
        back: { odds: 2.75, stake: 11000, suspended: false },
        lay: { odds: 2.82, stake: 8800, suspended: false },
      },
    ],
  },
  {
    id: 'match-futsal-2',
    sportId: 'futsal',
    league: 'Liga Nacional de Futsal',
    teamA: 'Inter Movistar',
    teamB: 'ElPozo Murcia',
    isLive: false,
    startTime: '2026-11-27T18:45:00',
    markets: [
      {
        label: '1',
        back: { odds: 1.85, stake: 13500, suspended: false },
        lay: { odds: 1.89, stake: 11000, suspended: false },
      },
      {
        label: 'X',
        back: { odds: 4.10, stake: 4500, suspended: false },
        lay: { odds: 4.25, stake: 3800, suspended: false },
      },
      {
        label: '2',
        back: { odds: 3.20, stake: 7800, suspended: false },
        lay: { odds: 3.30, stake: 6200, suspended: false },
      },
    ],
  },
];
