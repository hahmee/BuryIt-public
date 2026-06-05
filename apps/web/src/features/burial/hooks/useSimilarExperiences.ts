'use client';

import type { SimilarTombstonesResult } from '@/gql/graphql';
import { gql } from '@urql/core';
import { useQuery } from '@urql/next';

// 이 묘비와 비슷한 경험이 몇 개 있는지 조회
const SIMILAR_EXPERIENCES_QUERY = gql`
  query SimilarExperiencesCount($tombstoneId: String!, $limit: Int) {
    similarTombstones(tombstoneId: $tombstoneId, limit: $limit) {
      similarCount
      tombstones {
        id
        title
        similarity
      }
    }
  }
`;

interface UseSimilarExperiencesOptions {
  tombstoneId: string;
  enabled?: boolean;
  limit?: number;
}

export function useSimilarExperiences({
  tombstoneId,
  enabled = true,
  limit = 5
}: UseSimilarExperiencesOptions) {
  const [result] = useQuery<{ similarTombstones: SimilarTombstonesResult }>({
    query: SIMILAR_EXPERIENCES_QUERY,
    variables: { tombstoneId, limit },
    pause: !enabled || !tombstoneId
  });

  return {
    similarCount: result.data?.similarTombstones?.similarCount ?? 0,
    similarTombstones: result.data?.similarTombstones?.tombstones ?? [],
    isLoading: result.fetching,
    error: result.error?.message
  };
}
