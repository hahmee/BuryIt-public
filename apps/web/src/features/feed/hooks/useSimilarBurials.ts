'use client';

import { useQuery } from '@urql/next';
import { SIMILAR_TOMBSTONES_QUERY } from '../api/queries';

export interface SimilarTombstone {
  id: string;
  title: string;
  story: string;
  similarity: number;
  respectCount?: number;
}

interface SimilarTombstonesData {
  similarTombstones: {
    similarCount: number;
    tombstones: SimilarTombstone[];
  };
}

interface UseSimilarBurialsResult {
  tombstones: SimilarTombstone[];
  similarCount: number;
  fetching: boolean;
}

const DEFAULT_LIMIT = 5;

export function useSimilarBurials(
  tombstoneId: string,
  limit: number = DEFAULT_LIMIT
): UseSimilarBurialsResult {
  const [{ data, fetching }] = useQuery<SimilarTombstonesData>({
    query: SIMILAR_TOMBSTONES_QUERY,
    variables: { tombstoneId, limit },
    pause: !tombstoneId
  });

  return {
    tombstones: data?.similarTombstones?.tombstones ?? [],
    similarCount: data?.similarTombstones?.similarCount ?? 0,
    fetching
  };
}
