'use client';

/**
 * MapSelectedHotSpotMarker Component
 *
 * 선택된 Hot Spot을 지도에 핀 형태로 표시
 * - 애니메이션 진입/퇴장
 * - 클릭 시 선택 해제
 */

import { Marker } from 'react-map-gl/mapbox';
import { AnimatePresence, motion } from 'motion/react';
import type { HotSpot } from './MapHotInView';

// ============================================
// 타입 정의
// ============================================

export interface MapSelectedHotSpotMarkerProps {
  hotSpot: HotSpot | null;
  onClose: () => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapSelectedHotSpotMarker({
  hotSpot,
  onClose
}: MapSelectedHotSpotMarkerProps) {
  return (
    <AnimatePresence>
      {hotSpot && (
        <Marker longitude={hotSpot.lng} latitude={hotSpot.lat} anchor='bottom'>
          <motion.div
            initial={{ scale: 0, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className='pointer-events-auto cursor-pointer'
            onClick={onClose}
          >
            {/* 핀 모양 마커 */}
            <div className='relative flex flex-col items-center'>
              {/* 상단 카드 */}
              <div className='mb-1 rounded-lg border border-orange-500/30 bg-zinc-900/95 px-3 py-2 shadow-xl backdrop-blur-sm'>
                <div className='flex items-center gap-2'>
                  <span className='text-lg'>🔥</span>
                  <div>
                    <p className='text-sm font-medium text-white'>
                      {hotSpot.name}
                    </p>
                    <p className='text-xs text-orange-400'>
                      {hotSpot.burialCount.toLocaleString()} buried
                    </p>
                  </div>
                </div>
              </div>
              {/* 핀 */}
              <div className='flex flex-col items-center'>
                <div className='h-4 w-0.5 bg-gradient-to-b from-orange-500 to-orange-600' />
                <div className='h-2 w-2 rounded-full bg-orange-500 shadow-lg shadow-orange-500/50' />
              </div>
            </div>
          </motion.div>
        </Marker>
      )}
    </AnimatePresence>
  );
}
