'use client';

import { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { useQuery } from '@urql/next';
import {
  HOT_MARKERS_QUERY,
  NEW_MARKERS_QUERY,
  MOURNED_MARKERS_QUERY
} from '@/features/feed/api/queries';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { Bounds } from '@/features/map/components';
import type { TombstoneCategory, BurialStyle } from '@/gql/graphql';

// ============================================
// Types
// ============================================

export interface MarkerData {
  id: string;
  title?: string;
  story?: string;
  anonymousName?: string;
  lat: number;
  lng: number;
  locationName?: string;
  respectCount: number;
  category?: TombstoneCategory | null;
  isAscended: boolean;
  burialStyle?: BurialStyle;
  hashtags?: string[];
  createdAt?: string;
  /** 우선순위: 1=Hot, 2=New, 3=Mourned (낮을수록 높은 우선순위) */
  priority: number;
}

export interface UseMarkersInViewportOptions {
  bounds: Bounds | null;
  /** 해시태그 필터 */
  hashtag?: string | null;
  /** 각 카테고리별 limit (기본 30) */
  limitPerCategory?: number;
  debounceMs?: number;
  enabled?: boolean;
  /** SSR Prefetch 초기 데이터 - bounds가 null일 때 사용 */
  initialData?: MarkerData[];
}

export interface UseMarkersInViewportResult {
  markers: MarkerData[];
  fetching: boolean;
  error: Error | undefined;
  refetch: () => void;
}

// ============================================
// 공통 타입
// ============================================

interface TombstoneNode {
  id: string;
  title?: string;
  story?: string;
  anonymousName?: string;
  respectCount: number;
  isAscended: boolean;
  burialStyle?: BurialStyle | null;
  category?: TombstoneCategory | null;
  hashtags?: string[];
  createdAt?: string;
  location?: { name?: string; lat: number; lng: number } | null;
}

interface MarkersQueryResult {
  tombstones: {
    edges: Array<{ node: TombstoneNode }>;
  };
}

// ============================================
// Hook
// ============================================

export function useMarkersInViewport({
  bounds,
  hashtag = null,
  limitPerCategory = 30,
  debounceMs = 300,
  enabled = true,
  initialData = []
}: UseMarkersInViewportOptions): UseMarkersInViewportResult {
  // Debounced bounds (공통 훅 사용)
  const debouncedBounds = useDebouncedValue(bounds, debounceMs);

  // SSR 데이터 사용 여부 추적
  const [hasUsedInitialData, setHasUsedInitialData] = useState(false);

  // 해시태그 변경 감지 - 변경 시 이전 마커 즉시 클리어
  const prevHashtagRef = useRef<string | null>(hashtag);
  const [isHashtagTransitioning, setIsHashtagTransitioning] = useState(false);

  useEffect(() => {
    if (prevHashtagRef.current !== hashtag) {
      setIsHashtagTransitioning(true);
      prevHashtagRef.current = hashtag;
    }
  }, [hashtag]);

  // Build query variables
  const variables = useMemo(() => {
    // hashtag 필터가 있으면 bounds 없이도 쿼리 가능 (전세계 해당 태그)
    if (!debouncedBounds && !hashtag) return null;

    // hashtag 있으면 bounds 무시 (전세계 해당 태그 마커 표시)
    const shouldUseBounds = !hashtag && debouncedBounds;

    return {
      first: limitPerCategory,
      filter: {
        bounds: shouldUseBounds ? debouncedBounds : undefined,
        hashtag: hashtag || undefined,
        isAscended: false // Map은 Ascend 안된 것만
      }
    };
  }, [debouncedBounds, limitPerCategory, hashtag]);

  // Query - paused if no bounds or disabled
  const shouldPause = !enabled || !variables;

  // 3개 쿼리 병렬 호출 (cache-and-network: 새로 bury한 묘비 바로 표시)
  const [hotResult, executeHot] = useQuery<MarkersQueryResult>({
    query: HOT_MARKERS_QUERY,
    variables: variables || undefined,
    pause: shouldPause,
    requestPolicy: 'cache-and-network'
  });

  const [newResult, executeNew] = useQuery<MarkersQueryResult>({
    query: NEW_MARKERS_QUERY,
    variables: variables || undefined,
    pause: shouldPause,
    requestPolicy: 'cache-and-network'
  });

  const [mournedResult, executeMourned] = useQuery<MarkersQueryResult>({
    query: MOURNED_MARKERS_QUERY,
    variables: variables || undefined,
    pause: shouldPause,
    requestPolicy: 'cache-and-network'
  });

  // bounds가 설정되면 SSR 데이터 사용 완료로 표시
  useEffect(() => {
    if (debouncedBounds && !hasUsedInitialData) {
      setHasUsedInitialData(true);
    }
  }, [debouncedBounds, hasUsedInitialData]);

  // 새 데이터 도착 시 전환 상태 해제
  useEffect(() => {
    if (
      isHashtagTransitioning &&
      !hotResult.fetching &&
      !newResult.fetching &&
      !mournedResult.fetching
    ) {
      setIsHashtagTransitioning(false);
    }
  }, [
    isHashtagTransitioning,
    hotResult.fetching,
    newResult.fetching,
    mournedResult.fetching
  ]);

  // 결과 합치기 (중복 제거, 우선순위 부여)
  const apiMarkers = useMemo(() => {
    // 해시태그 전환 중이면 빈 배열 반환 (이전 마커 클리어)
    if (isHashtagTransitioning) {
      return [];
    }

    const hotNodes = hotResult.data?.tombstones.edges.map((e) => e.node) ?? [];
    const newNodes = newResult.data?.tombstones.edges.map((e) => e.node) ?? [];
    const mournedNodes =
      mournedResult.data?.tombstones.edges.map((e) => e.node) ?? [];

    // ID -> 우선순위 맵 (먼저 나온 게 우선)
    const priorityMap = new Map<string, number>();
    const allNodes = new Map<string, TombstoneNode>();

    // Hot = 1순위
    hotNodes.forEach((node) => {
      if (!priorityMap.has(node.id)) {
        priorityMap.set(node.id, 1);
        allNodes.set(node.id, node);
      }
    });

    // New = 2순위
    newNodes.forEach((node) => {
      if (!priorityMap.has(node.id)) {
        priorityMap.set(node.id, 2);
        allNodes.set(node.id, node);
      }
    });

    // Mourned = 3순위
    mournedNodes.forEach((node) => {
      if (!priorityMap.has(node.id)) {
        priorityMap.set(node.id, 3);
        allNodes.set(node.id, node);
      }
    });

    // MarkerData로 변환
    return Array.from(allNodes.values())
      .filter((t) => t.location?.lat && t.location?.lng)
      .map((t) => ({
        id: t.id,
        title: t.title,
        story: t.story,
        anonymousName: t.anonymousName,
        lat: t.location!.lat,
        lng: t.location!.lng,
        locationName: t.location?.name,
        respectCount: t.respectCount,
        category: t.category,
        isAscended: t.isAscended,
        burialStyle: t.burialStyle ?? undefined,
        hashtags: t.hashtags,
        createdAt: t.createdAt,
        priority: priorityMap.get(t.id) ?? 3
      }));
  }, [
    hotResult.data,
    newResult.data,
    mournedResult.data,
    isHashtagTransitioning
  ]);

  // 최종 마커: API 데이터 우선, 없으면 SSR 초기 데이터 사용
  const markers = useMemo(() => {
    // API 데이터가 있으면 사용
    if (apiMarkers.length > 0) {
      return apiMarkers;
    }

    // bounds가 아직 없고 (초기 로드) initialData가 있으면 사용
    if (!debouncedBounds && initialData.length > 0) {
      return initialData;
    }

    return apiMarkers;
  }, [apiMarkers, debouncedBounds, initialData]);

  const refetch = useCallback(() => {
    executeHot({ requestPolicy: 'network-only' });
    executeNew({ requestPolicy: 'network-only' });
    executeMourned({ requestPolicy: 'network-only' });
  }, [executeHot, executeNew, executeMourned]);

  const fetching =
    hotResult.fetching || newResult.fetching || mournedResult.fetching;
  const error = hotResult.error || newResult.error || mournedResult.error;

  return {
    markers,
    fetching,
    error,
    refetch
  };
}
