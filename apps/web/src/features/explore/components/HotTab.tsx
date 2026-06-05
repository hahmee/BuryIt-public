'use client';

import Link from 'next/link';
import { Hash, Flame, TrendingUp, Flower2 } from 'lucide-react';
import { BURIAL_STYLES } from '@/features/burial/types/burial-styles';
import { TombIcon } from '@/components/icons/TombIcon';
import { formatTitle } from '@/lib/utils';
import type { HashtagItem, TrendingTombstone } from '../types';

interface HotTabProps {
  trendingHashtags: HashtagItem[];
  trendingTombstones: TrendingTombstone[];
  trendingFetching: boolean;
  tombstonesFetching: boolean;
  onShowAllTrending: () => void;
}

export function HotTab({
  trendingHashtags,
  trendingTombstones,
  trendingFetching,
  tombstonesFetching,
  onShowAllTrending
}: HotTabProps) {
  return (
    <div className='space-y-6'>
      {/* 인기 묘비 */}
      <div>
        <h2 className='mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-400'>
          <Flame className='h-4 w-4 text-orange-500' />
          Hot Graves
        </h2>

        {tombstonesFetching ? (
          <div className='space-y-3'>
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className='h-24 animate-pulse rounded-xl bg-zinc-800/50'
              />
            ))}
          </div>
        ) : trendingTombstones.length > 0 ? (
          <div className='space-y-2'>
            {trendingTombstones.map((tombstone) => {
              const style = BURIAL_STYLES.find(
                (s) => s.id === tombstone.burialStyle
              );
              return (
                <Link
                  key={tombstone.id}
                  href={`/grave/${tombstone.id}`}
                  className='block rounded-xl border border-zinc-800/50 p-4 transition-colors hover:bg-zinc-800/30'
                >
                  <div className='flex items-start gap-3'>
                    <span className='text-2xl'>
                      {style?.emoji || <TombIcon size='2xl' />}
                    </span>
                    <div className='min-w-0 flex-1'>
                      <h3 className='truncate font-medium text-white'>
                        {formatTitle(tombstone.title)}
                      </h3>
                      <p className='mt-1 line-clamp-2 text-sm text-zinc-500'>
                        {tombstone.story}
                      </p>
                      <div className='mt-2 flex items-center gap-3 text-xs text-zinc-600'>
                        <span className='flex items-center gap-1'>
                          <Flower2 className='h-3 w-3' />
                          {tombstone.respectCount}
                        </span>
                        <span>{tombstone.anonymousName}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className='py-4 text-center text-sm text-zinc-600'>
            No trending burials yet
          </p>
        )}
      </div>

      {/* 트렌딩 해시태그 미리보기 */}
      <div>
        <div className='mb-3 flex items-center justify-between'>
          <h2 className='flex items-center gap-2 text-sm font-semibold text-zinc-400'>
            <TrendingUp className='h-4 w-4' />
            Rising Tags
          </h2>
          <button
            onClick={onShowAllTrending}
            className='text-xs text-purple-400 hover:underline'
          >
            See all
          </button>
        </div>

        {trendingFetching ? (
          <div className='space-y-2'>
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className='h-16 animate-pulse rounded-xl bg-zinc-800/50'
              />
            ))}
          </div>
        ) : trendingHashtags.length > 0 ? (
          <div className='space-y-1'>
            {trendingHashtags.slice(0, 5).map((item, index) => (
              <Link
                key={item.tag}
                href={`/?tag=${item.tag}`}
                className='flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-zinc-800/30'
              >
                <span className='text-xs text-zinc-600'>{index + 1}</span>
                <div className='flex-1'>
                  <p className='font-medium text-white'>#{item.tag}</p>
                  <p className='text-xs text-zinc-600'>{item.count} burials</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className='rounded-lg border border-zinc-800/50 bg-zinc-900/30 px-4 py-8 text-center'>
      <Hash className='mx-auto h-12 w-12 text-zinc-700' />
      <p className='mt-4 text-zinc-500'>No trending hashtags yet</p>
      <p className='mt-1 text-sm text-zinc-600'>
        Be the first to bury something with a hashtag!
      </p>
    </div>
  );
}
