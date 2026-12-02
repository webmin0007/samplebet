import { CasinoGame } from '@/types';
import {
  MY_FAVOURITES_GAMES,
  NEW_LAUNCH_GAMES,
  SLOTS_GAMES,
} from '@/data/reddy66';

export const casinoCategories = [
  'ALL',
  'AVIATOR',
  'LIVE CASINO',
  'SLOTS',
  'CRASH',
  'TEENPATTI',
  'ROULETTE',
  'BACCARAT',
  'DRAGON TIGER',
  'ANDAR BAHAR',
  'INDIAN GAMES',
  'FANTASY11',
  'COCK FIGHT',
  'CRICKET BATTLE',
];

export const casinoProviders = [
  'ALL',
  'MAC88 LIVE',
  'MAC88 VIRTUALS',
  'MAC88 FUN GAMES',
  'MAC EXCITE',
  'EZUGI',
  'JILI',
  'SPRIBE',
  'TURBO GAMES',
  'GAMZIX',
  'EVOLUTION',
  'CREEDROOMZ',
  'SMARTSOFT',
  'KINGMIDAS',
  'SEXY',
  'POPOK',
  'BIKINI GAMES',
  'BETGAMES_TV',
];

export const casinoSubCategories = [
  { id: 'all', label: 'All', icon: 'grid' },
  { id: 'dragon-tiger', label: 'Dragon Tiger', icon: 'paw' },
  { id: 'lightning', label: 'Lightning', icon: 'zap' },
  { id: 'live-baccarat', label: 'Baccarat', icon: 'cards' },
  { id: 'sicbo', label: 'Sicbo', icon: 'dice' },
  { id: 'live-roulette', label: 'Roulette', icon: 'disc' },
  { id: 'andar-bahar', label: 'Andar Bahar', icon: 'split' },
  { id: 'cricketwar', label: 'Cricket Battle', icon: 'shield' },
  { id: 'aviator', label: 'Aviator', icon: 'plane' },
  { id: 'teenpatti', label: 'Teenpatti', icon: 'crown' },
  { id: 'slots', label: 'Slots', icon: 'layers' },
  { id: 'mines', label: 'Crash & Mines', icon: 'bomb' },
];

