export interface NavRouteItem {
  label: string;
  href: string;
  isNew?: boolean;
  requiresAuth?: boolean;
  sportSlug?: string;
}

export interface SportCategoryTab {
  id: string;
  label: string;
  href?: string;
  isNew?: boolean;
  iconKey: string;
}

export interface CasinoTileItem {
  id: string;
  name: string;
  img: string;
  provider: string;
  category: string;
  badge?: string;
}

export interface SidebarOtherGame {
  name: string;
  query: string;
}

export interface SidebarSportItem {
  id: string;
  label: string;
  href: string;
  competitions: string[];
}

export function normalizeSportSlug(slug: string): string {
  const s = (slug || '').toLowerCase();
  if (s === 'horserace' || s === 'horseracing') return 'horse-racing';
  if (s === 'greyhound') return 'greyhound-racing';
  if (s === 'soccer') return 'football';
  return s;
}

export const sportSlugs = [
  'cricket',
  'football',
  'tennis',
  'horse-racing',
  'greyhound-racing',
  'sportsbook',
  'table-tennis',
  'basketball',
  'baseball',
  'ice-hockey',
  'volleyball',
  'kabaddi',
  'binary',
  'politics',
  'other',
  'rugby',
  'mma',
  'darts',
  'futsal',
  'horserace',
  'greyhound',
  'soccer',
];

export function toExchangeSportPath(sportId: string): string {
  const norm = normalizeSportSlug(sportId);
  if (norm === 'horse-racing') return '/exchange_sports/horserace';
  if (norm === 'greyhound-racing') return '/exchange_sports/greyhound';
  return `/exchange_sports/${norm}`;
}

export function formatMatchShortDate(iso: string): string {
  // Expected 'YYYY-MM-DDTHH:MM:SS' -> 'DD/MM/YYYY HH:MM'
  if (!iso || iso.length < 16) return iso;
  const [datePart, timePart] = iso.split('T');
  const [y, m, d] = datePart.split('-');
  return `${d}/${m}/${y} ${timePart.slice(0, 5)}`;
}

export function formatMatchSlashDate(iso: string): string {
  if (!iso || iso.length < 16) return iso;
  const [datePart, timePart] = iso.split('T');
  const [y, m, d] = datePart.split('-');
  return `${d}/${m}/${y.slice(2)} ${timePart.slice(0, 5)}`;
}

export const PRIMARY_NAV_ITEMS: NavRouteItem[] = [
  { label: 'HOME', href: '/' },
  { label: 'MULTI MARKETS', href: '/multi-markets' },
  { label: 'CRICKET', href: '/exchange_sports/cricket', sportSlug: 'cricket' },
  { label: 'FOOTBALL', href: '/exchange_sports/football', sportSlug: 'football' },
  { label: 'TENNIS', href: '/exchange_sports/tennis', sportSlug: 'tennis' },
  { label: 'FANTASY11', href: '/casino?category=fantasy11', isNew: true, requiresAuth: true },
  { label: 'COCK FIGHT', href: '/casino?category=cockfight', isNew: true, requiresAuth: true },
  { label: 'CASINO', href: '/casino' },
  { label: 'CRICKET BATTLE', href: '/casino?category=cricket-battle', isNew: true, requiresAuth: true },
  { label: 'SPORTSBOOK', href: '/sportsbook' },
  { label: 'HORSE RACING', href: '/exchange_sports/horserace', sportSlug: 'horse-racing' },
  { label: 'GREYHOUND', href: '/exchange_sports/greyhound', sportSlug: 'greyhound-racing' },
  { label: 'BINARY', href: '/exchange_sports/binary', sportSlug: 'binary' },
  { label: 'KABADDI', href: '/exchange_sports/kabaddi', sportSlug: 'kabaddi' },
  { label: 'POLITICS', href: '/exchange_sports/politics', sportSlug: 'politics' },
  { label: 'OTHER', href: '/exchange_sports/other', sportSlug: 'other' },
  { label: 'BASKETBALL', href: '/exchange_sports/basketball', sportSlug: 'basketball' },
  { label: 'BASEBALL', href: '/exchange_sports/baseball', sportSlug: 'baseball' },
  { label: 'TABLE TENNIS', href: '/exchange_sports/table-tennis', sportSlug: 'table-tennis' },
  { label: 'VOLLEYBALL', href: '/exchange_sports/volleyball', sportSlug: 'volleyball' },
  { label: 'ICE HOCKEY', href: '/exchange_sports/ice-hockey', sportSlug: 'ice-hockey' },
  { label: 'RUGBY', href: '/exchange_sports/rugby', sportSlug: 'rugby' },
  { label: 'MMA', href: '/exchange_sports/mma', sportSlug: 'mma' },
  { label: 'DARTS', href: '/exchange_sports/darts', sportSlug: 'darts' },
  { label: 'FUTSAL', href: '/exchange_sports/futsal', sportSlug: 'futsal' },
  { label: 'PREDIX', href: '/exchange_sports/binary', isNew: true, requiresAuth: true },
];

