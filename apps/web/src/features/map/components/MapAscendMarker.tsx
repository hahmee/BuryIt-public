'use client';

/**
 * MapAscendMarker Component
 *
 * 지도에서 묘비가 Ascend될 때 보여주는 애니메이션
 * - 묘비가 금빛으로 빛남
 * - 위로 상승하며 페이드아웃 (승천)
 */

import { motion } from 'motion/react';
import { Marker } from 'react-map-gl/mapbox';

export interface AscendingTombstone {
  id: string;
  lat: number;
  lng: number;
  title?: string;
}

interface MapAscendMarkerProps {
  tombstone: AscendingTombstone;
  onComplete: (id: string) => void;
}

export function MapAscendMarker({
  tombstone,
  onComplete
}: MapAscendMarkerProps) {
  return (
    <Marker latitude={tombstone.lat} longitude={tombstone.lng} anchor='bottom'>
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        onAnimationComplete={() => onComplete(tombstone.id)}
        className='relative flex items-center justify-center'
        style={{ width: 60, height: 60 }}
      >
        {/* 중심 빛 */}
        <motion.div
          initial={{ scale: 0.5, opacity: 1 }}
          animate={{
            scale: [0.5, 1.5, 2.5],
            opacity: [1, 0.6, 0]
          }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className='absolute h-8 w-8 rounded-full bg-amber-300'
          style={{ boxShadow: '0 0 30px 15px rgba(251, 191, 36, 0.8)' }}
        />

        {/* 퍼지는 글로우 링 */}
        <motion.div
          initial={{ scale: 0.3, opacity: 0.8 }}
          animate={{
            scale: [0.3, 2, 3.5],
            opacity: [0.8, 0.4, 0]
          }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className='absolute h-12 w-12 rounded-full border-2 border-amber-400'
          style={{ boxShadow: '0 0 20px 5px rgba(251, 191, 36, 0.5)' }}
        />

        {/* 위로 올라가는 빛줄기 */}
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{
            height: [0, 100, 200],
            opacity: [0, 0.8, 0],
            y: [0, -50, -150]
          }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className='absolute w-1 rounded-full bg-gradient-to-t from-amber-400 to-transparent'
          style={{ bottom: '50%' }}
        />

        {/* 빛 파티클들 */}
        {[...Array(6)].map((_, i) => {
          const angle = (i / 6) * Math.PI * 2;
          const distance = 40 + Math.random() * 20;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0.5],
                x: Math.cos(angle) * distance,
                y: Math.sin(angle) * distance - 30
              }}
              transition={{
                duration: 1,
                delay: 0.2 + i * 0.08,
                ease: 'easeOut'
              }}
              className='absolute h-2 w-2 rounded-full bg-amber-300'
              style={{ boxShadow: '0 0 8px 4px rgba(251, 191, 36, 0.6)' }}
            />
          );
        })}
      </motion.div>
    </Marker>
  );
}

export default MapAscendMarker;
