'use client';

/**
 * MapUserLocationMarker Component
 *
 * 사용자 현재 위치를 지도에 펄스 효과와 함께 표시
 */

import { Marker } from 'react-map-gl/mapbox';
import { motion } from 'motion/react';

// ============================================
// 타입 정의
// ============================================

export interface MapUserLocationMarkerProps {
  location: { lat: number; lng: number } | null;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapUserLocationMarker({
  location
}: MapUserLocationMarkerProps) {
  if (!location) return null;

  return (
    <Marker longitude={location.lng} latitude={location.lat} anchor='center'>
      <div className='relative'>
        <motion.div
          className='bg-brand-secondary/30 absolute -inset-0.5 rounded-full'
          animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        <div className='bg-brand-secondary relative h-3 w-3 rounded-full border-[1.5px] border-white shadow-sm' />
      </div>
    </Marker>
  );
}
