/**
 * Feed Store
 *
 * Feed 페이지 전역 상태 관리
 * - 필터 상태 (국가, 해시태그, 정렬, 검색)
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// ============================================
// Types
// ============================================

export type CountryFilter = string | 'all';
export type SortOption = 'new' | 'top' | 'hot' | 'rising';

export interface FeedFilters {
  country: CountryFilter;
  hashtag: string | null;
  sortBy: SortOption;
  searchQuery: string | null;
}

interface FeedStore {
  // State
  filters: FeedFilters;

  // Actions
  setCountry: (country: CountryFilter) => void;
  setHashtag: (hashtag: string | null) => void;
  setSortBy: (sortBy: SortOption) => void;
  setSearchQuery: (query: string | null) => void;

  // Bulk update (SSR 초기화용)
  setFilters: (filters: Partial<FeedFilters>) => void;

  // Reset
  clearFilters: () => void;
  hasActiveFilters: () => boolean;
}

// ============================================
// Initial State
// ============================================

const initialFilters: FeedFilters = {
  country: 'all',
  hashtag: null,
  sortBy: 'hot',
  searchQuery: null
};

// ============================================
// Store
// ============================================

export const useFeedStore = create<FeedStore>()(
  devtools(
    (set, get) => ({
      // State
      filters: initialFilters,

      // Actions
      setCountry: (country) =>
        set(
          (state) => ({ filters: { ...state.filters, country } }),
          false,
          'setCountry'
        ),

      setHashtag: (hashtag) =>
        set(
          (state) => ({ filters: { ...state.filters, hashtag } }),
          false,
          'setHashtag'
        ),

      setSortBy: (sortBy) =>
        set(
          (state) => ({ filters: { ...state.filters, sortBy } }),
          false,
          'setSortBy'
        ),

      setSearchQuery: (searchQuery) =>
        set(
          (state) => ({ filters: { ...state.filters, searchQuery } }),
          false,
          'setSearchQuery'
        ),

      setFilters: (newFilters) =>
        set(
          (state) => ({ filters: { ...state.filters, ...newFilters } }),
          false,
          'setFilters'
        ),

      clearFilters: () =>
        set({ filters: initialFilters }, false, 'clearFilters'),

      hasActiveFilters: () => {
        const { filters } = get();
        return (
          filters.country !== 'all' ||
          filters.hashtag !== null ||
          filters.searchQuery !== null
        );
      }
    }),
    { name: 'FeedStore' }
  )
);

// ============================================
// Selector Hooks (성능 최적화)
// ============================================

export const useFeedFilters = () => useFeedStore((s) => s.filters);
export const useFeedCountry = () => useFeedStore((s) => s.filters.country);
export const useFeedHashtag = () => useFeedStore((s) => s.filters.hashtag);
export const useFeedSortBy = () => useFeedStore((s) => s.filters.sortBy);
export const useFeedSearchQuery = () =>
  useFeedStore((s) => s.filters.searchQuery);
