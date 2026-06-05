'use client';

/**
 * MapCanvas Component
 *
 * Mapbox 지도 렌더링 전용 컴포넌트
 * Single Responsibility: 지도 렌더링만 담당
 */

import { useCallback, useMemo } from 'react';
import Map, {
  NavigationControl,
  Source,
  Layer,
  type MapRef,
  type MapMouseEvent
} from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Loader2 } from 'lucide-react';
import {
  MapSelectedLandmarkMarker,
  MapDroppedPinMarker,
  MapUserLocationMarker,
  type SelectedLandmark
} from '@/features/map/components';
import {
  addChipImagesToMap,
  clusterCircleBgLayer,
  clusterCircleTextLayer,
  markerHitAreaLayer,
  markerCircleBgLayer,
  markerTextLayer,
  hoveredCircleBgLayer,
  hoveredTextLayer,
  selectedBackgroundLayer,
  selectedCircleBgLayer,
  selectedTextLayer
} from '@/features/map/utils/chipImages';
import {
  buildMarkerGeoJson,
  buildSingleMarkerGeoJson
} from '@/features/map/utils/geojson';
import {
  MAP_FOG_CONFIG,
  initializeMapLayers
} from '@/features/map/utils/mapSetup';
import type { MarkerData } from '../../hooks/useMarkersInViewport';
import type { DroppedPinData } from '../MapDroppedPinPanel';

// ============================================
// Constants
// ============================================

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const MAP_STYLE = 'mapbox://styles/mapbox/dark-v11';

// ============================================
// Types
// ============================================

export interface ViewState {
  latitude: number;
  longitude: number;
  zoom: number;
}

export interface MapCanvasProps {
  // Refs
  mapRef: React.RefObject<MapRef | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;

  // View State
  viewState: ViewState;
  onMove: (evt: { viewState: ViewState }) => void;
  onMoveStart: () => void;
  onMoveEnd: () => void;
  onDragStart: () => void;
  onZoomStart: () => void;
  onDragEnd: () => void;
  onZoomEnd: () => void;

  // Children (overlay controls)
  children?: React.ReactNode;

  // Data
  markers: MarkerData[];
  selectedId: string | null;
  hoveredId: string | null;
  fetching: boolean;

  // Map State
  isMapStyleLoaded: boolean;
  chipImagesLoaded: boolean;
  onMapStyleLoaded: () => void;
  onChipImagesLoaded: () => void;

  // Mode
  buryMode: boolean;
  droppedPin: DroppedPinData | null;

  // Landmarks
  selectedLandmark: SelectedLandmark | null;
  onLandmarkClose: () => void;
  userLocation: { lat: number; lng: number } | null;

  // Events
  onLayerClick: (e: MapMouseEvent) => void;
  onTombstoneHover: (id: string | null) => void;
}

// ============================================
// Component
// ============================================

