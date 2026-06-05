'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@urql/next';
import type { Tombstone, TombstoneSortField } from '@/gql/graphql';
import { PLACE_DETAIL_PANEL_QUERY } from '../api/queries';

export type PlaceSortType = 'hot' | 'new' | 'respect';

// OCP: 새 정렬 옵션은 이 맵에만 추가하면 된다 (switch문이 아닌 lookup)
const SORT_FIELD_MAP: Record<PlaceSortType, TombstoneSortField> = {
  hot: 'HOT',
  new: 'CREATED_AT',
  respect: 'RESPECT_COUNT'
};

const DEFAULT_PAGE_SIZE = 20;
const DEFAULT_SORT: PlaceSortType = 'hot';

interface PlacePanelData {
  id: string;
  name: string;
  city?: string | null;
  country?: string | null;
  primaryType?: string | null;
  tombstoneCount: number;
  totalRespects: number;
  todayBuriedCount?: number | null;
  trendingHashtags?: Array<{ tag: string; count: number }>;
}

interface UsePlacePanelOptions {
  placeSlug: string;
  pageSize?: number;
}

interface UsePlacePanelResult {
  place: PlacePanelData | null;
  tombstones: Tombstone[];
  fetching: boolean;
  hasNextPage: boolean;
  activeSort: PlaceSortType;
  setSort: (sort: PlaceSortType) => void;
  loadMore: () => void;
}

/**
 * 맵 사이드바의 장소 상세 패널 데이터 훅.
 * - cursor 기반 pagination (누적 + 중복 제거)
 * - slug 또는 sort 변경 시 자동 리셋
 * - sort 매핑은 lookup으로 관리 (OCP)
 */
export function usePlacePanel({
  placeSlug,
  pageSize = DEFAULT_PAGE_SIZE
}: UsePlacePanelOptions): UsePlacePanelResult {
  const [activeSort, setActiveSort] = useState<PlaceSortType>(DEFAULT_SORT);
  const [cursor, setCursor] = useState<string | null>(null);
  const [tombstones, setTombstones] = useState<Tombstone[]>([]);

  const sortInput = useMemo(
    () => ({
      field: SORT_FIELD_MAP[activeSort],
      direction: 'DESC' as const
    }),
    [activeSort]
  );

  const [result] = useQuery({
    query: PLACE_DETAIL_PANEL_QUERY,
    variables: {
      slug: placeSlug,
      first: pageSize,
      after: cursor,
      sort: sortInput
    },
    pause: !placeSlug
  });

  const place = (result.data?.placeBySlug ?? null) as PlacePanelData | null;
  const edges = useMemo(
    () => result.data?.placeBySlug?.tombstones?.edges ?? [],
    [result.data?.placeBySlug?.tombstones?.edges]
  );
  const pageInfo = result.data?.placeBySlug?.tombstones?.pageInfo;
  const hasNextPage = pageInfo?.hasNextPage ?? false;

  // slug/sort 변경 감지 → 리스트 리셋
  const prevSlugRef = useRef(placeSlug);
  const prevSortRef = useRef(activeSort);
  useEffect(() => {
    if (
      prevSlugRef.current !== placeSlug ||
      prevSortRef.current !== activeSort
    ) {
      setTombstones([]);
      setCursor(null);
      prevSlugRef.current = placeSlug;
      prevSortRef.current = activeSort;
    }
  }, [placeSlug, activeSort]);

  // 새 데이터 누적
  useEffect(() => {
    if (edges.length === 0) return;
    const newTombstones = edges.map((e: { node: Tombstone }) => e.node);

    if (cursor === null) {
      setTombstones(newTombstones);
      return;
    }

    setTombstones((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      return [
        ...prev,
        ...newTombstones.filter((t: Tombstone) => !existingIds.has(t.id))
      ];
    });
  }, [edges, cursor]);

  const loadMore = () => {
    if (hasNextPage && !result.fetching && pageInfo?.endCursor) {
      setCursor(pageInfo.endCursor);
    }
  };

  const setSort = (sort: PlaceSortType) => {
    setActiveSort(sort);
    setCursor(null);
    setTombstones([]);
  };

  return {
    place,
    tombstones,
    fetching: result.fetching,
    hasNextPage,
    activeSort,
    setSort,
    loadMore
  };
}