export const SPORT_BAR_TABS: SportCategoryTab[] = [
  { id: 'inplay', label: 'INPLAY', iconKey: 'inplay' },
  { id: 'cricket', label: 'CRICKET', iconKey: 'cricket' },
  { id: 'football', label: 'FOOTBALL', iconKey: 'football' },
  { id: 'tennis', label: 'TENNIS', iconKey: 'tennis' },
  { id: 'fantasy11', label: 'FANTASY11', href: '/casino?category=fantasy11', isNew: true, iconKey: 'fantasy' },
  { id: 'cricket-battle', label: 'CRICKET BATTLE', href: '/casino?category=cricket-battle', iconKey: 'cricket' },
  { id: 'cock-fight', label: 'COCK FIGHT', href: '/casino?category=cockfight', iconKey: 'cockfight' },
  { id: 'horse-racing', label: 'HORSE RACING', iconKey: 'horse' },
  { id: 'greyhound-racing', label: 'GREYHOUND', iconKey: 'greyhound' },
  { id: 'binary', label: 'BINARY', iconKey: 'binary' },
  { id: 'kabaddi', label: 'KABADDI', iconKey: 'kabaddi' },
  { id: 'politics', label: 'POLITICS', iconKey: 'politics' },
  { id: 'other', label: 'OTHER', iconKey: 'other' },
  { id: 'basketball', label: 'BASKETBALL', iconKey: 'basketball' },
  { id: 'baseball', label: 'BASEBALL', iconKey: 'baseball' },
  { id: 'table-tennis', label: 'TABLE TENNIS', iconKey: 'table-tennis' },
  { id: 'volleyball', label: 'VOLLEYBALL', iconKey: 'volleyball' },
  { id: 'ice-hockey', label: 'ICE HOCKEY', iconKey: 'ice-hockey' },
  { id: 'rugby', label: 'RUGBY', iconKey: 'rugby' },
  { id: 'mma', label: 'MMA', iconKey: 'mma' },
  { id: 'darts', label: 'DARTS', iconKey: 'darts' },
  { id: 'futsal', label: 'FUTSAL', iconKey: 'futsal' },
];

export const SIDEBAR_OTHER_GAMES: SidebarOtherGame[] = [
  { name: 'SEXY NO COMMISSION BACCARAT', query: 'Sexy No Commission Baccarat' },
  { name: 'LIGHTNING TURBO AUTO ROULETTE', query: 'Lightning Turbo Auto Roulette' },
  { name: 'LIGHTNING ANDAR BAHAR', query: 'Lightning Andar Bahar' },
  { name: 'DRAGON TIGER', query: 'Dragon Tiger Mac88' },
  { name: 'LIGHTNING BOLLYWOOD CASINO', query: 'Lightning Bollywood Casino' },
  { name: 'LIGHTNING DRAGON TIGER', query: 'Lightning Dragon Tiger' },
  { name: 'DRAGON TIGER LION', query: '20-20 DTL' },
  { name: '1 DAY DRAGON TIGER', query: 'Dragon Tiger 1 Day' },
  { name: 'SEXY TEENPATTI ONE DAY', query: 'Sexy Teenpatti One Day' },
  { name: 'SEXY 2 CARD TEENPATTI', query: 'Sexy 2 Card Teenpatti' },
  { name: 'SEXY TEENPATTI 20-20', query: 'Sexy Teenpatti 20-20' },
  { name: 'DRAGON TIGER 2', query: 'Dragon Tiger 2' },
  { name: 'LIGHTNING DRAGON TIGER 2', query: 'Lightning Dragon Tiger 2' },
  { name: 'BACCARAT', query: 'Baccarat Mac88' },
  { name: 'LIGHTNING BACCARAT', query: 'Lightning Baccarat' },
  { name: '29 BACCARAT', query: '29 Baccarat' },
  { name: 'SIC BO', query: 'Sicbo Mac88' },
];

