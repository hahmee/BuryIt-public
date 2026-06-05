'use client';

/**
 * useMapLocation Hook
 *
 * 사용자 위치 및 주변 장소 관리
 * - locationStore에서 전역 위치 가져오기
 * - 주변 인기 장소 검색 (우리 DB 기반)
 * - 5km 내 → 같은 나라 인기 → 전체 인기 fallback
 */

import { type PlaceResult } from '@/lib/googlePlaces';
import { useEffect } from 'react';
import { useQuery } from '@urql/next';
import { NEARBY_POPULAR_PLACES_QUERY } from '@/features/feed/api/queries';
import { useLocationStore, type UserLocation } from '@/stores';
import type { Place } from '@/gql/graphql';

// ============================================
// 타입 정의
// ============================================

export type { UserLocation };

export type NearbyPlaceSource = 'nearby' | 'country' | 'global';

export interface UseMapLocationOptions {
  /** 자동으로 현재 위치 가져오기 */
  autoDetect?: boolean;
  /** 주변 장소 최대 개수 */
  nearbyLimit?: number;
}

export interface UseMapLocationResult {
  /** 사용자 현재 위치 */
  userLocation: UserLocation | null;
  /** 주변 장소 목록 */
  nearbyPlaces: PlaceResult[];
  /** 장소 데이터 소스 (nearby/country/global) */
  nearbyPlaceSource: NearbyPlaceSource | null;
  /** 주변 장소 로딩 중 */
  isLoadingNearby: boolean;
  /** 위치 권한 거부됨 */
  isLocationDenied: boolean;
  /** 현재 위치 새로고침 */
  refreshLocation: () => void;
  /** 위치 수동 설정 */
  setUserLocation: (location: UserLocation | null) => void;
}

// ============================================
// 훅 구현
// ============================================

export function useMapLocation({
  autoDetect = true,
  nearbyLimit = 5
}: UseMapLocationOptions = {}): UseMapLocationResult {
  // Location Store (전역 상태)
  const {
    userLocation,
    isDenied: isLocationDenied,
    fetchLocation,
    setLocation,
    checkPermission
  } = useLocationStore();

  // GraphQL 쿼리로 근처 인기 장소 가져오기
  const [{ data, fetching: isLoadingNearby }] = useQuery({
    query: NEARBY_POPULAR_PLACES_QUERY,
    variables: {
      lat: userLocation?.lat ?? 0,
      lng: userLocation?.lng ?? 0,
      country: userLocation?.country,
      limit: nearbyLimit
    },
    pause: !userLocation // 위치 없으면 쿼리 안함
  });

  // API 응답을 PlaceResult 형식으로 변환
  const nearbyPlaces: PlaceResult[] = (
    data?.nearbyPopularPlaces?.places ?? []
  ).map((place: Place) => ({
    placeId: place.googlePlaceId || place.id,
    name: place.name,
    address: `${place.city || ''}, ${place.country || ''}`.replace(
      /^, |, $/g,
      ''
    ),
    lat: place.latitude,
    lng: place.longitude,
    primaryType: place.primaryType,
    types: place.primaryType ? [place.primaryType] : [],
    // 추가 정보 (UI에서 활용)
    tombstoneCount: place.tombstoneCount,
    totalRespects: place.totalRespects,
    slug: place.slug
  }));

  const nearbyPlaceSource: NearbyPlaceSource | null =
    data?.nearbyPopularPlaces?.source ?? null;

  // 초기 위치 자동 감지
  useEffect(() => {
    if (autoDetect) {
      checkPermission();
    }
  }, [autoDetect, checkPermission]);

  return {
    userLocation,
    nearbyPlaces,
    nearbyPlaceSource,
    isLoadingNearby,
    isLocationDenied,
    refreshLocation: fetchLocation,
    setUserLocation: setLocation
  };
}
