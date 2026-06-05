'use client';

import { useMediaQuery } from '@/hooks/useMediaQuery';
import {
  useFeedCountry,
  useFeedHashtag,
  useFeedSearchQuery,
  useFeedSortBy,
  useFeedStore
} from '@/features/feed/stores/feedStore';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useTombstones } from '../hooks/useTombstones';
import type { CountryFilter, SortOption, TombstonesData } from '../types';
import { FeedFilters } from './FeedFilters';
import { FeedList } from './FeedList';
import { FeedEmpty, FeedError, FeedSkeleton } from './FeedSkeleton';
import { FeedStats } from './FeedStats';

// 성능 최적화: 조건부 렌더링 컴포넌트 lazy load
const HotRightNow = dynamic(() =>
  import('./HotRightNow').then((mod) => mod.HotRightNow)
);
const MobileHotSection = dynamic(() =>
  import('./MobileHotSection').then((mod) => mod.MobileHotSection)
);

interface FeedViewProps {
  basePath?: string;
  initialCountry?: string;
  initialHashtag?: string | null;
  initialSort?: SortOption;
  initialSearch?: string | null;
  initialData?: TombstonesData | null;
}

export function FeedView({
  basePath = '/grave',
  initialCountry = 'all',
  initialHashtag = null,
  initialSort = 'hot',
  initialSearch = null,
  initialData = null
}: FeedViewProps) {
  const router = useRouter();
  const isDesktop = useMediaQuery('(min-width: 1024px)'); // lg breakpoint

  // Zustand store
  const selectedCountry = useFeedCountry();
  const selectedHashtag = useFeedHashtag();
  const sortBy = useFeedSortBy();
  const searchQuery = useFeedSearchQuery();
  const { setCountry, setHashtag, setSortBy, setSearchQuery, setFilters } =
    useFeedStore();

  // SSR 초기값으로 스토어 동기화
  useEffect(() => {
    setFilters({
      country: initialCountry as CountryFilter,
      hashtag: initialHashtag,
      sortBy: initialSort,
      searchQuery: initialSearch
    });
  }, [initialCountry, initialHashtag, initialSort, initialSearch, setFilters]);

  // URL 파라미터 변경 시 스토어 동기화
  useEffect(() => {
    setSearchQuery(initialSearch);
  }, [initialSearch, setSearchQuery]);

  useEffect(() => {
    setHashtag(initialHashtag);
  }, [initialHashtag, setHashtag]);

  useEffect(() => {
    setCountry(initialCountry as CountryFilter);
  }, [initialCountry, setCountry]);

  // URQL 캐시에 들어있음 -> 네트워크 요청없이, 캐시에서 바로 꺼내쓰기
  const {
    tombstones,
    totalCount,
    fetching,
    fetchingMore,
    error,
    hasNextPage,
    fetchMore
  } = useTombstones({
    country: selectedCountry,
    hashtag: selectedHashtag,
    sort: sortBy,
    search: searchQuery,
    initialData
  });

  const handleSearchClear = () => {
    setSearchQuery(null);
    router.push(basePath);
  };

  return (
    <div className='min-h-screen'>
      <FeedFilters
        selectedCountry={selectedCountry}
        selectedHashtag={selectedHashtag}
        searchQuery={searchQuery}
        sortBy={sortBy}
        onCountryClear={() => setCountry('all')}
        onHashtagClear={() => setHashtag(null)}
        onSearchClear={handleSearchClear}
        onSortChange={setSortBy}
      />

      {/* Mobile: Hot Section (lg 미만에서만 렌더링) */}
      {!isDesktop && (
        <div className='pt-3'>
          <MobileHotSection />
        </div>
      )}

      <div className='mx-auto flex max-w-6xl gap-6 px-0 sm:px-4'>
        {/* Main Feed */}
        <div className='min-w-0 flex-1'>
          <FeedStats
            totalCount={totalCount}
            fetching={fetching}
            selectedCountry={selectedCountry}
            selectedHashtag={selectedHashtag}
            searchQuery={searchQuery}
          />

          {fetching && <FeedSkeleton />}

          {error && <FeedError message={error.message} />}

          {!fetching && !error && tombstones.length > 0 && (
            <FeedList
              tombstones={tombstones}
              basePath={basePath}
              hasNextPage={hasNextPage}
              fetchingMore={fetchingMore}
              onLoadMore={fetchMore}
            />
          )}

          {!fetching && !error && tombstones.length === 0 && (
            <FeedEmpty searchQuery={searchQuery} />
          )}
        </div>

        {/* Sidebar - Desktop only (lg 이상에서만 렌더링) */}
        {isDesktop && (
          <div className='w-80 shrink-0'>
            <HotRightNow />
          </div>
        )}
      </div>
    </div>
  );
}
