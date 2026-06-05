'use client';

/**
 * TombstoneCard
 *
 * MapView 사이드바용 묘비 카드 컴포넌트 (FeedCard 스타일)
 * - 데스크톱: 호버/선택 상태 지원
 * - 모바일: 터치 최적화 버전 (MobileTombstoneCard)
 * - React.memo로 불필요한 리렌더링 방지
 */

import { memo } from 'react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { MapPin, Sparkles, Flower2, MessageCircle, Skull } from 'lucide-react';
import { CategoryIcon } from '@/components/ui/category-icon';
import { CATEGORIES } from '@/constants/categories';
import { AnonymousIcon } from '@/components/ui/anonymous-icon';
import type {
  BaseTombstoneCardProps,
  SelectableTombstoneCardProps
} from '@/features/tombstone/types';
import { formatTitle } from '@/lib/utils';
import type { Tombstone, TombstoneCategory } from '@/gql/graphql';

// ============================================
// 유틸리티
// ============================================

export function getCategoryDisplay(
  category: TombstoneCategory | null | undefined
) {
  if (!category) return null;
  const cat = CATEGORIES.find(
    (c) => c.id === category.toLowerCase().replace('_', '-')
  );
  if (!cat) return null;
  return {
    icon: cat.icon,
    label: cat.label,
    color: cat.color
  };
}

// ============================================
// TombstoneCard (Desktop)
// ============================================

export interface TombstoneCardProps
  extends BaseTombstoneCardProps,
    SelectableTombstoneCardProps {
  onClick: () => void;
}

export const TombstoneCard = memo(function TombstoneCard({
  tombstone,
  isHovered,
  isSelected,
  onHover,
  onLeave,
  onClick
}: TombstoneCardProps) {
  const hashtags = tombstone.hashtags ?? [];
  const categoryDisplay = getCategoryDisplay(tombstone.category);

  // 시간 계산
  const timeAgo = tombstone.createdAt
    ? formatDistanceToNow(new Date(tombstone.createdAt), { addSuffix: true })
    : '';

  return (
    <article
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onClick}
      className={`group cursor-pointer border-b border-zinc-800/50 p-4 transition-colors ${
        isSelected
          ? 'bg-brand-secondary-muted'
          : isHovered
            ? 'bg-zinc-800/30'
            : 'hover:bg-zinc-800/20'
      }`}
    >
      <div className='flex gap-3'>
        {/* Left: User avatar */}
        <div className='shrink-0 pt-0.5'>
          <AnonymousIcon
            icon={tombstone.icon}
            size='md'
            isAscended={tombstone.isAscended}
          />
        </div>

        {/* Right: Content */}
        <div className='min-w-0 flex-1'>
          {/* Header: name · time · category */}
          <div className='flex flex-wrap items-center gap-x-2 gap-y-1 text-sm'>
            <span className='font-medium text-zinc-300'>
              {tombstone.anonymousName || 'Anonymous'}
            </span>
            <span className='text-zinc-600'>·</span>
            <span className='text-zinc-500'>{timeAgo}</span>
            {categoryDisplay && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${categoryDisplay.color}`}
              >
                <CategoryIcon name={categoryDisplay.icon} size={12} />
                <span>{categoryDisplay.label}</span>
              </span>
            )}
            {tombstone.isAscended && (
              <>
                <span className='text-zinc-600'>·</span>
                <span className='flex items-center gap-1 text-amber-400'>
                  <Sparkles className='h-3 w-3' />
                  <span className='text-xs'>Ascended</span>
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h3 className='group-hover:text-brand-secondary mt-1 text-sm font-semibold text-white'>
            {formatTitle(tombstone.title)}
          </h3>

          {/* Death date + location */}
          <p className='mt-0.5 text-xs text-zinc-600'>
            <Skull className='mr-1 inline h-3 w-3' />
            {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
            {tombstone.location && (
              <>
                <span className='mx-1.5'>·</span>
                <MapPin className='inline h-3 w-3' />{' '}
                {tombstone.location.name ||
                  tombstone.location.city ||
                  tombstone.location.country}
              </>
            )}
          </p>

          {/* Story - 2 lines max */}
          <p className='mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400'>
            "{tombstone.story}"
          </p>

          {/* Image thumbnail */}
          {tombstone.imageUrl && (
            <div className='relative mt-2 h-32 overflow-hidden rounded-lg border border-zinc-800'>
              <Image
                src={tombstone.imageUrl}
                alt=''
                fill
                className='object-cover'
                sizes='(max-width: 640px) 100vw, 400px'
              />
            </div>
          )}

          {/* Tags */}
          {hashtags.length > 0 && (
            <div className='mt-2 flex flex-wrap gap-1.5'>
              {hashtags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className='text-brand-secondary hover:text-brand-secondary text-xs'
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className='mt-2 flex items-center gap-4'>
            {/* Respects */}
            <span
              className={`flex items-center gap-1.5 text-sm ${
                tombstone.hasRespected ? 'text-pink-400' : 'text-zinc-500'
              }`}
            >
              <Flower2 className='h-4 w-4' />
              <span>{tombstone.respectCount ?? 0}</span>
            </span>

            {/* Comments */}
            <span className='flex items-center gap-1.5 text-sm text-zinc-500'>
              <MessageCircle className='h-4 w-4' />
              <span>{tombstone.commentCount ?? 0}</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
});

// ============================================
// MobileTombstoneCard (터치 최적화)
// ============================================

export interface MobileTombstoneCardProps {
  tombstone: Tombstone;
  isSelected: boolean;
  onClick: () => void;
}

export const MobileTombstoneCard = memo(function MobileTombstoneCard({
  tombstone,
  isSelected,
  onClick
}: MobileTombstoneCardProps) {
  const hashtags = tombstone.hashtags ?? [];
  const categoryDisplay = getCategoryDisplay(tombstone.category);

  // 시간 계산
  const timeAgo = tombstone.createdAt
    ? formatDistanceToNow(new Date(tombstone.createdAt), { addSuffix: true })
    : '';

  // 위치 문자열
  const locationStr = tombstone.location
    ? tombstone.location.name ||
      tombstone.location.city ||
      tombstone.location.country
    : null;

  return (
    <article
      onClick={onClick}
      className={`p-4 transition-all duration-150 active:scale-[0.99] active:bg-zinc-800/30 ${
        isSelected
          ? 'bg-violet-500/10 ring-1 ring-violet-500/30 ring-inset'
          : ''
      }`}
    >
      {/* Header: name · time */}
      <div className='flex items-center gap-2 text-sm'>
        <span className='font-medium text-zinc-300'>
          {tombstone.anonymousName || 'Anonymous'}
        </span>
        <span className='text-zinc-600'>·</span>
        <span className='text-zinc-500'>{timeAgo}</span>
        {tombstone.isAscended && (
          <Sparkles className='h-3.5 w-3.5 text-amber-400' />
        )}
      </div>

      {/* Title */}
      <h3 className='mt-1 text-[15px] leading-snug font-semibold text-white'>
        {formatTitle(tombstone.title)}
      </h3>

      {/* Meta: category · date · location */}
      <div className='mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500'>
        {categoryDisplay && (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${categoryDisplay.color}`}
          >
            <CategoryIcon name={categoryDisplay.icon} size={11} />
            <span>{categoryDisplay.label}</span>
          </span>
        )}
        <span className='flex items-center gap-1'>
          <Skull className='h-3 w-3' />
          {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
          })}
        </span>
        {locationStr && (
          <>
            <span className='text-zinc-700'>·</span>
            <span className='flex items-center gap-1 truncate'>
              <MapPin className='h-3 w-3 shrink-0' />
              <span className='truncate'>{locationStr}</span>
            </span>
          </>
        )}
      </div>

      {/* Story - 2 lines max */}
      <p className='mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400'>
        &quot;{tombstone.story}&quot;
      </p>

      {/* Image thumbnail */}
      {tombstone.imageUrl && (
        <div className='relative mt-2.5 h-32 overflow-hidden rounded-xl border border-zinc-800/50'>
          <Image
            src={tombstone.imageUrl}
            alt=''
            fill
            className='object-cover'
            sizes='100vw'
          />
        </div>
      )}

      {/* Tags */}
      {hashtags.length > 0 && (
        <div className='mt-2 flex flex-wrap gap-1.5'>
          {hashtags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className='text-brand-secondary text-xs font-medium'
            >
              #{tag}
            </span>
          ))}
          {hashtags.length > 3 && (
            <span className='text-xs text-zinc-600'>
              +{hashtags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className='mt-2.5 flex items-center gap-4'>
        <span
          className={`flex items-center gap-1.5 text-sm ${
            tombstone.hasRespected ? 'text-pink-400' : 'text-zinc-500'
          }`}
        >
          <Flower2 className='h-4 w-4' />
          <span>{tombstone.respectCount ?? 0}</span>
        </span>
        <span className='flex items-center gap-1.5 text-sm text-zinc-500'>
          <MessageCircle className='h-4 w-4' />
          <span>{tombstone.commentCount ?? 0}</span>
        </span>
      </div>
    </article>
  );
});

