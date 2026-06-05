'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery } from '@urql/next';
import { ASCENDED_TOMBSTONES_QUERY } from '../api/queries';
import type {
  AscendedTombstone,
  AscendedTombstonesData,
  SortType
} from '../types';
import { sortFieldMap } from '../types';

export interface UseAscendedTombstonesOptions {
  /** @deprecated Hydration 사용 시 불필요. 호환성을 위해 유지 */
  initialData?: AscendedTombstonesData | null;
  sort?: SortType;
  first?: number;
}

export interface UseAscendedTombstonesResult {
  tombstones: AscendedTombstone[];
  totalCount: number;
  totalRespects: number;
  fetching: boolean;
  hasMore: boolean;
  fetchMore: () => void;
}

export function useAscendedTombstones({
  initialData,
  sort = 'popular',
  first = 20
}: UseAscendedTombstonesOptions): UseAscendedTombstonesResult {
  const [cursor, setCursor] = useState<string | null>(null);
  const [additionalTombstones, setAdditionalTombstones] = useState<
    AscendedTombstone[]
  >([]);

  // 이전 정렬값 추적
  const prevSortRef = useRef(sort);

  // Hydration: 캐시 히트로 즉시 데이터 반환
  // 정렬 변경/무한스크롤 시 네트워크 요청
  const [{ data, fetching }] = useQuery({
    query: ASCENDED_TOMBSTONES_QUERY,
    variables: {
      first,
      after: cursor,
      sort: { field: sortFieldMap[sort] }
    }
  });

  // 첫 페이지: 캐시/API 결과 또는 initialData (하위 호환성)
  const firstPageTombstones =
    data?.ascendedTombstones?.edges?.map(
      (edge: { node: AscendedTombstone }) => edge.node
    ) ??
    initialData?.edges?.map((e) => e.node) ??
    [];

  const pageInfo =
    data?.ascendedTombstones?.pageInfo ?? initialData?.pageInfo ?? null;

  // 정렬 변경 시 리셋
  useEffect(() => {
    if (prevSortRef.current !== sort) {
      setAdditionalTombstones([]);
      setCursor(null);
      prevSortRef.current = sort;
    }
  }, [sort]);

  // 추가 페이지 데이터 누적
  useEffect(() => {
    if (data?.ascendedTombstones?.edges && cursor !== null) {
      const newTombstones = data.ascendedTombstones.edges.map(
        (edge: { node: AscendedTombstone }) => edge.node
      );
      setAdditionalTombstones((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const uniqueNew = newTombstones.filter(
          (t: AscendedTombstone) => !existingIds.has(t.id)
        );
        return [...prev, ...uniqueNew];
      });
    }
  }, [data, cursor]);

  // 전체 데이터: 첫 페이지 + 추가 페이지
  const allTombstones: AscendedTombstone[] =
    additionalTombstones.length === 0
      ? firstPageTombstones
      : [
          ...firstPageTombstones,
          ...additionalTombstones.filter(
            (t) =>
              !firstPageTombstones.some(
                (ft: AscendedTombstone) => ft.id === t.id
              )
          )
        ];

  const hasMore = pageInfo?.hasNextPage ?? false;

  const fetchMore = useCallback(() => {
    if (!hasMore || fetching) return;

    if (pageInfo?.endCursor) {
      setCursor(pageInfo.endCursor);
    }
  }, [hasMore, fetching, pageInfo?.endCursor]);

  const totalCount =
    data?.ascendedTombstones?.totalCount ?? initialData?.totalCount ?? 0;

  const totalRespects = allTombstones.reduce(
    (sum: number, t: AscendedTombstone) => sum + (t.respectCount ?? 0),
    0
  );

  return {
    tombstones: allTombstones,
    totalCount,
    totalRespects,
    fetching: fetching && allTombstones.length === 0,
    hasMore,
    fetchMore
  };
}
