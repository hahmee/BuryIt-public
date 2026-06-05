'use client';

/**
 * useMapSearch Hook
 *
 * 지도 검색 기능 관리
 * - Google Places 검색
 * - 해시태그 검색
 * - 검색 결과 상태 관리
 */

import { useCallback, useRef, useState } from 'react';
import {
  getPlaceDetails,
  searchPlaces,
  type PlacePrediction
} from '@/lib/googlePlaces';

// Re-export for consumers
export type { PlacePrediction };

// ============================================
// 타입 정의
// ============================================

export interface HashtagResult {
  tag: string;
  count: number;
}

export interface UseMapSearchOptions {
  /** 검색 디바운스 시간 (ms) */
  debounceMs?: number;
  /** 인기 해시태그 목록 (로컬 필터링용) */
  popularHashtags?: HashtagResult[];
  /** 현재 지도 중심 좌표 (검색 bias용) */
  mapCenter?: { lat: number; lng: number };
}

export interface UseMapSearchResult {
  // 상태
  searchQuery: string;
  searchResults: PlacePrediction[];
  hashtagResults: HashtagResult[];
  isSearching: boolean;
  showSearchResults: boolean;

  // 액션
  handleSearch: (query: string) => void;
  handleSearchResultClick: (result: PlacePrediction) => Promise<{
    lat: number;
    lng: number;
    name: string;
    googlePlaceId: string;
  } | null>;
  handleHashtagClick: (tag: string) => void;
  clearSearch: () => void;
  setShowSearchResults: (show: boolean) => void;
}

// ============================================
// 유틸리티 함수
// ============================================

/**
 * 경도를 [-180, 180] 범위로 정규화
 * 지구본 모드에서 지도가 회전하면 경도가 범위를 벗어날 수 있음
 */
function normalizeLongitude(lng: number): number {
  while (lng > 180) lng -= 360;
  while (lng < -180) lng += 360;
  return lng;
}

// ============================================
// 훅 구현
// ============================================

export function useMapSearch({
  debounceMs = 300,
  popularHashtags = [],
  mapCenter
}: UseMapSearchOptions = {}): UseMapSearchResult {
  // 검색 상태
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PlacePrediction[]>([]);
  const [hashtagResults, setHashtagResults] = useState<HashtagResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // 디바운스 타이머
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 검색 핸들러
  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      setShowSearchResults(true);

      if (query.length < 1) {
        setSearchResults([]);
        setHashtagResults([]);
        return;
      }

      // 디바운스 클리어
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      // 해시태그 즉시 필터링 (로컬)
      const normalizedQuery = query.startsWith('#')
        ? query.slice(1).toLowerCase()
        : query.toLowerCase();
      const matchingTags = popularHashtags.filter((h) =>
        h.tag.toLowerCase().includes(normalizedQuery)
      );
      setHashtagResults(matchingTags.slice(0, 5));

      // # 로 시작하면 장소 검색 스킵
      if (query.startsWith('#')) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      // 2글자 미만이면 장소 검색 스킵
      if (query.length < 2) {
        setSearchResults([]);
        return;
      }

      // 디바운스된 장소 검색
      searchTimeoutRef.current = setTimeout(async () => {
        setIsSearching(true);
        try {
          // 경도 정규화 (지구본 모드에서 범위 초과 방지)
          const normalizedCenter = mapCenter
            ? { lat: mapCenter.lat, lng: normalizeLongitude(mapCenter.lng) }
            : undefined;
          const googleResults = await searchPlaces(query, normalizedCenter);
          setSearchResults(googleResults);
        } catch (error) {
          console.error('Search error:', error);
        } finally {
          setIsSearching(false);
        }
      }, debounceMs);
    },
    [debounceMs, popularHashtags, mapCenter]
  );

  // 검색 결과 클릭 핸들러
  const handleSearchResultClick = useCallback(
    async (
      result: PlacePrediction
    ): Promise<{
      lat: number;
      lng: number;
      name: string;
      googlePlaceId: string;
    } | null> => {
      setShowSearchResults(false);
      setSearchQuery(result.mainText);
      setIsSearching(true);

      try {
        const details = await getPlaceDetails(result.placeId);

        if (details && details.lat && details.lng) {
          return {
            lat: details.lat,
            lng: details.lng,
            name: details.name,
            googlePlaceId: result.placeId
          };
        }
        return null;
      } catch (error) {
        console.error('Failed to get place details:', error);
        return null;
      } finally {
        setIsSearching(false);
      }
    },
    []
  );

  // 해시태그 클릭 핸들러
  const handleHashtagClick = useCallback((_tag: string) => {
    setShowSearchResults(false);
    setSearchQuery('');
    // 실제 필터 적용은 호출자가 처리
  }, []);

  // 검색 초기화
  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults([]);
    setHashtagResults([]);
    setShowSearchResults(false);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
  }, []);

  return {
    searchQuery,
    searchResults,
    hashtagResults,
    isSearching,
    showSearchResults,
    handleSearch,
    handleSearchResultClick,
    handleHashtagClick,
    clearSearch,
    setShowSearchResults
  };
}
