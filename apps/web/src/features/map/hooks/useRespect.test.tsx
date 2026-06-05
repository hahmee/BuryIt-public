import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { graphql, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { UrqlWrapper } from '@/mocks/test-utils';
import { buildToggleRespectResponse } from '@/mocks/handlers/tombstone';
import { useRespect } from './useRespect';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: vi.fn(),
    push: vi.fn()
  })
}));

const ORIGINAL_GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL;

beforeAll(() => {
  process.env.NEXT_PUBLIC_GRAPHQL_URL = 'http://localhost:3001/api/graphql';
});

afterAll(() => {
  process.env.NEXT_PUBLIC_GRAPHQL_URL = ORIGINAL_GRAPHQL_URL;
});

describe('useRespect — toggleRespect (통합)', () => {
  it('서버 응답 후 respectCount 가 +1 되고 hasRespected 가 true 로 확정된다', async () => {
    server.use(
      graphql.mutation('ToggleRespect', () =>
        HttpResponse.json({
          data: buildToggleRespectResponse({
            tombstoneId: 't1',
            respectCount: 11,
            hasRespected: true
          })
        })
      )
    );

    const { result } = renderHook(
      () =>
        useRespect({
          tombstoneId: 't1',
          initialHasRespected: false,
          initialRespectCount: 10
        }),
      { wrapper: UrqlWrapper }
    );

    expect(result.current.respectCount).toBe(10);
    expect(result.current.hasRespected).toBe(false);

    await act(async () => {
      await result.current.toggleRespect();
    });

    await waitFor(() => {
      expect(result.current.respectCount).toBe(11);
      expect(result.current.hasRespected).toBe(true);
    });
  });
});
