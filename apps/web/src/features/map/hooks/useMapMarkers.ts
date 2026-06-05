'use client';

/**
 * useMapMarkers Hook
 *
 * 뷰포트 기반 마커 데이터 로드 훅
 */

import { useMemo } from 'react';
import { useQuery } from '@urql/next';
import { TOMBSTONE_MARKERS_BY_BOUNDS_QUERY } from '@/features/feed/api/queries';
import type {
  TombstoneMarkersByBoundsQuery,
  TombstoneMarkersByBoundsQueryVariables
} from '@/features/feed/types';
import type { MapBounds, MapFilters, MapMarker } from '../types';
import { filterMarkers, mergeMarkers } from '../services/markerService';

// ============================================
// 훅 옵션 타입
// ============================================

export interface UseMapMarkersOptions {
  bounds: MapBounds | null;
  filters?: MapFilters;
  limit?: number;
  liveMarkers?: MapMarker[];
  enabled?: boolean;
}

export interface UseMapMarkersResult {
  markers: MapMarker[];
  fetching: boolean;
  error: Error | undefined;
  refetch: () => void;
}

// ============================================
// 훅 구현
// ============================================

export function useMapMarkers({
  bounds,
  filters,
  limit = 1000,
  liveMarkers = [],
  enabled = true
}: UseMapMarkersOptions): UseMapMarkersResult {
  // GraphQL 변수 안정화
  const variables = useMemo(
    () =>
      bounds
        ? {
            bounds: {
              northEast: bounds.northEast,
              southWest: bounds.southWest
            },
            limit,
            filter: filters
              ? {
                  hashtag: filters.hashtags?.[0],
                  category: filters.category || undefined
                }
              : undefined
          }
        : null,
    [bounds, limit, filters]
  );

  // URQL 쿼리
  const [result, reexecuteQuery] = useQuery<
    TombstoneMarkersByBoundsQuery,
    TombstoneMarkersByBoundsQueryVariables
  >({
    query: TOMBSTONE_MARKERS_BY_BOUNDS_QUERY,
    variables: variables ?? {
      bounds: {
        northEast: { lat: 85, lng: 180 },
        southWest: { lat: -85, lng: -180 }
      },
      limit
    },
    pause: !bounds || !enabled
  });

  // API 응답을 MapMarker 타입으로 변환
  const apiMarkers = useMemo<MapMarker[]>(() => {
    const tombstones = result.data?.tombstonesByLocation;
    if (!tombstones) return [];

    return tombstones
      .filter((t) => t.location?.lat != null && t.location?.lng != null)
      .map((t) => ({
        id: t.id,
        lat: t.location!.lat!,
        lng: t.location!.lng!,
        burialStyle: t.burialStyle || 'tombstone',
        respectCount: t.respectCount,
        isAscended: t.isAscended,
        hashtags: t.hashtags || [],
        createdAt: t.createdAt,
        category: t.category || undefined
      }));
  }, [result.data]);

  // API 마커와 라이브 마커 병합
  const mergedMarkers = useMemo(
    () => mergeMarkers(apiMarkers, liveMarkers),
    [apiMarkers, liveMarkers]
  );

  // 필터 적용 (API에서 이미 일부 필터링되었지만 추가 필터 적용)
  const filteredMarkers = useMemo(() => {
    if (!filters) return mergedMarkers;
    return filterMarkers(mergedMarkers, filters);
  }, [mergedMarkers, filters]);

  return {
    markers: filteredMarkers,
    fetching: result.fetching,
    error: result.error,
    refetch: () => reexecuteQuery({ requestPolicy: 'network-only' })
  };
}
