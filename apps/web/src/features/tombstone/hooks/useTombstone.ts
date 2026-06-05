'use client';

import { useQuery } from '@urql/next';
import type { Tombstone } from '@/gql/graphql';
import { TOMBSTONE_DETAIL_QUERY } from '../api/queries';

interface UseTombstoneResult {
  tombstone: Tombstone | null;
  fetching: boolean;
  error: Error | undefined;
}

/**
 * 단일 Tombstone 상세 조회용 얇은 훅.
 * 상호작용(respect/ascend 등)은 별도 훅(useRespect 등)과 조합해서 쓴다.
 */
export function useTombstone(id: string): UseTombstoneResult {
  const [{ data, fetching, error }] = useQuery({
    query: TOMBSTONE_DETAIL_QUERY,
    variables: { id },
    pause: !id
  });

  return {
    tombstone: (data?.tombstone ?? null) as Tombstone | null,
    fetching,
    error
  };
}
