'use client';

/**
 * MobileTombstoneSheet Component
 *
 * 모바일 전용 묘비 상세 바텀시트
 * - 마커 클릭 시 하단에서 슬라이드업
 * - 묘비 상세 정보 표시
 * - 헌화/공유/더보기 액션
 */

import type { BurialStyleId } from '@/features/burial/types/burial-styles';
import { getBurialStyle } from '@/features/burial/types/burial-styles';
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

export interface TombstoneData {
  id: string;
  title: string;
  story: string;
  deathDate: string;
  burialStyle?: string;
  image?: string;
  hashtags: string[];
  isAscended: boolean;
  respectCount: number;
  commentCount: number;
  location: {
    city?: string;
  };
  previewComments?: Array<{
    id: string;
    anonymousName: string;
    content: string;
  }>;
}

export interface MobileTombstoneSheetProps {
  tombstone: TombstoneData | null;
  onClose: () => void;
  onRespect: () => void;
  onShare: () => void;
  respectLoading: boolean;
  hasRespected: boolean;
  currentRespectCount: number;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MobileTombstoneSheet({
  tombstone,
  onClose,
  onRespect,
  onShare,
  respectLoading,
  hasRespected,
  currentRespectCount
}: MobileTombstoneSheetProps) {
  if (!tombstone) return null;

  const burialStyle = getBurialStyle(
    (tombstone.burialStyle as BurialStyleId) || 'tombstone'
  );

  return (
    <AnimatePresence>
      {tombstone && (
        <motion.div
          className='fixed right-0 bottom-0 left-0 z-40 max-h-[55vh] overflow-y-auto rounded-t-xl border-t border-zinc-800 bg-zinc-900/95 backdrop-blur-xl lg:hidden'
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          {/* Handle */}
          <div className='sticky top-0 z-10 flex justify-center bg-zinc-900/95 py-2'>
            <div className='h-1 w-8 rounded-full bg-zinc-600' />
          </div>

          <div className='px-4 pb-4'>
            {/* Header */}
            <div className='flex items-start gap-3'>
              <span className='shrink-0 text-2xl'>{burialStyle.emoji}</span>
              <div className='min-w-0 flex-1'>
                <h2 className='font-bold break-words text-white'>
                  {formatTitle(tombstone.title)}
                </h2>
                <p className='flex items-center gap-1 text-xs text-zinc-500'>
                  <MapPin className='h-3 w-3' />
                  {tombstone.location.city}
                  {tombstone.isAscended && (
                    <span className='ml-1 flex items-center gap-0.5 text-amber-400'>
                      <Sparkles className='h-3 w-3' /> Ascended
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={onClose}
                className='rounded-lg p-2.5 text-zinc-500 active:bg-zinc-800'
              >
                <X className='h-5 w-5' />
              </button>
            </div>

            {/* Image */}
            {tombstone.image && (
              <div className='mt-3 overflow-hidden rounded-lg'>
                <img
                  src={tombstone.image}
                  alt=''
                  className='h-32 w-full object-cover'
                />
              </div>
            )}

            {/* Date + Story */}
            <p className='mt-2 text-xs text-zinc-500'>
              {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </p>
            <p className='mt-1 text-sm break-words text-zinc-300'>
              &quot;{tombstone.story}&quot;
            </p>

            {/* Tags */}
            <div className='mt-3 flex flex-wrap gap-1'>
              {tombstone.hashtags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className='text-brand-secondary rounded-full bg-zinc-800 px-2 py-0.5 text-xs'
                >
                  #{tag}
                </span>
              ))}
              {tombstone.hashtags.length > 4 && (
                <span className='text-xs text-zinc-500'>
                  +{tombstone.hashtags.length - 4}
                </span>
              )}
            </div>

            {/* Comments Preview */}
            {tombstone.previewComments &&
              tombstone.previewComments.length > 0 && (
                <div className='mt-3 border-t border-zinc-800 pt-3'>
                  <p className='mb-2 text-xs text-zinc-500'>
                    {tombstone.commentCount} comments
                  </p>
                  {tombstone.previewComments.slice(0, 2).map((c) => (
                    <div
                      key={c.id}
                      className='mb-1 rounded-lg bg-zinc-800/50 p-2'
                    >
                      <span className='text-[10px] text-zinc-400'>
                        {c.anonymousName}
                      </span>
                      <p className='text-xs break-words text-zinc-300'>
                        {c.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}

            {/* Actions */}
            <div className='mt-4 flex gap-2'>
              <button
                onClick={onRespect}
                disabled={respectLoading}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 font-medium text-white transition-all ${
                  hasRespected
                    ? 'to-brand bg-gradient-to-r from-pink-600 ring-2 ring-pink-400/50'
                    : 'to-brand active:to-brand/80 bg-gradient-to-r from-pink-500 active:from-pink-400'
                } ${respectLoading ? 'opacity-50' : ''}`}
              >
                <Flower2
                  className={`h-4 w-4 ${hasRespected ? 'fill-current' : ''}`}
                />
                <span>{currentRespectCount}</span>
              </button>
              <button
                onClick={onShare}
                className='rounded-lg bg-zinc-800 p-2.5 text-zinc-400'
              >
                <Share2 className='h-4 w-4' />
              </button>
              <Link
                href={`/grave/${tombstone.id}`}
                className='rounded-lg bg-zinc-800 p-2.5 text-zinc-400'
              >
                <ExternalLink className='h-4 w-4' />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