export const SIDEBAR_SPORTS_ITEMS: SidebarSportItem[] = [
  {
    id: 'cricket',
    label: 'Cricket',
    href: '/exchange_sports/cricket',
    competitions: [
      'Sheffield Shield',
      'Plunket Shield',
      'Simulated Reality League',
      'Premier Cricket League',
      'Super Smash T20',
      'Champions Trophy',
    ],
  },
  {
    id: 'football',
    label: 'Football',
    href: '/exchange_sports/football',
    competitions: [
      'National Super League',
      'Continental Cup',
      'Premier Football Division',
    ],
  },
  {
    id: 'tennis',
    label: 'Tennis',
    href: '/exchange_sports/tennis',
    competitions: ['Grand Slam Open', 'Masters Series'],
  },
  {
    id: 'binary',
    label: 'Binary',
    href: '/exchange_sports/binary',
    competitions: ['Crypto 60 Sec Options', 'Forex Turbo Options', 'Commodities High/Low'],
  },
  {
    id: 'politics',
    label: 'Politics',
    href: '/exchange_sports/politics',
    competitions: ['UK Politics', 'US Elections', 'Indian State Elections'],
  },
  {
    id: 'horse-racing',
    label: 'Horse Racing',
    href: '/exchange_sports/horserace',
    competitions: [
      'Ascot 14:30 Handicap',
      'Cheltenham Gold Cup Trial',
      'Dubai World Cup 2000m',
      'Melbourne Cup 3200m',
    ],
  },
  {
    id: 'greyhound-racing',
    label: 'Greyhound',
    href: '/exchange_sports/greyhound',
    competitions: [
      'Romford BAGS 500m',
      'Sheffield Sprint 280m',
      'Crayford Standard',
      'Monmore Green 480m',
    ],
  },
  {
    id: 'basketball',
    label: 'Basketball',
    href: '/exchange_sports/basketball',
    competitions: ['NBA Regular Season', 'Elite Hoops League', 'Pro Basketball Cup'],
  },
  {
    id: 'baseball',
    label: 'Baseball',
    href: '/exchange_sports/baseball',
    competitions: ['Major League Baseball (MLB)', 'Nippon Professional Baseball (NPB)'],
  },
  {
    id: 'futsal',
    label: 'Futsal',
    href: '/exchange_sports/futsal',
    competitions: ['UEFA Futsal Champions League', 'Liga Nacional de Futsal'],
  },
  {
    id: 'darts',
    label: 'Darts',
    href: '/exchange_sports/darts',
    competitions: ['PDC Darts Premier League', 'PDC World Championship'],
  },
  {
    id: 'volleyball',
    label: 'Volleyball',
    href: '/exchange_sports/volleyball',
    competitions: ['FIVB Men World Championship', 'FIVB Volleyball Nations League', 'Italian SuperLega'],
  },
  {
    id: 'table-tennis',
    label: 'Table Tennis',
    href: '/exchange_sports/table-tennis',
    competitions: ['Czech TT Star Series', 'Liga Pro Men', 'Czech TT Cup', 'WTT Champions'],
  },
  {
    id: 'ice-hockey',
    label: 'Ice Hockey',
    href: '/exchange_sports/ice-hockey',
    competitions: ['National Hockey League (NHL)', 'Finnish Liiga'],
  },
  {
    id: 'kabaddi',
    label: 'Kabaddi',
    href: '/exchange_sports/kabaddi',
    competitions: ['Pro Kabaddi League'],
  },
  {
    id: 'other',
    label: 'Other',
    href: '/exchange_sports/other',
    competitions: ['Cock Fight Live Arena', 'World Snooker Championship', 'BWF Super Series Badminton'],
  },
  {
    id: 'mma',
    label: 'MMA',
    href: '/exchange_sports/mma',
    competitions: ['UFC Main Card', 'Bellator Fight Night'],
  },
  {
    id: 'rugby',
    label: 'Rugby',
    href: '/exchange_sports/rugby',
    competitions: ['Six Nations Championship', 'Super Rugby Pacific'],
  },
];

export const DIAMOND_CASINO_GIFS = [
  {
    id: 'dc-creed',
    name: 'CreedRoomz',
    category: 'LIVE CASINO',
    provider: 'CREEDROOMZ',
    img: '/assets/extractpics-files/banner__d8fbb131-bc22-4c65-a73b-9a6d0bc1fa9c-extractpics.gif',
    mobImg: '/assets/extractpics-files/banner__de2d1bbd-6d53-4258-9bbe-28a8f4bcbebe-extractpics.gif',
  },
  {
    id: 'dc-lightning',
    name: 'Lightning',
    category: 'LIVE CASINO',
    provider: 'MAC88 LIVE',
    img: '/assets/extractpics-files/banner__01d0b14a-c8c9-449a-b4b4-95d2a43dca2d-extractpics.gif',
    mobImg: '/assets/extractpics-files/banner__f9d39b4e-dca0-4c39-9684-f0a1a181a6cb-extractpics.gif',
  },
  {
    id: 'dc-instalive',
    name: 'Insta Live',
    category: 'LIVE CASINO',
    provider: 'MAC88 LIVE',
    img: '/assets/extractpics-files/banner__0a8bd9ee-0325-4172-a6dc-3f2200502b3a-extractpics.gif',
    mobImg: '/assets/extractpics-files/banner__a698dc93-4c37-4220-a716-3b5f2417da26-extractpics.gif',
  },
  {
    id: 'dc-ezugi',
    name: 'Ezugi',
    category: 'LIVE CASINO',
    provider: 'EZUGI',
    img: '/assets/extractpics-files/banner__4c852f67-28d2-46be-953a-e98fd695f415-extractpics.gif',
    mobImg: '/assets/extractpics-files/banner__6c728f1a-9e96-476b-a77d-9d38cea1049f-extractpics.gif',
  },
  {
    id: 'dc-aviator',
    name: 'Aviator',
    category: 'AVIATOR',
    provider: 'SPRIBE',
    img: '/assets/extractpics-files/banner__4fd20a91-752d-46ab-af61-792c4c266d44-extractpics.gif',
    mobImg: '/assets/extractpics-files/banner__f598b98f-b771-47d2-8616-c174fe4f7c28-extractpics.gif',
  },
  {
    id: 'dc-mines',
    name: 'Mines',
    category: 'CRASH',
    provider: 'TURBO GAMES',
    img: '/assets/extractpics-files/banner__785f3575-85e7-466a-982c-5c4014163b81-extractpics.gif',
    mobImg: '/assets/extractpics-files/banner__b0b336a4-167e-40b0-924e-1a8cd499a45a-extractpics.gif',
  },
  {
    id: 'dc-bikini',
    name: 'Bikini Games',
    category: 'LIVE CASINO',
    provider: 'BIKINI GAMES',
    img: '/assets/extractpics-files/banner__2d5b2466-bd72-4342-b6b2-ff97afc924a0-extractpics.gif',
    mobImg: '/assets/extractpics-files/banner__479fb6a4-9635-4143-a3b4-29911d33ebb7-extractpics.gif',
  },
  {
    id: 'dc-chicken',
    name: 'Chicken Road Cross',
    category: 'CRASH',
    provider: 'MAC88 FUN GAMES',
    img: '/assets/extractpics-files/banner__8d7af27f-db52-4ba0-953d-d2ca4f122da7-extractpics.gif',
    mobImg: '/assets/extractpics-files/banner__96374e8e-43c3-4bae-9016-81d7b555683a-extractpics.gif',
  },
];

