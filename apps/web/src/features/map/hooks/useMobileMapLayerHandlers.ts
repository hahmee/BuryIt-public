'use client';

import { useCallback, useMemo, type RefObject } from 'react';
import type { MapMouseEvent, MapRef } from 'react-map-gl/mapbox';
import type { GeoJSONSource } from 'mapbox-gl';

import type { SelectedLandmark } from '@/features/map/components';
import type { MarkerData } from '@/features/map/hooks/useMarkersInViewport';

/**
 * MobileMapLayout 의 지도 레이어 클릭/호버 핸들러.
 *
 * onClick 처리 우선순위:
 * 1. `buryMode` 이면 빈 영역 클릭 → `onBuryMapClick`, 마커/POI 는 무시
 * 2. 빈 영역 (features 없음) → drawer 접기 (선택 유지)
 * 3. 클러스터 (`properties.cluster`) → expansion zoom + easeTo
 * 4. POI (`feature.layer.id === 'poi-label'`) → landmark 설정 + flyTo
 * 5. 개별 마커 (`properties.id`) → 토글 선택 + flyTo (선택 시)
 *
 * 모바일 전용: 드로어가 화면 70~85% 를 차지하므로 flyTo padding 으로
 * 마커가 위쪽에 보이도록 조정한다.
 */
const POI_LAYER_ID = 'poi-label';

export const MOBILE_INTERACTIVE_LAYER_IDS = [
  'cluster-circle-bg',
  'cluster-circle-text',
  'marker-hit-area',
  'marker-circle-bg',
  'marker-text',
  'hovered-circle-bg',
  'selected-circle-bg',
  'selected-text',
  POI_LAYER_ID
] as const;

export interface UseMobileMapLayerHandlersOptions {
  mapRef: RefObject<MapRef | null>;
  markers: MarkerData[];
  selectedId: string | null;
  buryMode: boolean;
  viewStateZoom: number;
  onBuryMapClick: (event: { lngLat: MapMouseEvent['lngLat'] }) => void;
  onSelectTombstone: (id: string | null) => void;
  onSelectLandmark: (landmark: SelectedLandmark | null) => void;
  onHoverTombstone: (id: string | null) => void;
  onRequestCollapseDrawer: () => void;
}

export interface UseMobileMapLayerHandlersResult {
  handleLayerClick: (e: MapMouseEvent) => void;
  handleLayerMouseEnter: () => void;
  handleLayerMouseLeave: () => void;
  interactiveLayerIds: string[];
}

export function useMobileMapLayerHandlers({
  mapRef,
  markers,
  selectedId,
  buryMode,
  viewStateZoom,
  onBuryMapClick,
  onSelectTombstone,
  onSelectLandmark,
  onHoverTombstone,
  onRequestCollapseDrawer
}: UseMobileMapLayerHandlersOptions): UseMobileMapLayerHandlersResult {
  const handleLayerClick = useCallback(
    (e: MapMouseEvent) => {
      // Bury Mode
      if (buryMode) {
        if (!e.features || e.features.length === 0) {
          onBuryMapClick({ lngLat: e.lngLat });
        }
        return;
      }

      // 일반 모드 - 빈 영역 클릭 시 드로어만 접기 (선택 유지)
      if (!e.features || e.features.length === 0) {
        onRequestCollapseDrawer();
        return;
      }

      const feature = e.features[0];
      const props = feature.properties;

      // 클러스터 클릭
      if (props?.cluster) {
        const clusterId = props.cluster_id;
        const map = mapRef.current?.getMap();
        if (!map) return;

        const source = map.getSource('tombstones') as GeoJSONSource;
        source.getClusterExpansionZoom(clusterId, (err, zoom) => {
          if (err) return;
          const coords = (feature.geometry as GeoJSON.Point).coordinates;
          map.easeTo({
            center: coords as [number, number],
            zoom: zoom ?? 12
          });
        });
        return;
      }

      // POI 클릭
      if (feature.layer?.id === POI_LAYER_ID) {
        const name = props?.name || props?.name_en || 'Unknown Place';
        const coords = (feature.geometry as GeoJSON.Point).coordinates;
        const [lng, lat] = coords as [number, number];

        // 기존 묘비 선택 해제 후 랜드마크 설정
        onSelectTombstone(null);
        onSelectLandmark({
          name,
          city: '',
          lat,
          lng,
          icon: '📍'
        });

        // 드로어 접기 (패널이 잘 보이도록)
        onRequestCollapseDrawer();

        mapRef.current?.flyTo({
          center: [lng, lat],
          zoom: Math.max(viewStateZoom, 14),
          duration: 1000
        });
        return;
      }

      // 개별 마커 클릭
      const id = props?.id;
      if (!id) return;

      if (selectedId === id) {
        onSelectTombstone(null);
        return;
      }

      onSelectTombstone(id);
      // 해당 위치로 이동 (드로어 70~85% 고려해서 위쪽에 표시)
      const marker = markers.find((m) => m.id === id);
      if (marker && mapRef.current) {
        const screenHeight = window.innerHeight;
        mapRef.current.flyTo({
          center: [marker.lng, marker.lat],
          zoom: Math.max(viewStateZoom, 14),
          duration: 600,
          padding: {
            bottom: screenHeight * 0.8,
            top: 60,
            left: 0,
            right: 0
          }
        });
      }
    },
    [
      buryMode,
      onBuryMapClick,
      mapRef,
      selectedId,
      onSelectTombstone,
      onSelectLandmark,
      onRequestCollapseDrawer,
      markers,
      viewStateZoom
    ]
  );

  const handleLayerMouseEnter = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      map.getCanvas().style.cursor = 'pointer';
    }
  }, [mapRef]);

  const handleLayerMouseLeave = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      map.getCanvas().style.cursor = '';
    }
    onHoverTombstone(null);
  }, [mapRef, onHoverTombstone]);

  const interactiveLayerIds = useMemo(
    () => [...MOBILE_INTERACTIVE_LAYER_IDS],
    []
  );

  return {
    handleLayerClick,
    handleLayerMouseEnter,
    handleLayerMouseLeave,
    interactiveLayerIds
  };
}
