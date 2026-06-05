'use client';

/**
 * MapLandmarkMarkers Component
 *
 * 랜드마크 마커들을 렌더링
 * - 줌 10+ 에서만 표시
 * - 글로우 효과 + 아이콘 + 장소명
 */

import { Marker } from 'react-map-gl/mapbox';
import { motion } from 'motion/react';
import { type LandmarkItem, renderIconValue } from './MapLandmarksDropdown';

// ============================================
// 타입 정의
// ============================================

export interface MapLandmarkMarkersProps {
  landmarks: LandmarkItem[];
  zoom: number;
  /** 마커 클릭 시 콜백 */
  onLandmarkClick: (landmark: LandmarkItem) => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapLandmarkMarkers({
  landmarks,
  zoom,
  onLandmarkClick
}: MapLandmarkMarkersProps) {
  // 줌 10 미만에서는 렌더링하지 않음
  if (zoom < 10) return null;

  return (
    <>
      {landmarks.map((landmark) => (
        <Marker
          key={`landmark-${landmark.id}`}
          longitude={landmark.lng}
          latitude={landmark.lat}
          anchor='center'
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            onLandmarkClick(landmark);
          }}
        >
          <motion.div
            className='cursor-pointer'
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className='relative'>
              {/* 글로우 효과 */}
              <motion.div
                className='absolute -inset-2 rounded-full'
                style={{
                  background:
                    'radial-gradient(circle, rgba(251,191,36,0.3) 0%, transparent 70%)'
                }}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0.3, 0.5]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
              />

              {/* 마커 본체 */}
              <div className='relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-500/60 bg-gradient-to-br from-zinc-800/95 to-zinc-900/95 shadow-lg shadow-amber-500/20'>
                <span className='text-xl'>
                  {renderIconValue(landmark.icon, 'h-6 w-6 text-amber-400')}
                </span>
              </div>

              {/* 장소명 */}
              <div className='absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-zinc-900/90 px-2 py-0.5 text-[9px] font-medium whitespace-nowrap text-amber-400 ring-1 ring-amber-500/30'>
                {landmark.name.length > 12
                  ? landmark.name.slice(0, 12) + '...'
                  : landmark.name}
              </div>
            </div>
          </motion.div>
        </Marker>
      ))}
    </>
  );
}
