'use client';

/**
 * useRespect Hook
 *
 * 묘비 헌화(좋아요) 로직 관리
 * - 헌화 토글 mutation
 * - 낙관적 UI 업데이트
 * - 로컬 상태 관리
 */

import { TOGGLE_RESPECT_MUTATION } from '@/features/tombstone/api/mutations';
import type {
  ToggleRespectMutation,
  ToggleRespectMutationVariables
} from '@/gql/graphql';
import { useCallback, useEffect, useState } from 'react';
import { useMutation } from 'urql';
import { toast } from 'sonner';

// ============================================
// 타입 정의
// ============================================

export interface UseRespectOptions {
  /** 현재 선택된 묘비 ID */
  tombstoneId: string | null;
  /** 서버에서 받은 초기 헌화 여부 */
  initialHasRespected?: boolean;
  /** 서버에서 받은 초기 헌화 수 */
  initialRespectCount?: number;
}

export interface UseRespectResult {
  /** 헌화 중인지 여부 */
  isLoading: boolean;
  /** 현재 헌화 여부 (로컬 상태 우선) */
  hasRespected: boolean;
  /** 현재 헌화 수 (로컬 상태 우선) */
  respectCount: number;
  /** 헌화 토글 핸들러 */
  toggleRespect: () => Promise<void>;
  /** 로컬 상태 리셋 */
  reset: () => void;
}

// ============================================
// 훅 구현
// ============================================

export function useRespect({
  tombstoneId,
  initialHasRespected = false,
  initialRespectCount = 0
}: UseRespectOptions): UseRespectResult {
  // 서버 상태
  const [, executeToggleRespect] = useMutation<
    ToggleRespectMutation,
    ToggleRespectMutationVariables
  >(TOGGLE_RESPECT_MUTATION);

  // 로컬 상태 (낙관적 업데이트용)
  const [isLoading, setIsLoading] = useState(false);
  const [localState, setLocalState] = useState<{
    hasRespected: boolean;
    respectCount: number;
  } | null>(null);

  // tombstoneId가 변경되면 로컬 상태 리셋
  useEffect(() => {
    setLocalState(null);
  }, [tombstoneId]);

  // 현재 상태 계산 (로컬 상태 우선)
  const hasRespected = localState?.hasRespected ?? initialHasRespected;
  const respectCount = localState?.respectCount ?? initialRespectCount;

  // 헌화 토글 핸들러
  const toggleRespect = useCallback(async () => {
    if (!tombstoneId || isLoading) return;

    setIsLoading(true);

    try {
      const result = await executeToggleRespect({ tombstoneId });

      if (result.error) {
        toast.error('Failed to pay respects. Please try again.');
        return;
      }

      if (result.data?.toggleRespect) {
        setLocalState({
          hasRespected: result.data.toggleRespect.hasRespected,
          respectCount: result.data.toggleRespect.respectCount
        });
      }
    } catch (error) {
      console.error('Failed to toggle respect:', error);
      toast.error('Failed to pay respects. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [tombstoneId, isLoading, executeToggleRespect]);

  // 리셋 함수
  const reset = useCallback(() => {
    setLocalState(null);
  }, []);

  return {
    isLoading,
    hasRespected,
    respectCount,
    toggleRespect,
    reset
  };
}
