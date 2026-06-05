'use client';

/**
 * MapNewlyAddedMarkers Component
 *
 * 실시간으로 새로 추가된 묘비 마커를 애니메이션과 함께 표시
 * - 땅에서 glow 링이 나타남
 * - 묘비가 아래에서 솟아오름
 * - NEW 뱃지 표시
 */

import { Marker } from 'react-map-gl/mapbox';
import { AnimatePresence, motion } from 'motion/react';
import type { TombstoneMarker } from '@/features/feed/types';

// ============================================
// 타입 정의
// ============================================

export interface MapNewlyAddedMarkersProps {
  markers: TombstoneMarker[];
  /** 새로 추가된 마커 ID Set */
  newlyAddedMarkerIds: Set<string>;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapNewlyAddedMarkers({
  markers,
  newlyAddedMarkerIds
}: MapNewlyAddedMarkersProps) {
  const newMarkers = markers.filter((m) => newlyAddedMarkerIds.has(m.id));

  return (
    <AnimatePresence>
      {newMarkers.map((marker) => (
        <Marker
          key={`new-marker-${marker.id}`}
          longitude={marker.lng}
          latitude={marker.lat}
          anchor='bottom'
        >
          <motion.div className='relative'>
            {/* 심플 glow 링 */}
            <motion.div
              className='border-brand-secondary pointer-events-none absolute bottom-0 left-1/2 h-8 w-8 -translate-x-1/2 rounded-full border-2'
              style={{ filter: 'blur(2px)' }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.5, 1.2], opacity: [0, 0.9, 0] }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
            <motion.div
              className='bg-brand-secondary/60 pointer-events-none absolute bottom-0 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full'
              style={{ filter: 'blur(6px)' }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.2, 0.8], opacity: [0, 0.8, 0] }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />

            {/* 묘비 마커 - 아래에서 솟아오름 */}
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.8 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 10, opacity: 0, scale: 0.9 }}
              transition={{
                type: 'spring',
                stiffness: 200,
                damping: 15,
                delay: 0.5
              }}
              className='cursor-pointer'
            >
              <svg
                width='32'
                height='40'
                viewBox='0 0 28 36'
                className='drop-shadow-lg'
                style={{
                  filter: 'drop-shadow(0 0 12px #22d3ee)'
                }}
              >
                <path
                  d='M4 32 L4 10 Q4 2, 14 2 Q24 2, 24 10 L24 32 Z'
                  fill='#1f1f1f'
                  stroke='#22d3ee'
                  strokeWidth='2'
                />
                <g fill='#22d3ee'>
                  <rect x='12' y='8' width='4' height='12' rx='0.5' />
                  <rect x='9' y='11' width='10' height='4' rx='0.5' />
                </g>
                <text
                  x='14'
                  y='27'
                  textAnchor='middle'
                  fill='#22d3ee'
                  fontSize='5'
                  fontFamily='serif'
                  fontWeight='bold'
                >
                  R.I.P
                </text>
                <ellipse cx='14' cy='34' rx='12' ry='2' fill='#2d2d1a' />
              </svg>
              {/* NEW 뱃지 */}
              <motion.div
                className='bg-brand-secondary absolute -top-1 -right-1 rounded-full px-1.5 py-0.5 text-[8px] font-bold text-white shadow-lg'
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                NEW
              </motion.div>
            </motion.div>
          </motion.div>
        </Marker>
      ))}
    </AnimatePresence>
  );
}
