'use client';

import {
  ASCEND_TOMBSTONE_MUTATION,
  DELETE_TOMBSTONE_MUTATION
} from '@/features/burial/api/mutations';
import { TOGGLE_RESPECT_MUTATION } from '@/features/tombstone/api/mutations';
import { TOMBSTONE_DETAIL_QUERY } from '@/features/tombstone/api/queries';
import type { Tombstone, TombstoneDetailQuery } from '@/gql/graphql';
import { useAuth } from '@/lib/AuthContext';
import { useSsrExchange } from '@/lib/UrqlClientProvider';
import { createRequest } from '@urql/core';
import { useMutation, useQuery } from '@urql/next';
import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { toast } from 'sonner';

export interface LocalComment {
  id: string;
  nickname: string;
  icon?: string;
  message: string;
  createdAt: string;
  isAuthor?: boolean;
  isOwner?: boolean;
}

export interface TombstoneDetailData {
  tombstone: Tombstone;
  comments: LocalComment[];
}

export interface UseTombstoneDetailResult {
  // Loading state (인증 페이지는 hydration 없이 클라이언트 fetch)
  isLoading: boolean;

  // Tombstone data (isLoading=true 일 때 null)
  tombstone: Tombstone | null;
  respectCount: number;
  hasRespected: boolean;
  comments: LocalComment[];

  // UI state
  isRespecting: boolean;
  deletingTombstone: boolean;
  isAscending: boolean;

  // Actions
  handleRespect: () => Promise<void>;
  handleDeleteTombstone: () => Promise<boolean>;
  handleAscend: (story?: string, imageUrl?: string) => Promise<void>;
}

export function useTombstoneDetail(
  tombstoneId: string,
  /** SSR 초기 데이터 → ssrExchange에 시딩하여 중복 fetch 방지 */
  initialData?: TombstoneDetailData
): UseTombstoneDetailResult {
  const { user } = useAuth();
  const router = useRouter();
  // ssrExchange 가져오기
  const ssr = useSsrExchange();
  const cacheSeeded = useRef(false);

  // 초기 데이터가 있으면 수동 시딩
  if (initialData && ssr && !cacheSeeded.current) {
    // URQL과 동일한 key 생성
    const request = createRequest(TOMBSTONE_DETAIL_QUERY, { id: tombstoneId });
    const queryKey = request.key;

    // ssrExchange에 수동 시딩
    ssr.restoreData({
      [queryKey]: {
        data: JSON.stringify({
          tombstone: initialData.tombstone,
          previewComments: initialData.comments.map((c) => ({
            ...c,
            __typename: 'Comment'
          }))
        })
      }
    });
    cacheSeeded.current = true;
  }

  // 5. useQuery 호출 → 캐시 히트 → fetch 안 함!
  const [{ data, fetching }] = useQuery<TombstoneDetailQuery>({
    query: TOMBSTONE_DETAIL_QUERY,
    variables: { id: tombstoneId }
  });

  // 캐시 데이터 우선, 없으면 SSR 초기 데이터 사용 (폴백)
  const tombstone = data?.tombstone ?? initialData?.tombstone ?? null;

  // 로딩 상태: 데이터가 없고 fetching 중일 때
  const isLoading = !tombstone && fetching;

  const comments: LocalComment[] =
    data?.previewComments?.map((c) => ({
      id: c.id,
      nickname: c.nickname,
      icon: c.icon ?? undefined,
      message: c.message,
      createdAt: c.createdAt,
      isAuthor: c.isAuthor ?? false,
      isOwner: c.isOwner
    })) ??
    initialData?.comments ??
    [];

  // respect 값은 GraphCache에서 직접 가져옴
  const respectCount = tombstone?.respectCount ?? 0;
  const hasRespected = tombstone?.hasRespected ?? false;

  // UI 상태만 로컬로 관리
  const [isRespecting, setIsRespecting] = useState(false);

  // Mutations
  const [, toggleRespect] = useMutation(TOGGLE_RESPECT_MUTATION);
  const [{ fetching: deletingTombstone }, deleteTombstone] = useMutation(
    DELETE_TOMBSTONE_MUTATION
  );
  const [{ fetching: isAscending }, ascendTombstone] = useMutation(
    ASCEND_TOMBSTONE_MUTATION
  );

  // Respect 토글 - GraphCache 낙관적 업데이트가 자동으로 처리
  const handleRespect = useCallback(async () => {
    if (!user) {
      router.push('/sign-in');
      return;
    }
    if (isRespecting) return;

    setIsRespecting(true);

    try {
      // GraphCache의 optimistic update가 즉시 UI 업데이트
      // 서버 응답 후 실제 값으로 자동 동기화
      const result = await toggleRespect({ tombstoneId });
      if (result.error) {
        toast.error('Failed to pay respects. Please try again.');
      }
    } catch (error) {
      console.error('Respect toggle failed:', error);
      toast.error('Failed to pay respects. Please try again.');
    } finally {
      setIsRespecting(false);
    }
  }, [tombstoneId, toggleRespect, isRespecting, user, router]);

  // 묘비 삭제
  const handleDeleteTombstone = useCallback(async () => {
    const result = await deleteTombstone({ id: tombstoneId });
    if (result.error) {
      toast.error('Failed to delete. Please try again.');
      return false;
    }
    return !!result.data?.deleteTombstone;
  }, [tombstoneId, deleteTombstone]);

  // 성불 (Ascend)
  const handleAscend = useCallback(
    async (story?: string, imageUrl?: string) => {
      const result = await ascendTombstone({
        id: tombstoneId,
        input: {
          story: story || undefined,
          imageUrl: imageUrl || undefined
        }
      });

      if (result.error) {
        console.error('Ascend failed:', result.error);
        toast.error('Failed to ascend. Please try again.');
        throw new Error(result.error.message);
      }

      if (result.data?.ascendTombstone) {
        // 성공 시 페이지 새로고침하여 isAscended 상태 반영
        router.refresh();
      }
    },
    [tombstoneId, ascendTombstone, router]
  );

  return {
    isLoading,
    // 쿼리 결과 타입을 Tombstone으로 캐스팅 (일부 필드 누락 무시)
    tombstone: tombstone as Tombstone | null,
    respectCount,
    hasRespected,
    comments,
    isRespecting,
    deletingTombstone,
    isAscending,
    handleRespect,
    handleDeleteTombstone,
    handleAscend
  };
}
