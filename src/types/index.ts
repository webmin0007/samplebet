// ─── Sport ───
export interface Sport {
  id: string;
  name: string;
  icon: string;
  count: number;
}

// ─── Odds Cell ───
export interface OddsCell {
  odds: number;
  stake: number;
  suspended: boolean;
}

// ─── Market Group (1, X, 2) ───
export interface MarketGroup {
  label: string;
  back: OddsCell;
  lay: OddsCell;
}

// ─── Match ───
export interface Match {
  id: string;
  sportId: string;
  league: string;
  teamA: string;
  teamB: string;
  isLive: boolean;
  score?: string;
  startTime: string;
  markets: MarketGroup[];
}

// ─── Bet Selection ───
export interface BetSelection {
  id: string;
  matchId: string;
  matchTitle: string;
  marketLabel: string;
  type: 'back' | 'lay';
  odds: number;
  stake: number;
}

// ─── Placed Bet ───
export type BetStatus = 'open' | 'won' | 'lost' | 'void';

export interface PlacedBet {
  id: string;
  matchTitle: string;
  marketLabel: string;
  type: 'back' | 'lay';
  odds: number;
  stake: number;
  potentialProfit: number;
  status: BetStatus;
  placedAt: string;
}

// ─── Transaction ───
export type TransactionType = 'deposit' | 'withdrawal' | 'bet' | 'win';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  balance: number;
}

// ─── User ───
export type UserRole = 'user' | 'agent' | 'master' | 'admin' | 'super_admin';
export type UserStatus = 'active' | 'suspended' | 'blocked';

export interface UserProfile {
  id: string;
  name: string;
  username?: string;
  phone?: string;
  balance: number;
  exposure: number;
  campaignCode?: string;
  createdAt?: string;
  role?: UserRole;
  status?: UserStatus;
}

// ─── Casino Game ───
export type CasinoCategory = string;

export interface CasinoGame {
  id: string;
  name: string;
  category: CasinoCategory;
  provider?: string;
  subCategory?: string;
  multiplier?: string;
  badge?: string;
  emoji: string;
  gradient: string;
  image?: string;
}

// ─── Banner Slide ───
export interface BannerSlide {
  id: number;
  title: string;
  subtitle: string;
  cta: string;
  gradient: string;
}

// ─── Nav Item ───
export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

