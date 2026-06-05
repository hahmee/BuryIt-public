'use client';

/**
 * MobileSearchBar
 *
 * 모바일 Map 페이지용 검색바
 * - 상단 고정, safe area 대응
 * - 뒤로가기 버튼 + 검색 입력
 * - 검색 결과 드롭다운
 */

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  Search,
  Loader2,
  MapPin,
  Hash,
  X,
  TrendingUp
} from 'lucide-react';
import type { PlacePrediction } from '@/features/map/hooks/useMapSearch';
import type { HashtagResult } from '@/features/map/hooks/useMapSearch';

// ============================================
// 타입 정의
// ============================================

export interface MobileSearchBarProps {
  searchQuery: string;
  searchResults: PlacePrediction[];
  hashtagResults: HashtagResult[];
  isSearching: boolean;
  showSearchResults: boolean;
  trendingHashtags: HashtagResult[];

  onSearchChange: (query: string) => void;
  onSearchResultClick: (result: PlacePrediction) => void;
  onHashtagClick: (tag: string) => void;
  onFocus: () => void;
  onBlur: () => void;
}

// ============================================
// 컴포넌트
// ============================================

export function MobileSearchBar({
  searchQuery,
  searchResults,
  hashtagResults,
  isSearching,
  showSearchResults,
  trendingHashtags,
  onSearchChange,
  onSearchResultClick,
  onHashtagClick,
  onFocus,
  onBlur
}: MobileSearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const blurTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    onFocus();
  }, [onFocus]);

  const handleBlur = useCallback(() => {
    blurTimeoutRef.current = setTimeout(() => {
      setIsFocused(false);
      onBlur();
    }, 200);
  }, [onBlur]);

  const handleResultClick = useCallback(
    (result: PlacePrediction) => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
      onSearchResultClick(result);
      setIsFocused(false);
      inputRef.current?.blur();
    },
    [onSearchResultClick]
  );

  const handleHashtagClick = useCallback(
    (tag: string) => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
      onHashtagClick(tag);
      setIsFocused(false);
      inputRef.current?.blur();
    },
    [onHashtagClick]
  );

  const handleClear = useCallback(() => {
    onSearchChange('');
    inputRef.current?.focus();
  }, [onSearchChange]);

  const showDropdown = isFocused && showSearchResults;
  const hasResults =
    searchResults.length > 0 ||
    hashtagResults.length > 0 ||
    trendingHashtags.length > 0;

  return (
    <div
      className='absolute inset-x-0 top-0 z-30'
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className='p-4'>
        {/* 검색바 */}
        <div className='flex items-center gap-2'>
          {/* 뒤로가기 */}
          <Link
            href='/'
            className='flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-zinc-900 shadow-lg'
          >
            <ChevronLeft className='h-5 w-5' />
          </Link>

          {/* 검색 입력 */}
          <div className='relative flex-1'>
            <div className='flex h-11 items-center gap-2 rounded-full bg-white px-4 shadow-lg'>
              {isSearching ? (
                <Loader2 className='h-4 w-4 shrink-0 animate-spin text-zinc-400' />
              ) : (
                <Search className='h-4 w-4 shrink-0 text-zinc-400' />
              )}
              <input
                ref={inputRef}
                type='text'
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={handleFocus}
                onBlur={handleBlur}
                placeholder='Search places or #hashtags...'
                className='min-w-0 flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400'
              />
              {searchQuery && (
                <button
                  onClick={handleClear}
                  className='shrink-0 text-zinc-400'
                >
                  <X className='h-4 w-4' />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 검색 결과 드롭다운 */}
        <AnimatePresence>
          {showDropdown && hasResults && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className='mt-2 max-h-[60vh] overflow-y-auto rounded-2xl bg-zinc-900 shadow-xl'
            >
              {/* 해시태그 결과 */}
              {hashtagResults.length > 0 && (
                <div className='border-b border-zinc-800 p-3'>
                  <p className='mb-2 text-xs font-medium text-zinc-500'>
                    Hashtags
                  </p>
                  <div className='flex flex-wrap gap-2'>
                    {hashtagResults.slice(0, 5).map((h) => (
                      <button
                        key={h.tag}
                        onClick={() => handleHashtagClick(h.tag)}
                        className='flex h-9 items-center gap-1 rounded-full bg-zinc-800 px-3 text-sm text-white transition-colors hover:bg-zinc-700'
                      >
                        <Hash className='h-3 w-3 text-zinc-400' />
                        {h.tag}
                        <span className='text-xs text-zinc-500'>
                          ({h.count})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 장소 결과 */}
              {searchResults.length > 0 && (
                <div className='border-b border-zinc-800'>
                  <p className='px-3 pt-3 text-xs font-medium text-zinc-500'>
                    Places
                  </p>
                  {searchResults.slice(0, 5).map((result) => (
                    <button
                      key={result.placeId}
                      onClick={() => handleResultClick(result)}
                      className='flex w-full items-center gap-3 px-3 py-3 transition-colors hover:bg-zinc-800'
                    >
                      <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-800'>
                        <MapPin className='h-4 w-4 text-zinc-400' />
                      </div>
                      <div className='min-w-0 flex-1 text-left'>
                        <p className='truncate text-sm text-white'>
                          {result.mainText}
                        </p>
                        <p className='truncate text-xs text-zinc-500'>
                          {result.secondaryText}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* 트렌딩 해시태그 (검색어가 없을 때) */}
              {!searchQuery && trendingHashtags.length > 0 && (
                <div className='p-3'>
                  <div className='mb-2 flex items-center gap-1 text-xs font-medium text-zinc-500'>
                    <TrendingUp className='h-3 w-3' />
                    Trending
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    {trendingHashtags.slice(0, 8).map((h) => (
                      <button
                        key={h.tag}
                        onClick={() => handleHashtagClick(h.tag)}
                        className='text-brand-secondary hover:text-brand rounded-full bg-zinc-800 px-4 py-2.5 text-sm transition-colors hover:bg-zinc-700'
                      >
                        #{h.tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
