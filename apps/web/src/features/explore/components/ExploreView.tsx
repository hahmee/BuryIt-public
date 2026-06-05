'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  useExploreStore,
  useExploreActiveTab,
  useExploreSearchQuery,
  useExploreDebouncedQuery,
  useExploreSelectedCountry,
  useExploreSelectedCategory
} from '@/features/explore/stores/exploreStore';
import { useExploreData } from '../hooks/useExploreData';
import { ExploreHeader } from './ExploreHeader';
import { SearchResults } from './SearchResults';
import { HotTab } from './HotTab';
import { TrendingTab } from './TrendingTab';
import { LocationTab } from './LocationTab';
import { CategoryTab } from './CategoryTab';

export function ExploreView() {
  // Zustand store
  const activeTab = useExploreActiveTab();
  const searchQuery = useExploreSearchQuery();
  const debouncedQuery = useExploreDebouncedQuery();
  const selectedCountry = useExploreSelectedCountry();
  const selectedCategory = useExploreSelectedCategory();
  const {
    setActiveTab,
    setSearchQuery,
    setDebouncedQuery,
    setSelectedCountry,
    setSelectedCategory
  } = useExploreStore();

  // Debounce timer ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const {
    trendingHashtags,
    trendingTombstones,
    trendingFetching,
    tombstonesFetching,
    countryHashtags,
    countryFetching,
    categories,
    categoryHashtags,
    categoryFetching,
    searchResults,
    searchFetching
  } = useExploreData({
    activeTab,
    selectedCountry,
    selectedCategory,
    debouncedQuery
  });

  // Debounce 검색
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);

      // Clear previous timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new debounce timer
      debounceTimerRef.current = setTimeout(() => {
        setDebouncedQuery(value.trim());
      }, 300);
    },
    [setSearchQuery, setDebouncedQuery]
  );

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const isSearching = searchQuery.length >= 2;

  return (
    <div className='min-h-screen'>
      <ExploreHeader
        searchQuery={searchQuery}
        activeTab={activeTab}
        isSearching={isSearching}
        onSearchChange={handleSearchChange}
        onTabChange={setActiveTab}
      />

      <div className='mx-auto max-w-3xl px-4 py-6'>
        {isSearching ? (
          <SearchResults
            searchQuery={searchQuery}
            searchResults={searchResults}
            fetching={searchFetching}
          />
        ) : (
          <>
            {activeTab === 'hot' && (
              <HotTab
                trendingHashtags={trendingHashtags}
                trendingTombstones={trendingTombstones}
                trendingFetching={trendingFetching}
                tombstonesFetching={tombstonesFetching}
                onShowAllTrending={() => setActiveTab('trending')}
              />
            )}

            {activeTab === 'trending' && (
              <TrendingTab
                hashtags={trendingHashtags}
                fetching={trendingFetching}
              />
            )}

            {activeTab === 'location' && (
              <LocationTab
                hashtags={countryHashtags}
                fetching={countryFetching}
                selectedCountry={selectedCountry}
                onCountryChange={setSelectedCountry}
              />
            )}

            {activeTab === 'category' && (
              <CategoryTab
                categories={categories}
                hashtags={categoryHashtags}
                fetching={categoryFetching}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
