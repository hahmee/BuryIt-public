'use client';

/**
 * MapNearMe Component
 *
 * 내 위치 기준 주변 묘비 패널
 * - 5km 반경 내 묘비 표시
 * - 거리순 정렬
 */

import {
  getBurialStyle,
  type BurialStyleId
} from '@/features/burial/types/burial-styles';
import { TombIcon } from '@/components/icons/TombIcon';
import type { NearbyTombstone } from '@/features/map/types';
import { Flower2, MapPin, Navigation, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

// Re-export for consumers
export type { NearbyTombstone } from '@/features/map/types';

// ============================================
// 타입 정의
// ============================================

export interface MapNearMeProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  nearbyTombstones: NearbyTombstone[];
  onTombstoneClick: (tombstone: NearbyTombstone) => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapNearMe({
  isOpen,
  onClose,
  isLoading,
  nearbyTombstones,
  onTombstoneClick
}: MapNearMeProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className='border-brand-secondary/30 absolute top-20 right-4 z-30 w-80 overflow-hidden rounded-xl border bg-zinc-950/95 shadow-2xl backdrop-blur-sm'
        >
          {/* Header */}
          <div className='border-brand-secondary/20 bg-brand-secondary/10 flex items-center justify-between border-b px-4 py-3'>
            <div className='flex items-center gap-2'>
              <Navigation className='text-brand-secondary h-5 w-5' />
              <h3 className='font-bold text-zinc-200'>Near Me</h3>
              {nearbyTombstones.length > 0 && (
                <span className='bg-brand-secondary-muted text-brand-secondary rounded-full px-2 py-0.5 text-xs'>
                  {nearbyTombstones.length}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className='rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white'
            >
              <X className='h-4 w-4' />
            </button>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className='flex items-center justify-center py-12'>
              <div className='border-brand-secondary h-6 w-6 animate-spin rounded-full border-2 border-t-transparent' />
            </div>
          ) : nearbyTombstones.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-12 text-center'>
              <MapPin className='mb-3 h-8 w-8 text-zinc-600' />
              <p className='text-sm text-zinc-500'>No tombstones nearby</p>
              <p className='mt-1 text-xs text-zinc-600'>
                Within 5km of your location
              </p>
            </div>
          ) : (
            <div className='max-h-[400px] overflow-y-auto'>
              {nearbyTombstones.map((tombstone, index) => {
                const style = getBurialStyle(
                  tombstone.burialStyle
                    .toLowerCase()
                    .replace('_', '-') as BurialStyleId
                );
                return (
                  <motion.button
                    key={tombstone.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => onTombstoneClick(tombstone)}
                    className='flex w-full items-center gap-3 border-b border-zinc-800/50 p-3 text-left transition-colors hover:bg-zinc-800/50'
                  >
                    {/* Distance badge */}
                    <div className='bg-brand-secondary/10 flex h-10 w-10 flex-shrink-0 flex-col items-center justify-center rounded-lg text-center'>
                      <span className='text-brand-secondary text-xs font-bold'>
                        {tombstone.distance < 1000
                          ? `${Math.round(tombstone.distance)}m`
                          : `${(tombstone.distance / 1000).toFixed(1)}km`}
                      </span>
                    </div>

                    {/* Icon */}
                    <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-800'>
                      <span className='text-lg'>
                        {style?.emoji || <TombIcon size='lg' />}
                      </span>
                    </div>

                    {/* Info */}
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm font-medium text-white'>
                        {style?.name || 'Tombstone'}
                      </p>
                      <div className='mt-0.5 flex items-center gap-2 text-xs'>
                        <span
                          className={`${tombstone.isAscended ? 'text-amber-400' : 'text-zinc-500'}`}
                        >
                          {tombstone.isAscended ? '✨ Ascended' : 'Resting'}
                        </span>
                      </div>
                    </div>

                    {/* Respect count */}
                    <div className='flex flex-shrink-0 items-center gap-1 text-pink-400'>
                      <Flower2 className='h-3.5 w-3.5' />
                      <span className='text-sm font-bold'>
                        {tombstone.respectCount}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Footer */}
          <div className='border-t border-zinc-800 bg-zinc-900/50 p-3'>
            <p className='text-center text-xs text-zinc-500'>
              📍 Showing tombstones within 5km
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
