import { describe, it, expect, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

vi.mock('next/navigation', async () => {
  const actual =
    await vi.importActual<typeof import('next/navigation')>('next/navigation');
  return {
    ...actual,
    useRouter: () => ({ replace: vi.fn(), push: vi.fn() })
  };
});
import { graphql, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { UrqlWrapper } from '@/mocks/test-utils';
import { buildTombstone } from '@/mocks/handlers/tombstone';
import {
  buildCreateTombstoneResponse,
  buildUpdateTombstoneResponse
} from '@/mocks/handlers/burial';
import type {
  UpdateTombstoneMutation,
  UpdateTombstoneMutationVariables
} from '@/gql/graphql';
import { useTombstoneSubmit } from './useTombstoneSubmit';
import type { BurialFormValues } from '../schemas/burial.schema';
import type { CreateTombstoneInput, Tombstone } from '@/gql/graphql';

const validFormData: BurialFormValues = {
  burialStyle: 'tombstone',
  title: '나의 첫 번째 묘비',
  deathDate: new Date('2024-01-01'),
  story: '10자 이상의 이야기를 여기에 씁니다.',
  location: { name: '서울', lat: 37.5665, lng: 126.978 },
  hashtags: []
};

const validInput = {
  title: validFormData.title,
  story: validFormData.story,
  deathDate: validFormData.deathDate.toISOString(),
  burialStyle: 'TOMBSTONE' as const,
  hashtags: [],
  location: {
    name: '서울',
    lat: 37.5665,
    lng: 126.978
  }
} as unknown as CreateTombstoneInput;

describe('useTombstoneSubmit', () => {
  describe('mode = create', () => {
    it('submit(validData) 호출 시 CreateTombstone mutation 이 호출된다', async () => {
      const onSuccess = vi.fn();
      const { result } = renderHook(
        () =>
          useTombstoneSubmit({ mode: 'create', imagePreview: null, onSuccess }),
        { wrapper: UrqlWrapper }
      );

      await act(async () => {
        await result.current.submit(validFormData);
      });

      expect(onSuccess).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: 'create',
          tombstoneId: 'srv-created-1',
          noChanges: false
        })
      );
    });

    it('성공 시 onSuccess 콜백이 mutation 응답으로 호출된다', async () => {
      server.use(
        graphql.mutation('CreateTombstone', () => {
          const data = buildCreateTombstoneResponse(validInput, {
            id: 'custom-id-42'
          });
          return HttpResponse.json({ data });
        })
      );

      const onSuccess = vi.fn();
      const { result } = renderHook(
        () =>
          useTombstoneSubmit({ mode: 'create', imagePreview: null, onSuccess }),
        { wrapper: UrqlWrapper }
      );

      await act(async () => {
        await result.current.submit(validFormData);
      });

      expect(onSuccess).toHaveBeenCalledWith({
        mode: 'create',
        tombstoneId: 'custom-id-42',
        noChanges: false
      });
    });

    it('isFetching 은 호출 직후 true, 응답 후 false 가 된다', async () => {
      let resolveHandler: (() => void) | null = null;
      const pendingResponse = new Promise<void>((res) => {
        resolveHandler = res;
      });

      server.use(
        graphql.mutation('CreateTombstone', async () => {
          await pendingResponse;
          return HttpResponse.json({
            data: buildCreateTombstoneResponse(validInput)
          });
        })
      );

      const { result } = renderHook(
        () =>
          useTombstoneSubmit({
            mode: 'create',
            imagePreview: null,
            onSuccess: vi.fn()
          }),
        { wrapper: UrqlWrapper }
      );

      expect(result.current.isFetching).toBe(false);

      act(() => {
        void result.current.submit(validFormData);
      });

      await waitFor(() => {
        expect(result.current.isFetching).toBe(true);
      });

      act(() => {
        resolveHandler!();
      });

      await waitFor(() => {
        expect(result.current.isFetching).toBe(false);
      });
    });

    it('서버 에러 시 error 상태가 채워지고 onSuccess 는 호출되지 않는다', async () => {
      server.use(
        graphql.mutation('CreateTombstone', () => {
          return HttpResponse.json({
            errors: [{ message: 'Internal server error' }]
          });
        })
      );

      const onSuccess = vi.fn();
      const { result } = renderHook(
        () =>
          useTombstoneSubmit({ mode: 'create', imagePreview: null, onSuccess }),
        { wrapper: UrqlWrapper }
      );

      await act(async () => {
        await result.current.submit(validFormData);
      });

      expect(result.current.error).not.toBeNull();
      expect(onSuccess).not.toHaveBeenCalled();
    });

    it('인증 에러 (401) 는 별도로 인식되어 적절히 처리된다', async () => {
      server.use(
        graphql.mutation('CreateTombstone', () => {
          return HttpResponse.json({
            errors: [{ message: 'Unauthorized: token expired' }]
          });
        })
      );

      const onSuccess = vi.fn();
      const { result } = renderHook(
        () =>
          useTombstoneSubmit({ mode: 'create', imagePreview: null, onSuccess }),
        { wrapper: UrqlWrapper }
      );

      await act(async () => {
        await result.current.submit(validFormData);
      });

      expect(result.current.error).toBe('Please sign in to continue.');
      expect(onSuccess).not.toHaveBeenCalled();
    });

    it('clearError() 호출 시 error 가 null 로 reset 된다', async () => {
      server.use(
        graphql.mutation('CreateTombstone', () => {
          return HttpResponse.json({
            errors: [{ message: 'Internal server error' }]
          });
        })
      );

      const { result } = renderHook(
        () =>
          useTombstoneSubmit({
            mode: 'create',
            imagePreview: null,
            onSuccess: vi.fn()
          }),
        { wrapper: UrqlWrapper }
      );

      await act(async () => {
        await result.current.submit(validFormData);
      });

      expect(result.current.error).not.toBeNull();

      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });
  });

  describe('mode = edit', () => {
    const editInitialData: Tombstone = {
      ...buildTombstone({
        id: 'edit-tombstone-1',
        title: '기존 제목',
        story: validFormData.story,
        burialStyle: 'TOMBSTONE',
        deathDate: '2024-01-01T00:00:00.000Z',
        hashtags: []
      }),
      imageUrl: null,
      location: {
        __typename: 'Location',
        name: '서울',
        lat: 37.5665,
        lng: 126.978
      }
    } as unknown as Tombstone;

    it('initialData 가 주어지면 UpdateTombstone mutation 이 호출된다', async () => {
      const onSuccess = vi.fn();
      const { result } = renderHook(
        () =>
          useTombstoneSubmit({
            mode: 'edit',
            initialData: editInitialData,
            imagePreview: null,
            onSuccess
          }),
        { wrapper: UrqlWrapper }
      );

      await act(async () => {
        await result.current.submit(validFormData);
      });

      expect(onSuccess).toHaveBeenCalledWith({
        mode: 'edit',
        tombstoneId: 'edit-tombstone-1',
        noChanges: false
      });
    });

    it('수정된 필드만 input 에 포함된다 (buildUpdateTombstoneInput diff 로직)', async () => {
      const capturedInput: Record<string, unknown> = {};

      server.use(
        graphql.mutation<
          UpdateTombstoneMutation,
          UpdateTombstoneMutationVariables
        >('UpdateTombstone', ({ variables }) => {
          Object.assign(capturedInput, variables.input);
          const data = buildUpdateTombstoneResponse(
            variables.id,
            variables.input
          );
          return HttpResponse.json({ data });
        })
      );

      const onSuccess = vi.fn();
      const { result } = renderHook(
        () =>
          useTombstoneSubmit({
            mode: 'edit',
            initialData: editInitialData,
            imagePreview: null,
            onSuccess
          }),
        { wrapper: UrqlWrapper }
      );

      await act(async () => {
        await result.current.submit(validFormData);
      });

      expect(onSuccess).toHaveBeenCalled();
      expect(capturedInput).toHaveProperty('title', validFormData.title);
      expect(capturedInput).not.toHaveProperty('story');
      expect(capturedInput).not.toHaveProperty('deathDate');
      expect(capturedInput).not.toHaveProperty('hashtags');
    });
  });
});
