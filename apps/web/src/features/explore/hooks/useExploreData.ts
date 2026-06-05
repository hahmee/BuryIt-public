'use client';

import { useQuery } from '@urql/next';
import {
  TRENDING_HASHTAGS_QUERY,
  TRENDING_HASHTAGS_BY_COUNTRY_QUERY,
  TRENDING_HASHTAGS_BY_CATEGORY_QUERY,
  TRENDING_TOMBSTONES_QUERY,
  HASHTAG_CATEGORIES_QUERY
} from '@/features/feed/api/queries';
import { SEARCH_HASHTAGS_QUERY } from '@/features/burial/api/queries';
import type { TabType, HashtagItem, TrendingTombstone } from '../types';

export interface UseExploreDataOptions {
  activeTab: TabType;
  selectedCountry: string;
  selectedCategory: string | null;
  debouncedQuery: string;
}

export interface UseExploreDataResult {
  // Hot/Trending
  trendingHashtags: HashtagItem[];
  trendingTombstones: TrendingTombstone[];
  trendingFetching: boolean;
  tombstonesFetching: boolean;

  // Location
  countryHashtags: HashtagItem[];
  countryFetching: boolean;

  // Category
  categories: string[];
  categoryHashtags: HashtagItem[];
  categoryFetching: boolean;

  // Search
  searchResults: string[];
  searchFetching: boolean;
}

export function useExploreData({
  activeTab,
  selectedCountry,
  selectedCategory,
  debouncedQuery
}: UseExploreDataOptions): UseExploreDataResult {
  // 트렌딩 해시태그
  const [{ data: trendingData, fetching: trendingFetching }] = useQuery({
    query: TRENDING_HASHTAGS_QUERY,
    variables: { limit: 20 }
  });

  // 트렌딩 묘비
  const [{ data: tombstonesData, fetching: tombstonesFetching }] = useQuery({
    query: TRENDING_TOMBSTONES_QUERY,
    variables: { limit: 5 }
  });

  // 국가별 트렌딩
  const [{ data: countryData, fetching: countryFetching }] = useQuery({
    query: TRENDING_HASHTAGS_BY_COUNTRY_QUERY,
    variables: { country: selectedCountry, limit: 15 },
    pause: activeTab !== 'location'
  });

  // 카테고리 목록
  const [{ data: categoriesData }] = useQuery({
    query: HASHTAG_CATEGORIES_QUERY,
    pause: activeTab !== 'category'
  });

  // 카테고리별 트렌딩
  const [{ data: categoryData, fetching: categoryFetching }] = useQuery({
    query: TRENDING_HASHTAGS_BY_CATEGORY_QUERY,
    variables: { category: selectedCategory, limit: 15 },
    pause: !selectedCategory || activeTab !== 'category'
  });

  // 검색 결과
  const [{ data: searchData, fetching: searchFetching }] = useQuery({
    query: SEARCH_HASHTAGS_QUERY,
    variables: { query: debouncedQuery, limit: 20 },
    pause: debouncedQuery.length < 2
  });

  return {
    trendingHashtags: trendingData?.trendingHashtags || [],
    trendingTombstones: tombstonesData?.trendingTombstones || [],
    trendingFetching,
    tombstonesFetching,

    countryHashtags: countryData?.trendingHashtagsByCountry || [],
    countryFetching,

    categories: categoriesData?.hashtagCategories || [],
    categoryHashtags: categoryData?.trendingHashtagsByCategory || [],
    categoryFetching,

    searchResults: searchData?.searchHashtags || [],
    searchFetching
  };
}
