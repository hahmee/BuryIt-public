'use client';

/**
 * PlaceDetailPanel
 *
 * MapView 사이드바용 장소 상세 패널 (place/{slug} 페이지 스타일)
 * - 장소 정보 헤더
 * - 통계 (buried, respects, today)
 * - 트렌딩 해시태그
 * - 해당 장소의 묘비 리스트
 * - Bury Here / View Full Page 버튼
 */

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  X,
  MapPin,
  Flame,
  Clock,
  Heart,
  Loader2,
  Plus,
  ExternalLink,
  TrendingUp
} from 'lucide-react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ProfileBoundary } from '@/lib/observability/ProfileBoundary';
import { ToggleChip } from '@/components/ui/chip';
import { getPlaceIcon } from '@/features/map/hooks/usePlacesInViewport';
import { CompactTombstoneCard } from './TombstoneCard';
import { usePlacePanel, type PlaceSortType } from '../hooks/usePlacePanel';
import type { IconValue } from './MapLandmarksDropdown';

// Sort 옵션 정의 (OCP: 새 옵션 추가 시 이 배열만 확장)
const SORT_OPTIONS: Array<{
  key: PlaceSortType;
  icon: typeof Flame;
}> = [
  { key: 'hot', icon: Flame },
  { key: 'new', icon: Clock },
  { key: 'respect', icon: Heart }
];

export interface PlaceDetailPanelProps {
  placeSlug: string;
  placeName?: string;
  placeIcon?: IconValue;
  onBack: () => void;
  onTombstoneSelect?: (id: string) => void;
}