export const NEW_LAUNCH_GAMES: CasinoTileItem[] = [
  {
    id: 'nl-jili',
    name: 'Jili / ALL',
    img: '/assets/extractpics-files/jili image for new launch-extractpics.png',
    provider: 'JILI',
    category: 'SLOTS',
  },
  {
    id: 'nl-dhamaka',
    name: 'Dhamaka',
    img: '/assets/extractpics-files/DHAMAKAkkkk-extractpics.png',
    provider: 'MAC88 FUN GAMES',
    category: 'INDIAN GAMES',
  },
  {
    id: 'nl-roadster',
    name: 'Roadster',
    img: '/assets/extractpics-files/ROADSTER-extractpics.png',
    provider: 'TURBO GAMES',
    category: 'CRASH',
  },
  {
    id: 'nl-rooster',
    name: 'Rooster Knockout',
    img: '/assets/extractpics-files/99HUB STICKER-extractpics.png',
    provider: 'MAC88 FUN GAMES',
    category: 'COCK FIGHT',
  },
  {
    id: 'nl-money-heist',
    name: 'Money Heist',
    img: '/assets/extractpics-files/__MONEY-HEIST-extractpics.webp',
    provider: 'GAMZIX',
    category: 'SLOTS',
  },
  {
    id: 'nl-garuda',
    name: 'Golden Garuda',
    img: '/assets/extractpics-files/GARUDA-extractpics.png',
    provider: 'JILI',
    category: 'SLOTS',
  },
  {
    id: 'nl-twistx',
    name: 'Twist X',
    img: '/assets/extractpics-files/twist x for new launch-extractpics.png',
    provider: 'MAC88 FUN GAMES',
    category: 'CRASH',
  },
  {
    id: 'nl-instant-rummy',
    name: 'Instant Rummy',
    img: '/assets/extractpics-files/instant rummy-extractpics.png',
    provider: 'MAC88 FUN GAMES',
    category: 'INDIAN GAMES',
  },
  {
    id: 'nl-golden-kick',
    name: 'Golden Kick',
    img: '/assets/extractpics-files/golden kick  for new launch-extractpics.png',
    provider: 'JILI',
    category: 'CRASH',
  },
  {
    id: 'nl-blackjack',
    name: 'Blackjack Multiplayer 1',
    img: '/assets/extractpics-files/17949948407447094-extractpics.png',
    provider: 'MAC88 LIVE',
    category: 'LIVE CASINO',
  },
  {
    id: 'nl-ice-fishing',
    name: 'Ice Fishing',
    img: '/assets/extractpics-files/17960341658125044-extractpics.png',
    provider: 'EVOLUTION',
    category: 'LIVE CASINO',
  },
  {
    id: 'nl-jhandi-munda',
    name: 'Jhandi Munda',
    img: '/assets/extractpics-files/jhandi munda-extractpics.webp',
    provider: 'JILI',
    category: 'INDIAN GAMES',
  },
];