// ============================================
// CompactTombstoneCard (Master-Detail 리스트용)
// ============================================

export interface CompactTombstoneCardProps {
  tombstone: Tombstone;
  isSelected: boolean;
  onClick: () => void;
}

export const CompactTombstoneCard = memo(function CompactTombstoneCard({
  tombstone,
  isSelected,
  onClick
}: CompactTombstoneCardProps) {
  // 시간 계산 (간소화)
  const timeAgo = tombstone.createdAt
    ? formatDistanceToNow(new Date(tombstone.createdAt), { addSuffix: false })
    : '';

  return (
    <article
      onClick={onClick}
      className={`cursor-pointer border-b border-zinc-800/50 px-3 py-3 transition-all ${
        isSelected
          ? 'border-l-brand-secondary border-l-2 bg-zinc-800/50'
          : 'border-l-2 border-l-transparent hover:bg-zinc-800/30'
      }`}
    >
      <div className='flex gap-3'>
        {/* Left: Text content */}
        <div className='min-w-0 flex-1'>
          {/* Title */}
          <h3
            className={`line-clamp-1 text-base font-medium ${
              isSelected ? 'text-white' : 'text-zinc-300'
            }`}
          >
            {formatTitle(tombstone.title)}
          </h3>

          {/* Story preview - 1 line */}
          <p className='mt-1 line-clamp-1 text-sm text-zinc-500'>
            {tombstone.story}
          </p>

          {/* Meta (respects · time) */}
          <div className='mt-1.5 flex items-center gap-2 text-sm text-zinc-600'>
            <span className='flex items-center gap-1'>
              <Flower2 className='h-3.5 w-3.5' />
              {tombstone.respectCount ?? 0}
            </span>
            <span>·</span>
            <span>{timeAgo}</span>
            {tombstone.isAscended && (
              <>
                <span>·</span>
                <Sparkles className='h-3.5 w-3.5 text-amber-400' />
              </>
            )}
          </div>
        </div>

        {/* Right: Image thumbnail (only when available) */}
        {tombstone.imageUrl && (
          <div className='relative h-16 w-16 shrink-0 overflow-hidden rounded-lg'>
            <Image
              src={tombstone.imageUrl}
              alt=''
              fill
              className='object-cover'
              sizes='64px'
            />
          </div>
        )}
      </div>
    </article>
  );
});
