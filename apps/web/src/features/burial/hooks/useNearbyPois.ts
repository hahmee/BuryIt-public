/**
 * useNearbyPois Hook
 *
 * 주변 POI 관리 로직 담당
 * Single Responsibility: POI 상태와 로직만 담당
 */

import { useState, useCallback } from 'react';
import {
  searchNearbyPlaces,
  getPlaceNameEn,
  reverseGeocode,
  type PlaceResult
} from '@/lib/googlePlaces';
import { buildLocationValue } from '../utils/locationUtils';
import type { LocationValue } from '../types/locationTypes';

export interface UseNearbyPoisOptions {
  value?: LocationValue;
  onChange: (location: LocationValue) => void;
}

export interface UseNearbyPoisResult {
  nearbyPois: PlaceResult[];
  setNearbyPois: (pois: PlaceResult[]) => void;
  selectedPoi: PlaceResult | null;
  setSelectedPoi: (poi: PlaceResult | null) => void;
  isLoadingPois: boolean;
  setIsLoadingPois: (loading: boolean) => void;
  handleSelectPoi: (poi: PlaceResult | null) => Promise<void>;
  fetchNearbyPois: (lat: number, lng: number) => Promise<PlaceResult[]>;
}

export function useNearbyPois({
  value,
  onChange
}: UseNearbyPoisOptions): UseNearbyPoisResult {
  const [nearbyPois, setNearbyPois] = useState<PlaceResult[]>([]);
  const [selectedPoi, setSelectedPoi] = useState<PlaceResult | null>(null);
  const [isLoadingPois, setIsLoadingPois] = useState(false);

  // POI 선택 핸들러
  const handleSelectPoi = useCallback(
    async (poi: PlaceResult | null) => {
      setSelectedPoi(poi);
      if (value) {
        if (poi) {
          // 병렬로 역지오코딩과 영어 이름 가져오기
          const [geocodeResult, placeNameEn] = await Promise.all([
            reverseGeocode(poi.lat, poi.lng),
            getPlaceNameEn(poi.placeId)
          ]);
          // 기존 value를 유지하면서 POI 정보 업데이트
          onChange(
            buildLocationValue({
              ...value,
              name: poi.name,
              lat: poi.lat,
              lng: poi.lng,
              googlePlaceId: poi.placeId,
              placeName: poi.name,
              placeNameEn: placeNameEn || undefined,
              placeTypes: poi.types || [],
              placePrimaryType: poi.primaryType || poi.types?.[0],
              address: geocodeResult?.address || poi.address,
              country:
                geocodeResult?.addressComponents?.country || value.country,
              city: geocodeResult?.addressComponents?.city || value.city,
              district:
                geocodeResult?.addressComponents?.district || value.district
            })
          );
        } else {
          // POI 선택 해제 - 위치 정보와 googlePlaceId는 유지하고 POI 상세 정보만 제거
          onChange(
            buildLocationValue({
              name: value.name,
              lat: value.lat,
              lng: value.lng,
              continent: value.continent,
              country: value.country,
              state: value.state,
              city: value.city,
              district: value.district,
              postcode: value.postcode,
              address: value.address,
              googlePlaceId: value.googlePlaceId,
              placeName: value.placeName,
              placeNameEn: value.placeNameEn
            })
          );
        }
      }
    },
    [value, onChange]
  );

  // 주변 POI 검색
  const fetchNearbyPois = useCallback(
    async (lat: number, lng: number): Promise<PlaceResult[]> => {
      setIsLoadingPois(true);
      try {
        const pois = await searchNearbyPlaces(lat, lng, { radius: 200 });
        const topPois = pois.slice(0, 5);
        setNearbyPois(topPois);

        // 가장 가까운 POI 자동 선택
        if (topPois.length > 0) {
          setSelectedPoi(topPois[0]);
        }

        return topPois;
      } catch {
        setNearbyPois([]);
        return [];
      } finally {
        setIsLoadingPois(false);
      }
    },
    []
  );

  return {
    nearbyPois,
    setNearbyPois,
    selectedPoi,
    setSelectedPoi,
    isLoadingPois,
    setIsLoadingPois,
    handleSelectPoi,
    fetchNearbyPois
  };
}
