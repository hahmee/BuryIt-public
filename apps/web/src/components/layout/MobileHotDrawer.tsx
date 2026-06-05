'use client';

/**
 * MobileHotDrawer
 *
 * 모바일용 Hot 콘텐츠 바텀시트
 * - Hot Graves (인기 묘비)
 * - Trending Tags
 */

import { useRouter } from 'next/navigation';
import { useQuery } from '@urql/next';
import { Drawer } from 'vaul';
import { Loader2 } from 'lucide-react';
import { Fire, TrendUp, Flower, Skull } from '@phosphor-icons/react';
import {
  HOT_TOMBSTONES_QUERY,
  TRENDING_HASHTAGS_QUERY
} from '@/features/feed/api/queries';
import { BURIAL_STYLES } from '@/features/burial/types/burial-styles';

interface MobileHotDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface HotTombstone {
  id: string;
  title: string;
  burialStyle: string;
  anonymousName: string;
  respectCount: number;
}

interface TrendingHashtag {
  tag: string;
  count: number;
}

const TRENDING_LIMIT = 10; // 캐시 공유를 위해 통일된 limit

export function MobileHotDrawer({ open, onOpenChange }: MobileHotDrawerProps) {
  const router = useRouter();

  // Hot Graves
  const [{ data: hotData, fetching: hotFetching }] = useQuery({
    query: HOT_TOMBSTONES_QUERY,
    variables: { limit: 5 },
    pause: !open
  });

  // Trending Tags (캐시 공유를 위해 limit: 10 통일)
  const [{ data: trendingData, fetching: trendingFetching }] = useQuery({
    query: TRENDING_HASHTAGS_QUERY,
    variables: { limit: TRENDING_LIMIT },
    pause: !open
  });

  const hotTombstones: HotTombstone[] = hotData?.hotTombstones || [];
  // 8개만 표시
  const trendingHashtags: TrendingHashtag[] = (
    trendingData?.trendingHashtags || []
  ).slice(0, 8);

  const handleGraveClick = (id: string) => {
    router.push(`/grave/${id}`);
    onOpenChange(false);
  };

  const handleTagClick = (tag: string) => {
    router.push(`/?tag=${tag}`);
    onOpenChange(false);
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className='fixed inset-0 z-50 bg-black/60 backdrop-blur-sm' />
        <Drawer.Content className='fixed right-0 bottom-0 left-0 z-50 flex max-h-[80vh] flex-col rounded-t-2xl border-t border-zinc-700 bg-zinc-800 outline-none'>
          <Drawer.Title className='sr-only'>Hot Content</Drawer.Title>

          {/* Handle */}
          <div className='flex justify-center pt-3 pb-2'>
            <div className='h-1.5 w-12 rounded-full bg-zinc-500' />
          </div>

          {/* Header */}
          <div className='flex items-center gap-2 px-4 pb-3'>
            <Fire className='h-5 w-5 text-orange-500' weight='fill' />
            <h2 className='text-lg font-semibold text-white'>Hot Right Now</h2>
          </div>

          {/* Content */}
          <div className='flex-1 overflow-y-auto px-4 pb-8'>
            {/* Hot Graves */}
            <div className='mb-6'>
              <div className='mb-3 flex items-center gap-2 text-sm font-medium text-zinc-400'>
                <Skull className='h-4 w-4' weight='fill' />
                Top Graves
              </div>

              {hotFetching ? (
                <div className='flex items-center justify-center py-6'>
                  <Loader2 className='h-5 w-5 animate-spin text-zinc-500' />
                </div>
              ) : hotTombstones.length > 0 ? (
                <div className='space-y-2'>
                  {hotTombstones.map((tombstone, idx) => {
                    const style = BURIAL_STYLES.find(
                      (s) => s.id === tombstone.burialStyle
                    );
                    return (
                      <button
                        key={tombstone.id}
                        onClick={() => handleGraveClick(tombstone.id)}
                        className='flex w-full items-center gap-3 rounded-xl bg-zinc-800/50 p-3 text-left transition-all active:scale-[0.98] active:bg-zinc-800'
                      >
                        {/* Rank */}
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            idx === 0
                              ? 'bg-orange-500/20 text-orange-400'
                              : idx === 1
                                ? 'bg-zinc-600 text-zinc-300'
                                : idx === 2
                                  ? 'bg-amber-500/20 text-amber-400'
                                  : 'bg-zinc-700 text-zinc-500'
                          }`}
                        >
                          {idx + 1}
                        </span>

                        {/* Emoji */}
                        <span className='text-xl'>{style?.emoji || '🪦'}</span>

                        {/* Title */}
                        <div className='min-w-0 flex-1'>
                          <p className='truncate font-medium text-white'>
                            {tombstone.title}
                          </p>
                          <p className='text-xs text-zinc-500'>
                            {tombstone.anonymousName}
                          </p>
                        </div>

                        {/* Respects */}
                        <span className='flex items-center gap-1 text-sm text-pink-400'>
                          <Flower className='h-3.5 w-3.5' weight='fill' />
                          {tombstone.respectCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className='py-4 text-center text-sm text-zinc-500'>
                  No hot graves yet
                </p>
              )}
            </div>

            {/* Trending Tags */}
            <div>
              <div className='mb-3 flex items-center gap-2 text-sm font-medium text-zinc-400'>
                <TrendUp className='h-4 w-4' weight='fill' />
                Trending Tags
              </div>

              {trendingFetching ? (
                <div className='flex items-center justify-center py-6'>
                  <Loader2 className='h-5 w-5 animate-spin text-zinc-500' />
                </div>
              ) : trendingHashtags.length > 0 ? (
                <div className='flex flex-wrap gap-2'>
                  {trendingHashtags.map((hashtag) => (
                    <button
                      key={hashtag.tag}
                      onClick={() => handleTagClick(hashtag.tag)}
                      className='flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-2 text-sm transition-all active:scale-[0.97] active:bg-zinc-700'
                    >
                      <span className='text-violet-400'>#</span>
                      <span className='font-medium text-white'>
                        {hashtag.tag}
                      </span>
                      <span className='text-xs text-zinc-500'>
                        {hashtag.count}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className='py-4 text-center text-sm text-zinc-500'>
                  No trending tags yet
                </p>
              )}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
