'use client';

import { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { useQuery } from '@urql/next';
import { TOMBSTONES_QUERY } from '../api/queries';
import { sortOptionToField, countryFilterToValue } from '../utils/converters';
import type { SortOption, CountryFilter, TombstonesData } from '../types';
import type { TombstoneConnection, Tombstone } from '@/gql/graphql';

export interface UseTombstonesOptions {
  country?: CountryFilter;
  hashtag?: string | null;
  sort?: SortOption;
  search?: string | null;
  googlePlaceId?: string | null;
  first?: number;
  /** @deprecated Hydration 사용 시 불필요. 호환성을 위해 유지 */
  initialData?: TombstonesData | null;
}

export interface UseTombstonesResult {
  tombstones: Tombstone[];
  totalCount: number;
  fetching: boolean;
  fetchingMore: boolean;
  error: Error | undefined;
  hasNextPage: boolean;
  fetchMore: () => void;
}

export function useTombstones({
  country = 'all',
  hashtag = null,
  sort = 'hot',
  search = null,
  googlePlaceId = null,
  first = 20,
  initialData = null
}: UseTombstonesOptions = {}): UseTombstonesResult {
  // 페이지네이션을 위한 누적 데이터 (첫 페이지는 캐시/API 결과 사용)
  const [additionalTombstones, setAdditionalTombstones] = useState<Tombstone[]>(
    []
  );
  const [cursor, setCursor] = useState<string | null>(null);
  const [fetchingMore, setFetchingMore] = useState(false);

  // initialData 사용 여부 추적 (하위 호환성)
  const hasInitialData = useRef(!!initialData);

  // 필터 변경 감지를 위한 이전 값 저장
  const prevFiltersRef = useRef({
    country,
    hashtag,
    sort,
    search,
    googlePlaceId
  });

  // variables를 useMemo로 안정화
  const variables = useMemo(
    () => ({
      first,
      after: cursor,
      filter: {
        country: countryFilterToValue(country),
        hashtag: hashtag || undefined,
        search: search || undefined,
        placeId: googlePlaceId || undefined
      },
      sort: {
        field: sortOptionToField[sort],
        direction: 'DESC' as const
      }
    }),
    [country, hashtag, sort, search, googlePlaceId, first, cursor]
  );

  // Hydration: 캐시에 데이터가 있으면 바로 반환 (pause 없이)
  // 하위 호환성: initialData가 있고 데이터가 있으면 pause
  const initialTombstones = useMemo(
    () => initialData?.edges?.map((e) => e.node) ?? [],
    [initialData]
  );
  const hasValidInitialData =
    hasInitialData.current && initialTombstones.length > 0;
  const shouldPause = hasValidInitialData && cursor === null;

  const [result] = useQuery<{ tombstones: TombstoneConnection }>({
    query: TOMBSTONES_QUERY,
    variables,
    pause: shouldPause
  });

  // 필터가 변경되면 상태 초기화
  useEffect(() => {
    const prev = prevFiltersRef.current;
    if (
      prev.country !== country ||
      prev.hashtag !== hashtag ||
      prev.sort !== sort ||
      prev.search !== search ||
      prev.googlePlaceId !== googlePlaceId
    ) {
      setAdditionalTombstones([]);
      setCursor(null);
      setFetchingMore(false);
      hasInitialData.current = false;
      prevFiltersRef.current = {
        country,
        hashtag,
        sort,
        search,
        googlePlaceId
      };
    }
  }, [country, hashtag, sort, search, googlePlaceId]);

  // 추가 페이지 데이터 누적
  useEffect(() => {
    if (result.data?.tombstones.edges && cursor !== null) {
      const newTombstones = result.data.tombstones.edges.map((e) => e.node);
      setAdditionalTombstones((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const uniqueNew = newTombstones.filter((t) => !existingIds.has(t.id));
        return [...prev, ...uniqueNew];
      });
      setFetchingMore(false);
    }
  }, [result.data, cursor]);

  // 첫 페이지: 캐시/API 결과 또는 initialData (하위 호환성)
  const firstPageTombstones = useMemo(() => {
    if (result.data?.tombstones.edges) {
      return result.data.tombstones.edges.map((e) => e.node);
    }
    // 하위 호환성: initialData 사용
    return initialTombstones;
  }, [result.data, initialTombstones]);

  // 전체 데이터: 첫 페이지 + 추가 페이지
  const tombstones = useMemo(() => {
    if (additionalTombstones.length === 0) {
      return firstPageTombstones;
    }
    const existingIds = new Set(firstPageTombstones.map((t) => t.id));
    const uniqueAdditional = additionalTombstones.filter(
      (t) => !existingIds.has(t.id)
    );
    return [...firstPageTombstones, ...uniqueAdditional];
  }, [firstPageTombstones, additionalTombstones]);

  const pageInfo = result.data?.tombstones.pageInfo ?? initialData?.pageInfo;
  const hasNextPage = pageInfo?.hasNextPage ?? false;

  const fetchMore = useCallback(() => {
    if (
      hasNextPage &&
      pageInfo?.endCursor &&
      !result.fetching &&
      !fetchingMore
    ) {
      setFetchingMore(true);
      hasInitialData.current = false;
      setCursor(pageInfo.endCursor);
    }
  }, [hasNextPage, pageInfo?.endCursor, result.fetching, fetchingMore]);

  const totalCount =
    result.data?.tombstones.totalCount ?? initialData?.totalCount ?? 0;

  // fetching: pause 상태이고 initialData 있으면 false, 아니면 캐시 히트 체크
  const isFetching = shouldPause
    ? false
    : result.fetching && cursor === null && tombstones.length === 0;

  return {
    tombstones,
    totalCount,
    fetching: isFetching,
    fetchingMore,
    error: result.error,
    hasNextPage,
    fetchMore
  };
}
