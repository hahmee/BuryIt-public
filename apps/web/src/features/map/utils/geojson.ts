/**
 * GeoJSON Utils
 *
 * 맵 마커용 GeoJSON 빌드 유틸리티
 * (services/geoJsonBuilder.ts와 구분되는 MapView 전용)
 */

import type { MarkerData } from '@/features/map/hooks/useMarkersInViewport';

// ============================================
// GeoJSON 타입 (MapView 전용, MarkerData 기반)
// ============================================

export interface MarkerGeoJsonFeature {
  type: 'Feature';
  properties: {
    id: string;
    category: string | null;
    respectCount: number;
    isAscended: boolean;
    burialStyle?: string;
    /** 우선순위: 1=Hot, 2=New, 3=Mourned (낮을수록 높은 우선순위) */
    priority: number;
  };
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
}

export interface MarkerGeoJsonCollection {
  type: 'FeatureCollection';
  features: MarkerGeoJsonFeature[];
}

// ============================================
// GeoJSON 빌더
// ============================================

/**
 * 마커 배열을 GeoJSON으로 변환
 * - priority 필드로 Hot/New/Mourned 우선순위 반영
 */
export function buildMarkerGeoJson(
  markers: MarkerData[]
): MarkerGeoJsonCollection {
  return {
    type: 'FeatureCollection',
    features: markers.map((marker) => ({
      type: 'Feature',
      properties: {
        id: marker.id,
        category: marker.category || 'OTHER',
        respectCount: marker.respectCount,
        isAscended: marker.isAscended,
        burialStyle: marker.burialStyle,
        priority: marker.priority
      },
      geometry: {
        type: 'Point',
        coordinates: [marker.lng, marker.lat]
      }
    }))
  };
}

/**
 * 선택된/호버된 마커를 위한 단일 포인트 GeoJSON
 */
export function buildSingleMarkerGeoJson(
  marker: MarkerData | undefined
): MarkerGeoJsonCollection {
  if (!marker) {
    return { type: 'FeatureCollection', features: [] };
  }

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {
          id: marker.id,
          category: marker.category || 'OTHER',
          respectCount: marker.respectCount,
          isAscended: marker.isAscended,
          burialStyle: marker.burialStyle,
          priority: marker.priority
        },
        geometry: {
          type: 'Point',
          coordinates: [marker.lng, marker.lat]
        }
      }
    ]
  };
}

/**
 * 빈 GeoJSON
 */
export const EMPTY_MARKER_GEOJSON: MarkerGeoJsonCollection = {
  type: 'FeatureCollection',
  features: []
};
