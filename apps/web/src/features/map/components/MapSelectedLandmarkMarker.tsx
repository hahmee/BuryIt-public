'use client';

/**
 * MapSelectedLandmarkMarker Component
 *
 * 검색 결과 또는 선택된 랜드마크 위치 핀 표시
 */

import { Marker } from 'react-map-gl/mapbox';
import { motion } from 'motion/react';
import type { SelectedLandmark } from './MapLandmarksDropdown';

// ============================================
// 타입 정의
// ============================================

export interface MapSelectedLandmarkMarkerProps {
  landmark: SelectedLandmark | null;
  onClose: () => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapSelectedLandmarkMarker({
  landmark,
  onClose
}: MapSelectedLandmarkMarkerProps) {
  if (!landmark) return null;

  return (
    <Marker longitude={landmark.lng} latitude={landmark.lat} anchor='bottom'>
      <motion.div
        initial={{ scale: 0, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 15, stiffness: 400 }}
        className='cursor-pointer drop-shadow-lg'
        onClick={onClose}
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
