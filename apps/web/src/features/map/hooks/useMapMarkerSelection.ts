'use client';

import { useCallback, useMemo, useState, type RefObject } from 'react';
import type { MapRef } from 'react-map-gl/mapbox';
import {
  useMarkersInViewport,
  type MarkerData
} from '@/features/map/hooks/useMarkersInViewport';
import type { Bounds } from '@/features/map/hooks/useMapViewState';
import type { Tombstone } from '@/gql/graphql';

export interface UseMapMarkerSelectionOptions {
  bounds: Bounds | null;
  hashtag: string | null;
  initialMarkers?: MarkerData[];
  apiTombstones: Tombstone[];
  mapRef: RefObject<MapRef | null>;
  isProgrammaticMove: RefObject<boolean>;
  skipBoundsUpdate: RefObject<boolean>;
  hasUserInteracted: RefObject<boolean>;
  initialSelectedId?: string | null;
  /** Tombstone 선택 변경 시 외부 상태(예: selectedPlace) 동기화 */
  onSelectSideEffect?: (id: string | null) => void;
}

export interface UseMapMarkerSelectionResult {
  markers: MarkerData[];
  selectedId: string | null;
  hoveredId: string | null;
  selectedTombstone: Tombstone | undefined;
  selectTombstone: (id: string | null) => void;
  hoverTombstone: (id: string | null) => void;
  handleTombstoneSelect: (id: string | null, flyTo?: boolean) => void;
  handleTombstoneHover: (id: string | null) => void;
}

export function useMapMarkerSelection({
  bounds,
  hashtag,
  initialMarkers,
  apiTombstones,
  mapRef,
  isProgrammaticMove,
  skipBoundsUpdate,
  hasUserInteracted,
  initialSelectedId = null,
  onSelectSideEffect
}: UseMapMarkerSelectionOptions): UseMapMarkerSelectionResult {
  const { markers } = useMarkersInViewport({
    bounds,
    hashtag,
    limitPerCategory: 30,
    debounceMs: 300,
    initialData: initialMarkers
  });

  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const selectTombstone = useCallback(
    (id: string | null) => setSelectedId(id),
    []
  );
  const hoverTombstone = useCallback(
    (id: string | null) => setHoveredId(id),
    []
  );

  const selectedTombstone = useMemo<Tombstone | undefined>(() => {
    if (!selectedId) return undefined;

    const fromList = apiTombstones.find((t) => t.id === selectedId);
    if (fromList) return fromList;

    const fromMarker = markers.find((m) => m.id === selectedId);
    if (!fromMarker) return undefined;

    return {
      id: fromMarker.id,
      title: fromMarker.title ?? '',
      story: fromMarker.story ?? '',
      anonymousName: fromMarker.anonymousName ?? 'Anonymous',
      respectCount: fromMarker.respectCount,
      category: fromMarker.category,
      hashtags: fromMarker.hashtags ?? [],
      createdAt: fromMarker.createdAt,
      isAscended: fromMarker.isAscended,
      burialStyle: fromMarker.burialStyle,
      location: {
        name: fromMarker.locationName ?? '',
        lat: fromMarker.lat,
        lng: fromMarker.lng
      }
    } as Tombstone;
  }, [selectedId, apiTombstones, markers]);

  const handleTombstoneSelect = useCallback(
    (id: string | null, flyTo: boolean = false) => {
      if (id) {
        hasUserInteracted.current = true;
      }
      selectTombstone(id);

      onSelectSideEffect?.(id);

      if (id && flyTo && mapRef.current) {
        const tombstone = apiTombstones.find((t) => t.id === id);
        const lat = tombstone?.location?.lat;
        const lng = tombstone?.location?.lng;

        if (lat && lng) {
          isProgrammaticMove.current = true;
          skipBoundsUpdate.current = true;
          mapRef.current.flyTo({
            center: [lng, lat],
            zoom: 15,
            duration: 1000
          });
        }
      }
    },
    [
      selectTombstone,
      apiTombstones,
      hasUserInteracted,
      isProgrammaticMove,
      skipBoundsUpdate,
      mapRef,
      onSelectSideEffect
    ]
  );

  const handleTombstoneHover = useCallback(
    (id: string | null) => {
      hoverTombstone(id);
    },
    [hoverTombstone]
  );

  return {
    markers,
    selectedId,
    hoveredId,
    selectedTombstone,
    selectTombstone,
    hoverTombstone,
    handleTombstoneSelect,
    handleTombstoneHover
  };
}
