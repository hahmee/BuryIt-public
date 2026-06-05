/**
 * Explore Store
 *
 * Explore 페이지 전역 상태 관리
 * - 탭 상태 (hot, trending, location, category)
 * - 검색 상태
 * - 필터 상태 (국가, 카테고리)
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// ============================================
// Types
// ============================================

export type ExploreTabType = 'hot' | 'trending' | 'location' | 'category';

export interface ExploreFilters {
  activeTab: ExploreTabType;
  searchQuery: string;
  debouncedQuery: string;
  selectedCountry: string;
  selectedCategory: string | null;
}

interface ExploreStore {
  // State
  filters: ExploreFilters;

  // Actions
  setActiveTab: (tab: ExploreTabType) => void;
  setSearchQuery: (query: string) => void;
  setDebouncedQuery: (query: string) => void;
  setSelectedCountry: (country: string) => void;
  setSelectedCategory: (category: string | null) => void;

  // Bulk update
  setFilters: (filters: Partial<ExploreFilters>) => void;

  // Reset
  clearFilters: () => void;
  clearSearch: () => void;

  // Computed
  isSearching: () => boolean;
}

// ============================================
// Initial State
// ============================================

const initialFilters: ExploreFilters = {
  activeTab: 'hot',
  searchQuery: '',
  debouncedQuery: '',
  selectedCountry: 'South Korea',
  selectedCategory: null
};

// ============================================
// Store
// ============================================

export const useExploreStore = create<ExploreStore>()(
  devtools(
    (set, get) => ({
      // State
      filters: initialFilters,

      // Actions
      setActiveTab: (tab) =>
        set(
          (state) => ({ filters: { ...state.filters, activeTab: tab } }),
          false,
          'setActiveTab'
        ),

      setSearchQuery: (query) =>
        set(
          (state) => ({ filters: { ...state.filters, searchQuery: query } }),
          false,
          'setSearchQuery'
        ),

      setDebouncedQuery: (query) =>
        set(
          (state) => ({ filters: { ...state.filters, debouncedQuery: query } }),
          false,
          'setDebouncedQuery'
        ),

      setSelectedCountry: (country) =>
        set(
          (state) => ({
            filters: { ...state.filters, selectedCountry: country }
          }),
          false,
          'setSelectedCountry'
        ),

      setSelectedCategory: (category) =>
        set(
          (state) => ({
            filters: { ...state.filters, selectedCategory: category }
          }),
          false,
          'setSelectedCategory'
        ),

      setFilters: (newFilters) =>
        set(
          (state) => ({ filters: { ...state.filters, ...newFilters } }),
          false,
          'setFilters'
        ),

      clearFilters: () =>
        set({ filters: initialFilters }, false, 'clearFilters'),

      clearSearch: () =>
        set(
          (state) => ({
            filters: { ...state.filters, searchQuery: '', debouncedQuery: '' }
          }),
          false,
          'clearSearch'
        ),

      isSearching: () => get().filters.searchQuery.length >= 2
    }),
    { name: 'ExploreStore' }
  )
);

// ============================================
// Selector Hooks (성능 최적화)
// ============================================

export const useExploreFilters = () => useExploreStore((s) => s.filters);
export const useExploreActiveTab = () =>
  useExploreStore((s) => s.filters.activeTab);
export const useExploreSearchQuery = () =>
  useExploreStore((s) => s.filters.searchQuery);
export const useExploreDebouncedQuery = () =>
  useExploreStore((s) => s.filters.debouncedQuery);
export const useExploreSelectedCountry = () =>
  useExploreStore((s) => s.filters.selectedCountry);
export const useExploreSelectedCategory = () =>
  useExploreStore((s) => s.filters.selectedCategory);
