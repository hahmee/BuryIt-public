/**
 * useMapInteraction Hook
 *
 * 지도 인터랙션 로직 담당
 * Single Responsibility: 지도 클릭, 마커 드래그, 현재 위치 로직
 */

import { useState, useCallback } from 'react';
import {
  reverseGeocode,
  searchNearbyPlaces,
  getPlaceNameEn,
  type PlaceResult
} from '@/lib/googlePlaces';
import { buildLocationValue } from '../utils/locationUtils';
import type { LocationValue } from '../types/locationTypes';
import { MAPBOX_TOKEN } from '../constants/locationConstants';

interface MapboxGeocodingResponse {
  features?: Array<{
    context?: Array<{
      id?: string;
      text_ko?: string;
      text?: string;
      short_code?: string;
    }>;
    place_name?: string;
    place_name_ko?: string;
    place_type?: string[];
    text_ko?: string;
    text?: string;
    properties?: { short_code?: string };
  }>;
}

// Country code to continent code mapping (간소화된 버전)
const COUNTRY_TO_CONTINENT: Record<string, string> = {
  KR: 'AS',
  JP: 'AS',
  CN: 'AS',
  US: 'NA',
  CA: 'NA',
  GB: 'EU',
  DE: 'EU',
  FR: 'EU',
  AU: 'OC',
  BR: 'SA',
  ZA: 'AF'
};

function extractLocationFromMapbox(data: MapboxGeocodingResponse) {
  const features = data.features || [];
  const result: {
    continent?: string;
    country?: string;
    state?: string;
    city?: string;
    district?: string;
    postcode?: string;
    address?: string;
  } = {};

  const firstFeature = features[0];
  if (!firstFeature) return result;

  const context = firstFeature.context || [];

  for (const ctx of context) {
    const id = ctx.id || '';
    const text = ctx.text_ko || ctx.text;

    if (id.startsWith('country.')) {
      result.country = ctx.short_code?.toUpperCase();
    } else if (id.startsWith('region.')) {
      result.state = text;
    } else if (id.startsWith('place.')) {
      if (!result.state) result.state = text;
      result.city = text;
    } else if (id.startsWith('locality.')) {
      result.district = text;
    } else if (id.startsWith('neighborhood.')) {
      if (!result.district) result.district = text;
    } else if (id.startsWith('postcode.')) {
      result.postcode = text;
    }
  }

  for (const feature of features) {
    const placeTypes = feature.place_type || [];
    const text = feature.text_ko || feature.text;

    if (placeTypes.includes('country')) {
      result.country = feature.properties?.short_code?.toUpperCase();
    }
    if (placeTypes.includes('region')) {
      result.state = text;
    }
    if (placeTypes.includes('place')) {
      result.city = text;
      if (!result.state && placeTypes.includes('region')) {
        result.state = text;
      }
    }
    if (placeTypes.includes('address')) {
      result.address = feature.place_name_ko || feature.place_name || text;
    }
  }

  if (result.country) {
    result.continent = COUNTRY_TO_CONTINENT[result.country];
  }

  return result;
}

export interface UseMapInteractionOptions {
  value?: LocationValue;
  onChange: (location: LocationValue) => void;
  onPoisFetched: (pois: PlaceResult[]) => void;
  onPoiSelected: (poi: PlaceResult | null) => void;
}

export interface UseMapInteractionResult {
  markerPosition: { lat: number; lng: number } | null;
  setMarkerPosition: (pos: { lat: number; lng: number } | null) => void;
  viewState: { longitude: number; latitude: number; zoom: number };
  setViewState: (state: {
    longitude: number;
    latitude: number;
    zoom: number;
  }) => void;
  isLoadingCurrentLocation: boolean;
  isLoadingPois: boolean;
  handleGetCurrentLocation: () => void;
  handleMapClick: (event: {
    lngLat: { lng: number; lat: number };
  }) => Promise<void>;
  handleMarkerDrag: (event: {
    lngLat: { lng: number; lat: number };
  }) => Promise<void>;
}