export function MapCanvas({
  mapRef,
  containerRef,
  viewState,
  onMove,
  onMoveStart,
  onMoveEnd,
  onDragStart,
  onZoomStart,
  onDragEnd,
  onZoomEnd,
  markers,
  selectedId,
  hoveredId,
  fetching,
  isMapStyleLoaded,
  chipImagesLoaded,
  onMapStyleLoaded,
  onChipImagesLoaded,
  buryMode,
  droppedPin,
  selectedLandmark,
  onLandmarkClose,
  userLocation,
  onLayerClick,
  onTombstoneHover,
  children
}: MapCanvasProps) {
  const mapInstance = mapRef.current?.getMap?.();
  const isMapReady = isMapStyleLoaded && !!mapInstance;

  // ============================================
  // GeoJSON Data
  // ============================================
  const markersGeoJson = useMemo(() => buildMarkerGeoJson(markers), [markers]);

  const selectedMarkerGeoJson = useMemo(() => {
    const marker = markers.find((m) => m.id === selectedId);
    return buildSingleMarkerGeoJson(marker);
  }, [markers, selectedId]);

  const hoveredMarkerGeoJson = useMemo(() => {
    const marker = markers.find((m) => m.id === hoveredId);
    return buildSingleMarkerGeoJson(marker);
  }, [markers, hoveredId]);

  // ============================================
  // Interactive Layers
  // ============================================
  const interactiveLayerIds = useMemo(
    () => [
      'cluster-circle-bg',
      'cluster-circle-text',
      'marker-hit-area',
      'marker-circle-bg',
      'marker-text',
      'hovered-circle-bg',
      'poi-label'
    ],
    []
  );

  // ============================================
  // Mouse Handlers
  // ============================================
  const handleLayerMouseEnter = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      map.getCanvas().style.cursor = 'pointer';
    }
  }, [mapRef]);

  const handleLayerMouseMove = useCallback(
    (e: MapMouseEvent) => {
      const map = mapRef.current?.getMap();
      if (!map) return;

      const bbox: [mapboxgl.PointLike, mapboxgl.PointLike] = [
        [e.point.x - 25, e.point.y - 25],
        [e.point.x + 25, e.point.y + 25]
      ];

      const layersToQuery = ['marker-circle-bg', 'marker-hit-area'].filter(
        (layerId) => map.getLayer(layerId)
      );
      if (layersToQuery.length === 0) return;

      const features = map.queryRenderedFeatures(bbox, {
        layers: layersToQuery
      });

      const seenIds = new Set<string>();
      const markerFeatures = features.filter((f) => {
        const id = f.properties?.id;
        if (!id || f.properties?.point_count || seenIds.has(id)) return false;
        seenIds.add(id);
        return true;
      });

      if (markerFeatures.length === 0) {
        if (hoveredId) {
          onTombstoneHover(null);
        }
        return;
      }

      const cursorX = e.point.x;
      const cursorY = e.point.y;

      const markersWithDistance = markerFeatures.map((feature) => {
        const geometry = feature.geometry as GeoJSON.Point;
        const [lng, lat] = geometry.coordinates;
        const markerPoint = map.project([lng, lat]);
        const distance = Math.sqrt(
          Math.pow(markerPoint.x - cursorX, 2) +
            Math.pow(markerPoint.y - cursorY, 2)
        );
        return { feature, distance, id: feature.properties?.id };
      });

      markersWithDistance.sort((a, b) => a.distance - b.distance);

      const closest = markersWithDistance[0];
      if (closest.id && closest.id !== hoveredId) {
        onTombstoneHover(closest.id);
      }
    },
    [mapRef, hoveredId, onTombstoneHover]
  );

  const handleLayerMouseLeave = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      map.getCanvas().style.cursor = '';
    }
    onTombstoneHover(null);
  }, [mapRef, onTombstoneHover]);

  // ============================================
  // Map Load Handler
  // ============================================
  const handleMapLoad = useCallback(async () => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    await initializeMapLayers(map, {
      onChipImagesLoaded: onChipImagesLoaded,
      onStyleLoaded: onMapStyleLoaded,
      addChipImages: addChipImagesToMap
    });
  }, [mapRef, onChipImagesLoaded, onMapStyleLoaded]);

  return (
    <div
      ref={containerRef}
      className='relative min-w-0 flex-1 overflow-hidden bg-[#0a1525]'
    >
      <div className='absolute inset-0'>
        <Map
          ref={mapRef}
          {...viewState}
          onMove={onMove}
          onMoveStart={onMoveStart}
          onMoveEnd={onMoveEnd}
          onDragStart={onDragStart}
          onZoomStart={onZoomStart}
          onDragEnd={onDragEnd}
          onZoomEnd={onZoomEnd}
          onLoad={handleMapLoad}
          onClick={onLayerClick}
          onMouseEnter={handleLayerMouseEnter}
          onMouseMove={handleLayerMouseMove}
          onMouseLeave={handleLayerMouseLeave}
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
          <NavigationControl position='bottom-right' />

          {/* Loading indicator */}
          {fetching && (
            <div className='absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2'>
              <div className='flex items-center gap-2 rounded-full bg-zinc-900/90 px-4 py-2 text-sm text-white'>
                <Loader2 className='h-4 w-4 animate-spin' />
                Loading...
              </div>
            </div>
          )}

          {/* Marker Layers */}
          {isMapReady && chipImagesLoaded && (
            <>
              <Source
                id='tombstones'
                type='geojson'
                data={markersGeoJson}
                cluster={true}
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

          {/* Landmark Marker */}
          <MapSelectedLandmarkMarker
            landmark={selectedLandmark}
            onClose={onLandmarkClose}
          />

          {/* Bury Mode: Dropped Pin */}
          {buryMode && droppedPin && <MapDroppedPinMarker pin={droppedPin} />}

          {/* User Location Marker */}
          <MapUserLocationMarker location={userLocation} />
        </Map>
      </div>

      {/* Overlay Controls (passed as children) */}
      {children}
    </div>
  );
}
