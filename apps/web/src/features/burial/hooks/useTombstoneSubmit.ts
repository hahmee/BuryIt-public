'use client';

import { useCallback, useState } from 'react';
import { useMutation } from '@urql/next';
import type { Tombstone } from '@/gql/graphql';
import {
  CREATE_TOMBSTONE_MUTATION,
  UPDATE_TOMBSTONE_MUTATION
} from '../api/mutations';
import type { BurialFormValues } from '../schemas/burial.schema';
import {
  buildCreateTombstoneInput,
  buildUpdateTombstoneInput,
  isAuthError
} from '../utils/tombstoneInput';

export type SubmitMode = 'create' | 'edit';

export interface SubmitSuccess {
  mode: SubmitMode;
  /** 생성 시: 새 tombstone id / 편집 시: initialData.id (변경 없음 포함) */
  tombstoneId: string;
  /** 편집인데 diff가 비어 mutation을 스킵했는지 */
  noChanges: boolean;
}

interface UseTombstoneSubmitOptions {
  mode: SubmitMode;
  initialData?: Tombstone;
  imagePreview: string | null;
  onSuccess: (result: SubmitSuccess) => void;
}

interface UseTombstoneSubmitResult {
  submit: (data: BurialFormValues) => Promise<void>;
  isFetching: boolean;
  error: string | null;
  clearError: () => void;
}

const AUTH_ERROR_MESSAGE = 'Please sign in to continue.';
const GENERIC_ERROR_MESSAGE = 'Failed to save. Please try again.';

/**
 * 매장(create/edit) submit 로직을 컴포넌트와 분리한 훅.
 * - diff 계산은 utils/tombstoneInput에 위임
 * - 네트워크 결과에 따라 onSuccess 콜백으로 호출부에 라우팅을 맡긴다
 * - 컴포넌트는 훅이 내준 submit/isFetching/error만 소비
 */
export function useTombstoneSubmit({
  mode,
  initialData,
  imagePreview,
  onSuccess
}: UseTombstoneSubmitOptions): UseTombstoneSubmitResult {
  const [createResult, createTombstone] = useMutation(
    CREATE_TOMBSTONE_MUTATION
  );
  const [updateResult, updateTombstone] = useMutation(
    UPDATE_TOMBSTONE_MUTATION
  );
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (data: BurialFormValues) => {
      setError(null);

      try {
        if (mode === 'edit' && initialData) {
          const input = buildUpdateTombstoneInput(
            data,
            initialData,
            imagePreview
          );

          if (Object.keys(input).length === 0) {
            onSuccess({
              mode: 'edit',
              tombstoneId: initialData.id,
              noChanges: true
            });
            return;
          }

          const result = await updateTombstone({ id: initialData.id, input });
          if (result.error) throw new Error(result.error.message);

          if (result.data?.updateTombstone) {
            onSuccess({
              mode: 'edit',
              tombstoneId: initialData.id,
              noChanges: false
            });
          }
          return;
        }

        const input = buildCreateTombstoneInput(data, imagePreview);
        const result = await createTombstone({ input });

        if (result.error) {
          if (isAuthError(result.error.message)) {
            setError(AUTH_ERROR_MESSAGE);
            return;
          }
          throw new Error(result.error.message);
        }

        if (result.data?.createTombstone) {
          onSuccess({
            mode: 'create',
            tombstoneId: result.data.createTombstone.id,
            noChanges: false
          });
        }
      } catch (err) {
        console.error('Failed to save tombstone:', err);
        setError(err instanceof Error ? err.message : GENERIC_ERROR_MESSAGE);
      }
    },
    [
      mode,
      initialData,
      imagePreview,
      onSuccess,
      createTombstone,
      updateTombstone
    ]
  );

  return {
    submit,
    isFetching: createResult.fetching || updateResult.fetching,
    error,
    clearError: useCallback(() => setError(null), [])
  };
}