export function useMapInteraction({
  value,
  onChange,
  onPoisFetched,
  onPoiSelected
}: UseMapInteractionOptions): UseMapInteractionResult {
  const [markerPosition, setMarkerPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(value ? { lat: value.lat, lng: value.lng } : null);
  const [viewState, setViewState] = useState({
    longitude: value?.lng || 126.978,
    latitude: value?.lat || 37.5665,
    zoom: value ? 12 : 2
  });
  const [isLoadingCurrentLocation, setIsLoadingCurrentLocation] =
    useState(false);
  const [isLoadingPois, setIsLoadingPois] = useState(false);

  // 공통 로직: 좌표로 위치 정보 가져오기
  const fetchLocationData = useCallback(
    async (lat: number, lng: number) => {
      // 병렬로 역지오코딩과 Nearby Search 실행
      const [geocodeResult, pois] = await Promise.all([
        reverseGeocode(lat, lng),
        searchNearbyPlaces(lat, lng, { radius: 200 })
      ]);

      const topPois = pois.slice(0, 5);
      onPoisFetched(topPois);

      // 가장 가까운 POI 자동 선택 및 영어 이름 가져오기
      let placeNameEn: string | null = null;
      if (topPois.length > 0) {
        onPoiSelected(topPois[0]);
        placeNameEn = await getPlaceNameEn(topPois[0].placeId);
      }

      if (geocodeResult) {
        return buildLocationValue({
          name: geocodeResult.shortAddress || geocodeResult.address,
          lat,
          lng,
          country: geocodeResult.addressComponents.country || undefined,
          state: geocodeResult.addressComponents.city || undefined,
          city: geocodeResult.addressComponents.city || undefined,
          district:
            geocodeResult.addressComponents.neighborhood ||
            geocodeResult.addressComponents.district ||
            undefined,
          address: geocodeResult.address,
          googlePlaceId: topPois.length > 0 ? topPois[0].placeId : undefined,
          placeName: topPois.length > 0 ? topPois[0].name : undefined,
          placeNameEn: placeNameEn || undefined,
          placeTypes: topPois.length > 0 ? topPois[0].types : undefined,
          placePrimaryType:
            topPois.length > 0
              ? topPois[0].primaryType || topPois[0].types?.[0]
              : undefined
        });
      }

      // Fallback: Mapbox geocoding
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&types=locality,place,region,country&language=ko,en`
      );
      const data = await response.json();
      const placeName = data.features?.[0]?.place_name || 'Custom Location';
      const extracted = extractLocationFromMapbox(data);

      return buildLocationValue({
        name: placeName,
        lat,
        lng,
        ...extracted,
        googlePlaceId: topPois.length > 0 ? topPois[0].placeId : undefined,
        placeName: topPois.length > 0 ? topPois[0].name : undefined,
        placeNameEn: placeNameEn || undefined,
        placeTypes: topPois.length > 0 ? topPois[0].types : undefined,
        placePrimaryType:
          topPois.length > 0
            ? topPois[0].primaryType || topPois[0].types?.[0]
            : undefined
      });
    },
    [onPoisFetched, onPoiSelected]
  );

  // 현재 위치 가져오기
  const handleGetCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) return;

    setIsLoadingCurrentLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          setIsLoadingPois(true);
          const locationValue = await fetchLocationData(latitude, longitude);
          onChange(locationValue);
          setMarkerPosition({ lat: latitude, lng: longitude });
          setViewState({ longitude, latitude, zoom: 12 });
        } catch {
          onChange(
            buildLocationValue({
              name: 'Current Location',
              lat: latitude,
              lng: longitude
            })
          );
          setMarkerPosition({ lat: latitude, lng: longitude });
        } finally {
          setIsLoadingCurrentLocation(false);
          setIsLoadingPois(false);
        }
      },
      () => setIsLoadingCurrentLocation(false),
      { enableHighAccuracy: true }
    );
  }, [fetchLocationData, onChange]);

  // 지도 클릭 핸들러
  const handleMapClick = useCallback(
    async (event: { lngLat: { lng: number; lat: number } }) => {
      const { lng, lat } = event.lngLat;
      setMarkerPosition({ lat, lng });
      setIsLoadingPois(true);
      onPoisFetched([]);
      onPoiSelected(null);

      try {
        const locationValue = await fetchLocationData(lat, lng);
        onChange(locationValue);
      } catch {
        onChange(
          buildLocationValue({
            name: 'Custom Location',
            lat,
            lng
          })
        );
      } finally {
        setIsLoadingPois(false);
      }
    },
    [fetchLocationData, onChange, onPoisFetched, onPoiSelected]
  );

  // 마커 드래그 핸들러
  const handleMarkerDrag = useCallback(
    async (event: { lngLat: { lng: number; lat: number } }) => {
      const { lng, lat } = event.lngLat;
      setMarkerPosition({ lat, lng });
      setIsLoadingPois(true);
      onPoisFetched([]);
      onPoiSelected(null);

      try {
        const locationValue = await fetchLocationData(lat, lng);
        onChange(locationValue);
      } catch {
        onChange(
          buildLocationValue({
            name: 'Custom Location',
            lat,
            lng
          })
        );
      } finally {
        setIsLoadingPois(false);
      }
    },
    [fetchLocationData, onChange, onPoisFetched, onPoiSelected]
  );

  return {
    markerPosition,
    setMarkerPosition,
    viewState,
    setViewState,
    isLoadingCurrentLocation,
    isLoadingPois,
    handleGetCurrentLocation,
    handleMapClick,
    handleMarkerDrag
  };
}
