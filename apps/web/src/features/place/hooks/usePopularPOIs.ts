'use client';

import { useRef, useEffect } from 'react';
import { useQuery } from '@urql/next';
import { POPULAR_POIS_QUERY } from '../api/queries';
import type { TombstoneCategory } from '@/gql/graphql';

// POI 데이터 타입
export interface PopularPOI {
  id: string;
  googlePlaceId: string;
  name: string;
  slug: string;
  city?: string | null;
  country?: string | null;
  latitude: number;
  longitude: number;
  tombstoneCount: number;
  totalRespects: number;
  primaryType?: string | null;
  trendingHashtags: Array<{ tag: string; count: number }>;
  tombstones: {
    edges: Array<{
      node: {
        id: string;
        title: string;
        story: string;
        category?: TombstoneCategory | null;
      };
    }>;
  };
}

export interface UsePopularPOIsOptions {
  limit?: number;
  country?: string;
  city?: string;
  initialData?: PopularPOI[];
}

export interface UsePopularPOIsResult {
  places: PopularPOI[];
  fetching: boolean;
  error: Error | undefined;
}

export function usePopularPOIs({
  limit = 10,
  country,
  city,
  initialData
}: UsePopularPOIsOptions = {}): UsePopularPOIsResult {
  // initialData 사용 여부 추적 (첫 로드 시 API 호출 방지)
  // 필터가 없을 때만 initialData 사용
  const hasInitialData = useRef(!!initialData && !country && !city);
  const prevFiltersRef = useRef({ country, city });

  // 필터 변경 시 API 호출 활성화
  useEffect(() => {
    const prev = prevFiltersRef.current;
    if (prev.country !== country || prev.city !== city) {
      hasInitialData.current = false;
      prevFiltersRef.current = { country, city };
    }
  }, [country, city]);

  const shouldPause = hasInitialData.current;

  const [result] = useQuery<{ popularPOIs: PopularPOI[] }>({
    query: POPULAR_POIS_QUERY,
    variables: {
      limit,
      filter: {
        country: country || undefined,
        city: city || undefined
      }
    },
    pause: shouldPause
  });

  // SSR initialData 또는 API 결과 사용
  const places = result.data?.popularPOIs ?? initialData ?? [];
  const isFetching = shouldPause ? false : result.fetching;

  return {
    places,
    fetching: isFetching,
    error: result.error
  };
}
