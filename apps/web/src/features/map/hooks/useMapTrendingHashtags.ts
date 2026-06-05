'use client';

import { useMemo } from 'react';
import { useQuery } from '@urql/next';
import { TRENDING_HASHTAGS_QUERY } from '@/features/feed/api/queries';

export interface HashtagResult {
  tag: string;
  count: number;
}

interface UseMapTrendingHashtagsOptions {
  /** SSR에서 전달받은 초기 해시태그 (있으면 cache-first) */
  initial: HashtagResult[];
  fetchLimit?: number;
}

const DEFAULT_FETCH_LIMIT = 10;

/**
 * 맵에서 쓰는 트렌딩 해시태그.
 * SSR 초기값이 있으면 cache-first, 없으면 cache-and-network로 요청.
 */
export function useMapTrendingHashtags({
  initial,
  fetchLimit = DEFAULT_FETCH_LIMIT
}: UseMapTrendingHashtagsOptions): HashtagResult[] {
  const [result] = useQuery<{ trendingHashtags: HashtagResult[] }>({
    query: TRENDING_HASHTAGS_QUERY,
    variables: { limit: fetchLimit },
    requestPolicy: initial.length > 0 ? 'cache-first' : 'cache-and-network'
  });

  return useMemo(() => {
    const apiData = result.data?.trendingHashtags;
    if (apiData?.length) {
      return apiData.map((h) => ({ tag: h.tag, count: h.count }));
    }
    if (initial.length > 0) {
      return initial.map((h) => ({ tag: h.tag, count: h.count }));
    }
    return [];
  }, [result.data, initial]);
}
