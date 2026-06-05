'use client';

import { useQuery } from '@urql/next';
import { TRENDING_HASHTAGS_QUERY } from '../api/queries';

export interface TrendingHashtag {
  tag: string;
  count: number;
}

interface UseTrendingHashtagsOptions {
  /** 백엔드에 요청할 개수. 여러 호출자가 같은 값을 쓰면 urql 캐시가 공유된다. */
  fetchLimit?: number;
  /** 화면에 표시할 개수 (fetchLimit 이하). */
  displayLimit?: number;
}

interface UseTrendingHashtagsResult {
  hashtags: TrendingHashtag[];
  fetching: boolean;
}

const DEFAULT_FETCH_LIMIT = 10;
const DEFAULT_DISPLAY_LIMIT = 8;

export function useTrendingHashtags(
  options: UseTrendingHashtagsOptions = {}
): UseTrendingHashtagsResult {
  const {
    fetchLimit = DEFAULT_FETCH_LIMIT,
    displayLimit = DEFAULT_DISPLAY_LIMIT
  } = options;

  const [{ data, fetching }] = useQuery({
    query: TRENDING_HASHTAGS_QUERY,
    variables: { limit: fetchLimit }
  });

  return {
    hashtags: (data?.trendingHashtags ?? []).slice(0, displayLimit),
    fetching
  };
}
