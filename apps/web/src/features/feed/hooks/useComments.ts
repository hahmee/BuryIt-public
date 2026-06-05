'use client';

import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery } from 'urql';
import { COMMENTS_QUERY } from '@/features/tombstone/api/queries';
import {
  CREATE_COMMENT_MUTATION,
  DELETE_COMMENT_MUTATION
} from '@/features/tombstone/api/mutations';

export interface Comment {
  id: string;
  message: string;
  nickname: string;
  icon?: string;
  isAuthor?: boolean;
  isOwner?: boolean;
  createdAt: string;
}

interface UseCommentsOptions {
  tombstoneId: string;
  initial: Comment[];
  totalCount: number;
  pageSize?: number;
}

interface UseCommentsResult {
  comments: Comment[];
  hasMore: boolean;
  loadingMore: boolean;
  submitting: boolean;
  loadMore: () => void;
  submit: (message: string) => Promise<{ ok: boolean }>;
  remove: (commentId: string) => Promise<{ ok: boolean }>;
}

const DEFAULT_PAGE_SIZE = 10;

/**
 * 댓글 섹션의 전체 데이터 계층을 캡슐화한 훅.
 * - cursor 기반 pagination
 * - optimistic create/delete (실패 시 롤백)
 * - tombstoneId 변경 시 자동 리셋
 */
export function useComments({
  tombstoneId,
  initial,
  totalCount,
  pageSize = DEFAULT_PAGE_SIZE
}: UseCommentsOptions): UseCommentsResult {
  const [comments, setComments] = useState<Comment[]>(initial);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(initial.length < totalCount);

  const [{ data, fetching: loadingMore }] = useQuery({
    query: COMMENTS_QUERY,
    variables: { tombstoneId, first: pageSize, after: cursor },
    pause: !cursor
  });

  const [{ fetching: submitting }, createComment] = useMutation(
    CREATE_COMMENT_MUTATION
  );
  const [, deleteCommentMutation] = useMutation(DELETE_COMMENT_MUTATION);

  // tombstoneId 바뀌면 전체 리셋
  useEffect(() => {
    setComments(initial);
    setHasMore(initial.length < totalCount);
    setCursor(null);
  }, [tombstoneId, initial, totalCount]);

  // 새 페이지 데이터 적재
  useEffect(() => {
    if (!data?.comments) return;
    const newComments = data.comments.edges.map(
      (edge: { node: Comment }) => edge.node
    );
    setComments((prev) => [...prev, ...newComments]);
    setHasMore(data.comments.pageInfo.hasNextPage);
  }, [data]);

  const loadMore = useCallback(() => {
    if (hasMore && !loadingMore && data?.comments) {
      setCursor(data.comments.pageInfo.endCursor);
    }
  }, [hasMore, loadingMore, data]);

  const submit = useCallback(
    async (message: string) => {
      const tempId = `temp-${Date.now()}`;
      const tempComment: Comment = {
        id: tempId,
        message,
        nickname: 'You',
        icon: undefined,
        isAuthor: false,
        isOwner: true,
        createdAt: new Date().toISOString()
      };
      setComments((prev) => [tempComment, ...prev]);

      const result = await createComment({
        tombstoneId,
        input: { message }
      });

      if (result.error) {
        setComments((prev) => prev.filter((c) => c.id !== tempId));
        return { ok: false };
      }

      if (result.data?.createComment) {
        const created = result.data.createComment as Comment;
        setComments((prev) => prev.map((c) => (c.id === tempId ? created : c)));
      }
      return { ok: true };
    },
    [createComment, tombstoneId]
  );

  const remove = useCallback(
    async (commentId: string) => {
      const deleted = comments.find((c) => c.id === commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));

      const result = await deleteCommentMutation({ id: commentId });

      if (result.error || !result.data?.deleteComment) {
        if (deleted) {
          setComments((prev) =>
            [...prev, deleted].sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
            )
          );
        }
        return { ok: false };
      }
      return { ok: true };
    },
    [deleteCommentMutation, comments]
  );

  return {
    comments,
    hasMore,
    loadingMore,
    submitting,
    loadMore,
    submit,
    remove
  };
}
