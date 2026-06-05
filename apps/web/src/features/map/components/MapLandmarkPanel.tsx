'use client';

/**
 * MapLandmarkPanel Component
 *
 * 선택된 랜드마크의 상세 정보 패널
 * - 랜드마크 기본 정보
 * - 통계 (묻힌 수, 오늘 수)
 * - 태그 목록
 * - 최근 묘비 목록
 * - Bury Here / 더보기 버튼
 */

import { type SelectedLandmark, renderIconValue } from './MapLandmarksDropdown';
import { ExternalLink, Flame, Flower2, Skull, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

// ============================================
// 타입 정의
// ============================================

export interface MapLandmarkPanelProps {
  selectedLandmark: SelectedLandmark | null;
  onClose: () => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapLandmarkPanel({
  selectedLandmark,
  onClose
}: MapLandmarkPanelProps) {
  if (!selectedLandmark) return null;

  const hasStats =
    selectedLandmark.tombstoneCount !== undefined ||
    selectedLandmark.totalRespects !== undefined ||
    selectedLandmark.todayBuriedCount !== undefined;

  return (
    <AnimatePresence>
      {selectedLandmark && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className='absolute bottom-40 left-1/2 z-50 w-[calc(100%-32px)] max-w-[340px] -translate-x-1/2 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/95 shadow-2xl backdrop-blur-xl sm:bottom-8 sm:w-[340px]'
        >
          {/* 헤더 */}
          <div className='border-b border-zinc-800 p-4'>
            <div className='flex items-start justify-between gap-2'>
              <div className='flex min-w-0 flex-1 items-center gap-3'>
                <span className='shrink-0 text-3xl'>
                  {renderIconValue(
                    selectedLandmark.icon,
                    'h-8 w-8 text-amber-400'
                  )}
                </span>
                <div className='min-w-0 flex-1'>
                  <h3 className='truncate font-bold text-white'>
                    {selectedLandmark.name}
                  </h3>
                  <p className='truncate text-xs text-zinc-500'>
                    {selectedLandmark.city}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className='shrink-0 rounded-lg p-1 text-zinc-500 hover:bg-zinc-800 hover:text-white'
              >
                <X className='h-5 w-5' />
              </button>
            </div>

            {/* 통계 */}
            {hasStats && (
              <div className='mt-3 flex flex-wrap items-center gap-3 text-sm'>
                {selectedLandmark.tombstoneCount !== undefined && (
                  <div className='flex items-center gap-1.5'>
                    <Skull className='h-4 w-4 text-zinc-400' />
                    <span className='font-medium text-white'>
                      {selectedLandmark.tombstoneCount.toLocaleString()}
                    </span>
                    <span className='text-zinc-500'>buried</span>
                  </div>
                )}
                {selectedLandmark.totalRespects !== undefined &&
                  selectedLandmark.totalRespects > 0 && (
                    <div className='flex items-center gap-1.5'>
                      <Flower2 className='h-4 w-4 text-pink-400' />
                      <span className='font-medium text-white'>
                        {selectedLandmark.totalRespects.toLocaleString()}
                      </span>
                      <span className='text-zinc-500'>respects</span>
                    </div>
                  )}
                {selectedLandmark.todayBuriedCount !== undefined &&
                  selectedLandmark.todayBuriedCount > 0 && (
                    <div className='flex items-center gap-1.5'>
                      <Flame className='h-4 w-4 text-orange-400' />
                      <span className='font-medium text-orange-400'>
                        {selectedLandmark.todayBuriedCount}
                      </span>
                      <span className='text-zinc-500'>today</span>
                    </div>
                  )}
              </div>
            )}

            {/* 트렌딩 해시태그 */}
            {selectedLandmark.trendingHashtags &&
              selectedLandmark.trendingHashtags.length > 0 && (
                <div className='mt-3 flex flex-wrap gap-1.5'>
                  {selectedLandmark.trendingHashtags.map((hashtag) => (
                    <span
                      key={hashtag.tag}
                      className='bg-brand-secondary-muted text-brand-secondary rounded-full px-2 py-0.5 text-xs'
                    >
                      #{hashtag.tag}
                    </span>
                  ))}
                </div>
              )}
          </div>

          {/* 버튼 영역 - 모바일: 크게, 데스크톱: 작게 */}
          <div className='flex gap-2 border-t border-zinc-800 p-4 sm:p-3'>
            <Button
              asChild
              variant='brand'
              className='flex-1 py-3 text-base sm:py-2 sm:text-sm'
            >
              <Link
                href={`/bury?lat=${selectedLandmark.lat}&lng=${selectedLandmark.lng}&location=${encodeURIComponent(selectedLandmark.name)}${selectedLandmark.googlePlaceId ? `&placeId=${encodeURIComponent(selectedLandmark.googlePlaceId)}&placeName=${encodeURIComponent(selectedLandmark.name)}` : ''}`}
              >
                <Skull className='h-5 w-5 sm:h-4 sm:w-4' />
                Bury Here
              </Link>
            </Button>
            {selectedLandmark.slug && (
              <Button
                asChild
                variant='brand-outline'
                className='py-3 sm:py-2 sm:text-sm'
              >
                <Link href={`/place/${selectedLandmark.slug}`}>
                  View More
                  <ExternalLink className='h-4 w-4 sm:h-3.5 sm:w-3.5' />
                </Link>
              </Button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
