'use client';

import { useMemo, useCallback, useRef, useEffect } from 'react';
import { useQuery, useMutation } from '@urql/next';
import { toast } from 'sonner';
import { MY_TOMBSTONES_QUERY, ASCEND_TOMBSTONE_MUTATION } from '../api/queries';
import type {
  FilterType,
  GraveyardTombstone,
  GraveyardStats,
  TombstonesByYear,
  MyTombstonesData
} from '../types';

export interface UseMyTombstonesOptions {
  filter?: FilterType;
  first?: number;
  initialData?: MyTombstonesData | null;
}

export interface UseMyTombstonesResult {
  tombstones: GraveyardTombstone[];
  tombstonesByYear: TombstonesByYear;
  years: number[];
  stats: GraveyardStats;
  fetching: boolean;
  error: Error | undefined;
  refetch: () => void;
  ascend: (id: string, story?: string, imageUrl?: string) => Promise<boolean>;
}

function groupByYear(tombstones: GraveyardTombstone[]): TombstonesByYear {
  return tombstones.reduce((acc, t) => {
    const year = new Date(t.deathDate).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(t);
    return acc;
  }, {} as TombstonesByYear);
}

export function useMyTombstones({
  filter = 'all',
  first = 100,
  initialData
}: UseMyTombstonesOptions = {}): UseMyTombstonesResult {
  // initialData 사용 여부 추적 (첫 로드 시 API 호출 방지)
  const hasInitialData = useRef(!!initialData && filter === 'all');
  const prevFilterRef = useRef(filter);

  // 필터 변경 시 API 호출 활성화
  useEffect(() => {
    if (prevFilterRef.current !== filter) {
      hasInitialData.current = false;
      prevFilterRef.current = filter;
    }
  }, [filter]);

  // Query - SSR initialData가 있고 filter가 'all'이면 API 호출 방지
  const shouldPause = hasInitialData.current;

  const [{ data, fetching, error }, refetch] = useQuery({
    query: MY_TOMBSTONES_QUERY,
    variables: {
      first,
      filter: filter === 'all' ? null : { isAscended: filter === 'ascended' }
    },
    pause: shouldPause
  });

  // Mutation
  const [, ascendTombstone] = useMutation(ASCEND_TOMBSTONE_MUTATION);

  // SSR initialData 또는 클라이언트 data 사용
  const sourceData = data?.myTombstones ?? initialData;

  // Derived data
  const tombstones: GraveyardTombstone[] = useMemo(() => {
    return (
      sourceData?.edges?.map((e: { node: GraveyardTombstone }) => e.node) ?? []
    );
  }, [sourceData]);

  const tombstonesByYear = useMemo(() => groupByYear(tombstones), [tombstones]);

  const years = useMemo(
    () =>
      Object.keys(tombstonesByYear)
        .map(Number)
        .sort((a, b) => b - a),
    [tombstonesByYear]
  );

  const stats: GraveyardStats = useMemo(() => {
    const all =
      data?.myTombstones?.edges?.map(
        (e: { node: GraveyardTombstone }) => e.node
      ) ?? [];
    return {
      total: all.length,
      active: all.filter((t: GraveyardTombstone) => !t.isAscended).length,
      ascended: all.filter((t: GraveyardTombstone) => t.isAscended).length,
      totalRespects: all.reduce(
        (sum: number, t: GraveyardTombstone) => sum + (t.respectCount ?? 0),
        0
      )
    };
  }, [data]);

  // Handlers
  const ascend = useCallback(
    async (id: string, story?: string, imageUrl?: string): Promise<boolean> => {
      const result = await ascendTombstone({
        id,
        input: {
          story: story || undefined,
          imageUrl: imageUrl || undefined
        }
      });

      if (result.error) {
        console.error('Ascend failed:', result.error);
        toast.error('Failed to ascend. Please try again.');
        return false;
      }

      if (result.data?.ascendTombstone) {
        refetch({ requestPolicy: 'network-only' });
        return true;
      }
      return false;
    },
    [ascendTombstone, refetch]
  );

  const handleRefetch = useCallback(() => {
    hasInitialData.current = false; // refetch 시 API 호출 활성화
    refetch({ requestPolicy: 'network-only' });
  }, [refetch]);

  // fetching: pause 상태이고 initialData 있으면 false
  const isFetching = shouldPause ? false : fetching;

  return {
    tombstones,
    tombstonesByYear,
    years,
    stats,
    fetching: isFetching,
    error,
    refetch: handleRefetch,
    ascend
  };
}
