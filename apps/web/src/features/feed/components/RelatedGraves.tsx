'use client';

import { useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Sparkles, Flower2, Hash, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatTitle } from '@/lib/utils';
import { useRelatedTombstones } from '../hooks/useRelatedTombstones';

interface RelatedGravesProps {
  tombstoneId: string;
}

export function RelatedGraves({ tombstoneId }: RelatedGravesProps) {
  const loaderRef = useRef<HTMLDivElement>(null);

  const { items, fetching, hasMore, loadMore } = useRelatedTombstones({
    tombstoneId
  });

  // Intersection Observer로 무한스크롤 트리거
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting) {
        loadMore();
      }
    },
    [loadMore]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '100px',
      threshold: 0
    });

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [handleObserver]);

  return (
    <aside className='space-y-4'>
      {/* Header */}
      <div className='flex items-center gap-2 px-1'>
        <Sparkles className='h-4 w-4 text-white/50' />
        <h2 className='text-sm font-semibold text-white'>You Might Like</h2>
      </div>

      {/* Items */}
      <div className='space-y-2'>
        {items.map((tombstone) => (
          <Link
            key={tombstone.id}
            href={`/grave/${tombstone.id}`}
            className='group block rounded-lg bg-white/5 p-3 transition-colors hover:bg-white/10'
          >
            <div className='flex items-start gap-3'>
              <div className='min-w-0 flex-1'>
                <p className='line-clamp-1 text-sm font-medium text-white'>
                  {formatTitle(tombstone.title)}
                </p>
                <p className='line-clamp-2 text-xs text-white/40'>
                  {tombstone.story}
                </p>
                <div className='mt-1 flex items-center gap-2'>
                  <span className='flex items-center gap-1 text-xs text-white/40'>
                    <Flower2 className='h-3 w-3' />
                    {tombstone.respectCount}
                  </span>
                  {tombstone.hashtags.length > 0 && (
                    <span className='flex items-center gap-0.5 text-xs text-white/40'>
                      <Hash className='h-3 w-3' />
                      {tombstone.hashtags[0]}
                    </span>
                  )}
                </div>
              </div>
              {tombstone.imageUrl && (
                <div className='relative h-20 w-20 shrink-0 overflow-hidden rounded-lg'>
                  <Image
                    src={tombstone.imageUrl}
                    alt={tombstone.title}
                    fill
                    className='object-cover transition-transform group-hover:scale-110'
                    sizes='80px'
                  />
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Loading indicator / Intersection Observer target */}
      <div ref={loaderRef} className='py-2'>
        {fetching && (
          <div className='flex justify-center'>
            <Loader2 className='h-5 w-5 animate-spin text-white/40' />
          </div>
        )}
        {!hasMore && items.length > 0 && (
          <p className='text-center text-xs text-white/30'>
            No more graves to show
          </p>
        )}
      </div>

      {/* Empty state */}
      {!fetching && items.length === 0 && (
        <p className='py-4 text-center text-sm text-white/30'>
          No related graves found
        </p>
      )}
    </aside>
  );
}
