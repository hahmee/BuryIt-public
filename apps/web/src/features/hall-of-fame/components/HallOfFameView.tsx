'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Flower2,
  Trophy,
  Clock,
  Crown,
  Medal,
  Loader2
} from 'lucide-react';
import { ToggleChip } from '@/components/ui/chip';
import { TopCard } from './TopCard';
import { ListCard } from './ListCard';
import { useAscendedTombstones } from '../hooks/useAscendedTombstones';
import type { AscendedTombstonesData, SortType } from '../types';

interface HallOfFameViewProps {
  /** @deprecated Hydration 사용 시 불필요. 호환성을 위해 유지 */
  initialData?: AscendedTombstonesData | null;
}

export function HallOfFameView({ initialData }: HallOfFameViewProps) {
  const [sort, setSort] = useState<SortType>('popular');
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const {
    tombstones,
    totalCount,
    totalRespects,
    fetching,
    hasMore,
    fetchMore
  } = useAscendedTombstones({ initialData, sort });

  // 무한스크롤
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !fetching) {
          fetchMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, fetching, fetchMore]);

  const top3 = sort === 'popular' ? tombstones.slice(0, 3) : [];
  const rest = sort === 'popular' ? tombstones.slice(3) : tombstones;

  return (
    <div className='min-h-screen overflow-x-hidden bg-[#0a0a0a]'>
      {/* Hero Header */}
      <div className='relative overflow-hidden border-b border-amber-500/20'>
        <div className='absolute inset-0 bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-transparent' />

        <div className='relative mx-auto max-w-4xl px-4 py-8 text-center md:py-12'>
          {/* Mobile: Compact layout */}
          <div className='flex items-center justify-center gap-4 md:block'>
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 12 }}
              className='flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/40 md:mx-auto md:mb-6 md:h-20 md:w-20'
            >
              <Trophy className='h-7 w-7 text-white md:h-10 md:w-10' />
            </motion.div>

            <div className='text-left md:text-center'>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className='text-2xl font-bold text-white md:mb-3 md:text-5xl'
              >
                Hall of Fame
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className='hidden text-zinc-400 md:mx-auto md:block md:max-w-lg'
              >
                They buried it. They overcame it. Now they shine.
                <br />
                <span className='text-zinc-500'>R.I.P. → Rise in Peace</span>
              </motion.p>
            </div>
          </div>

          {/* Stats - Compact on mobile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className='mt-4 flex justify-center gap-6 md:mt-8 md:gap-10'
          >
            <div>
              <div className='flex items-center justify-center gap-1.5 md:gap-2'>
                <Sparkles className='h-4 w-4 text-amber-400 md:h-5 md:w-5' />
                <span className='text-xl font-bold text-white md:text-3xl'>
                  {totalCount}
                </span>
              </div>
              <p className='text-xs text-zinc-500 md:text-sm'>Ascended</p>
            </div>
            <div className='h-10 w-px bg-zinc-800 md:h-12' />
            <div>
              <div className='flex items-center justify-center gap-1.5 md:gap-2'>
                <Flower2 className='h-4 w-4 text-pink-400 md:h-5 md:w-5' />
                <span className='text-xl font-bold text-white md:text-3xl'>
                  {totalRespects.toLocaleString()}
                </span>
              </div>
              <p className='text-xs text-zinc-500 md:text-sm'>Total Respects</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Sort Bar */}
      <div className='sticky top-0 z-20 border-b border-zinc-800/50 bg-[#0a0a0a]/80 backdrop-blur-xl'>
        <div className='mx-auto max-w-4xl px-4'>
          <div className='scrollbar-none flex items-center gap-1.5 overflow-x-auto py-2'>
            {[
              {
                value: 'popular',
                label: 'Most Respected',
                mobileLabel: 'Popular',
                icon: Flower2
              },
              {
                value: 'recent',
                label: 'Recently Ascended',
                mobileLabel: 'Recent',
                icon: Clock
              }
            ].map(({ value, label, mobileLabel, icon: Icon }) => (
              <ToggleChip
                key={value}
                variant='sort'
                size='sm'
                active={sort === value}
                onClick={() => setSort(value as SortType)}
                icon={<Icon className='h-3.5 w-3.5 md:h-4 md:w-4' />}
                className={`shrink-0 text-xs md:text-sm ${
                  sort === value ? 'bg-amber-500/20 text-amber-400' : ''
                }`}
              >
                <span className='md:hidden'>{mobileLabel}</span>
                <span className='hidden md:inline'>{label}</span>
              </ToggleChip>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='relative mx-auto max-w-4xl px-4 py-8'>
        {/* Loading state */}
        {fetching && tombstones.length === 0 && (
          <div className='flex justify-center py-20'>
            <Loader2 className='h-8 w-8 animate-spin text-amber-400' />
          </div>
        )}

        {/* Empty state */}
        {!fetching && tombstones.length === 0 && (
          <div className='py-20 text-center'>
            <Trophy className='mx-auto mb-4 h-16 w-16 text-zinc-700' />
            <p className='text-zinc-500'>No stars in the sky yet.</p>
            <p className='mt-2 text-sm text-zinc-600'>
              Be the first to let go and rise!
            </p>
          </div>
        )}

        {/* Top 3 Podium (only for popular sort) */}
        {sort === 'popular' && top3.length >= 3 && (
          <div className='mb-12'>
            <div className='mb-4 flex items-center gap-3 md:mb-6'>
              <Crown className='h-5 w-5 text-amber-400' />
              <h2 className='text-lg font-bold text-white'>Top Champions</h2>
            </div>

            {/* Desktop: Grid */}
            <div className='hidden gap-4 md:grid md:grid-cols-3'>
              {top3.map((tombstone, index) => (
                <motion.div
                  key={tombstone.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <TopCard tombstone={tombstone} rank={index + 1} />
                </motion.div>
              ))}
            </div>

            {/* Mobile: Horizontal Scroll */}
            <div className='-mx-4 md:hidden'>
              <div className='scrollbar-none flex gap-3 overflow-x-auto px-4 pb-2'>
                {top3.map((tombstone, index) => (
                  <motion.div
                    key={tombstone.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className='w-[280px] shrink-0'
                  >
                    <TopCard tombstone={tombstone} rank={index + 1} />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Rest of the list */}
        {rest.length > 0 && (
          <div className='space-y-4'>
            {sort === 'popular' && top3.length >= 3 && (
              <div className='mb-4 flex items-center gap-3'>
                <Medal className='h-5 w-5 text-zinc-500' />
                <h2 className='text-lg font-medium text-zinc-400'>
                  Other Champions
                </h2>
              </div>
            )}

            {rest.map((tombstone, index) => (
              <motion.div
                key={tombstone.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <ListCard
                  tombstone={tombstone}
                  rank={sort === 'popular' ? index + 4 : undefined}
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* Load more trigger */}
        <div ref={loadMoreRef} className='flex justify-center py-8'>
          {fetching && tombstones.length > 0 && (
            <Loader2 className='h-6 w-6 animate-spin text-amber-400' />
          )}
        </div>
      </div>
    </div>
  );
}
