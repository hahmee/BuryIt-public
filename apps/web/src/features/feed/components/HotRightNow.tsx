'use client';

import { Flame, TrendingUp, Flower2 } from 'lucide-react';
import Link from 'next/link';
import { BURIAL_STYLES } from '@/features/burial/types/burial-styles';
import { TombIcon } from '@/components/icons/TombIcon';
import { Chip } from '@/components/ui/chip';
import { formatTitle } from '@/lib/utils';
import { useHotTombstones } from '../hooks/useHotTombstones';
import { useTrendingHashtags } from '../hooks/useTrendingHashtags';

const TRENDING_DISPLAY_LIMIT = 5;

export function HotRightNow() {
  const { hotTombstones, fetching: hotFetching } = useHotTombstones();
  const { hashtags: trendingHashtags, fetching: trendingFetching } =
    useTrendingHashtags({ displayLimit: TRENDING_DISPLAY_LIMIT });

  return (
    <aside className='sticky top-20 space-y-4'>
      {/* Hot Right Now */}
      <div className='rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-4'>
        <h2 className='mb-3 flex items-center gap-2 text-sm font-semibold text-white'>
          <Flame className='h-4 w-4 text-orange-500' />
          Hot Right Now
        </h2>

        {hotFetching ? (
          <div className='space-y-3'>
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className='h-16 animate-pulse rounded-lg bg-zinc-800/50'
              />
            ))}
          </div>
        ) : hotTombstones.length > 0 ? (
          <div className='space-y-2'>
            {hotTombstones.map((tombstone) => {
              const style = BURIAL_STYLES.find(
                (s) => s.id === tombstone.burialStyle
              );
              return (
                <Link
                  key={tombstone.id}
                  href={`/grave/${tombstone.id}`}
                  className='block rounded-lg p-2 transition-colors hover:bg-zinc-800/50'
                >
                  <div className='flex items-start gap-2'>
                    <span className='text-lg'>
                      {style?.emoji || <TombIcon size='lg' />}
                    </span>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm font-medium text-white'>
                        {formatTitle(tombstone.title)}
                      </p>
                      <p className='flex items-center gap-1 text-xs text-zinc-500'>
                        <Flower2 className='h-3 w-3' />
                        {tombstone.respectCount}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className='text-center text-sm text-zinc-600'>No hot graves yet</p>
        )}
      </div>

      {/* Rising Tags */}
      <div className='rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-4'>
        <h2 className='mb-3 flex items-center gap-2 text-sm font-semibold text-white'>
          <TrendingUp className='h-4 w-4 text-purple-400' />
          Rising Tags
        </h2>

        {trendingFetching ? (
          <div className='space-y-2'>
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className='h-6 animate-pulse rounded bg-zinc-800/50'
              />
            ))}
          </div>
        ) : trendingHashtags.length > 0 ? (
          <div className='flex flex-wrap gap-2'>
            {trendingHashtags.map((hashtag) => (
              <Chip key={hashtag.tag} asChild variant='hashtag' size='sm'>
                <Link href={`/?tag=${hashtag.tag}`}>#{hashtag.tag}</Link>
              </Chip>
            ))}
          </div>
        ) : (
          <p className='text-center text-sm text-zinc-600'>No trending tags</p>
        )}
      </div>

      {/* Legal Links */}
      <div className='px-2 pt-2'>
        <nav className='flex flex-wrap gap-x-2 gap-y-1 text-xs text-zinc-600'>
          <Link href='/terms' className='hover:text-zinc-400 hover:underline'>
            Terms of Service
          </Link>
          <span>·</span>
          <Link href='/privacy' className='hover:text-zinc-400 hover:underline'>
            Privacy Policy
          </Link>
        </nav>
        <p className='mt-2 text-xs text-zinc-700'>
          © 2026 BuryIt. All rights reserved.
        </p>
      </div>
    </aside>
  );
}
