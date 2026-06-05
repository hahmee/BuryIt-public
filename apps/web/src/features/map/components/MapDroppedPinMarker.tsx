'use client';

/**
 * MapDroppedPinMarker Component
 *
 * Bury Here 클릭 시 드롭되는 핀 마커
 */

import { Marker } from 'react-map-gl/mapbox';
import { motion } from 'motion/react';

// ============================================
// 타입 정의
// ============================================

export interface DroppedPinLocation {
  lat: number;
  lng: number;
}

export interface MapDroppedPinMarkerProps {
  pin: DroppedPinLocation | null;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapDroppedPinMarker({ pin }: MapDroppedPinMarkerProps) {
  if (!pin) return null;

  return (
    <Marker longitude={pin.lng} latitude={pin.lat} anchor='bottom'>
      <motion.div
        initial={{ scale: 0, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 15, stiffness: 400 }}
        className='drop-shadow-lg'
      >
        <svg width='28' height='36' viewBox='-2 -2 28 38' fill='none'>
          <path
            d='M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20c0-6.6-5.4-12-12-12z'
            fill='#8b5cf6'
            stroke='white'
            strokeWidth='2.5'
          />
          <circle cx='12' cy='11' r='4' fill='white' />
        </svg>
      </motion.div>
    </Marker>
  );
}
