import { Sport } from '@/types';

export const sports: Sport[] = [
  { id: 'cricket', name: 'Cricket', icon: 'cricket', count: 13 },
  { id: 'football', name: 'Football', icon: 'football', count: 6 },
  { id: 'tennis', name: 'Tennis', icon: 'tennis', count: 4 },
  { id: 'horse-racing', name: 'Horse Racing', icon: 'horse', count: 4 },
  { id: 'greyhound-racing', name: 'Greyhound Racing', icon: 'greyhound', count: 4 },
  { id: 'sportsbook', name: 'Sportsbook', icon: 'sportsbook', count: 12 },
  { id: 'table-tennis', name: 'Table Tennis', icon: 'table-tennis', count: 9 },
  { id: 'basketball', name: 'Basketball', icon: 'basketball', count: 5 },
  { id: 'baseball', name: 'Baseball', icon: 'baseball', count: 4 },
  { id: 'ice-hockey', name: 'Ice Hockey', icon: 'ice-hockey', count: 4 },
  { id: 'volleyball', name: 'Volleyball', icon: 'volleyball', count: 4 },
  { id: 'kabaddi', name: 'Kabaddi', icon: 'kabaddi', count: 4 },
  { id: 'binary', name: 'Binary', icon: 'binary', count: 4 },
  { id: 'politics', name: 'Politics', icon: 'politics', count: 4 },
  { id: 'other', name: 'Other', icon: 'other', count: 4 },
  { id: 'rugby', name: 'Rugby', icon: 'rugby', count: 2 },
  { id: 'mma', name: 'MMA', icon: 'mma', count: 2 },
  { id: 'darts', name: 'Darts', icon: 'darts', count: 2 },
  { id: 'futsal', name: 'Futsal', icon: 'futsal', count: 2 },
];

export const sportSlugs = [
  ...sports.map((s) => s.id),
  'horserace',
  'greyhound',
  'soccer',
];
