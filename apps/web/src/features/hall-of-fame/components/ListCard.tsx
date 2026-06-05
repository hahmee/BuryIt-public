'use client';

import Link from 'next/link';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Sparkles, Flower2 } from 'lucide-react';
import { Chip } from '@/components/ui/chip';
import { formatTitle } from '@/lib/utils';
import type { AscendedTombstone } from '../types';

interface ListCardProps {
  tombstone: AscendedTombstone;
  rank?: number;
}

export function ListCard({ tombstone, rank }: ListCardProps) {
  return (
    <Link
      href={`/grave/${tombstone.id}`}
      className='group relative flex gap-3 overflow-hidden rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-3 transition-all hover:border-amber-500/30 hover:bg-zinc-900/50 active:scale-[0.99] md:gap-4 md:p-4'
    >
      {/* Rank */}
      {rank && (
        <div className='flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-400 md:h-8 md:w-8 md:text-sm'>
          {rank}
        </div>
      )}

      {/* Content */}
      <div className='min-w-0 flex-1'>
        <div className='mb-0.5 flex items-center gap-2 md:mb-1'>
          <h3 className='truncate text-sm font-semibold text-white transition-colors group-hover:text-amber-400 md:text-base'>
            {formatTitle(tombstone.title)}
          </h3>
          <Sparkles className='h-3 w-3 flex-shrink-0 text-amber-400 md:h-3.5 md:w-3.5' />
        </div>
        <p className='mb-1.5 text-[11px] text-zinc-500 md:mb-2 md:text-xs'>
          by {tombstone.anonymousName}
        </p>

        {/* Overcome Story - Hidden on mobile for compact view */}
        {tombstone.ascensionStory && (
          <p className='mb-1.5 line-clamp-1 hidden text-sm break-words text-amber-200/60 md:mb-2 md:block'>
            &ldquo;{tombstone.ascensionStory}&rdquo;
          </p>
        )}

        {/* Tags & Stats */}
        <div className='flex items-center justify-between gap-2'>
          <div className='hidden flex-wrap gap-1 md:flex'>
            {tombstone.hashtags?.slice(0, 2).map((tag: string) => (
              <Chip key={tag} variant='default' size='xs'>
                #{tag}
              </Chip>
            ))}
          </div>
          <div className='flex items-center gap-2 text-[11px] md:gap-3 md:text-xs'>
            <span className='flex items-center gap-1 text-pink-400'>
              <Flower2 className='h-3 w-3 md:h-3.5 md:w-3.5' />
              {tombstone.respectCount?.toLocaleString() ?? 0}
            </span>
            {tombstone.ascendedAt && (
              <span className='text-zinc-600'>
                {formatDistanceToNow(new Date(tombstone.ascendedAt), {
                  addSuffix: true
                })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Image (오른쪽) - Smaller on mobile */}
      {tombstone.imageUrl && (
        <div className='relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg md:h-20 md:w-20'>
          <Image
            src={tombstone.imageUrl}
            alt={tombstone.title}
            fill
            className='object-cover transition-transform duration-300 group-hover:scale-105'
            sizes='(max-width: 768px) 64px, 80px'
          />
          <div className='absolute inset-0 bg-gradient-to-l from-transparent to-zinc-900/20' />
        </div>
      )}
    </Link>
  );
}
