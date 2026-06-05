'use client';

import { TombIcon } from '@/components/icons/TombIcon';
import type { Tombstone } from '@/gql/graphql';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { ProfileBoundary } from '@/lib/observability/ProfileBoundary';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { FeedCard } from './FeedCard';

interface FeedListProps {
  tombstones: Tombstone[];
  basePath?: string;
  hasNextPage?: boolean;
  fetchingMore?: boolean;
  onLoadMore?: () => void;
}

const ESTIMATE_CARD_HEIGHT = 280;

export function FeedList({
  tombstones,
  basePath = '/grave',
  hasNextPage = false,
  fetchingMore = false,
  onLoadMore
}: FeedListProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const parentOffsetRef = useRef(0);

  useLayoutEffect(() => {
    parentOffsetRef.current = parentRef.current?.offsetTop ?? 0;
  }, []);

  const virtualizer = useWindowVirtualizer({
    count: tombstones.length,
    estimateSize: () => ESTIMATE_CARD_HEIGHT,
    overscan: 5,
    scrollMargin: parentOffsetRef.current
  });

  const { ref: sentinelRef, isIntersecting } = useIntersectionObserver({
    threshold: 0,
    rootMargin: '300px',
    enabled: hasNextPage && !fetchingMore
  });

  useEffect(() => {
    if (isIntersecting && hasNextPage && !fetchingMore && onLoadMore) {
      onLoadMore();
    }
  }, [isIntersecting, hasNextPage, fetchingMore, onLoadMore]);

  const items = virtualizer.getVirtualItems();

  return (
    <ProfileBoundary id='FeedList'>
      <div>
        <div
          ref={parentRef}
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            position: 'relative',
            width: '100%'
          }}
        >
          {items.map((virtualItem) => {
            const tombstone = tombstones[virtualItem.index];
            if (!tombstone) return null;
            return (
              <div
                key={tombstone.id}
                data-index={virtualItem.index}
                ref={virtualizer.measureElement}
                className='border-b border-zinc-800/30'
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${
                    virtualItem.start - virtualizer.options.scrollMargin
                  }px)`
                }}
              >
                <FeedCard
                  tombstone={tombstone}
                  basePath={basePath}
                  priority={virtualItem.index < 3}
                />
              </div>
            );
          })}
        </div>

        {hasNextPage && (
          <div ref={sentinelRef} aria-hidden style={{ height: 1 }} />
        )}

        {fetchingMore && (
          <div className='flex flex-col items-center justify-center py-12'>
            <motion.div
              className='text-5xl'
              animate={{
                y: [0, -15, 0],
                opacity: [0.5, 1, 0.5],
                scale: [1, 1.1, 1]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              👻
            </motion.div>
            <motion.p
              className='mt-3 text-sm text-zinc-500'
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              Summoning more souls...
            </motion.p>
          </div>
        )}

        {!hasNextPage && tombstones.length > 0 && (
          <motion.div
            className='flex flex-col items-center py-12 text-zinc-600'
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <TombIcon size='3xl' />
            <p className='mt-2 text-sm'>
              You&apos;ve reached the end of the graveyard
            </p>
            <p className='text-xs text-zinc-700'>No more souls to discover</p>
          </motion.div>
        )}
      </div>
    </ProfileBoundary>
  );
}
