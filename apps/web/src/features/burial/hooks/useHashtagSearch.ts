'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@urql/next';
import { SEARCH_HASHTAGS_QUERY } from '../api/queries';

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;
const DEFAULT_LIMIT = 5;

interface UseHashtagSearchOptions {
  query: string;
  limit?: number;
}

interface UseHashtagSearchResult {
  suggestions: string[];
  fetching: boolean;
  isActive: boolean;
}

/**
 * 해시태그 자동완성용 debounce + GraphQL 조합 훅.
 * 최소 길이 미만이면 쿼리를 skip(pause)해서 불필요한 요청을 막는다.
 */
export function useHashtagSearch({
  query,
  limit = DEFAULT_LIMIT
}: UseHashtagSearchOptions): UseHashtagSearchResult {
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const isActive = debouncedQuery.length >= MIN_QUERY_LENGTH;

  const [{ data, fetching }] = useQuery({
    query: SEARCH_HASHTAGS_QUERY,
    variables: { query: debouncedQuery, limit },
    pause: !isActive
  });

  return {
    suggestions: data?.searchHashtags ?? [],
    fetching,
    isActive
  };
}
