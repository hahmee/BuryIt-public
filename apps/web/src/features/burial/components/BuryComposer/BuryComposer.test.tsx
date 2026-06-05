import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor, act, fireEvent } from '@testing-library/react';
import { graphql, HttpResponse } from 'msw';

vi.mock('next/navigation', async () => {
  const actual =
    await vi.importActual<typeof import('next/navigation')>('next/navigation');
  return {
    ...actual,
    useRouter: vi.fn(),
    useSearchParams: vi.fn()
  };
});

vi.mock('@/lib/AuthContext', () => ({
  useAuth: vi.fn()
}));

vi.mock('@/lib/useImageUpload', () => ({
  useImageUpload: vi.fn()
}));

import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { useImageUpload } from '@/lib/useImageUpload';
import { server } from '@/mocks/server';
import { renderWithUrql } from '@/mocks/test-utils';
import { buildTombstone } from '@/mocks/handlers/tombstone';
import { buildUpdateTombstoneResponse } from '@/mocks/handlers/burial';
import type {
  UpdateTombstoneMutation,
  UpdateTombstoneMutationVariables
} from '@/gql/graphql';
import { BuryComposer } from './BuryComposer';
import type { Tombstone } from '@/gql/graphql';

const mockPush = vi.fn();
const mockReplace = vi.fn();

const testInitialData: Tombstone = {
  ...buildTombstone({
    id: 'test-tombstone-1',
    title: '나의 테스트 묘비',
    story: '10자 이상의 이야기입니다.',
    burialStyle: 'TOMBSTONE',
    deathDate: '2024-01-15T00:00:00.000Z',
    hashtags: [],
    anonymousName: '테스터'
  }),
  category: 'RELATIONSHIPS' as Tombstone['category'],
  imageUrl: null,
  location: {
    __typename: 'Location',
    name: '서울',
    lat: 37.5665,
    lng: 126.978
  }
} as unknown as Tombstone;

describe('BuryComposer — 핵심 인터랙션', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }))
    });

    vi.mocked(useRouter).mockReturnValue({
      push: mockPush,
      replace: mockReplace,
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
      prefetch: vi.fn()
    } as ReturnType<typeof useRouter>);

    vi.mocked(useSearchParams).mockReturnValue({
      get: vi.fn().mockReturnValue(null)
    } as unknown as ReturnType<typeof useSearchParams>);

    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'test-user',
        email: 'test@example.com',
        nickname: 'Tester',
        role: 'USER'
      },
      isLoading: false,
      isAuthenticated: true,
      logout: vi.fn(),
      refetch: vi.fn()
    });

    vi.mocked(useImageUpload).mockReturnValue({
      upload: vi.fn(),
      isUploading: false,
      progress: 0,
      error: null
    });

    mockPush.mockReset();
    mockReplace.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('필수 필드 미입력 상태에서 제출 시 zod 에러 메시지가 노출된다 (showErrors=true)', async () => {
    renderWithUrql(<BuryComposer mode='create' />);

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /R\.I\.P\./i }));
    });

    // showErrors=true → BuryToolbar Date·Location·Category 버튼에 에러 스타일 적용
    expect(screen.getByTitle('Date')).toHaveClass('text-red-400');
    expect(screen.getByTitle('Location')).toHaveClass('text-red-400');
    expect(screen.getByTitle('Category')).toHaveClass('text-red-400');
  });

  it('모든 필수 필드 채운 후 제출 시 useTombstoneSubmit.submit 이 호출된다', async () => {
    let capturedVars: UpdateTombstoneMutationVariables | null = null;
    server.use(
      graphql.mutation<
        UpdateTombstoneMutation,
        UpdateTombstoneMutationVariables
      >('UpdateTombstone', ({ variables }) => {
        capturedVars = variables;
        return HttpResponse.json({
          data: buildUpdateTombstoneResponse(variables.id, variables.input)
        });
      })
    );

    renderWithUrql(<BuryComposer mode='edit' initialData={testInitialData} />);

    // 제목 변경 → diff 보장 → UpdateTombstone 실제 호출
    const titleInput = screen.getByPlaceholderText(/my diet/i);
    fireEvent.change(titleInput, { target: { value: '수정된 묘비 제목' } });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Save/i }));
    });

    await waitFor(() => {
      expect(capturedVars).not.toBeNull();
    });

    expect(capturedVars).toMatchObject({
      id: 'test-tombstone-1',
      input: expect.objectContaining({ title: '수정된 묘비 제목' })
    });
  });

  it("mode=create 성공 시 router.push('/bury/complete/{id}') 호출된다", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    renderWithUrql(
      <BuryComposer mode='create' initialData={testInitialData} />
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /R\.I\.P\./i }));
    });

    // CreateTombstone 성공 → setPhase('animating') → 폼 사라짐
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: /R\.I\.P\./i })
      ).not.toBeInTheDocument();
    });

    // 애니메이션 duration(3000ms) 경과 → router.push 호출
    act(() => {
      vi.advanceTimersByTime(3001);
    });

    expect(mockPush).toHaveBeenCalledWith('/bury/complete/srv-created-1');
  });

  it('mode=edit + initialData 시 폼 초기값이 initialData 로 prefill 된다', () => {
    renderWithUrql(<BuryComposer mode='edit' initialData={testInitialData} />);

    const titleInput = screen.getByPlaceholderText(/my diet/i);
    expect(titleInput).toHaveValue(testInitialData.title);

    const storyTextarea = screen.getByPlaceholderText(/What happened/i);
    expect(storyTextarea).toHaveValue(testInitialData.story);
  });
});
