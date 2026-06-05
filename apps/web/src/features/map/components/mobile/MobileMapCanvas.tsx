'use client';

/**
 * MobileMapCanvas
 *
 * 모바일 지도 본체 — react-map-gl `Map` + 묘비/호버/선택 GeoJSON Source +
 * 랜드마크/Bury 핀/사용자 위치 마커.
 *
 * 책임 분담:
 * - 클러스터링은 Mapbox GL `Source` 옵션에 위임 (docs/map.md §2)
 * - GeoJSON 참조는 `useMobileMapGeoJson` 에서 안정성 보장 (깜빡임 방지)
 * - 클릭/호버/interactiveLayerIds 는 `useMobileMapLayerHandlers` 가 주입
 * - 부모는 viewState · selectedLandmark · userLocation 만 관리
 */

import Map, {
  Source,
  Layer,
  type MapMouseEvent,
  type MapRef
} from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';

import {
  MapDroppedPinMarker,
  MapSelectedLandmarkMarker,
  MapUserLocationMarker,
  type SelectedLandmark
} from '@/features/map/components';
import {
  clusterCircleBgLayer,
  clusterCircleTextLayer,
  hoveredCircleBgLayer,
  hoveredTextLayer,
  markerCircleBgLayer,
  markerHitAreaLayer,
  markerTextLayer,
  selectedBackgroundLayer,
  selectedCircleBgLayer,
  selectedTextLayer,
  addChipImagesToMap
} from '@/features/map/utils/chipImages';
import {
  MAP_FOG_CONFIG,
  initializeMapLayers
} from '@/features/map/utils/mapSetup';
import type { MarkerGeoJsonCollection } from '@/features/map/utils/geojson';
import type { DroppedPin } from '@/features/map/hooks/useBuryPin';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const MAP_STYLE = 'mapbox://styles/mapbox/dark-v11';

export interface MobileMapCanvasViewState {
  latitude: number;
  longitude: number;
  zoom: number;
}

export interface MobileMapCanvasProps {
  mapRef: React.RefObject<MapRef | null>;
  viewState: MobileMapCanvasViewState;
  onViewStateChange: (viewState: MobileMapCanvasViewState) => void;

  // 마커 레이어
  isMapReady: boolean;
  chipImagesLoaded: boolean;
  markersGeoJson: MarkerGeoJsonCollection;
  selectedMarkerGeoJson: MarkerGeoJsonCollection;
  hoveredMarkerGeoJson: MarkerGeoJsonCollection;

  // 사용자 위치 / 랜드마크 / Bury Pin
  userLocation: { lat: number; lng: number } | null;
  selectedLandmark: SelectedLandmark | null;
  onClearLandmark: () => void;
  buryMode: boolean;
  droppedPin: DroppedPin | null;

  // 인터랙션 (useMobileMapLayerHandlers 에서 주입)
  onLayerClick: (e: MapMouseEvent) => void;
  onLayerMouseEnter: () => void;
  onLayerMouseLeave: () => void;
  interactiveLayerIds: string[];

  // Style/Chip 로드 완료 콜백
  onMapStyleLoaded: () => void;
  onChipImagesLoaded: () => void;
}

export function MobileMapCanvas({
  mapRef,
  viewState,
  onViewStateChange,
  isMapReady,
  chipImagesLoaded,
  markersGeoJson,
  selectedMarkerGeoJson,
  hoveredMarkerGeoJson,
  userLocation,
  selectedLandmark,
  onClearLandmark,
  buryMode,
  droppedPin,
  onLayerClick,
  onLayerMouseEnter,
  onLayerMouseLeave,
  interactiveLayerIds,
  onMapStyleLoaded,
  onChipImagesLoaded
}: MobileMapCanvasProps) {
  return (
    <div className='absolute inset-0'>
      <Map
        ref={mapRef}
        {...viewState}
        onMove={(evt) => onViewStateChange(evt.viewState)}
        onLoad={async () => {
          const map = mapRef.current?.getMap();
          if (!map) return;
          await initializeMapLayers(map, {
            onChipImagesLoaded,
            onStyleLoaded: onMapStyleLoaded,
            addChipImages: addChipImagesToMap
          });
        }}
        onClick={onLayerClick}
        onMouseEnter={onLayerMouseEnter}
        onMouseLeave={onLayerMouseLeave}
        interactiveLayerIds={interactiveLayerIds}
        mapStyle={MAP_STYLE}
        mapboxAccessToken={MAPBOX_TOKEN}
        style={{ width: '100%', height: '100%' }}
        cursor={buryMode ? 'crosshair' : undefined}
        projection={{ name: 'globe' }}
        minZoom={0}
        maxZoom={18}
        attributionControl={true}
        fog={MAP_FOG_CONFIG}
      >
        {/* 모바일은 핀치/제스처로 조작하므로 NavigationControl 제거 */}

        {/* 마커 레이어 */}
        {isMapReady && chipImagesLoaded && (
          <>
            <Source
              id='tombstones'
              type='geojson'
              data={markersGeoJson}
              cluster
              clusterRadius={40}
              clusterMaxZoom={16}
            >
              <Layer {...clusterCircleBgLayer} />
              <Layer {...clusterCircleTextLayer} />
              <Layer {...markerHitAreaLayer} />
              <Layer {...markerCircleBgLayer} />
              <Layer {...markerTextLayer} />
            </Source>

            <Source
              id='hovered-tombstone'
              type='geojson'
              data={hoveredMarkerGeoJson}
            >
              <Layer {...hoveredCircleBgLayer} />
              <Layer {...hoveredTextLayer} />
            </Source>

            <Source
              id='selected-tombstone'
              type='geojson'
              data={selectedMarkerGeoJson}
            >
              <Layer {...selectedBackgroundLayer} />
              <Layer {...selectedCircleBgLayer} />
              <Layer {...selectedTextLayer} />
            </Source>
          </>
        )}

        {/* 랜드마크 마커 */}
        <MapSelectedLandmarkMarker
          landmark={selectedLandmark}
          onClose={onClearLandmark}
        />

        {/* Bury Mode 핀 */}
        {buryMode && droppedPin && <MapDroppedPinMarker pin={droppedPin} />}

        {/* 현재 위치 */}
        <MapUserLocationMarker location={userLocation} />
      </Map>
    </div>
  );
}
