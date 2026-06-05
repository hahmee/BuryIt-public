'use client';

import { useMemo } from 'react';
import { useQuery } from '@urql/next';
import { HOT_PLACES_BY_BOUNDS_QUERY } from '@/features/feed/api/queries';

// Nearby Place 데이터 타입
export interface NearbyPlace {
  id: string;
  googlePlaceId: string;
  name: string;
  slug: string;
  city?: string | null;
  country?: string | null;
  latitude: number;
  longitude: number;
  tombstoneCount: number;
  totalRespects: number;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface UseNearbyPlacesOptions {
  coords: Coordinates | null;
  radiusKm?: number; // 검색 반경 (km)
  limit?: number;
}

export interface UseNearbyPlacesResult {
  places: NearbyPlace[];
  fetching: boolean;
  error: Error | undefined;
}

// km를 위도/경도 차이로 변환 (대략적인 값)
// 위도 1도 ≈ 111km, 경도 1도는 위도에 따라 다름
function kmToDegrees(
  km: number,
  lat: number
): { latDelta: number; lngDelta: number } {
  const latDelta = km / 111;
  const lngDelta = km / (111 * Math.cos((lat * Math.PI) / 180));
  return { latDelta, lngDelta };
}

export function useNearbyPlaces({
  coords,
  radiusKm = 5, // 기본 5km 반경
  limit = 5
}: UseNearbyPlacesOptions): UseNearbyPlacesResult {
  // 좌표가 있을 때만 bounds 계산
  const bounds = useMemo(() => {
    if (!coords) return null;

    const { latDelta, lngDelta } = kmToDegrees(radiusKm, coords.lat);

    return {
      northEast: {
        lat: coords.lat + latDelta,
        lng: coords.lng + lngDelta
      },
      southWest: {
        lat: coords.lat - latDelta,
        lng: coords.lng - lngDelta
      }
    };
  }, [coords, radiusKm]);

  const [result] = useQuery<{ hotPlacesByBounds: NearbyPlace[] }>({
    query: HOT_PLACES_BY_BOUNDS_QUERY,
    variables: bounds
      ? {
          bounds,
          limit
        }
      : undefined,
    pause: !bounds // 좌표가 없으면 쿼리 실행 안 함
  });

  return {
    places: result.data?.hotPlacesByBounds ?? [],
    fetching: result.fetching,
    error: result.error
  };
}
