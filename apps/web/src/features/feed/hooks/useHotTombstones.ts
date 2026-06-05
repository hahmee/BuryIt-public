'use client';

import { useQuery } from '@urql/next';
import { HOT_TOMBSTONES_QUERY } from '../api/queries';

export interface HotTombstone {
  id: string;
  title: string;
  story: string;
  burialStyle: string;
  anonymousName: string;
  respectCount: number;
  createdAt: string;
}

interface UseHotTombstonesResult {
  hotTombstones: HotTombstone[];
  fetching: boolean;
}

const DEFAULT_LIMIT = 3;

export function useHotTombstones(
  limit: number = DEFAULT_LIMIT
): UseHotTombstonesResult {
  const [{ data, fetching }] = useQuery({
    query: HOT_TOMBSTONES_QUERY,
    variables: { limit }
  });

  return {
    hotTombstones: data?.hotTombstones ?? [],
    fetching
  };
}
