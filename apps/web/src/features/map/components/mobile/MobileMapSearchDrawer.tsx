'use client';

/**
 * MobileMapSearchDrawer
 *
 * 모바일 Map 페이지용 검색 풀스크린
 * - 위에서 내려오는 풀스크린 (Airbnb/iOS 스타일)
 * - 장소 검색 (Google Places)
 * - 해시태그 검색
 * - Trending Hashtags
 */

import { useRef, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MagnifyingGlass,
  MapPin,
  Hash,
  TrendUp,
  X,
  CircleNotch,
  CaretLeft
} from '@phosphor-icons/react';
import type { PlacePrediction } from '@/lib/googlePlaces';
import type { HashtagResult } from '@/features/map/hooks/useMapSearch';

// ============================================
// 타입 정의
// ============================================

export interface MobileMapSearchDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  // 검색 상태
  searchQuery: string;
  searchResults: PlacePrediction[];
  hashtagResults: HashtagResult[];
  isSearching: boolean;
  trendingHashtags: HashtagResult[];

  // 이벤트 핸들러
  onSearchChange: (query: string) => void;
  onSearchResultClick: (result: PlacePrediction) => void;
  onHashtagClick: (tag: string) => void;
}

// ============================================
// 컴포넌트
// ============================================

export function MobileMapSearchDrawer({
  open,
  onOpenChange,
  searchQuery,
  searchResults,
  hashtagResults,
  isSearching,
  trendingHashtags,
  onSearchChange,
  onSearchResultClick,
  onHashtagClick
}: MobileMapSearchDrawerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // 열릴 때 자동 포커스
  useEffect(() => {
    if (open) {
      // 약간의 딜레이 후 포커스 (애니메이션 완료 후)
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const handleSearchResultClick = useCallback(
    (result: PlacePrediction) => {
      onSearchResultClick(result);
      onOpenChange(false);
    },
    [onSearchResultClick, onOpenChange]
  );

  const handleHashtagClick = useCallback(
    (tag: string) => {
      onHashtagClick(tag);
      onOpenChange(false);
    },
    [onHashtagClick, onOpenChange]
  );

  const handleClear = useCallback(() => {
    onSearchChange('');
    inputRef.current?.focus();
  }, [onSearchChange]);

  const handleClose = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const hasResults = searchResults.length > 0 || hashtagResults.length > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: '-100%' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '-100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className='fixed inset-0 z-50 flex flex-col overflow-x-hidden bg-zinc-800'
          style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
          {/* 헤더 - 검색 입력 */}
          <div className='flex items-center gap-3 overflow-hidden px-3 py-3'>
            {/* 뒤로가기 */}
            <button
              onClick={handleClose}
              className='flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors active:bg-zinc-800 active:text-white'
            >
              <CaretLeft className='h-6 w-6' weight='bold' />
            </button>

            {/* 검색 입력 */}
            <div className='flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-zinc-800 px-4 py-3'>
              {isSearching ? (
                <CircleNotch
                  className='h-5 w-5 shrink-0 animate-spin text-zinc-400'
                  weight='bold'
                />
              ) : (
                <MagnifyingGlass
                  className='h-5 w-5 shrink-0 text-zinc-400'
                  weight='bold'
                />
              )}
              <input
                ref={inputRef}
                type='text'
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder='Search places or #hashtags...'
                className='min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-zinc-500'
              />
              {searchQuery && (
                <button
                  onClick={handleClear}
                  className='shrink-0 rounded-full bg-zinc-600 p-1 text-zinc-300 active:bg-zinc-500'
                >
                  <X className='h-3.5 w-3.5' weight='bold' />
                </button>
              )}
            </div>
          </div>

          {/* 구분선 */}
          <div className='mx-4 h-px bg-zinc-800' />

          {/* 검색 결과 */}
          <div className='flex-1 overflow-y-auto pt-4'>
            {/* 해시태그 결과 */}
            {hashtagResults.length > 0 && searchQuery && (
              <div className='px-4 pb-4'>
                <div className='mb-3 flex items-center gap-2'>
                  <Hash className='h-4 w-4 text-violet-400' weight='bold' />
                  <span className='text-xs font-semibold tracking-wider text-zinc-500 uppercase'>
                    Hashtags
                  </span>
                </div>
                <div className='flex flex-wrap gap-2'>
                  {hashtagResults.slice(0, 8).map((h) => (
                    <button
                      key={h.tag}
                      onClick={() => handleHashtagClick(h.tag)}
                      className='flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3.5 py-2 text-sm font-medium text-violet-300 ring-1 ring-violet-500/30 transition-all active:scale-95 active:bg-violet-500/25'
                    >
                      <span>#{h.tag}</span>
                      <span className='rounded-full bg-violet-500/30 px-1.5 py-0.5 text-[10px] text-violet-200 tabular-nums'>
                        {h.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 장소 결과 */}
            {searchResults.length > 0 && (
              <div className='border-t border-zinc-800/50'>
                <div className='flex items-center gap-2 px-4 pt-4 pb-2'>
                  <MapPin className='h-4 w-4 text-cyan-400' weight='fill' />
                  <span className='text-xs font-semibold tracking-wider text-zinc-500 uppercase'>
                    Places
                  </span>
                </div>
                <div className='space-y-0.5'>
                  {searchResults.slice(0, 8).map((result) => (
                    <button
                      key={result.placeId}
                      onClick={() => handleSearchResultClick(result)}
                      className='flex w-full items-center gap-3 px-4 py-3 transition-colors active:bg-zinc-800/50'
                    >
                      <div className='flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10'>
                        <MapPin
                          className='h-5 w-5 text-cyan-400'
                          weight='fill'
                        />
                      </div>
                      <div className='min-w-0 flex-1 text-left'>
                        <p className='truncate text-sm font-medium text-white'>
                          {result.mainText}
                        </p>
                        {result.secondaryText && (
                          <p className='truncate text-xs text-zinc-500'>
                            {result.secondaryText}
                          </p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 검색어 없을 때: Trending Hashtags */}
            {!searchQuery && trendingHashtags.length > 0 && (
              <div className='px-4'>
                <div className='mb-4 flex items-center gap-2'>
                  <TrendUp className='h-4 w-4 text-orange-400' weight='fill' />
                  <span className='text-xs font-semibold tracking-wider text-zinc-500 uppercase'>
                    Trending Now
                  </span>
                </div>
                <div className='flex flex-wrap gap-2'>
                  {trendingHashtags.slice(0, 12).map((h, i) => (
                    <button
                      key={h.tag}
                      onClick={() => handleHashtagClick(h.tag)}
                      className={`rounded-full px-4 py-2.5 text-sm font-medium transition-all active:scale-95 ${
                        i === 0
                          ? 'bg-gradient-to-r from-orange-500/20 to-pink-500/20 text-orange-300 ring-1 ring-orange-500/30'
                          : i === 1
                            ? 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/25'
                            : 'bg-zinc-800 text-zinc-300 active:bg-zinc-700'
                      }`}
                    >
                      #{h.tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 검색 결과 없음 */}
            {searchQuery && !hasResults && !isSearching && (
              <div className='flex flex-col items-center justify-center py-16 text-center'>
                <div className='mb-4 rounded-full bg-zinc-800 p-4'>
                  <MagnifyingGlass className='h-8 w-8 text-zinc-500' />
                </div>
                <p className='text-sm font-medium text-zinc-400'>
                  No results for
                </p>
                <p className='mt-1 text-base text-white'>"{searchQuery}"</p>
              </div>
            )}

            {/* Safe area bottom */}
            <div
              className='min-h-6'
              style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
