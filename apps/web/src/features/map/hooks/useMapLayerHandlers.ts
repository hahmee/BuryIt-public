'use client';

import { useCallback, useEffect, type RefObject } from 'react';
import type { MapRef, MapMouseEvent } from 'react-map-gl/mapbox';
import type { ExpressionSpecification, GeoJSONSource, LngLat } from 'mapbox-gl';
import {
  createEmojiImage,
  createPhosphorIconImage
} from '@/features/map/utils/poiUtils';
import { MAKI_TO_ICON } from '@/features/map/constants/mapConstants';

export interface LandmarkSelection {
  name: string;
  lng: number;
  lat: number;
}

export interface UseMapLayerHandlersOptions {
  mapRef: RefObject<MapRef | null>;
  isMapStyleLoaded: boolean;
  buryMode: boolean;
  selectedId: string | null;
  viewZoom: number;
  onTombstoneSelect: (id: string | null) => void;
  onBuryMapClick: (payload: { lngLat: LngLat }) => void;
  onLandmarkSelect: (landmark: LandmarkSelection) => void;
}

export interface UseMapLayerHandlersResult {
  handleLayerClick: (e: MapMouseEvent) => void;
}

const STRICT_POI_CLASSES = [
  'food_and_drink',
  'lodging',
  'medical',
  'public_facilities'
] as const;

const POI_CLASSES = [
  'landmark',
  'education',
  'food_and_drink',
  'park_like',
  'arts_and_entertainment',
  'religion',
  'lodging',
  'medical',
  'public_facilities'
] as const;

export function useMapLayerHandlers({
  mapRef,
  isMapStyleLoaded,
  buryMode,
  selectedId,
  viewZoom,
  onTombstoneSelect,
  onBuryMapClick,
  onLandmarkSelect
}: UseMapLayerHandlersOptions): UseMapLayerHandlersResult {
  useEffect(() => {
    if (!isMapStyleLoaded) return;

    const map = mapRef.current?.getMap();
    if (!map) return;

    if (!map.getLayer('poi-label')) return;

    const registerIcons = async () => {
      const iconColor = '#ffffff';

      for (const [maki, config] of Object.entries(MAKI_TO_ICON)) {
        const imageId = `poi-${maki}`;
        if (map.hasImage(imageId)) continue;

        try {
          if (config.type === 'phosphor') {
            const imageData = await createPhosphorIconImage(
              config.icon,
              iconColor,
              40
            );
            if (!map.hasImage(imageId)) {
              map.addImage(imageId, imageData);
            }
          } else {
            map.addImage(imageId, createEmojiImage(config.emoji));
          }
        } catch (error) {
          console.warn(`Failed to register icon for ${maki}:`, error);
        }
      }
    };

    registerIcons();

    map.setFilter('poi-label', [
      'all',
      [
        'any',
        [
          'all',
          ['in', ['get', 'class'], ['literal', [...STRICT_POI_CLASSES]]],
          ['<=', ['get', 'filterrank'], 1]
        ],
        [
          'all',
          ['!', ['in', ['get', 'class'], ['literal', [...STRICT_POI_CLASSES]]]],
          ['<=', ['get', 'filterrank'], 3]
        ]
      ],
      ['in', ['get', 'class'], ['literal', [...POI_CLASSES]]]
    ]);

    map.setPaintProperty('poi-label', 'text-color', '#ffffff');
    map.setPaintProperty('poi-label', 'text-halo-color', '#000000');
    map.setPaintProperty('poi-label', 'text-halo-width', 1.5);

    const iconImageExpr: (string | string[])[] = ['match', ['get', 'maki']];
    for (const maki of Object.keys(MAKI_TO_ICON)) {
      iconImageExpr.push(maki, `poi-${maki}`);
    }
    iconImageExpr.push(['get', 'maki']);
    map.setLayoutProperty(
      'poi-label',
      'icon-image',
      iconImageExpr as ExpressionSpecification
    );

    map.setLayoutProperty('poi-label', 'icon-size', 0.55);
    map.setPaintProperty('poi-label', 'icon-opacity', 1);
    map.setLayoutProperty('poi-label', 'text-size', 12);
    map.setLayoutProperty('poi-label', 'icon-anchor', 'bottom');
    map.setLayoutProperty('poi-label', 'text-anchor', 'top');
    map.setLayoutProperty('poi-label', 'text-offset', [0, 0.5]);
    map.setLayoutProperty('poi-label', 'visibility', 'visible');
  }, [isMapStyleLoaded, mapRef]);

  const handleLayerClick = useCallback(
    (e: MapMouseEvent) => {
      if (buryMode) {
        if (!e.features || e.features.length === 0) {
          onBuryMapClick({ lngLat: e.lngLat });
        }
        return;
      }

      if (!e.features || e.features.length === 0) return;

      const feature = e.features[0];
      const props = feature.properties;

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

      if (feature.layer?.id === 'poi-label') {
        const name = props?.name || props?.name_en || 'Unknown Place';
        const coords = (feature.geometry as GeoJSON.Point).coordinates;
        const [lng, lat] = coords as [number, number];

        onLandmarkSelect({ name, lng, lat });

        mapRef.current?.flyTo({
          center: [lng, lat],
          zoom: Math.max(viewZoom, 14),
          duration: 1000
        });
        return;
      }

      const id = props?.id;
      if (id) {
        if (selectedId === id) {
          onTombstoneSelect(null);
        } else {
          onTombstoneSelect(id);
        }
      }
    },
    [
      buryMode,
      mapRef,
      selectedId,
      viewZoom,
      onTombstoneSelect,
      onBuryMapClick,
      onLandmarkSelect
    ]
  );

  return { handleLayerClick };
}
