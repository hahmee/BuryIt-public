'use client';

/**
 * useBuryPin Hook
 *
 * 지도에서 핀 드롭 및 매장 위치 선택 로직 관리
 * - 클릭 위치 역지오코딩
 * - 주변 POI 검색
 * - POI/지역 선택
 * - 매장 페이지로 이동
 */

import { MAPBOX_TOKEN } from '@/features/map/constants';
import { searchNearbyPlaces, type PlaceResult } from '@/lib/googlePlaces';
import { useCallback, useState } from 'react';

// ============================================
// 타입 정의
// ============================================

export interface DroppedPin {
  lat: number;
  lng: number;
  locationName: string;
  isLoading: boolean;
  nearbyPois: PlaceResult[];
  selectedPoi: PlaceResult | null;
  areaInfo?: {
    neighborhood?: string;
    city?: string;
    country?: string;
    countryCode?: string;
    fullAddress?: string;
  };
  selectedArea: boolean;
  zoomLevel?: number;
}

export interface UseBuryPinOptions {
  /** 현재 줌 레벨 */
  currentZoom: number;
  /** 선택된 묘비가 있는지 (있으면 핀 드롭 비활성화) */
  hasSelectedTombstone?: boolean;
}

export interface UseBuryPinResult {
  /** 드롭된 핀 정보 */
  droppedPin: DroppedPin | null;
  /** 매장 페이지로 이동 중인지 */
  isNavigating: boolean;
  /** 지도 클릭 핸들러 */
  handleMapClick: (e: {
    lngLat: { lat: number; lng: number };
  }) => Promise<void>;
  /** POI 선택 핸들러 */
  handleSelectPoi: (poi: PlaceResult | null) => void;
  /** 지역만 선택 핸들러 */
  handleSelectAreaOnly: () => void;
  /** 매장하기 버튼 클릭 핸들러 */
  handleBuryHereClick: () => void;
  /** 핀 닫기/초기화 */
  clearPin: () => void;
}

// ============================================
// 유틸리티 함수
// ============================================

/**
 * Mapbox Reverse Geocoding
 */
