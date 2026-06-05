'use client';

/**
 * MobileGraveDetail
 *
 * 모바일 Map 페이지용 묘비 상세
 * - Respect (헌화) 기능
 * - Share 기능 (ShareSheet)
 * - 링크로 상세 페이지 이동
 */

import { useState, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronLeft,
  ExternalLink,
  Flower2,
  Share2,
  MapPin,
  Sparkles,
  Loader2,
  MessageCircle,
  Skull
} from 'lucide-react';
import { useRespect } from '@/features/map/hooks/useRespect';
import { useTombstone } from '@/features/tombstone/hooks/useTombstone';
import type { ShareData } from '@/components/share/ShareSheet';

// Lazy load ShareSheet (모달이므로 초기 로드 불필요)
const ShareSheet = dynamic(
  () => import('@/components/share/ShareSheet').then((mod) => mod.ShareSheet),
  { ssr: false }
);
import { CategoryIcon } from '@/components/ui/category-icon';
import { getCategoryDisplay } from '../TombstoneCard';
import { formatTitle } from '@/lib/utils';

// ============================================
// 타입 정의
// ============================================

export interface MobileGraveDetailProps {
  id: string;
  onBack: () => void;
  onClose: () => void;
}

// ============================================
// 컴포넌트
// ============================================

