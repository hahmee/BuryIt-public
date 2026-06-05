/**
 * Marker Service
 *
 * 마커 필터링, 병합, 정렬 서비스
 */

import type { MapMarker, MapFilters, MapCenter, TimePeriod } from '../types';
import { getDistanceInMeters } from '../utils/boundsUtils';

// ============================================
// 필터링
// ============================================

/**
 * 필터 조건에 따라 마커 필터링
 * @param markers 마커 배열
 * @param filters 필터 조건
 * @returns 필터링된 마커 배열
 */
export const filterMarkers = (
  markers: MapMarker[],
  filters: MapFilters
): MapMarker[] => {
  return markers.filter((marker) => {
    // 해시태그 필터
    if (filters.hashtags && filters.hashtags.length > 0) {
      if (!marker.hashtags || marker.hashtags.length === 0) return false;
      const hasMatchingTag = filters.hashtags.some((tag) =>
        marker.hashtags?.includes(tag)
      );
      if (!hasMatchingTag) return false;
    }

    // 카테고리 필터
    if (filters.category && marker.category !== filters.category) {
      return false;
    }

    // 시간 필터
    if (filters.timePeriod && filters.timePeriod !== 'all') {
      if (!marker.createdAt) return false;
      const cutoffDate = getTimePeriodCutoff(filters.timePeriod);
      if (new Date(marker.createdAt) < cutoffDate) return false;
    }

    // 성불 필터
    if (filters.ascendedOnly && !marker.isAscended) {
      return false;
    }

    return true;
  });
};

/**
 * 시간 필터의 기준 날짜 계산
 * @param period 시간 기간
 * @returns 기준 날짜
 */
const getTimePeriodCutoff = (period: TimePeriod): Date => {
  const now = new Date();
  switch (period) {
    case 'week':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case 'month':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case 'year':
      return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    default:
      return new Date(0); // 전체
  }
};

// ============================================
// 병합 및 중복 제거
// ============================================

/**
 * API 마커와 라이브 마커 병합 (중복 제거)
 * @param apiMarkers API에서 가져온 마커
 * @param liveMarkers 실시간으로 추가된 마커
 * @returns 병합된 마커 배열
 */
export const mergeMarkers = (
  apiMarkers: MapMarker[],
  liveMarkers: MapMarker[]
): MapMarker[] => {
  const markerMap = new Map<string, MapMarker>();

  // API 마커 먼저 추가
  apiMarkers.forEach((marker) => {
    markerMap.set(marker.id, marker);
  });

  // 라이브 마커 추가 (중복 시 덮어쓰기)
  liveMarkers.forEach((marker) => {
    markerMap.set(marker.id, marker);
  });

  return Array.from(markerMap.values());
};

/**
 * 마커 ID로 중복 제거
 * @param markers 마커 배열
 * @returns 중복 제거된 마커 배열
 */
export const deduplicateMarkers = (markers: MapMarker[]): MapMarker[] => {
  const seen = new Set<string>();
  return markers.filter((marker) => {
    if (seen.has(marker.id)) return false;
    seen.add(marker.id);
    return true;
  });
};

// ============================================
// 정렬
// ============================================

/**
 * 중심점에서 가까운 순으로 정렬
 * @param markers 마커 배열
 * @param center 중심 좌표
 * @returns 정렬된 마커 배열 (거리 포함)
 */
export const sortMarkersByDistance = (
  markers: MapMarker[],
  center: MapCenter
): Array<MapMarker & { distance: number }> => {
  return markers
    .map((marker) => ({
      ...marker,
      distance: getDistanceInMeters(
        center.lat,
        center.lng,
        marker.lat,
        marker.lng
      )
    }))
    .sort((a, b) => a.distance - b.distance);
};

/**
 * respectCount 기준으로 정렬 (높은 순)
 * @param markers 마커 배열
 * @returns 정렬된 마커 배열
 */
export const sortMarkersByRespect = (markers: MapMarker[]): MapMarker[] => {
  return [...markers].sort((a, b) => b.respectCount - a.respectCount);
};

/**
 * 생성일 기준으로 정렬 (최신 순)
 * @param markers 마커 배열
 * @returns 정렬된 마커 배열
 */
export const sortMarkersByDate = (markers: MapMarker[]): MapMarker[] => {
  return [...markers].sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateB - dateA;
  });
};

// ============================================
// 그룹핑
// ============================================

/**
 * 위치별로 마커 그룹핑 (대략적인 격자 기반)
 * @param markers 마커 배열
 * @param gridSize 격자 크기 (도 단위)
 * @returns 위치별 그룹
 */
export const groupMarkersByLocation = (
  markers: MapMarker[],
  gridSize: number = 1
): Map<string, MapMarker[]> => {
  const groups = new Map<string, MapMarker[]>();

  markers.forEach((marker) => {
    const gridLat = Math.floor(marker.lat / gridSize) * gridSize;
    const gridLng = Math.floor(marker.lng / gridSize) * gridSize;
    const key = `${gridLat},${gridLng}`;

    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(marker);
  });

  return groups;
};

/**
 * 카테고리별로 마커 그룹핑
 * @param markers 마커 배열
 * @returns 카테고리별 그룹
 */
export const groupMarkersByCategory = (
  markers: MapMarker[]
): Map<string, MapMarker[]> => {
  const groups = new Map<string, MapMarker[]>();

  markers.forEach((marker) => {
    const category = marker.category || 'other';
    if (!groups.has(category)) {
      groups.set(category, []);
    }
    groups.get(category)!.push(marker);
  });

  return groups;
};

// ============================================
// 통계
// ============================================

/**
 * 마커 배열의 통계 계산
 * @param markers 마커 배열
 * @returns 통계 정보
 */
export const getMarkerStats = (
  markers: MapMarker[]
): {
  total: number;
  ascended: number;
  totalRespects: number;
  avgRespects: number;
} => {
  const total = markers.length;
  const ascended = markers.filter((m) => m.isAscended).length;
  const totalRespects = markers.reduce((sum, m) => sum + m.respectCount, 0);
  const avgRespects = total > 0 ? totalRespects / total : 0;

  return { total, ascended, totalRespects, avgRespects };
};
