'use client';

/**
 * useMapFilters Hook
 *
 * 지도 필터 상태 관리 훅
 */

import { useState, useCallback, useMemo } from 'react';
import type { MapFilters, TimePeriod } from '../types';

// ============================================
// 훅 옵션 타입
// ============================================

export interface UseMapFiltersOptions {
  initialHashtags?: string[];
  initialCategory?: string | null;
  initialTimePeriod?: TimePeriod;
  initialAscendedOnly?: boolean;
}

export interface UseMapFiltersResult {
  filters: MapFilters;
  // 개별 필터 상태
  selectedHashtags: string[];
  selectedCategory: string | null;
  timePeriod: TimePeriod;
  ascendedOnly: boolean;
  // 필터 UI 상태
  isFilterOpen: boolean;
  // 액션
  setHashtags: (tags: string[]) => void;
  addHashtag: (tag: string) => void;
  removeHashtag: (tag: string) => void;
  toggleHashtag: (tag: string) => void;
  setCategory: (category: string | null) => void;
  setTimePeriod: (period: TimePeriod) => void;
  setAscendedOnly: (value: boolean) => void;
  setFilterOpen: (open: boolean) => void;
  toggleFilterOpen: () => void;
  resetFilters: () => void;
  hasActiveFilters: boolean;
  activeFilterCount: number;
}

// ============================================
// 훅 구현
// ============================================

export function useMapFilters({
  initialHashtags = [],
  initialCategory = null,
  initialTimePeriod = 'all',
  initialAscendedOnly = false
}: UseMapFiltersOptions = {}): UseMapFiltersResult {
  // 필터 상태
  const [selectedHashtags, setSelectedHashtags] =
    useState<string[]>(initialHashtags);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory
  );
  const [timePeriod, setTimePeriod] = useState<TimePeriod>(initialTimePeriod);
  const [ascendedOnly, setAscendedOnly] =
    useState<boolean>(initialAscendedOnly);

  // UI 상태
  const [isFilterOpen, setFilterOpen] = useState(false);

  // 필터 객체 생성
  const filters = useMemo<MapFilters>(
    () => ({
      hashtags: selectedHashtags.length > 0 ? selectedHashtags : undefined,
      category: selectedCategory,
      timePeriod,
      ascendedOnly
    }),
    [selectedHashtags, selectedCategory, timePeriod, ascendedOnly]
  );

  // 해시태그 액션
  const setHashtags = useCallback((tags: string[]) => {
    setSelectedHashtags(tags);
  }, []);

  const addHashtag = useCallback((tag: string) => {
    setSelectedHashtags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
  }, []);

  const removeHashtag = useCallback((tag: string) => {
    setSelectedHashtags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const toggleHashtag = useCallback((tag: string) => {
    setSelectedHashtags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  // 카테고리 액션
  const setCategory = useCallback((category: string | null) => {
    setSelectedCategory(category);
  }, []);

  // 필터 UI 토글
  const toggleFilterOpen = useCallback(() => {
    setFilterOpen((prev) => !prev);
  }, []);

  // 전체 리셋
  const resetFilters = useCallback(() => {
    setSelectedHashtags([]);
    setSelectedCategory(null);
    setTimePeriod('all');
    setAscendedOnly(false);
  }, []);

  // 활성 필터 확인
  const hasActiveFilters = useMemo(
    () =>
      selectedHashtags.length > 0 ||
      selectedCategory !== null ||
      timePeriod !== 'all' ||
      ascendedOnly,
    [selectedHashtags, selectedCategory, timePeriod, ascendedOnly]
  );

  // 활성 필터 개수
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedHashtags.length > 0) count += selectedHashtags.length;
    if (selectedCategory !== null) count += 1;
    if (timePeriod !== 'all') count += 1;
    if (ascendedOnly) count += 1;
    return count;
  }, [selectedHashtags, selectedCategory, timePeriod, ascendedOnly]);

  return {
    filters,
    selectedHashtags,
    selectedCategory,
    timePeriod,
    ascendedOnly,
    isFilterOpen,
    setHashtags,
    addHashtag,
    removeHashtag,
    toggleHashtag,
    setCategory,
    setTimePeriod,
    setAscendedOnly,
    setFilterOpen,
    toggleFilterOpen,
    resetFilters,
    hasActiveFilters,
    activeFilterCount
  };
}
