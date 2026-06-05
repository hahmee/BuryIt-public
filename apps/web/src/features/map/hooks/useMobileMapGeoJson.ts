'use client';

import { useMemo } from 'react';
import type { MarkerData } from '@/features/map/hooks/useMarkersInViewport';
import {
  buildMarkerGeoJson,
  buildSingleMarkerGeoJson
} from '@/features/map/utils/geojson';
import type { MarkerGeoJsonCollection } from '@/features/map/utils/geojson';

/**
 * MobileMapLayout 의 마커 GeoJSON useMemo 묶음.
 *
 * - 전체 markers GeoJSON (클러스터 소스)
 * - selectedId 한 건 GeoJSON (선택 강조 소스)
 * - hoveredId 한 건 GeoJSON (호버 강조 소스)
 *
 * cluster=true Source 는 매 렌더 재생성되면 인덱스가 다시 만들어져 깜빡임이
 * 생기므로(useMemo 의존성 정확히 유지), 단일 hook 으로 격리한다.
 * 자세한 함정: docs/map.md §8 참고.
 */
export interface UseMobileMapGeoJsonOptions {
  markers: MarkerData[];
  selectedId: string | null;
  hoveredId: string | null;
}

export interface UseMobileMapGeoJsonResult {
  markersGeoJson: MarkerGeoJsonCollection;
  selectedMarkerGeoJson: MarkerGeoJsonCollection;
  hoveredMarkerGeoJson: MarkerGeoJsonCollection;
}

export function useMobileMapGeoJson({
  markers,
  selectedId,
  hoveredId
}: UseMobileMapGeoJsonOptions): UseMobileMapGeoJsonResult {
  const markersGeoJson = useMemo(() => buildMarkerGeoJson(markers), [markers]);

  const selectedMarkerGeoJson = useMemo(() => {
    const marker = markers.find((m) => m.id === selectedId);
    return buildSingleMarkerGeoJson(marker);
  }, [markers, selectedId]);

  const hoveredMarkerGeoJson = useMemo(() => {
    const marker = markers.find((m) => m.id === hoveredId);
    return buildSingleMarkerGeoJson(marker);
  }, [markers, hoveredId]);

  return {
    markersGeoJson,
    selectedMarkerGeoJson,
    hoveredMarkerGeoJson
  };
}
