/**
 * LocationMap Component
 *
 * Mapbox 지도 컴포넌트
 * Single Responsibility: 지도 렌더링만 담당
 */

'use client';

import 'mapbox-gl/dist/mapbox-gl.css';
import { motion } from 'motion/react';
import Image from 'next/image';
import { forwardRef } from 'react';
import Map, {
  Marker,
  NavigationControl,
  type MapRef
} from 'react-map-gl/mapbox';
import { MAPBOX_TOKEN } from '../../constants/locationConstants';

interface LocationMapProps {
  viewState: {
    longitude: number;
    latitude: number;
    zoom: number;
  };
  onMove: (evt: {
    viewState: { longitude: number; latitude: number; zoom: number };
  }) => void;
  onClick: (event: { lngLat: { lng: number; lat: number } }) => void;
  markerPosition: { lat: number; lng: number } | null;
  onMarkerDrag: (event: { lngLat: { lng: number; lat: number } }) => void;
}

// 부모 컴포넌트에서 Mapbox Map 인스턴스에 직접 접근
export const LocationMap = forwardRef<MapRef, LocationMapProps>(
  function LocationMap(
    { viewState, onMove, onClick, markerPosition, onMarkerDrag },
    ref
  ) {
    return (
      <div className='h-72 overflow-hidden rounded-lg border border-zinc-700'>
        <Map
          ref={ref}
          {...viewState}
          onMove={onMove}
          onClick={onClick}
          mapboxAccessToken={MAPBOX_TOKEN}
          mapStyle='mapbox://styles/mapbox/dark-v11'
          style={{ width: '100%', height: '100%' }}
          attributionControl={true}
        >
          <NavigationControl position='bottom-right' showCompass={false} />
          {markerPosition && (
            <Marker
              longitude={markerPosition.lng}
              latitude={markerPosition.lat}
              anchor='bottom'
              draggable
              onDragEnd={onMarkerDrag}
            >
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                <Image
                  src='/assets/grave_icons/tomb.png'
                  alt='Tomb'
                  width={28}
                  height={28}
                />
              </motion.div>
            </Marker>
          )}
        </Map>
      </div>
    );
  }
);