export const MY_FAVOURITES_GAMES: CasinoTileItem[] = [
  { id: 'fav-ldt', name: 'Lightning Dragon Tiger', img: '/assets/extractpics-files/__1-LIGHTNINGDRAGONTIGER-extractpics.webp', provider: 'MAC88 LIVE', category: 'DRAGON TIGER' },
  { id: 'fav-lab', name: 'Lightning Andar Bahar', img: '/assets/extractpics-files/__2-LIGHTNING-ANDARBAHAR-extractpics.webp', provider: 'MAC88 LIVE', category: 'ANDAR BAHAR' },
  { id: 'fav-lbc', name: 'Lightning Bollywood Casino', img: '/assets/extractpics-files/__4-LIGHTNINGBOLLYWOODCASINO-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-lbac', name: 'Lightning Baccarat', img: '/assets/extractpics-files/__8-LIGHTNINGBACCARAT-extractpics.webp', provider: 'MAC88 LIVE', category: 'BACCARAT' },
  { id: 'fav-lsb', name: 'Lightning Sic Bo', img: '/assets/extractpics-files/__18-LIGHTNING-SICBO-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-ltp', name: 'Lightning Teenpatti 2020', img: '/assets/extractpics-files/__11-LIGHTNING-TEENPATTI2020-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-laaa', name: 'Lightning Amar Akbar Anthony', img: '/assets/extractpics-files/__3-LIGHTNING-AMAR-AKBARANTHONY-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-liso', name: 'Lightning Instant Super Over', img: '/assets/extractpics-files/__5-LIGHTNING-INSTANTSUPEROVER-extractpics.webp', provider: 'MAC88 LIVE', category: 'CRICKET BATTLE' },
  { id: 'fav-ll7', name: 'Lightning Lucky 7', img: '/assets/extractpics-files/__21-LIGHTNING-LUCKY7-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-ll5', name: 'Lightning Lucky 5', img: '/assets/extractpics-files/__22-LIGHTNING-LUCKY5-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-ldt2', name: 'Lightning Dragon Tiger 2', img: '/assets/extractpics-files/__7-LIGHTNING-DRAGONTIGER2-extractpics.webp', provider: 'MAC88 LIVE', category: 'DRAGON TIGER' },
  { id: 'fav-ltp20', name: 'Lightning Teenpatti 20-20', img: '/assets/extractpics-files/__6-LIGHTNING-TEENPATTI20-20-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-slb', name: 'Sexy Lightning Baccarat', img: '/assets/extractpics-files/__14-SEXY-LIGHTNINGBACCARAT-extractpics.webp', provider: 'SEXY', category: 'BACCARAT' },
  { id: 'fav-sldt', name: 'Sexy Lightning Dragon Tiger', img: '/assets/extractpics-files/__15-SEXY-LIGHTNING-DRAGONTIGER-extractpics.webp', provider: 'SEXY', category: 'DRAGON TIGER' },
  { id: 'fav-sncb', name: 'Sexy No Commission Baccarat', img: '/assets/extractpics-files/sncb-extractpics.webp', provider: 'SEXY', category: 'BACCARAT' },
  { id: 'fav-ltar', name: 'Lightning Turbo Auto Roulette', img: '/assets/extractpics-files/LTAR-extractpics.webp', provider: 'MAC88 LIVE', category: 'ROULETTE' },
  { id: 'fav-sb', name: 'Sexy Baccarat', img: '/assets/extractpics-files/SB-extractpics.webp', provider: 'SEXY', category: 'BACCARAT' },
  { id: 'fav-sdt', name: 'Sexy Dragon Tiger', img: '/assets/extractpics-files/sdt-extractpics.webp', provider: 'SEXY', category: 'DRAGON TIGER' },
  { id: 'fav-sdt2', name: 'Sexy Dragon Tiger 2', img: '/assets/extractpics-files/sdt2-extractpics.webp', provider: 'SEXY', category: 'DRAGON TIGER' },
  { id: 'fav-sdt3', name: 'Sexy Dragon Tiger 3', img: '/assets/extractpics-files/sdt3-extractpics.webp', provider: 'SEXY', category: 'DRAGON TIGER' },
  { id: 'fav-stp1d', name: 'Sexy Teenpatti One Day', img: '/assets/extractpics-files/STP1D-extractpics.webp', provider: 'SEXY', category: 'TEENPATTI' },
  { id: 'fav-s2ctp', name: 'Sexy 2 Card Teenpatti', img: '/assets/extractpics-files/s2ctp-extractpics.webp', provider: 'SEXY', category: 'TEENPATTI' },
  { id: 'fav-stptt', name: 'Sexy Teenpatti 20-20', img: '/assets/extractpics-files/STPTT-extractpics.webp', provider: 'SEXY', category: 'TEENPATTI' },
  { id: 'fav-shl', name: 'Sexy High Low', img: '/assets/extractpics-files/shl-extractpics.jpg', provider: 'SEXY', category: 'LIVE CASINO' },
  { id: 'fav-shl2', name: 'Sexy High Low 2', img: '/assets/extractpics-files/SHL2-extractpics.webp', provider: 'SEXY', category: 'LIVE CASINO' },
  { id: 'fav-sl7', name: 'Sexy Lucky 7', img: '/assets/extractpics-files/sl7-extractpics.webp', provider: 'SEXY', category: 'INDIAN GAMES' },
  { id: 'fav-sl72', name: 'Sexy Lucky 7 2', img: '/assets/extractpics-files/sl72-extractpics.webp', provider: 'SEXY', category: 'INDIAN GAMES' },
  { id: 'fav-sl73', name: 'Sexy Lucky 7 3', img: '/assets/extractpics-files/sl73-extractpics.webp', provider: 'SEXY', category: 'INDIAN GAMES' },
  { id: 'fav-saaa', name: 'Sexy Amar Akbar Anthony', img: '/assets/extractpics-files/saaa-extractpics.webp', provider: 'SEXY', category: 'INDIAN GAMES' },
  { id: 'fav-29b', name: '29 Baccarat', img: '/assets/extractpics-files/29b-extractpics.webp', provider: 'MAC88 LIVE', category: 'BACCARAT' },
  { id: 'fav-ab', name: 'Andar Bahar', img: '/assets/extractpics-files/andar_bahar-extractpics.webp', provider: 'MAC88 LIVE', category: 'ANDAR BAHAR' },
  { id: 'fav-ab50', name: 'Andar Bahar 50', img: '/assets/extractpics-files/ab50-extractpics.webp', provider: 'MAC88 LIVE', category: 'ANDAR BAHAR' },
  { id: 'fav-tp1d', name: 'Teenpatti One Day', img: '/assets/extractpics-files/tp1d-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-2020tp', name: '20-20 Teenpatti', img: '/assets/extractpics-files/20_20_teenpatti-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-2020tp2', name: '20-20 Teenpatti 2', img: '/assets/extractpics-files/2020tp2-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-2cardtp', name: '2 Cards Teenpatti', img: '/assets/extractpics-files/2_cards_teenpatti-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-ak47', name: 'AK47 Teenpatti', img: '/assets/extractpics-files/ak47tp-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-muflis', name: 'Muflis Teenpatti', img: '/assets/extractpics-files/muflis_teenpati-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-opentp', name: 'Open Teen Patti', img: '/assets/extractpics-files/open_teen_patti-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-jtp1d', name: 'Joker Teenpatti One Day', img: '/assets/extractpics-files/JTP1D-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-ptp', name: 'Poison Teenpatti 20-20', img: '/assets/extractpics-files/PTP-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-tptest', name: 'Teenpatti Test', img: '/assets/extractpics-files/teenpatti_test-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-10kadum', name: '10 Ka Dum', img: '/assets/extractpics-files/10kadum-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-1c2020', name: '1 Card 20-20', img: '/assets/extractpics-files/1_card_20_20-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-1c1d', name: '1 Card One Day', img: '/assets/extractpics-files/1c1d-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-2020p', name: '20-20 Poker', img: '/assets/extractpics-files/20_20_poker-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-p1d', name: 'Poker 1 Day', img: '/assets/extractpics-files/poker_1_day-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-6pp', name: '6 Player Poker', img: '/assets/extractpics-files/6pp-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-3cj', name: '3 Card Judgement', img: '/assets/extractpics-files/3cj-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-32cards', name: '32 Cards', img: '/assets/extractpics-files/32_cards-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-autoroulette', name: 'Auto Roulette', img: '/assets/extractpics-files/auto_roulette-extractpics.webp', provider: 'MAC88 LIVE', category: 'ROULETTE' },
  { id: 'fav-turboroulette', name: 'Turbo Roulette', img: '/assets/extractpics-files/turbo_roulette-extractpics.webp', provider: 'MAC88 LIVE', category: 'ROULETTE' },
  { id: 'fav-roulettemac88', name: 'Roulette Mac88', img: '/assets/extractpics-files/roulette_mac88-extractpics.webp', provider: 'MAC88 LIVE', category: 'ROULETTE' },
  { id: 'fav-baccaratmac88', name: 'Baccarat Mac88', img: '/assets/extractpics-files/baccarat_mac88-extractpics.webp', provider: 'MAC88 LIVE', category: 'BACCARAT' },
  { id: 'fav-dt1d', name: 'Dragon Tiger 1 Day', img: '/assets/extractpics-files/dt_1day-extractpics.webp', provider: 'MAC88 LIVE', category: 'DRAGON TIGER' },
  { id: 'fav-dt2', name: 'Dragon Tiger 2', img: '/assets/extractpics-files/dt2-extractpics.webp', provider: 'MAC88 LIVE', category: 'DRAGON TIGER' },
  { id: 'fav-dtmac88', name: 'Dragon Tiger Mac88', img: '/assets/extractpics-files/dt_mac88-extractpics.webp', provider: 'MAC88 LIVE', category: 'DRAGON TIGER' },
  { id: 'fav-dtl2020', name: '20-20 DTL', img: '/assets/extractpics-files/dtl_20_20-extractpics.webp', provider: 'MAC88 VIRTUALS', category: 'DRAGON TIGER' },
  { id: 'fav-aaa', name: 'Amar Akbar Anthony', img: '/assets/extractpics-files/amar_akbar_anthony-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-bollywood', name: 'Bollywood Casino', img: '/assets/extractpics-files/bollywood_casino-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-casinowar', name: 'Casino War', img: '/assets/extractpics-files/casino_war-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-cc', name: 'Center Card', img: '/assets/extractpics-files/cc-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-cricket2020', name: 'Cricket 20-20', img: '/assets/extractpics-files/cricket2020-extractpics.webp', provider: 'MAC88 LIVE', category: 'CRICKET BATTLE' },
  { id: 'fav-1010cricket', name: '10-10 Cricket', img: '/assets/extractpics-files/10_10_cricket-extractpics.webp', provider: 'MAC88 LIVE', category: 'CRICKET BATTLE' },
  { id: 'fav-5fivecricket', name: '5 Five Cricket', img: '/assets/extractpics-files/5_five_cricket-extractpics.webp', provider: 'MAC88 LIVE', category: 'CRICKET BATTLE' },
  { id: 'fav-dw', name: 'Dream Wheel', img: '/assets/extractpics-files/dw-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-fs', name: 'Football Studio Dice', img: '/assets/extractpics-files/fs-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-hc', name: 'High Card', img: '/assets/extractpics-files/hc-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-hl', name: 'High Low', img: '/assets/extractpics-files/high_low-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-itp', name: 'Instant Teen Patti', img: '/assets/extractpics-files/itp-extractpics.webp', provider: 'MAC88 LIVE', category: 'TEENPATTI' },
  { id: 'fav-l5', name: 'Lucky 5', img: '/assets/extractpics-files/lucky5-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-l7', name: 'Lucky 7', img: '/assets/extractpics-files/lucky_7-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-notenum', name: 'Note Number', img: '/assets/extractpics-files/notenumber-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
  { id: 'fav-queen', name: 'Queen', img: '/assets/extractpics-files/queen-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-race17', name: 'Race 17', img: '/assets/extractpics-files/race_17-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-race20', name: 'Race 20', img: '/assets/extractpics-files/race_20-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-sicbo', name: 'Sicbo Mac88', img: '/assets/extractpics-files/sicbo_mac88-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-superover', name: 'Super Over', img: '/assets/extractpics-files/super_over-extractpics.webp', provider: 'MAC88 LIVE', category: 'CRICKET BATTLE' },
  { id: 'fav-trio', name: 'Trio', img: '/assets/extractpics-files/trio-extractpics.webp', provider: 'MAC88 LIVE', category: 'LIVE CASINO' },
  { id: 'fav-lottery', name: 'Lottery', img: '/assets/extractpics-files/lottery-extractpics.webp', provider: 'MAC88 LIVE', category: 'INDIAN GAMES' },
];

export const SLOTS_GAMES: CasinoTileItem[] = [
  { id: 'slot-sa360', name: 'Super Ace Mr.360', img: '/assets/extractpics-files/__SUPER-ACE-MR-360-extractpics.webp', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-sa', name: 'Super Ace', img: '/assets/extractpics-files/__6-SUPER-ACE-extractpics.webp', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-fg3', name: 'Fortune Gems 3', img: '/assets/extractpics-files/__2-FORTUNE-GEMS-3-extractpics.webp', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-fg2', name: 'Fortune Gems 2', img: '/assets/extractpics-files/__3-FORTUNE-GEMS-2-extractpics.webp', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-fg1', name: 'Fortune Gems', img: '/assets/extractpics-files/JL_1125x840_GameID109_en-US_1767697406347.0288-extractpics.png', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-mceb', name: 'Money Coming Expanded Bets', img: '/assets/extractpics-files/__7-MONEY-COMING-EXPANDED-BETS-extractpics.webp', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-c777', name: 'Crazy 777', img: '/assets/extractpics-files/__10-CRAZY-777-extractpics.webp', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-fc2', name: 'Fortune Coins 2', img: '/assets/extractpics-files/__12-FORTUNE-COINS-2-extractpics.webp', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-gorush', name: 'Go Rush', img: '/assets/extractpics-files/__11-GO-RUSH-extractpics.webp', provider: 'JILI', category: 'CRASH' },
  { id: 'slot-7up7down', name: '7 Up 7 Down', img: '/assets/extractpics-files/__5-7UP-7DOWN-extractpics.webp', provider: 'JILI', category: 'INDIAN GAMES' },
  { id: 'slot-rummy', name: 'Rummy', img: '/assets/extractpics-files/__8-RUMMY-extractpics.webp', provider: 'JILI', category: 'INDIAN GAMES' },
  { id: 'slot-pappu', name: 'Pappu', img: '/assets/extractpics-files/__9-PAPPU-extractpics.webp', provider: 'JILI', category: 'INDIAN GAMES' },
  { id: 'slot-coinpilot', name: 'Coin Pilot', img: '/assets/extractpics-files/thumb-extractpics.webp', provider: 'GAMZIX', category: 'CRASH' },
  { id: 'slot-godmartial', name: 'God Of Martial', img: '/assets/extractpics-files/JL_1125x840_GameID004_en-US_1767698239466.2769-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-gemparty', name: 'Gem Party', img: '/assets/extractpics-files/JL_1125x840_GameID010_en-US_1767698109130.2136-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-jungleking', name: 'Jungle King', img: '/assets/extractpics-files/JL_1125x840_GameID016_en-US_1767699951547.7632-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-partynight', name: 'Party Night', img: '/assets/extractpics-files/JL_1125x840_GameID076_en-US_1767702131959.0105-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-bookofgold', name: 'Book of Gold', img: '/assets/extractpics-files/JL_1125x840_GameID087_en-US_1767693612237.8777-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-arenafighter', name: 'Arena Fighter', img: '/assets/extractpics-files/JL_1125x840_GameID228_en-US_1767693098807.2217-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-nightfall', name: 'Nightfall Hunting', img: '/assets/extractpics-files/JL_1125x840_GameID324_en-US_1767701969425.8708-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-3potdragons', name: '3 Pot Dragons', img: '/assets/extractpics-files/JL_1125x840_GameID372_en-US_1767692825296.6545-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
  { id: 'slot-jhandimunda', name: 'Jhandi Munda', img: '/assets/extractpics-files/JL_1125x840_GameID397_en-US_1767699753226.7424-extractpics.jpg', provider: 'JILI', category: 'INDIAN GAMES' },
  { id: 'slot-crashcricket', name: 'Crash Cricket', img: '/assets/extractpics-files/JL_1125x840_GameID469_en-US_1767694487243.5332-extractpics.jpg', provider: 'JILI', category: 'CRASH' },
  { id: 'slot-dropball', name: 'DropBall', img: '/assets/extractpics-files/JL_1125x840_GameID604_en-US_1767696893928.0554-extractpics.jpg', provider: 'JILI', category: 'SLOTS' },
];

export const OUR_PROVIDERS_LIST = [
  { name: 'MAC88 VIRTUALS', img: '/assets/extractpics-files/mac88-virtual-new-extractpics.webp', isGif: false },
  { name: 'MAC88 LIVE', img: '/assets/extractpics-files/mac88-new-extractpics.webp', isGif: false },
  { name: 'MAC EXCITE', img: '/assets/extractpics-files/mac_excite-new-extractpics.webp', isGif: false },
  { name: 'CREEDROOMZ', img: '/assets/extractpics-files/__1-CREED-ROMZ-extractpics.webp', isGif: false },
  { name: 'EZUGI', img: '/assets/extractpics-files/ezugi-new-extractpics.webp', isGif: false },
  { name: 'SMARTSOFT', img: '/assets/extractpics-files/smartsoft-new-extractpics.webp', isGif: false },
  { name: 'TURBO GAMES', img: '/assets/extractpics-files/turbo-games-extractpics.webp', isGif: false },
  { name: 'SPRIBE', img: '/assets/extractpics-files/spribe-new-extractpics.webp', isGif: false },
  { name: 'INSTA LIVE', img: '/assets/extractpics-files/INSTA-LIVE-GIF-extractpics.gif', isGif: true },
  { name: 'EVOLUTION', img: '/assets/extractpics-files/evolution-gaming-new-extractpics.webp', isGif: false },
  { name: 'JILI', img: '/assets/extractpics-files/Jili-new-extractpics.webp', isGif: false },
  { name: 'MAC88 FUN GAMES', img: '/assets/extractpics-files/fun-games-extractpics.webp', isGif: false },
  { name: 'GAMZIX', img: '/assets/extractpics-files/gamzix-new-extractpics.webp', isGif: false },
  { name: 'KINGMIDAS', img: '/assets/extractpics-files/__4-KINGMIDAS-extractpics.webp', isGif: false },
  { name: 'SEXY', img: '/assets/extractpics-files/sexy-new-extractpics.webp', isGif: false },
  { name: 'BETGAMES_TV', img: '/assets/extractpics-files/betgamestv-new-extractpics.webp', isGif: false },
  { name: 'POPOK', img: '/assets/extractpics-files/popok-new-extractpics.webp', isGif: false },
  { name: 'BIKINI GAMES', img: '/assets/extractpics-files/bikini-games-extractpics.webp', isGif: false },
];

export const SITE_SKINS = [
  { id: 'ultra', label: 'Ultra' },
  { id: 'lotus', label: 'Lotus' },
  { id: 'khelo', label: 'Khelo' },
  { id: '11x', label: '11X' },
  { id: 'ap', label: 'AP' },
  { id: 'sky', label: 'Sky' },
  { id: 'laser', label: 'Laser' },
  { id: 'fp-pro', label: 'FP Pro' },
  { id: 'rbc', label: 'RBC' },
  { id: 'zu', label: 'ZU' },
  { id: 'reddy66', label: 'Reddy66', current: true },
];
