'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import {
  useTombstonesInViewport,
  type UseTombstonesInViewportResult
} from '@/features/map/hooks/useTombstonesInViewport';
import type { Bounds } from '@/features/map/hooks/useMapViewState';
import type { Tombstone } from '@/gql/graphql';
import type {
  SortType,
  MainTabType
} from '@/features/map/components/desktop/MapDesktopSidebar';

export type SortOption = SortType;
export type { MainTabType };

export interface UseMapFeedOptions {
  bounds: Bounds | null;
  initialHashtag?: string | null;
  initialCategory?: string | null;
  initialTombstones?: Tombstone[];
  initialTotalCount?: number;
}

export interface UseMapFeedResult {
  sort: SortOption;
  category: string | null;
  hashtag: string | null;
  filters: {
    sort: SortOption;
    category: string | null;
    hashtag: string | null;
  };
  mainTab: MainTabType;
  setMainTab: (tab: MainTabType) => void;
  tombstones: Tombstone[];
  totalCount: number;
  fetching: boolean;
  fetchingMore: boolean;
  hasNextPage: boolean;
  fetchMore: UseTombstonesInViewportResult['fetchMore'];
  loadMoreRef: (node: Element | null) => void;
  setSort: (sort: SortOption) => void;
  setCategory: (category: string | null) => void;
  setHashtag: (hashtag: string | null) => void;
  clearFilters: () => void;
  handleSortChange: (sort: SortType) => void;
}

export function useMapFeed({
  bounds,
  initialHashtag = null,
  initialCategory = null,
  initialTombstones = [],
  initialTotalCount = 0
}: UseMapFeedOptions): UseMapFeedResult {
  const [sort, setSort] = useState<SortOption>('hot');
  const [category, setCategory] = useState<string | null>(initialCategory);
  const [hashtag, setHashtag] = useState<string | null>(initialHashtag);
  const [mainTab, setMainTab] = useState<MainTabType>('graves');

  const clearFilters = useCallback(() => {
    setSort('hot');
    setCategory(null);
    setHashtag(null);
  }, []);

  const filters = useMemo(
    () => ({ sort, category, hashtag }),
    [sort, category, hashtag]
  );

  const {
    tombstones,
    totalCount,
    fetching,
    fetchingMore,
    hasNextPage,
    fetchMore
  } = useTombstonesInViewport({
    bounds,
    sort,
    category,
    hashtag,
    first: 20,
    debounceMs: 300,
    initialData: initialTombstones,
    initialTotalCount
  });

  const { ref: loadMoreRef, isIntersecting } = useIntersectionObserver({
    threshold: 0,
    rootMargin: '100px',
    enabled: hasNextPage && !fetchingMore
  });

  useEffect(() => {
    if (isIntersecting && hasNextPage && !fetchingMore) {
      fetchMore();
    }
  }, [isIntersecting, hasNextPage, fetchingMore, fetchMore]);

  const handleSortChange = useCallback((next: SortType) => {
    setSort(next);
  }, []);

  return {
    sort,
    category,
    hashtag,
    filters,
    mainTab,
    setMainTab,
    tombstones,
    totalCount,
    fetching,
    fetchingMore,
    hasNextPage,
    fetchMore,
    loadMoreRef,
    setSort,
    setCategory,
    setHashtag,
    clearFilters,
    handleSortChange
  };
}
