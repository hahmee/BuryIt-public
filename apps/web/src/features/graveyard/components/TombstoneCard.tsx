'use client';

import { motion } from 'motion/react';
import { Flower2, MessageCircle, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { TombIcon, StarIcon } from '@/components/icons';
import { formatTitle } from '@/lib/utils';
import type { Tombstone } from '../types';

interface TombstoneCardProps {
  tombstone: Tombstone;
  onClick?: () => void;
  featured?: boolean;
}

export function TombstoneCard({
  tombstone,
  onClick,
  featured
}: TombstoneCardProps) {
  const formattedDate = new Date(tombstone.deathDate).toLocaleDateString(
    'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }
  );

  return (
    <motion.div
      className={`group relative cursor-pointer ${featured ? 'col-span-2 row-span-2' : ''}`}
      onClick={onClick}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {/* 카드 본체 */}
      <div
        className={`relative overflow-hidden rounded-lg border transition-all duration-300 ${
          tombstone.isAscended
            ? 'border-amber-500/40 bg-gradient-to-b from-amber-950/20 to-zinc-900/90'
            : 'border-zinc-800 bg-gradient-to-b from-zinc-800/50 to-zinc-900/90'
        } group-hover:border-zinc-600 group-hover:shadow-lg group-hover:shadow-black/20`}
      >
        {/* 상단 묘비 장식 */}
        <div
          className={`relative h-2 w-full ${
            tombstone.isAscended
              ? 'bg-gradient-to-r from-amber-600/30 via-amber-500/50 to-amber-600/30'
              : 'bg-gradient-to-r from-zinc-700/50 via-zinc-600/50 to-zinc-700/50'
          } `}
        />

        {/* Ascended 뱃지 */}
        {tombstone.isAscended && (
          <div className='absolute top-4 right-3 z-10'>
            <Badge className='border-amber-500/30 bg-amber-500/20 text-xs text-amber-400'>
              <Sparkles className='mr-1 h-3 w-3' />
              Ascended
            </Badge>
          </div>
        )}

        {/* 콘텐츠 */}
        <div className='p-4'>
          {/* 묘비/별 아이콘 */}
          <div
            className={`mx-auto mb-3 flex items-center justify-center ${featured ? 'h-24 w-20' : 'h-16 w-14'}`}
          >
            {tombstone.isAscended ? (
              <StarIcon size={featured ? '8xl' : '6xl'} />
            ) : (
              <TombIcon size={featured ? '8xl' : '6xl'} />
            )}
          </div>

          {/* 헤더 */}
          <div className='mb-3 text-center'>
            <h3
              className={`mb-1 leading-tight font-bold break-words text-white ${featured ? 'text-xl' : 'text-base'} `}
            >
              {formatTitle(tombstone.title)}
            </h3>
            <div className='text-xs text-zinc-500'>{formattedDate}</div>
          </div>

          {/* 구분선 */}
          <div className='mx-auto mb-3 h-px w-12 bg-zinc-700' />

          {/* 스토리 미리보기 */}
          <p
            className={`mb-3 leading-relaxed break-words text-zinc-400 ${featured ? 'line-clamp-4 text-sm' : 'line-clamp-2 text-xs'} `}
          >
            "{tombstone.story}"
          </p>

          {/* 해시태그 */}
          <div className='mb-3 flex flex-wrap gap-1'>
            {tombstone.hashtags.slice(0, featured ? 4 : 2).map((tag) => (
              <span
                key={tag}
                className='rounded bg-zinc-800/80 px-1.5 py-0.5 text-xs text-zinc-500'
              >
                #{tag}
              </span>
            ))}
            {tombstone.hashtags.length > (featured ? 4 : 2) && (
              <span className='px-1 text-xs text-zinc-600'>
                +{tombstone.hashtags.length - (featured ? 4 : 2)}
              </span>
            )}
          </div>

          {/* 푸터 */}
          <div className='flex items-center justify-between border-t border-zinc-800/50 pt-3'>
            <span className='text-xs text-zinc-600'>
              {tombstone.anonymousName}
            </span>
            <div className='flex items-center gap-3'>
              <span className='flex items-center gap-1 text-xs text-zinc-500'>
                <Flower2 className='h-3 w-3' />
                {tombstone.respectCount}
              </span>
              <span className='flex items-center gap-1 text-xs text-zinc-500'>
                <MessageCircle className='h-3 w-3' />
                {tombstone.commentCount}
              </span>
            </div>
          </div>
        </div>

        {/* 하단 묘비 장식 */}
        <div className='h-3 bg-gradient-to-t from-zinc-950 to-transparent' />
      </div>

      {/* 성불 글로우 효과 */}
      {tombstone.isAscended && (
        <div
          className='pointer-events-none absolute -inset-1 -z-10 rounded-lg opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100'
          style={{
            background:
              'radial-gradient(circle, rgba(251,191,36,0.15) 0%, transparent 70%)'
          }}
        />
      )}
    </motion.div>
  );
}
