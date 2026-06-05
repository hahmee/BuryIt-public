/**
 * useLocationSearch Hook
 *
 * 위치 검색 로직 담당
 * Single Responsibility: 검색 상태와 로직만 담당
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { searchPlaces, type PlacePrediction } from '@/lib/googlePlaces';

export interface UseLocationSearchOptions {
  debounceMs?: number;
  userLocation?: { lat: number; lng: number } | null;
}

export interface UseLocationSearchResult {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: PlacePrediction[];
  isSearching: boolean;
  isFocused: boolean;
  setIsFocused: (focused: boolean) => void;
  clearSearch: () => void;
}

export function useLocationSearch({
  debounceMs = 300,
  userLocation
}: UseLocationSearchOptions = {}): UseLocationSearchResult {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PlacePrediction[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const results = await searchPlaces(searchQuery, {
          lat: userLocation?.lat,
          lng: userLocation?.lng
        });
        setSearchResults(results);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, debounceMs);

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery, userLocation, debounceMs]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults([]);
    setIsFocused(false);
  }, []);

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    isFocused,
    setIsFocused,
    clearSearch
  };
}
