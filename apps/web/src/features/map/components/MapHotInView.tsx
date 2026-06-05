'use client';

/**
 * MapHotInView Component
 *
 * 현재 뷰포트 내 인기 장소/묘비 패널
 * - Places 탭: 인기 장소 목록
 * - Tombstones 탭: 인기 묘비 목록
 */

import {
  getBurialStyle,
  type BurialStyleId
} from '@/features/burial/types/burial-styles';
import { TombIcon } from '@/components/icons/TombIcon';
import {
  Flame,
  Flower2,
  Landmark,
  MapPin,
  Skull,
  TrendingUp,
  X
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { formatTitle } from '@/lib/utils';

// ============================================
// 타입 정의
// ============================================

export interface HotSpot {
  id: string;
  name: string;
  country?: string | null;
  lat: number;
  lng: number;
  burialCount: number;
}

export interface HotTombstone {
  id: string;
  title: string;
  story: string;
  respectCount: number;
  burialStyle: string;
  anonymousName: string;
  createdAt: string;
  location?: {
    name?: string | null;
    city?: string | null;
    country?: string | null;
    lat?: number | null;
    lng?: number | null;
  } | null;
}

export type HotInViewTab = 'places' | 'tombstones';

export interface MapHotInViewProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: HotInViewTab;
  onTabChange: (tab: HotInViewTab) => void;

  // Places data
  hotSpots: HotSpot[];
  isLoadingPlaces: boolean;
  onPlaceClick: (spot: HotSpot) => void;

  // Tombstones data
  hotTombstones: HotTombstone[];
  isLoadingTombstones: boolean;
  onTombstoneClick: (tombstone: HotTombstone) => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapHotInView({
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  hotSpots,
  isLoadingPlaces,
  onPlaceClick,
  hotTombstones,
  isLoadingTombstones,
  onTombstoneClick
}: MapHotInViewProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className='absolute top-20 right-4 z-30 w-80 overflow-hidden rounded-xl border border-orange-500/30 bg-zinc-950/95 shadow-2xl backdrop-blur-sm'
        >
          {/* Header */}
          <div className='flex items-center justify-between border-b border-orange-500/20 bg-orange-950/50 px-4 py-3'>
            <div className='flex items-center gap-2'>
              <Flame className='h-5 w-5 text-orange-400' />
              <h3 className='font-bold text-orange-200'>Hot in View</h3>
            </div>
            <button
              onClick={onClose}
              className='rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white'
            >
              <X className='h-4 w-4' />
            </button>
          </div>

          {/* Tabs */}
          <div className='flex border-b border-zinc-800'>
            <button
              onClick={() => onTabChange('places')}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'places'
                  ? 'border-b-2 border-orange-500 text-orange-400'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Landmark className='h-4 w-4' />
              Places
              {hotSpots.length > 0 && activeTab === 'places' && (
                <span className='rounded-full bg-orange-500/20 px-1.5 text-xs'>
                  {hotSpots.length}
                </span>
              )}
            </button>
            <button
              onClick={() => onTabChange('tombstones')}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'tombstones'
                  ? 'border-b-2 border-orange-500 text-orange-400'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Skull className='h-4 w-4' />
              Tombstones
              {hotTombstones.length > 0 && activeTab === 'tombstones' && (
                <span className='rounded-full bg-orange-500/20 px-1.5 text-xs'>
                  {hotTombstones.length}
                </span>
              )}
            </button>
          </div>

          {/* Content */}
          <div className='max-h-96 overflow-y-auto'>
            {/* Places Tab */}
            {activeTab === 'places' && (
              <>
                {isLoadingPlaces ? (
                  <div className='flex items-center justify-center py-12'>
                    <div className='h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent' />
                  </div>
                ) : hotSpots.length === 0 ? (
                  <div className='flex flex-col items-center justify-center py-8 text-center'>
                    <MapPin className='mb-2 h-8 w-8 text-zinc-600' />
                    <p className='text-sm text-zinc-400'>
                      No hotspots in this area
                    </p>
                    <p className='mt-1 text-xs text-zinc-500'>
                      Zoom out or move to find places
                    </p>
                  </div>
                ) : (
                  <div className='divide-y divide-zinc-800/50'>
                    {hotSpots.map((spot, index) => (
                      <motion.button
                        key={spot.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => onPlaceClick(spot)}
                        className='flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-zinc-800/50'
                      >
                        <div
                          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg font-bold ${
                            index === 0
                              ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white'
                              : index === 1
                                ? 'bg-gradient-to-br from-zinc-300 to-zinc-400 text-zinc-800'
                                : index === 2
                                  ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white'
                                  : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {index + 1}
                        </div>
                        <div className='min-w-0 flex-1'>
                          <div className='flex items-center gap-2'>
                            <p className='truncate font-medium text-white'>
                              {spot.name}
                            </p>
                            {index < 3 && (
                              <span className='flex items-center gap-0.5 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400'>
                                <TrendingUp className='h-2.5 w-2.5' />+
                                {Math.floor(Math.random() * 30 + 10)}%
                              </span>
                            )}
                          </div>
                          {spot.country && (
                            <p className='mt-0.5 truncate text-xs text-zinc-500'>
                              {spot.country}
                            </p>
                          )}
                          <div className='mt-1.5 flex items-center gap-2 text-xs'>
                            <span className='text-orange-400'>
                              🔥 {spot.burialCount.toLocaleString()} buried
                            </span>
                            <span className='text-zinc-500'>
                              • +{Math.floor(Math.random() * 10 + 1)} today
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Tombstones Tab */}
            {activeTab === 'tombstones' && (
              <>
                {isLoadingTombstones ? (
                  <div className='flex items-center justify-center py-12'>
                    <div className='h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent' />
                  </div>
                ) : hotTombstones.length === 0 ? (
                  <div className='flex flex-col items-center justify-center py-8 text-center'>
                    <Skull className='mb-2 h-8 w-8 text-zinc-600' />
                    <p className='text-sm text-zinc-400'>
                      No hot tombstones in this area
                    </p>
                    <p className='mt-1 text-xs text-zinc-500'>
                      Zoom out or move to find trending tombstones
                    </p>
                  </div>
                ) : (
                  <div className='divide-y divide-zinc-800/50'>
                    {hotTombstones.map((tombstone, index) => {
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
                          transition={{ delay: index * 0.05 }}
                          onClick={() => onTombstoneClick(tombstone)}
                          className='flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-zinc-800/50'
                        >
                          <div
                            className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg font-bold ${
                              index === 0
                                ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white'
                                : index === 1
                                  ? 'bg-gradient-to-br from-zinc-300 to-zinc-400 text-zinc-800'
                                  : index === 2
                                    ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white'
                                    : 'bg-zinc-800 text-zinc-400'
                            }`}
                          >
                            {index + 1}
                          </div>
                          <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-800'>
                            <span className='text-lg'>
                              {style?.emoji || <TombIcon size='lg' />}
                            </span>
                          </div>
                          <div className='min-w-0 flex-1'>
                            <p className='truncate font-medium text-white'>
                              {formatTitle(tombstone.title)}
                            </p>
                            <p className='mt-0.5 truncate text-xs text-zinc-500'>
                              {tombstone.location?.city ||
                                tombstone.location?.name ||
                                'Unknown'}
                            </p>
                            <div className='mt-1 flex items-center gap-2 text-xs'>
                              <span className='flex items-center gap-1 text-orange-400'>
                                <Flower2 className='h-3 w-3' />
                                {tombstone.respectCount}
                              </span>
                              <span className='text-zinc-600'>·</span>
                              <span className='text-zinc-500'>
                                {tombstone.anonymousName}
                              </span>
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className='border-t border-zinc-800 bg-zinc-900/50 p-3'>
            {activeTab === 'places' ? (
              <Link
                href='/place'
                className='flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500/20 py-2 text-sm font-medium text-orange-400 transition-colors hover:bg-orange-500/30'
              >
                <MapPin className='h-4 w-4' />
                Explore All Places
              </Link>
            ) : (
              <Link
                href='/'
                className='flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500/20 py-2 text-sm font-medium text-orange-400 transition-colors hover:bg-orange-500/30'
              >
                <Skull className='h-4 w-4' />
                Browse All Tombstones
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