export function MobileGraveDetail({
  id,
  onBack,
  onClose: _onClose
}: MobileGraveDetailProps) {
  const [showShare, setShowShare] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 상세 데이터
  const { tombstone, fetching, error } = useTombstone(id);

  // Respect 훅
  const {
    isLoading: respectLoading,
    hasRespected,
    respectCount,
    toggleRespect
  } = useRespect({
    tombstoneId: id,
    initialHasRespected: tombstone?.hasRespected ?? false,
    initialRespectCount: tombstone?.respectCount ?? 0
  });

  // 카테고리 디스플레이
  const categoryDisplay = useMemo(
    () => getCategoryDisplay(tombstone?.category),
    [tombstone?.category]
  );

  // Share 데이터
  const shareData: ShareData | null = useMemo(() => {
    if (!tombstone) return null;
    return {
      id: tombstone.id,
      title: tombstone.title ?? '',
      deathDate: tombstone.deathDate ?? new Date().toISOString(),
      story: tombstone.story ?? '',
      respectCount: respectCount,
      anonymousName: tombstone.anonymousName ?? 'Anonymous',
      isAscended: tombstone.isAscended ?? false,
      imageUrl: tombstone.imageUrl ?? undefined,
      hashtags: tombstone.hashtags ?? []
    };
  }, [tombstone, respectCount]);

  // 로딩 상태
  if (fetching) {
    return (
      <div className='flex h-64 items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-zinc-600' />
      </div>
    );
  }

  // 에러 상태
  if (error || !tombstone) {
    return (
      <div className='flex h-64 flex-col items-center justify-center text-center'>
        <p className='text-base text-zinc-500'>Failed to load</p>
        <button onClick={onBack} className='mt-2 text-base text-zinc-400'>
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className='flex h-full flex-col'>
      {/* 헤더 - MobileGravesList와 동일한 구조 */}
      <div className='shrink-0 border-b border-zinc-700 bg-zinc-800'>
        {/* 뒤로가기 + 액션 버튼 */}
        <div className='flex items-center justify-between px-4 py-2'>
          <button
            onClick={onBack}
            className='flex h-11 w-11 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white'
          >
            <ChevronLeft className='h-6 w-6' />
          </button>

          {/* 액션 버튼들 */}
          <div className='flex items-center gap-2'>
            {/* Respect 버튼 */}
            <button
              onClick={toggleRespect}
              disabled={respectLoading}
              className={`flex h-11 items-center gap-1.5 rounded-full px-4 text-base font-medium text-white transition-all active:scale-[0.97] ${
                hasRespected
                  ? 'bg-gradient-to-r from-pink-600 to-pink-500'
                  : 'bg-gradient-to-r from-pink-500 to-pink-400'
              } ${respectLoading ? 'opacity-50' : ''}`}
            >
              {respectLoading ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                <Flower2 className='h-4 w-4' />
              )}
              <span>{respectCount}</span>
            </button>

            {/* Share 버튼 */}
            <button
              onClick={() => setShowShare(true)}
              className='flex h-11 w-11 items-center justify-center rounded-full bg-zinc-700 text-zinc-300 transition-colors hover:bg-zinc-600 active:scale-[0.97]'
            >
              <Share2 className='h-5 w-5' />
            </button>

            {/* Details 링크 */}
            <Link
              href={`/grave/${tombstone.id}`}
              className='flex h-11 w-11 items-center justify-center rounded-full bg-zinc-700 text-zinc-300 transition-colors hover:bg-zinc-600 active:scale-[0.97]'
            >
              <ExternalLink className='h-5 w-5' />
            </Link>
          </div>
        </div>
      </div>

      {/* 스크롤 콘텐츠 - MobileGravesList와 동일한 구조 */}
      <div
        ref={scrollRef}
        className='flex-1 overflow-y-auto overscroll-contain'
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className='min-w-0 p-4'>
          {/* 타이틀 */}
          <h2 className='text-lg font-bold break-words text-white'>
            {formatTitle(tombstone.title)}
          </h2>

          {/* 메타 정보 */}
          <div className='mt-2 flex flex-wrap items-center gap-2 text-sm'>
            {/* 위치 */}
            {tombstone.location && (
              <span className='flex items-center gap-1 text-zinc-500'>
                <MapPin className='h-3.5 w-3.5' />
                {tombstone.location.name ||
                  tombstone.location.city ||
                  tombstone.location.country}
              </span>
            )}
            {/* 카테고리 */}
            {categoryDisplay && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-sm font-medium ${categoryDisplay.color}`}
              >
                <CategoryIcon name={categoryDisplay.icon} size={14} />
                <span>{categoryDisplay.label}</span>
              </span>
            )}
            {/* 날짜 */}
            <span className='flex items-center gap-1 text-zinc-500'>
              <Skull className='h-3.5 w-3.5' />
              {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
            {/* 성불 뱃지 */}
            {tombstone.isAscended && (
              <span className='flex items-center gap-1 text-amber-400'>
                <Sparkles className='h-3.5 w-3.5' />
                Ascended
              </span>
            )}
          </div>

          {/* 이미지 */}
          {tombstone.imageUrl && (
            <div className='relative mt-4 h-40 overflow-hidden rounded-lg'>
              <Image
                src={tombstone.imageUrl}
                alt=''
                fill
                className='object-cover'
                sizes='100vw'
              />
            </div>
          )}

          {/* 스토리 */}
          <p className='mt-4 text-base leading-relaxed break-words text-zinc-300'>
            {tombstone.story}
          </p>

          {/* 해시태그 */}
          {tombstone.hashtags && tombstone.hashtags.length > 0 && (
            <div className='mt-4 flex flex-wrap gap-2'>
              {tombstone.hashtags.map((tag: string) => (
                <span key={tag} className='text-brand-secondary text-base'>
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* 통계 */}
          <div className='mt-4 flex items-center gap-4 text-sm text-zinc-500'>
            <span className='flex items-center gap-1'>
              <Flower2 className='h-4 w-4' />
              {respectCount}
            </span>
            <span className='flex items-center gap-1'>
              <MessageCircle className='h-4 w-4' />
              {tombstone.commentCount ?? 0} comments
            </span>
          </div>

          {/* 하단 여백 */}
          <div className='h-8' />
        </div>
      </div>

      {/* Share Sheet */}
      {shareData && (
        <ShareSheet
          isOpen={showShare}
          onClose={() => setShowShare(false)}
          data={shareData}
          shareUrl={
            typeof window !== 'undefined'
              ? `${window.location.origin}/tombstone/${tombstone.id}`
              : undefined
          }
        />
      )}
    </div>
  );
}
