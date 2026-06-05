'use client';

/**
 * MobileGravesList
 *
 * 모바일 Map 페이지용 묘비 리스트
 * - 정렬 필터 + 해시태그 필터
 * - 무한 스크롤
 * - 세련된 빈 상태 UI
 */

import { useRef, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Fire, Clock, Heart, X, Skull } from '@phosphor-icons/react';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { MobileTombstoneCard } from '../TombstoneCard';
import type { Tombstone } from '@/gql/graphql';

// ============================================
// 타입 정의
// ============================================

type SortType = 'hot' | 'new' | 'respect';

export interface MobileGravesListProps {
  tombstones: Tombstone[];
  totalCount: number;
  fetching: boolean;
  fetchingMore: boolean;
  hasNextPage: boolean;
  fetchMore: () => void;

  sort: SortType;
  hashtag: string | null;
  selectedId: string | null;

  onSortChange: (sort: SortType) => void;
  onHashtagChange: (hashtag: string | null) => void;
  onSelectTombstone: (id: string) => void;
}

// ============================================
// 상수
// ============================================

const SORT_OPTIONS: { key: SortType; label: string; icon: typeof Fire }[] = [
  { key: 'hot', label: 'Hot', icon: Fire },
  { key: 'new', label: 'New', icon: Clock },
  { key: 'respect', label: 'Mourned', icon: Heart }
];

// ============================================
// 컴포넌트
// ============================================

export function MobileGravesList({
  tombstones,
  totalCount,
  fetching,
  fetchingMore,
  hasNextPage,
  fetchMore,
  sort,
  hashtag,
  selectedId,
  onSortChange,
  onHashtagChange,
  onSelectTombstone
}: MobileGravesListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Infinite scroll
  const { ref: loadMoreRef, isIntersecting } = useIntersectionObserver({
    threshold: 0,
    rootMargin: '100px',
    enabled: hasNextPage && !fetchingMore
  });

  useEffect(() => {
    if (isIntersecting && hasNextPage && !fetchingMore) {
      fetchMore();
    }
  }, [isIntersecting, hasNextPage, fetchingMore, fetchMore]);

  return (
    <div className='flex h-full flex-col'>
      {/* 헤더: 정렬 탭 + 카운트 */}
      <div className='shrink-0 border-b border-zinc-700 bg-zinc-800'>
        {/* 정렬 탭 */}
        <div className='flex gap-1 px-4 pt-2 pb-2'>
          {SORT_OPTIONS.map((opt) => {
            const isActive = sort === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => onSortChange(opt.key)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-base font-medium transition-all duration-200 active:scale-[0.97] ${
                  isActive
                    ? 'bg-zinc-700/80 text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <opt.icon
                  className='h-4 w-4'
                  weight={isActive ? 'fill' : 'regular'}
                />
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* 해시태그 필터 + 카운트 */}
        <div className='flex items-center justify-between px-4 pb-2'>
          <div className='flex items-center gap-2'>
            {hashtag ? (
              <button
                onClick={() => onHashtagChange(null)}
                className='flex items-center gap-1.5 rounded-full bg-violet-500/20 py-1 pr-2 pl-2.5 text-base font-medium text-violet-300 transition-colors hover:bg-violet-500/30'
              >
                <span>#{hashtag}</span>
                <X className='h-3.5 w-3.5' weight='bold' />
              </button>
            ) : (
              <span className='text-sm text-zinc-500'>All tags</span>
            )}
          </div>
          <div className='text-sm text-zinc-500'>
            {fetching ? (
              <Loader2 className='h-3 w-3 animate-spin' />
            ) : (
              <>
                <span className='font-semibold text-zinc-300'>
                  {totalCount}
                </span>{' '}
                <span className='text-zinc-500'>graves</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 리스트 */}
      <div
        ref={scrollRef}
        className='flex-1 overflow-y-auto overscroll-contain'
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {fetching && tombstones.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-16'>
            <div className='relative'>
              <Skull className='h-12 w-12 text-zinc-700' weight='thin' />
              <Loader2 className='absolute -right-1 -bottom-1 h-5 w-5 animate-spin text-violet-400' />
            </div>
            <p className='mt-3 text-base text-zinc-500'>Digging up graves...</p>
          </div>
        ) : tombstones.length === 0 ? (
          <div className='flex flex-col items-center justify-center px-8 py-16 text-center'>
            <div className='flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800/50'>
              <Skull className='h-8 w-8 text-zinc-600' weight='thin' />
            </div>
            <p className='mt-4 text-base font-medium text-zinc-400'>
              The graveyard is quiet
            </p>
            <p className='mt-1 text-sm text-zinc-600'>
              No graves found in this area.
              <br />
              Try zooming out or exploring elsewhere.
            </p>
          </div>
        ) : (
          <div className='divide-y divide-zinc-800/30'>
            {tombstones.map((tombstone, index) => (
              <div
                key={tombstone.id}
                ref={index === tombstones.length - 1 ? loadMoreRef : undefined}
              >
                <MobileTombstoneCard
                  tombstone={tombstone}
                  isSelected={selectedId === tombstone.id}
                  onClick={() => onSelectTombstone(tombstone.id)}
                />
              </div>
            ))}
            {fetchingMore && (
              <div className='flex items-center justify-center gap-2 py-6 text-base text-zinc-500'>
                <Loader2 className='h-4 w-4 animate-spin' />
                <span>Loading more...</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
