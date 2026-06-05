'use client';

import { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { useQuery } from '@urql/next';
import { TOMBSTONES_QUERY } from '@/features/feed/api/queries';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { TombstoneConnection, Tombstone } from '@/gql/graphql';
import type { Bounds, SortOption } from '@/features/map/components';
import { categoryIdToEnum, type CategoryId } from '@/constants/categories';

// ============================================
// Types
// ============================================

export interface UseTombstonesInViewportOptions {
  bounds: Bounds | null;
  sort?: SortOption;
  category?: string | null;
  hashtag?: string | null;
  placeId?: string | null;
  first?: number;
  debounceMs?: number;
  /** 즉시 쿼리 중단 (debounce 무시) - flyTo 중 사용 */
  pause?: boolean;
  /** SSR Prefetch 초기 데이터 - bounds가 null일 때 사용 */
  initialData?: Tombstone[];
  /** SSR Prefetch 초기 totalCount */
  initialTotalCount?: number;
}

export interface UseTombstonesInViewportResult {
  tombstones: Tombstone[];
  totalCount: number;
  fetching: boolean;
  fetchingMore: boolean;
  error: Error | undefined;
  hasNextPage: boolean;
  fetchMore: () => void;
  refetch: () => void;
}

// ============================================
// Sort Converter
// ============================================

const sortToField: Record<SortOption, string> = {
  hot: 'HOT',
  new: 'CREATED_AT',
  respect: 'RESPECT_COUNT'
};

// ============================================
// Hook
// ============================================

export function useTombstonesInViewport({
  bounds,
  sort = 'hot',
  category = null,
  hashtag = null,
  placeId = null,
  first = 20,
  debounceMs = 300,
  pause: externalPause = false,
  initialData = [],
  initialTotalCount = 0
}: UseTombstonesInViewportOptions): UseTombstonesInViewportResult {
  // Debounced bounds (공통 훅 사용)
  const debouncedBounds = useDebouncedValue(bounds, debounceMs);

  // SSR 데이터 사용 여부 추적
  const [hasReceivedApiData, setHasReceivedApiData] = useState(false);

  // Pagination state
  const [allTombstones, setAllTombstones] = useState<Tombstone[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [fetchingMore, setFetchingMore] = useState(false);

  // Previous filters for detecting changes
  const prevFiltersRef = useRef({
    bounds,
    sort,
    category,
    hashtag,
    placeId
  });

  // Build variables for query
  const variables = useMemo(() => {
    // Don't query if no bounds yet (unless placeId or hashtag is set)
    if (!debouncedBounds && !placeId && !hashtag) return null;

    // placeId 또는 hashtag 필터가 있으면 bounds는 무시
    // 이유: 특정 장소/태그의 "모든 묘비"를 보여주는 것이 목적
    // bounds 필터는 뷰포트 기반 탐색용으로만 사용
    const shouldUseBounds = !placeId && !hashtag && debouncedBounds;

    // Category ID → Enum 변환 (프론트엔드 ID → 백엔드 Enum)
    const categoryEnum = category
      ? categoryIdToEnum[category as CategoryId]
      : undefined;

    return {
      first,
      after: cursor,
      filter: {
        bounds: shouldUseBounds ? debouncedBounds : undefined,
        category: categoryEnum,
        hashtag: hashtag || undefined,
        placeId: placeId || undefined,
        isAscended: false // Map은 항상 Ascend 되지 않은 것만 표시 (Ascended는 Space에서)
      },
      sort: {
        field: sortToField[sort],
        direction: 'DESC' as const
      }
    };
  }, [debouncedBounds, sort, category, hashtag, placeId, first, cursor]);

  // Pause query if no bounds OR external pause (flyTo 중)
  const shouldPause = !variables || externalPause;

  const [result, executeQuery] = useQuery<{ tombstones: TombstoneConnection }>({
    query: TOMBSTONES_QUERY,
    variables: variables || undefined,
    pause: shouldPause,
    // 캐시 후 네트워크에서 최신 데이터 가져오기 (새로 bury한 묘비 바로 표시)
    requestPolicy: 'cache-and-network'
  });

  // Reset when filters change
  useEffect(() => {
    const prev = prevFiltersRef.current;

    // Deep compare bounds
    const boundsChanged =
      JSON.stringify(prev.bounds) !== JSON.stringify(debouncedBounds);

    if (
      boundsChanged ||
      prev.sort !== sort ||
      prev.category !== category ||
      prev.hashtag !== hashtag ||
      prev.placeId !== placeId
    ) {
      // Reset pagination
      setAllTombstones([]);
      setCursor(null);
      setFetchingMore(false);

      prevFiltersRef.current = {
        bounds: debouncedBounds,
        sort,
        category,
        hashtag,
        placeId
      };
    }
  }, [debouncedBounds, sort, category, hashtag, placeId]);

  // Accumulate data
  useEffect(() => {
    if (result.data?.tombstones.edges) {
      const newTombstones = result.data.tombstones.edges.map((e) => e.node);

      // API 데이터 수신됨
      setHasReceivedApiData(true);

      if (cursor === null) {
        // First page
        setAllTombstones(newTombstones);
      } else {
        // Additional pages - deduplicate
        setAllTombstones((prev) => {
          const existingIds = new Set(prev.map((t) => t.id));
          const uniqueNew = newTombstones.filter((t) => !existingIds.has(t.id));
          return [...prev, ...uniqueNew];
        });
      }
      setFetchingMore(false);
    }
  }, [result.data, cursor]);

  const pageInfo = result.data?.tombstones.pageInfo;
  const hasNextPage = pageInfo?.hasNextPage ?? false;

  const fetchMore = useCallback(() => {
    if (
      hasNextPage &&
      pageInfo?.endCursor &&
      !result.fetching &&
      !fetchingMore
    ) {
      setFetchingMore(true);
      setCursor(pageInfo.endCursor);
    }
  }, [hasNextPage, pageInfo?.endCursor, result.fetching, fetchingMore]);

  const refetch = useCallback(() => {
    setAllTombstones([]);
    setCursor(null);
    setFetchingMore(false);
    setHasReceivedApiData(false);
    executeQuery({ requestPolicy: 'network-only' });
  }, [executeQuery]);

  // 최종 데이터: API 데이터 우선, 없으면 SSR 초기 데이터 사용
  const tombstones = useMemo(() => {
    // API 데이터가 있으면 사용
    if (hasReceivedApiData || allTombstones.length > 0) {
      return allTombstones;
    }

    // bounds가 아직 없고 (초기 로드) initialData가 있으면 사용
    if (!debouncedBounds && initialData.length > 0) {
      return initialData;
    }

    return allTombstones;
  }, [allTombstones, hasReceivedApiData, debouncedBounds, initialData]);

  // totalCount도 SSR 데이터 fallback
  const totalCount = useMemo(() => {
    if (
      hasReceivedApiData ||
      result.data?.tombstones.totalCount !== undefined
    ) {
      return result.data?.tombstones.totalCount ?? 0;
    }
    if (!debouncedBounds && initialTotalCount > 0) {
      return initialTotalCount;
    }
    return 0;
  }, [hasReceivedApiData, result.data, debouncedBounds, initialTotalCount]);

  return {
    tombstones,
    totalCount,
    fetching: result.fetching && cursor === null,
    fetchingMore,
    error: result.error,
    hasNextPage,
    fetchMore,
    refetch
  };
}
