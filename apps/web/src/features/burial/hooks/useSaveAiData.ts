'use client';

import { useCallback, useRef } from 'react';
import { useMutation } from '@urql/next';
import { SAVE_AI_DATA_MUTATION } from '../api/mutations';

interface UseSaveAiDataOptions {
  tombstoneId: string;
  similarCount: number;
}

/**
 * AI 위로 메시지가 생성 완료됐을 때 DB에 저장하는 훅.
 * 한 번만 저장하도록 ref로 중복 호출을 막는다.
 */
export function useSaveAiData({
  tombstoneId,
  similarCount
}: UseSaveAiDataOptions) {
  const [, saveAiData] = useMutation(SAVE_AI_DATA_MUTATION);
  const hasSaved = useRef(false);

  return useCallback(
    async (completedMessage: string) => {
      if (hasSaved.current || !tombstoneId) return;
      hasSaved.current = true;

      try {
        await saveAiData({
          tombstoneId,
          aiComfortMessage: completedMessage,
          similarCountSnapshot: similarCount > 0 ? similarCount : null
        });
      } catch (err) {
        console.error('Failed to save AI data:', err);
      }
    },
    [tombstoneId, similarCount, saveAiData]
  );
}