export function PlaceDetailPanel({
  placeSlug,
  placeName,
  placeIcon,
  onBack,
  onTombstoneSelect
}: PlaceDetailPanelProps) {
  const {
    place,
    tombstones,
    fetching,
    hasNextPage,
    activeSort,
    setSort,
    loadMore
  } = usePlacePanel({ placeSlug });

  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: tombstones.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 120,
    overscan: 6
  });

  // Infinite Scroll via IntersectionObserver scoped to the scroll container
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage || fetching) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0, root: scrollRef.current, rootMargin: '300px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, fetching, loadMore]);

  // 아이콘 결정
  const iconValue =
    placeIcon ?? (place?.primaryType ? getPlaceIcon(place.primaryType) : null);
  const displayName = place?.name ?? placeName ?? 'Loading...';

  const renderIcon = () => {
    if (!iconValue) return <span className='shrink-0 text-xl'>📍</span>;
    if (typeof iconValue === 'string') {
      return <span className='shrink-0 text-xl'>{iconValue}</span>;
    }
    const IconComponent = iconValue;
    return (
      <IconComponent
        className='h-5 w-5 shrink-0 text-zinc-400'
        weight='light'
      />
    );
  };

  return (
    <ProfileBoundary id='PlaceDetailPanel'>
      <div className='flex h-full flex-col'>
        {/* Header */}
        <div className='shrink-0 border-b border-zinc-800 px-4 py-3'>
          <div className='flex items-center gap-3'>
            <div className='flex min-w-0 flex-1 items-center gap-2'>
              {renderIcon()}
              <div className='min-w-0'>
                <h2 className='truncate text-sm font-semibold text-white'>
                  {displayName}
                </h2>
                {place?.city && (
                  <p className='truncate text-xs text-zinc-500'>
                    <MapPin className='mr-0.5 inline h-3 w-3' />
                    {place.city}
                    {place.country && `, ${place.country}`}
                  </p>
                )}
              </div>
            </div>
            {/* Close Button */}
            <button
              onClick={onBack}
              className='flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-white'
              title='Close'
            >
              <X className='h-4 w-4' />
            </button>
          </div>
        </div>

        {/* Stats */}
        {place && (
          <div className='grid shrink-0 grid-cols-3 gap-2 border-b border-zinc-800 px-4 py-3'>
            <div className='text-center'>
              <p className='text-lg font-bold text-white'>
                {place.tombstoneCount}
              </p>
              <p className='text-[10px] text-zinc-500'>Buried</p>
            </div>
            <div className='text-center'>
              <p className='text-lg font-bold text-pink-400'>
                {place.totalRespects}
              </p>
              <p className='text-[10px] text-zinc-500'>Respects</p>
            </div>
            <div className='text-center'>
              <p className='text-lg font-bold text-emerald-400'>
                {place.todayBuriedCount ?? 0}
              </p>
              <p className='text-[10px] text-zinc-500'>Today</p>
            </div>
          </div>
        )}

        {/* Trending Hashtags */}
        {place?.trendingHashtags && place.trendingHashtags.length > 0 && (
          <div className='shrink-0 border-b border-zinc-800 px-4 py-2'>
            <div className='mb-1.5 flex items-center gap-1 text-[10px] font-medium text-zinc-500'>
              <TrendingUp className='h-3 w-3' />
              Trending
            </div>
            <div className='flex flex-wrap gap-1.5'>
              {place.trendingHashtags.slice(0, 6).map((h) => (
                <span
                  key={h.tag}
                  className='text-brand-secondary rounded-full bg-zinc-800 px-2 py-0.5 text-xs'
                >
                  #{h.tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Sort Tabs */}
        <div className='flex shrink-0 items-center justify-between border-b border-zinc-800 px-4 py-2'>
          <span className='text-[11px] text-zinc-500'>
            {fetching && tombstones.length === 0 ? (
              <Loader2 className='h-3 w-3 animate-spin' />
            ) : (
              <>{tombstones.length} stories</>
            )}
          </span>
          <div className='flex gap-1'>
            {SORT_OPTIONS.map((opt) => (
              <ToggleChip
                key={opt.key}
                variant='sort'
                size='icon'
                active={activeSort === opt.key}
                onClick={() => setSort(opt.key)}
                icon={<opt.icon className='h-4 w-4' />}
                title={opt.key}
              />
            ))}
          </div>
        </div>

        {/* Tombstones List */}
        <div ref={scrollRef} className='flex-1 overflow-y-auto'>
          {fetching && tombstones.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-8'>
              <Loader2 className='h-6 w-6 animate-spin text-zinc-600' />
            </div>
          ) : tombstones.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-8 text-center'>
              <p className='text-xs text-zinc-500'>No stories yet</p>
              <p className='mt-1 text-[10px] text-zinc-600'>
                Be the first to bury here!
              </p>
            </div>
          ) : (
            <div
              style={{
                height: `${virtualizer.getTotalSize()}px`,
                position: 'relative',
                width: '100%'
              }}
            >
              {virtualizer.getVirtualItems().map((virtualItem) => {
                const tombstone = tombstones[virtualItem.index];
                if (!tombstone) return null;
                return (
                  <div
                    key={tombstone.id}
                    data-index={virtualItem.index}
                    ref={virtualizer.measureElement}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${virtualItem.start}px)`
                    }}
                  >
                    <CompactTombstoneCard
                      tombstone={tombstone}
                      isSelected={false}
                      onClick={() => onTombstoneSelect?.(tombstone.id)}
                    />
                  </div>
                );
              })}
            </div>
          )}
          {hasNextPage && (
            <div ref={sentinelRef} aria-hidden style={{ height: 1 }} />
          )}
          {fetching && tombstones.length > 0 && (
            <div className='flex justify-center py-3'>
              <Loader2 className='h-4 w-4 animate-spin text-zinc-600' />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className='flex shrink-0 gap-2 border-t border-zinc-800 bg-zinc-900/95 p-3'>
          <Link
            href={`/bury?place=${placeSlug}`}
            className='bg-brand hover:bg-brand/80 flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-medium text-white transition-colors'
          >
            <Plus className='h-4 w-4' />
            Bury Here
          </Link>
          <Link
            href={`/place/${placeSlug}`}
            className='flex items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white'
          >
            <ExternalLink className='h-4 w-4' />
          </Link>
        </div>
      </div>
    </ProfileBoundary>
  );
}
