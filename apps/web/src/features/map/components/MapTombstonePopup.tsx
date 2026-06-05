'use client';

/**
 * MapTombstonePopup Component
 *
 * 지도에서 묘비 선택 시 표시되는 상세 팝업 (데스크톱)
 * - Airbnb 스타일 플로팅 카드
 * - 묘비 정보 + 헌화/공유 버튼
 */

import {
  getBurialStyle,
  type BurialStyleId
} from '@/features/burial/types/burial-styles';
import {
  ExternalLink,
  Flower2,
  MapPin,
  Share2,
  Sparkles,
  X
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { formatTitle } from '@/lib/utils';

// ============================================
// 타입 정의
// ============================================

export interface TombstonePopupData {
  id: string;
  title: string;
  story: string;
  deathDate: string;
  location: {
    city?: string;
    country?: string;
  };
  burialStyle?: string;
  isAscended: boolean;
  ascensionStory?: string | null;
  hashtags: string[];
  image?: string | null;
  respectCount: number;
  anonymousName: string;
}

export interface MapTombstonePopupProps {
  // 데이터
  tombstone: TombstonePopupData | null;
  position: { x: number; y: number } | null;
  isLoading?: boolean;

  // 헌화 상태
  hasRespected: boolean;
  respectCount: number;
  respectLoading?: boolean;

  // 이벤트 핸들러
  onClose: () => void;
  onToggleRespect: () => void;
  onShare: () => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapTombstonePopup({
  tombstone,
  position,
  isLoading = false,
  hasRespected,
  respectCount,
  respectLoading = false,
  onClose,
  onToggleRespect,
  onShare
}: MapTombstonePopupProps) {
  // position이 없으면 표시하지 않음
  if (!position) return null;

  return (
    <AnimatePresence>
      <motion.div
        className='pointer-events-none absolute inset-0 z-40 hidden lg:block'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop for closing */}
        <div
          className='pointer-events-auto absolute inset-0'
          onClick={onClose}
        />

        {/* Floating Card */}
        <motion.div
          className='pointer-events-auto absolute w-80'
          style={{
            left: Math.min(
              Math.max(position.x + 30, 16),
              typeof window !== 'undefined' ? window.innerWidth - 340 : 400
            ),
            top: Math.min(
              Math.max(position.y - 180, 80),
              typeof window !== 'undefined' ? window.innerHeight - 450 : 300
            )
          }}
          initial={{ scale: 0.9, opacity: 0, x: -10 }}
          animate={{ scale: 1, opacity: 1, x: 0 }}
          exit={{ scale: 0.9, opacity: 0, x: -10 }}
          transition={{ type: 'spring', damping: 25, stiffness: 400 }}
        >
          <div className='max-h-[70vh] overflow-hidden rounded-2xl border border-zinc-700/50 bg-zinc-900/95 shadow-2xl backdrop-blur-xl'>
            {/* Close Button */}
            <button
              onClick={onClose}
              className='absolute top-2 right-2 z-10 rounded-lg bg-zinc-800/80 p-1 text-zinc-400 hover:bg-zinc-700 hover:text-white'
            >
              <X className='h-4 w-4' />
            </button>

            {/* Loading State */}
            {isLoading || !tombstone ? (
              <div className='p-4'>
                <div className='flex items-start gap-3'>
                  <div className='h-8 w-8 animate-pulse rounded-full bg-zinc-700' />
                  <div className='flex-1 space-y-2'>
                    <div className='h-4 w-3/4 animate-pulse rounded bg-zinc-700' />
                    <div className='h-3 w-1/2 animate-pulse rounded bg-zinc-700' />
                  </div>
                </div>
                <div className='mt-4 space-y-2'>
                  <div className='h-3 w-full animate-pulse rounded bg-zinc-700' />
                  <div className='h-3 w-5/6 animate-pulse rounded bg-zinc-700' />
                  <div className='h-3 w-4/6 animate-pulse rounded bg-zinc-700' />
                </div>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className='flex items-start gap-3 p-3'>
                  {(() => {
                    const burialStyle = getBurialStyle(
                      (tombstone.burialStyle as BurialStyleId) || 'tombstone'
                    );
                    return (
                      <span className='text-2xl'>{burialStyle.emoji}</span>
                    );
                  })()}
                  <div className='min-w-0 flex-1'>
                    <h2 className='truncate font-bold text-white'>
                      {formatTitle(tombstone.title)}
                    </h2>
                    <p className='flex items-center gap-1 text-xs text-zinc-500'>
                      <MapPin className='h-3 w-3' />
                      {tombstone.location.city || 'Unknown'}
                      {tombstone.isAscended && (
                        <span className='ml-1 flex items-center gap-0.5 text-amber-400'>
                          <Sparkles className='h-3 w-3' /> Ascended
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Content - Scrollable */}
                <div className='max-h-72 overflow-y-auto px-3 pb-3'>
                  {/* Image */}
                  {tombstone.image && (
                    <div className='mb-3 overflow-hidden rounded-lg'>
                      <img
                        src={tombstone.image}
                        alt=''
                        className='h-32 w-full object-cover'
                      />
                    </div>
                  )}

                  {/* Date + Story */}
                  <p className='mb-1 text-xs text-zinc-500'>
                    {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                  <p className='mb-3 text-sm leading-relaxed text-zinc-300'>
                    &quot;{tombstone.story}&quot;
                  </p>

                  {/* Ascension Story */}
                  {tombstone.isAscended && tombstone.ascensionStory && (
                    <div className='mb-3 rounded-lg bg-amber-500/10 p-2'>
                      <p className='text-xs text-amber-400'>
                        ✨ {tombstone.ascensionStory}
                      </p>
                    </div>
                  )}

                  {/* Tags */}
                  {tombstone.hashtags.length > 0 && (
                    <div className='mb-3 flex flex-wrap gap-1'>
                      {tombstone.hashtags.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className='text-brand-secondary rounded-full bg-zinc-800 px-2 py-0.5 text-xs'
                        >
                          #{tag}
                        </span>
                      ))}
                      {tombstone.hashtags.length > 5 && (
                        <span className='text-xs text-zinc-500'>
                          +{tombstone.hashtags.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className='flex items-center gap-2 border-t border-zinc-800 p-3'>
                  <button
                    onClick={onToggleRespect}
                    disabled={respectLoading}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-white transition-all ${
                      hasRespected
                        ? 'to-brand bg-gradient-to-r from-pink-600 ring-2 ring-pink-400/50'
                        : 'to-brand hover:to-brand/80 bg-gradient-to-r from-pink-500 hover:from-pink-400'
                    } ${respectLoading ? 'opacity-50' : ''}`}
                  >
                    <Flower2
                      className={`h-4 w-4 ${hasRespected ? 'fill-current' : ''}`}
                    />
                    <span>{respectCount}</span>
                  </button>
                  <button
                    onClick={onShare}
                    className='rounded-lg bg-zinc-800 p-2 text-zinc-400 hover:text-white'
                  >
                    <Share2 className='h-4 w-4' />
                  </button>
                  <Link
                    href={`/grave/${tombstone.id}`}
                    className='rounded-lg bg-zinc-800 p-2 text-zinc-400 hover:text-white'
                  >
                    <ExternalLink className='h-4 w-4' />
                  </Link>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
