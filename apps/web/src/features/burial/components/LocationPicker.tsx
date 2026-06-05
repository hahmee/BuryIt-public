/**
 * LocationPicker Component
 *
 * 위치 선택 컴포넌트 (Orchestrator)
 * Single Responsibility: 하위 컴포넌트와 훅을 조합하여 위치 선택 기능 제공
 */

'use client';

import type { PlaceResult } from '@/lib/googlePlaces';
import { useLocationStore } from '@/stores';
import { useEffect, useMemo, useRef } from 'react';
import type { MapRef } from 'react-map-gl/mapbox';

// Types
import type {
  LocationPickerProps,
  LocationValue
} from '../types/locationTypes';

// Constants
import { POPULAR_PLACES } from '../constants/locationConstants';

// Utils
import { getDistanceKm } from '../utils/locationUtils';

// Hooks
import { useLocationHandlers } from '../hooks/useLocationHandlers';
import { useLocationSearch } from '../hooks/useLocationSearch';
import { useMapInteraction } from '../hooks/useMapInteraction';
import { useNearbyPois } from '../hooks/useNearbyPois';

// UI Components
import {
  LocationMap,
  LocationSearchOverlay,
  NearbyPoiSelector,
  SelectedLocationCard
} from './location-picker';

// Re-export for backward compatibility
export type { LocationValue };

export function LocationPicker({
  value,
  onChange,
  error
}: LocationPickerProps) {
  // 부모에서
  const mapRef = useRef<MapRef>(null);

  // Location Store (전역 위치 상태)
  const { userLocation: storedLocation, checkPermission } = useLocationStore();

  // 로컬 userLocation (store에서 가져오기)
  const userLocation = useMemo(
    () =>
      storedLocation
        ? { lat: storedLocation.lat, lng: storedLocation.lng }
        : null,
    [storedLocation]
  );

  // Hooks
  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    isFocused,
    setIsFocused,
    clearSearch
  } = useLocationSearch({ userLocation });

  const {
    nearbyPois,
    setNearbyPois,
    selectedPoi,
    setSelectedPoi,
    isLoadingPois: isLoadingNearbyPois,
    setIsLoadingPois,
    handleSelectPoi
  } = useNearbyPois({ value, onChange });

  const {
    markerPosition,
    setMarkerPosition,
    viewState,
    setViewState,
    isLoadingCurrentLocation,
    isLoadingPois: isLoadingMapPois,
    handleGetCurrentLocation,
    handleMapClick,
    handleMarkerDrag
  } = useMapInteraction({
    value,
    onChange,
    onPoisFetched: setNearbyPois,
    onPoiSelected: setSelectedPoi
  });

  // Handler Hook
  const {
    handleSelectSearchResult,
    handleSelectPopularPlace,
    handleGetCurrentLocationWithClose,
    handleClear
  } = useLocationHandlers({
    onChange,
    setNearbyPois,
    setSelectedPoi,
    setIsLoadingPois,
    setMarkerPosition,
    setViewState,
    setIsFocused,
    clearSearch,
    handleGetCurrentLocation
  });

  // 로딩 상태 통합
  const isLoadingPois = isLoadingNearbyPois || isLoadingMapPois;

  // Auto-detect user location on mount
  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  // value 변경 시 마커와 뷰 업데이트
  useEffect(() => {
    if (value) {
      setMarkerPosition({ lat: value.lat, lng: value.lng });
      setViewState({
        longitude: value.lng,
        latitude: value.lat,
        zoom: 12
      });
      // Map 페이지에서 넘어온 경우 selectedPoi 초기화
      if (value.googlePlaceId && value.placeName) {
        setSelectedPoi({
          placeId: value.googlePlaceId,
          name: value.placeName,
          address: '',
          lat: value.lat,
          lng: value.lng
        });
        setNearbyPois([]);
      }
    }
  }, [value, setMarkerPosition, setViewState, setSelectedPoi, setNearbyPois]);

  // Store의 위치가 업데이트되면 지도 뷰 업데이트
  useEffect(() => {
    if (storedLocation && !value) {
      setViewState({
        longitude: storedLocation.lng,
        latitude: storedLocation.lat,
        zoom: 10
      });
    }
  }, [storedLocation, value, setViewState]);

  // 내 근처 인기 장소 계산
  const nearbyPlaces = useMemo(() => {
    if (!userLocation) return [];
    return POPULAR_PLACES.map((place) => ({
      ...place,
      distance: getDistanceKm(
        userLocation.lat,
        userLocation.lng,
        place.lat,
        place.lng
      )
    }))
      .filter((place) => place.distance < 50)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3);
  }, [userLocation]);

  return (
    <div className='space-y-3'>
      {error && <p className='text-sm text-red-400'>{error}</p>}

      {/* Map with search overlay */}
      <div className='relative'>
        <LocationMap
          ref={mapRef}
          viewState={viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          onClick={handleMapClick}
          markerPosition={markerPosition}
          onMarkerDrag={handleMarkerDrag}
        />

        <LocationSearchOverlay
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchResults={searchResults}
          isSearching={isSearching}
          isFocused={isFocused}
          onFocusChange={setIsFocused}
          nearbyPlaces={nearbyPlaces}
          userLocation={userLocation}
          isLoadingCurrentLocation={isLoadingCurrentLocation}
          onGetCurrentLocation={handleGetCurrentLocationWithClose}
          onSelectSearchResult={handleSelectSearchResult}
          onSelectPopularPlace={handleSelectPopularPlace}
        />
      </div>

      {/* POI Selection Chips */}
      {markerPosition && (
        <NearbyPoiSelector
          pois={nearbyPois as PlaceResult[]}
          selectedPoi={selectedPoi as PlaceResult | null}
          isLoading={isLoadingPois}
          onSelect={handleSelectPoi as (poi: PlaceResult | null) => void}
        />
      )}

      {/* Selected location */}
      {value && <SelectedLocationCard value={value} onClear={handleClear} />}
    </div>
  );
}
