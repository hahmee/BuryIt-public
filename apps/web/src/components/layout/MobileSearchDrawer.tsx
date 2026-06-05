'use client';

/**
 * MobileSearchDrawer
 *
 * 모바일용 검색 바텀시트
 * - 검색 입력
 * - 트렌딩 해시태그
 * - 검색 결과 (해시태그)
 */

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@urql/next';
import { Drawer } from 'vaul';
import { Loader2 } from 'lucide-react';
import { MagnifyingGlass, Hash, X, TrendUp } from '@phosphor-icons/react';
import {
  SEARCH_QUERY,
  TRENDING_HASHTAGS_QUERY
} from '@/features/feed/api/queries';

interface MobileSearchDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SearchResult {
  hashtags: Array<{ tag: string; usageCount: number }>;
}

export function MobileSearchDrawer({
  open,
  onOpenChange
}: MobileSearchDrawerProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Focus input when drawer opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setDebouncedQuery('');
    }
  }, [open]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Trending hashtags (캐시 공유를 위해 limit: 10 통일)
  const [{ data: trendingData }] = useQuery({
    query: TRENDING_HASHTAGS_QUERY,
    variables: { limit: 10 },
    pause: !open
  });

  // Search results
  const [{ data: searchData, fetching: searchFetching }] = useQuery({
    query: SEARCH_QUERY,
    variables: { query: debouncedQuery, hashtagLimit: 8, tombstoneLimit: 0 },
    pause: debouncedQuery.length < 2
  });

  // 8개만 표시
  const trendingHashtags = (trendingData?.trendingHashtags || []).slice(0, 8);
  const searchResults: SearchResult | null = searchData?.search || null;
  const hasSearchResults = searchResults && searchResults.hashtags.length > 0;
  const showSearchResults = debouncedQuery.length >= 2;

  const handleHashtagClick = (tag: string) => {
    router.push(`/?tag=${tag}`);
    onOpenChange(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/?search=${encodeURIComponent(query.trim())}`);
      onOpenChange(false);
    }
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className='fixed inset-0 z-50 bg-black/60 backdrop-blur-sm' />
        <Drawer.Content className='fixed right-0 bottom-0 left-0 z-50 flex max-h-[85vh] flex-col rounded-t-2xl border-t border-zinc-700 bg-zinc-800 outline-none'>
          <Drawer.Title className='sr-only'>Search</Drawer.Title>

          {/* Handle */}
          <div className='flex justify-center pt-3 pb-2'>
            <div className='h-1.5 w-12 rounded-full bg-zinc-500' />
          </div>

          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className='px-4 pb-3'>
            <div className='relative'>
              <MagnifyingGlass className='absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-500' />
              <input
                ref={inputRef}
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search graves, hashtags...'
                className='w-full rounded-xl border border-zinc-700 bg-zinc-800 py-3 pr-10 pl-12 text-base text-white placeholder:text-zinc-500 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 focus:outline-none'
              />
              {query && (
                <button
                  type='button'
                  onClick={() => {
                    setQuery('');
                    setDebouncedQuery('');
                    inputRef.current?.focus();
                  }}
                  className='absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-zinc-500 transition-colors hover:bg-zinc-700 hover:text-zinc-300'
                >
                  <X className='h-5 w-5' weight='bold' />
                </button>
              )}
            </div>
          </form>

          {/* Content */}
          <div className='flex-1 overflow-y-auto px-4 pb-8'>
            {/* Search Results */}
            {showSearchResults && (
              <div className='mb-6'>
                <div className='mb-3 flex items-center gap-2 text-sm font-medium text-zinc-400'>
                  <MagnifyingGlass className='h-4 w-4' />
                  Results
                </div>

                {searchFetching ? (
                  <div className='flex items-center justify-center py-8'>
                    <Loader2 className='h-6 w-6 animate-spin text-zinc-500' />
                  </div>
                ) : hasSearchResults ? (
                  <div className='space-y-1'>
                    {searchResults.hashtags.map((hashtag) => (
                      <button
                        key={hashtag.tag}
                        onClick={() => handleHashtagClick(hashtag.tag)}
                        className='flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all active:scale-[0.98] active:bg-zinc-800'
                      >
                        <div className='flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/20'>
                          <Hash
                            className='h-5 w-5 text-violet-400'
                            weight='bold'
                          />
                        </div>
                        <div className='flex-1'>
                          <span className='font-medium text-white'>
                            #{hashtag.tag}
                          </span>
                        </div>
                        <span className='text-sm text-zinc-500'>
                          {hashtag.usageCount.toLocaleString()} graves
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className='py-8 text-center text-sm text-zinc-500'>
                    No results for "{debouncedQuery}"
                  </div>
                )}
              </div>
            )}

            {/* Trending Hashtags (show when not searching) */}
            {!showSearchResults && trendingHashtags.length > 0 && (
              <div>
                <div className='mb-3 flex items-center gap-2 text-sm font-medium text-zinc-400'>
                  <TrendUp className='h-4 w-4' weight='bold' />
                  Trending
                </div>
                <div className='flex flex-wrap gap-2'>
                  {trendingHashtags.map(
                    (item: { tag: string; count: number }) => (
                      <button
                        key={item.tag}
                        onClick={() => handleHashtagClick(item.tag)}
                        className='flex items-center gap-2 rounded-full bg-zinc-800 px-4 py-2 text-sm transition-all active:scale-[0.97] active:bg-zinc-700'
                      >
                        <span className='text-violet-400'>#</span>
                        <span className='text-white'>{item.tag}</span>
                        <span className='text-xs text-zinc-500'>
                          {item.count}
                        </span>
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Search tip */}
            {!showSearchResults && (
              <div className='mt-6 rounded-xl bg-zinc-800/50 p-4 text-center'>
                <p className='text-sm text-zinc-500'>
                  Search for hashtags or keywords to find graves
                </p>
              </div>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
