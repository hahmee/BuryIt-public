/**
 * useLocationHandlers Hook
 *
 * 위치 선택 핸들러 로직 담당
 * Single Responsibility: 위치 선택 관련 핸들러만 담당
 */

import { useCallback } from 'react';
import {
  getPlaceDetails,
  getPlaceNameEn,
  reverseGeocode,
  searchNearbyPlaces,
  type PlacePrediction,
  type PlaceResult
} from '@/lib/googlePlaces';

import type { LocationValue } from '../types/locationTypes';
import type { PopularPlace } from '../constants/locationConstants';
import { buildLocationValue } from '../utils/locationUtils';

export interface UseLocationHandlersOptions {
  onChange: (value: LocationValue) => void;
  setNearbyPois: (pois: PlaceResult[]) => void;
  setSelectedPoi: (poi: PlaceResult | null) => void;
  setIsLoadingPois: (loading: boolean) => void;
  setMarkerPosition: (pos: { lat: number; lng: number } | null) => void;
  setViewState: (state: {
    longitude: number;
    latitude: number;
    zoom: number;
  }) => void;
  setIsFocused: (focused: boolean) => void;
  clearSearch: () => void;
  handleGetCurrentLocation: () => void;
}

export interface UseLocationHandlersResult {
  handleSelectSearchResult: (result: PlacePrediction) => Promise<void>;
  handleSelectPopularPlace: (
    loc: PopularPlace & { distance?: number }
  ) => Promise<void>;
  handleGetCurrentLocationWithClose: () => void;
  handleClear: () => void;
}

export function useLocationHandlers({
  onChange,
  setNearbyPois,
  setSelectedPoi,
  setIsLoadingPois,
  setMarkerPosition,
  setViewState,
  setIsFocused,
  clearSearch,
  handleGetCurrentLocation
}: UseLocationHandlersOptions): UseLocationHandlersResult {
  // 검색 결과 선택 핸들러
  const handleSelectSearchResult = useCallback(
    async (result: PlacePrediction) => {
      try {
        const placeDetails = await getPlaceDetails(result.placeId);

        if (placeDetails) {
          const { lat, lng } = placeDetails;

          const [geocodeResult, placeNameEn] = await Promise.all([
            reverseGeocode(lat, lng),
            getPlaceNameEn(result.placeId)
          ]);

          setNearbyPois([]);
          setSelectedPoi({
            placeId: result.placeId,
            name: result.mainText,
            address: result.secondaryText,
            lat,
            lng,
            types: placeDetails.types
          } as PlaceResult);

          onChange(
            buildLocationValue({
              name: geocodeResult?.shortAddress || result.description,
              lat,
              lng,
              country: geocodeResult?.addressComponents.country || undefined,
              state: geocodeResult?.addressComponents.city || undefined,
              city: geocodeResult?.addressComponents.city || undefined,
              district:
                geocodeResult?.addressComponents.neighborhood ||
                geocodeResult?.addressComponents.district ||
                undefined,
              address: geocodeResult?.address,
              googlePlaceId: result.placeId,
              placeName: result.mainText,
              placeNameEn: placeNameEn || undefined,
              placeTypes: placeDetails.types,
              placePrimaryType:
                placeDetails.primaryType || placeDetails.types?.[0]
            })
          );
          setMarkerPosition({ lat, lng });
          setViewState({ longitude: lng, latitude: lat, zoom: 14 });
        }
      } catch {
        // Ignore API errors
      }
      clearSearch();
    },
    [
      onChange,
      setNearbyPois,
      setSelectedPoi,
      setMarkerPosition,
      setViewState,
      clearSearch
    ]
  );

  // 인기 장소 선택 핸들러
  const handleSelectPopularPlace = useCallback(
    async (loc: PopularPlace & { distance?: number }) => {
      setMarkerPosition({ lat: loc.lat, lng: loc.lng });
      setViewState({ longitude: loc.lng, latitude: loc.lat, zoom: 14 });
      setIsFocused(false);
      setIsLoadingPois(true);

      try {
        const pois = await searchNearbyPlaces(loc.lat, loc.lng, {
          radius: 200
        });
        const topPois = pois.slice(0, 5);
        setNearbyPois(topPois);

        let placeNameEn: string | null = null;
        if (topPois.length > 0) {
          setSelectedPoi(topPois[0]);
          placeNameEn = await getPlaceNameEn(topPois[0].placeId);
        }

        onChange(
          buildLocationValue({
            name: `${loc.name}, ${loc.displayCity}`,
            lat: loc.lat,
            lng: loc.lng,
            country: loc.country,
            state: loc.state,
            city: loc.city,
            district: loc.district,
            googlePlaceId: topPois.length > 0 ? topPois[0].placeId : undefined,
            placeName: topPois.length > 0 ? topPois[0].name : undefined,
            placeNameEn: placeNameEn || undefined,
            placeTypes: topPois.length > 0 ? topPois[0].types : undefined,
            placePrimaryType:
              topPois.length > 0
                ? topPois[0].primaryType || topPois[0].types?.[0]
                : undefined
          })
        );
      } catch {
        onChange(
          buildLocationValue({
            name: `${loc.name}, ${loc.displayCity}`,
            lat: loc.lat,
            lng: loc.lng,
            country: loc.country,
            state: loc.state,
            city: loc.city,
            district: loc.district
          })
        );
      } finally {
        setIsLoadingPois(false);
      }
    },
    [
      onChange,
      setMarkerPosition,
      setViewState,
      setIsFocused,
      setIsLoadingPois,
      setNearbyPois,
      setSelectedPoi
    ]
  );

  // 현재 위치 가져오기 (드롭다운 닫기 추가)
  const handleGetCurrentLocationWithClose = useCallback(() => {
    handleGetCurrentLocation();
    setIsFocused(false);
  }, [handleGetCurrentLocation, setIsFocused]);

  // 위치 초기화
  const handleClear = useCallback(() => {
    onChange(undefined as unknown as LocationValue);
    setMarkerPosition(null);
    setSelectedPoi(null);
    setNearbyPois([]);
  }, [onChange, setMarkerPosition, setSelectedPoi, setNearbyPois]);

  return {
    handleSelectSearchResult,
    handleSelectPopularPlace,
    handleGetCurrentLocationWithClose,
    handleClear
  };
}