const aviGames: CasinoGame[] = [
  {
    id: 'av-spribe',
    name: 'AVIATOR',
    category: 'AVIATOR',
    provider: 'SPRIBE',
    subCategory: 'aviator',
    badge: 'CRASH',
    emoji: '✈️',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/spribe-new-extractpics.webp',
  },
  {
    id: 'av-mines',
    name: 'MINES',
    category: 'CRASH',
    provider: 'TURBO GAMES',
    subCategory: 'mines',
    badge: 'FAST',
    emoji: '💣',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/turbo-games-extractpics.webp',
  },
  {
    id: 'av-creed',
    name: 'CREEDROOMZ LIVE LOBBY',
    category: 'LIVE CASINO',
    provider: 'CREEDROOMZ',
    subCategory: 'live-roulette',
    badge: 'LIVE',
    emoji: '🎰',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/__1-CREED-ROMZ-extractpics.webp',
  },
  {
    id: 'av-ezugi',
    name: 'EZUGI LIVE LOBBY',
    category: 'LIVE CASINO',
    provider: 'EZUGI',
    subCategory: 'live-baccarat',
    badge: 'LIVE',
    emoji: '🃏',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/ezugi-new-extractpics.webp',
  },
  {
    id: 'av-evolution',
    name: 'EVOLUTION LIVE LOBBY',
    category: 'LIVE CASINO',
    provider: 'EVOLUTION',
    subCategory: 'live-roulette',
    badge: 'LIVE',
    emoji: '🎡',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/evolution-gaming-new-extractpics.webp',
  },
  {
    id: 'av-instalive',
    name: 'INSTA LIVE',
    category: 'LIVE CASINO',
    provider: 'MAC88 LIVE',
    subCategory: 'live-baccarat',
    badge: 'LIVE',
    emoji: '⚡',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/INSTA-LIVE-GIF-extractpics.gif',
  },
  {
    id: 'av-popok',
    name: 'POPOK GAMING',
    category: 'SLOTS',
    provider: 'POPOK',
    subCategory: 'slots',
    badge: 'SLOTS',
    emoji: '💎',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/popok-new-extractpics.webp',
  },
  {
    id: 'av-smartsoft',
    name: 'SMARTSOFT JETX',
    category: 'CRASH',
    provider: 'SMARTSOFT',
    subCategory: 'aviator',
    badge: 'CRASH',
    emoji: '🚀',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/smartsoft-new-extractpics.webp',
  },
  {
    id: 'av-bikini',
    name: 'BIKINI GAMES LOBBY',
    category: 'LIVE CASINO',
    provider: 'BIKINI GAMES',
    subCategory: 'live-baccarat',
    badge: 'HOT',
    emoji: '🌴',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/bikini-games-extractpics.webp',
  },
  {
    id: 'av-betgames',
    name: 'BETGAMES TV',
    category: 'LIVE CASINO',
    provider: 'BETGAMES_TV',
    subCategory: 'live-roulette',
    badge: 'TV',
    emoji: '📺',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/betgamestv-new-extractpics.webp',
  },
  {
    id: 'av-macexcite',
    name: 'MAC EXCITE LOBBY',
    category: 'FANTASY11',
    provider: 'MAC EXCITE',
    subCategory: 'cricketwar',
    badge: 'NEW',
    emoji: '🔥',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/mac_excite-new-extractpics.webp',
  },
  {
    id: 'av-kingmidas',
    name: 'KINGMIDAS ARCADE',
    category: 'INDIAN GAMES',
    provider: 'KINGMIDAS',
    subCategory: 'teenpatti',
    badge: 'ARCADE',
    emoji: '👑',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: '/assets/extractpics-files/__4-KINGMIDAS-extractpics.webp',
  },
];

function inferSubCategory(name: string, category: string): string {
  const n = name.toLowerCase();
  const c = category.toLowerCase();
  if (n.includes('dragon tiger') || n.includes('dtl')) return 'dragon-tiger';
  if (n.includes('lightning')) return 'lightning';
  if (n.includes('baccarat')) return 'live-baccarat';
  if (n.includes('sicbo') || n.includes('sic bo')) return 'sicbo';
  if (n.includes('roulette')) return 'live-roulette';
  if (n.includes('andar bahar')) return 'andar-bahar';
  if (n.includes('cricket') || n.includes('super over')) return 'cricketwar';
  if (n.includes('aviator') || c === 'aviator') return 'aviator';
  if (n.includes('teenpatti') || n.includes('teen patti') || n.includes('rummy')) return 'teenpatti';
  if (c === 'slots') return 'slots';
  if (c === 'crash') return 'mines';
  return 'all';
}

export const casinoGames: CasinoGame[] = [
  ...aviGames,
  ...NEW_LAUNCH_GAMES.map((g) => ({
    id: g.id,
    name: g.name,
    category: g.category,
    provider: g.provider,
    subCategory: inferSubCategory(g.name, g.category),
    badge: 'NEW',
    emoji: '🎮',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: g.img,
  })),
  ...MY_FAVOURITES_GAMES.map((g) => ({
    id: g.id,
    name: g.name,
    category: g.category,
    provider: g.provider,
    subCategory: inferSubCategory(g.name, g.category),
    emoji: '🃏',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: g.img,
  })),
  ...SLOTS_GAMES.map((g) => ({
    id: g.id,
    name: g.name,
    category: g.category,
    provider: g.provider,
    subCategory: inferSubCategory(g.name, g.category),
    emoji: '🎰',
    gradient: 'from-[#0f2462] to-[#1a3da6]',
    image: g.img,
  })),
];
