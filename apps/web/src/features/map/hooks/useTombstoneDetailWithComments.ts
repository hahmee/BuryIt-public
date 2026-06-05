'use client';

import { useMemo } from 'react';
import { useQuery } from '@urql/next';
import type { Tombstone } from '@/gql/graphql';
import { TOMBSTONE_DETAIL_QUERY } from '@/features/tombstone/api/queries';
import type { LocalComment } from '@/features/feed/hooks/useTombstoneDetail';

interface PreviewCommentRaw {
  id: string;
  message: string;
  nickname: string;
  icon?: string;
  isAuthor?: boolean;
  isOwner?: boolean;
  createdAt: string;
}

export interface TombstoneDetailWithComments {
  tombstone: Tombstone;
  comments: LocalComment[];
}

interface UseTombstoneDetailWithCommentsResult {
  data: TombstoneDetailWithComments | null;
  fetching: boolean;
}

/**
 * 맵의 디테일 패널용: tombstone + previewComments를 한 쿼리로 받아
 * LocalComment 형태로 정규화해서 반환.
 * id가 falsy면 쿼리를 pause.
 */
export function useTombstoneDetailWithComments(
  id: string | null | undefined
): UseTombstoneDetailWithCommentsResult {
  const [result] = useQuery({
    query: TOMBSTONE_DETAIL_QUERY,
    variables: { id: id || '' },
    pause: !id
  });

  const data = useMemo<TombstoneDetailWithComments | null>(() => {
    if (!result.data?.tombstone) return null;
    const tombstone = result.data.tombstone as Tombstone;
    const raw: PreviewCommentRaw[] = result.data.previewComments ?? [];
    const comments: LocalComment[] = raw.map((c) => ({
      id: c.id,
      message: c.message,
      nickname: c.nickname,
      icon: c.icon,
      isAuthor: c.isAuthor,
      isOwner: c.isOwner,
      createdAt: c.createdAt
    }));
    return { tombstone, comments };
  }, [result.data]);

  return { data, fetching: result.fetching };
}
