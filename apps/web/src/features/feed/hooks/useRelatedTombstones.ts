'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@urql/next';
import { RELATED_TOMBSTONES_QUERY } from '../api/queries';

export interface RelatedTombstone {
  id: string;
  title: string;
  story: string;
  burialStyle: string;
  anonymousName: string;
  respectCount: number;
  hashtags: string[];
  imageUrl?: string;
  createdAt: string;
}

interface UseRelatedTombstonesOptions {
  tombstoneId: string;
  pageSize?: number;
}

interface UseRelatedTombstonesResult {
  items: RelatedTombstone[];
  fetching: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

const DEFAULT_PAGE_SIZE = 5;

/**
 * 관련 매장 무한 스크롤용 훅.
 * 컴포넌트는 IntersectionObserver 같은 트리거만 달고 loadMore만 호출하면 된다.
 * tombstoneId가 바뀌면 내부 상태는 자동 리셋.
 */
export function useRelatedTombstones({
  tombstoneId,
  pageSize = DEFAULT_PAGE_SIZE
}: UseRelatedTombstonesOptions): UseRelatedTombstonesResult {
  const [items, setItems] = useState<RelatedTombstone[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [{ data, fetching }] = useQuery({
    query: RELATED_TOMBSTONES_QUERY,
    variables: { tombstoneId, limit: pageSize, offset }
  });

  // 새 데이터가 오면 추가 (중복 제거)
  useEffect(() => {
    if (!data?.relatedTombstones) return;

    const newItems = data.relatedTombstones as RelatedTombstone[];

    if (offset === 0) {
      setItems(newItems);
    } else {
      setItems((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        return [
          ...prev,
          ...newItems.filter((item) => !existingIds.has(item.id))
        ];
      });
    }

    if (newItems.length < pageSize) {
      setHasMore(false);
    }
  }, [data, offset, pageSize]);

  // tombstoneId 변경 시 리셋
  useEffect(() => {
    setItems([]);
    setOffset(0);
    setHasMore(true);
  }, [tombstoneId]);

  const loadMore = () => {
    if (hasMore && !fetching) {
      setOffset((prev) => prev + pageSize);
    }
  };

  return { items, fetching, hasMore, loadMore };
}
