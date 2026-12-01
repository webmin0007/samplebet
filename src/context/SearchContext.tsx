'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export type SearchFilterType = 'all' | 'matches' | 'games';

interface SearchContextType {
  query: string;
  filter: SearchFilterType;
  setQuery: (q: string) => void;
  setFilter: (f: SearchFilterType) => void;
  clearSearch: () => void;
}

const SearchContext = createContext<SearchContextType | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilterType>('all');

  const clearSearch = useCallback(() => {
    setQuery('');
  }, []);

  return (
    <SearchContext.Provider value={{ query, filter, setQuery, setFilter, clearSearch }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const context = useContext(SearchContext);
  if (!context) throw new Error('useSearch must be used within SearchProvider');
  return context;
}