async function reverseGeocode(
  lat: number,
  lng: number
): Promise<{
  neighborhood?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  fullAddress?: string;
}> {
  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&types=neighborhood,locality,place,region,country&language=en`
    );
    const data = await response.json();

    if (!data.features || data.features.length === 0) {
      return {};
    }

    const result: {
      neighborhood?: string;
      city?: string;
      country?: string;
      countryCode?: string;
      fullAddress?: string;
    } = {};

    // 첫 번째 결과의 전체 주소
    result.fullAddress = data.features[0]?.place_name;

    // 각 타입별로 추출
    for (const feature of data.features) {
      const placeType = feature.place_type?.[0];
      if (placeType === 'neighborhood' || placeType === 'locality') {
        result.neighborhood = feature.text;
      } else if (placeType === 'place') {
        result.city = feature.text;
      } else if (placeType === 'country') {
        result.country = feature.text;
        result.countryCode = feature.properties?.short_code?.toUpperCase();
      }
    }

    // context에서도 추출 (더 정확한 정보)
    const context = data.features[0]?.context || [];
    for (const ctx of context) {
      if (ctx.id?.startsWith('place.')) {
        result.city = ctx.text;
      } else if (ctx.id?.startsWith('country.')) {
        result.country = ctx.text;
        result.countryCode = ctx.short_code?.toUpperCase();
      } else if (
        ctx.id?.startsWith('neighborhood.') ||
        ctx.id?.startsWith('locality.')
      ) {
        result.neighborhood = ctx.text;
      }
    }

    return result;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return {};
  }
}

// ============================================
// 훅 구현
// ============================================

export function useBuryPin({
  currentZoom,
  hasSelectedTombstone = false
}: UseBuryPinOptions): UseBuryPinResult {
  const [droppedPin, setDroppedPin] = useState<DroppedPin | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  // 지도 클릭 핸들러 - Zoom level에 따라 다른 동작
  // Zoom 1-5: 국가만 / Zoom 6-10: 도시/지역만 / Zoom 11+: POI + 지역
  const handleMapClick = useCallback(
    async (e: { lngLat: { lat: number; lng: number } }) => {
      // 이미 선택된 묘비가 있으면 무시
      if (hasSelectedTombstone) return;

      const { lat, lng } = e.lngLat;

      // 로딩 상태로 핀 드롭
      setDroppedPin({
        lat,
        lng,
        locationName: 'Finding location...',
        isLoading: true,
        nearbyPois: [],
        selectedPoi: null,
        areaInfo: undefined,
        selectedArea: false,
        zoomLevel: currentZoom
      });

      try {
        // Zoom level에 따라 POI 검색 여부 결정
        const shouldSearchPoi = currentZoom >= 11;

        // POI 검색 (zoom 11 이상일 때만) + Reverse Geocoding
        const [pois, areaInfo] = await Promise.all([
          shouldSearchPoi
            ? searchNearbyPlaces(lat, lng, { radius: 200 })
            : Promise.resolve([]),
          reverseGeocode(lat, lng)
        ]);

        // 상위 5개만 표시
        const topPois = pois.slice(0, 5);

        // Zoom level에 따른 지역명 생성
        let locationName: string;
        if (currentZoom < 6) {
          // 세계 뷰: 국가만
          locationName =
            areaInfo.country || `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
        } else if (currentZoom < 11) {
          // 국가/지역 뷰: 도시, 국가
          locationName =
            [areaInfo.city, areaInfo.country].filter(Boolean).join(', ') ||
            `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
        } else {
          // 도시 뷰: 동네, 도시
          locationName =
            [areaInfo.neighborhood, areaInfo.city, areaInfo.country]
              .filter(Boolean)
              .slice(0, 2)
              .join(', ') || `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
        }

        setDroppedPin({
          lat,
          lng,
          locationName,
          isLoading: false,
          nearbyPois: topPois,
          selectedPoi: topPois.length > 0 ? topPois[0] : null,
          areaInfo,
          selectedArea: topPois.length === 0, // POI 없으면 지역 자동 선택
          zoomLevel: currentZoom
        });
      } catch (error) {
        console.error('Nearby search error:', error);
        setDroppedPin({
          lat,
          lng,
          locationName: `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`,
          isLoading: false,
          nearbyPois: [],
          selectedPoi: null,
          areaInfo: undefined,
          selectedArea: true,
          zoomLevel: currentZoom
        });
      }
    },
    [currentZoom, hasSelectedTombstone]
  );

  // POI 선택 핸들러
  const handleSelectPoi = useCallback(
    (poi: PlaceResult | null) => {
      if (!droppedPin) return;
      setDroppedPin({
        ...droppedPin,
        selectedPoi: poi,
        selectedArea: false // POI 선택 시 지역 선택 해제
      });
    },
    [droppedPin]
  );

  // 지역만 선택 핸들러 (POI 없이)
  const handleSelectAreaOnly = useCallback(() => {
    if (!droppedPin) return;
    setDroppedPin({
      ...droppedPin,
      selectedPoi: null,
      selectedArea: true
    });
  }, [droppedPin]);

  // Bury Here 클릭 핸들러 - /bury 페이지로 이동
  const handleBuryHereClick = useCallback(() => {
    if (!droppedPin || isNavigating) return;

    setIsNavigating(true);

    const params = new URLSearchParams({
      lat: droppedPin.lat.toFixed(6),
      lng: droppedPin.lng.toFixed(6),
      location: droppedPin.locationName
    });

    // 선택된 POI가 있으면 Place 정보 추가
    if (droppedPin.selectedPoi && !droppedPin.selectedArea) {
      params.set('placeId', droppedPin.selectedPoi.placeId);
      params.set('placeName', droppedPin.selectedPoi.name);
      params.set('placeType', 'poi');
    } else if (droppedPin.areaInfo) {
      // 지역만 선택한 경우
      params.set('placeType', 'area');
      if (droppedPin.areaInfo.city) {
        params.set('placeName', droppedPin.areaInfo.city);
      }
      if (droppedPin.areaInfo.country) {
        params.set('country', droppedPin.areaInfo.country);
      }
      if (droppedPin.areaInfo.countryCode) {
        params.set('countryCode', droppedPin.areaInfo.countryCode);
      }
    }

    window.location.href = `/bury?${params.toString()}`;
  }, [droppedPin, isNavigating]);

  // 핀 초기화
  const clearPin = useCallback(() => {
    setDroppedPin(null);
    setIsNavigating(false);
  }, []);

  return {
    droppedPin,
    isNavigating,
    handleMapClick,
    handleSelectPoi,
    handleSelectAreaOnly,
    handleBuryHereClick,
    clearPin
  };
}
