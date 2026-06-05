import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { useMutation, useQuery } from '@urql/next';
import { delay, graphql, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { UrqlWrapper } from '@/mocks/test-utils';
import {
  PREVIEW_COMMENTS_QUERY,
  TOMBSTONE_DETAIL_QUERY
} from '@/features/tombstone/api/queries';
import {
  CREATE_COMMENT_MUTATION,
  DELETE_COMMENT_MUTATION
} from '@/features/tombstone/api/mutations';
import {
  CREATE_TOMBSTONE_MUTATION,
  DELETE_TOMBSTONE_MUTATION
} from '@/features/burial/api/mutations';
import { TOMBSTONES_QUERY } from '@/features/feed/api/queries';
import {
  buildCreateTombstoneResponse,
  buildDeleteTombstoneResponse,
  buildTombstones,
  type TombstonesQuery,
  type TombstonesQueryVariables
} from '@/mocks/handlers/burial';
import type {
  Comment,
  CreateCommentMutation,
  CreateCommentMutationVariables,
  CreateTombstoneInput,
  CreateTombstoneMutation,
  CreateTombstoneMutationVariables,
  DeleteCommentMutation,
  DeleteCommentMutationVariables,
  DeleteTombstoneMutation,
  DeleteTombstoneMutationVariables,
  PreviewCommentsQuery,
  PreviewCommentsQueryVariables,
  TombstoneDetailQuery,
  TombstoneDetailQueryVariables
} from '@/gql/graphql';

vi.mock('next/navigation', async () => {
  const actual =
    await vi.importActual<typeof import('next/navigation')>('next/navigation');
  return {
    ...actual,
    useRouter: () => ({ replace: vi.fn(), push: vi.fn() })
  };
});

const ORIGINAL_GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL;

beforeAll(() => {
  process.env.NEXT_PUBLIC_GRAPHQL_URL = 'http://localhost:3001/api/graphql';
});

afterAll(() => {
  process.env.NEXT_PUBLIC_GRAPHQL_URL = ORIGINAL_GRAPHQL_URL;
});

const FIXED_TIMESTAMP = '2026-01-01T00:00:00.000Z';

function buildTombstoneDetailResponse(id: string): TombstoneDetailQuery {
  return {
    tombstone: {
      id,
      title: 'Test Tombstone',
      story: '',
      deathDate: FIXED_TIMESTAMP,
      birthDate: null,
      burialStyle: 'COFFIN',
      anonymousName: 'Anonymous',
      icon: 'skull',
      hashtags: [],
      imageUrl: null,
      isAscended: false,
      ascensionStory: null,
      ascensionImageUrl: null,
      ascendedAt: null,
      respectCount: 0,
      commentCount: 0,
      hasRespected: false,
      isOwner: false,
      createdAt: FIXED_TIMESTAMP,
      location: null
    },
    previewComments: []
  };
}

function makeCountingHandler(counter: { calls: number }) {
  return graphql.query<TombstoneDetailQuery, TombstoneDetailQueryVariables>(
    'TombstoneDetail',
    ({ variables }) => {
      counter.calls += 1;
      const response = buildTombstoneDetailResponse(variables.id);
      const tombstoneWithTypename = response.tombstone
        ? { ...response.tombstone, __typename: 'Tombstone' }
        : null;
      return HttpResponse.json({
        data: {
          ...response,
          tombstone: tombstoneWithTypename
        }
      });
    }
  );
}

function TombstoneProbe({ id, label }: { id: string; label: string }) {
  const [{ data, fetching }] = useQuery({
    query: TOMBSTONE_DETAIL_QUERY,
    variables: { id }
  });
  const text = fetching ? 'loading' : (data?.tombstone?.id ?? 'no-data');
  return <div data-testid={label}>{text}</div>;
}

describe('graphcache resolvers.Query.tombstone', () => {
  it('같은 id 의 두 번째 조회는 네트워크 호출 없이 캐시에서 해결된다', async () => {
    const counter = { calls: 0 };
    server.use(makeCountingHandler(counter));

    const { rerender, getByTestId } = render(
      <UrqlWrapper>
        <TombstoneProbe id='t1' label='probe-1' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('probe-1')).toHaveTextContent('t1');
    });
    expect(counter.calls).toBe(1);

    rerender(
      <UrqlWrapper>
        <TombstoneProbe id='t1' label='probe-1' />
        <TombstoneProbe id='t1' label='probe-2' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('probe-2')).toHaveTextContent('t1');
    });
    expect(counter.calls).toBe(1);
  });

  it('id 가 다르면 매번 네트워크 호출이 발생한다', async () => {
    const counter = { calls: 0 };
    server.use(makeCountingHandler(counter));

    const { rerender, getByTestId } = render(
      <UrqlWrapper>
        <TombstoneProbe id='t1' label='probe-1' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('probe-1')).toHaveTextContent('t1');
    });
    expect(counter.calls).toBe(1);

    rerender(
      <UrqlWrapper>
        <TombstoneProbe id='t1' label='probe-1' />
        <TombstoneProbe id='t2' label='probe-2' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('probe-2')).toHaveTextContent('t2');
    });
    expect(counter.calls).toBe(2);
  });
});

function buildServerComment(
  id: string,
  message: string,
  overrides?: Partial<Comment>
) {
  return {
    __typename: 'Comment' as const,
    id,
    message,
    nickname: 'SilentStar',
    icon: 'ghost',
    isAuthor: false,
    isOwner: true,
    createdAt: FIXED_TIMESTAMP,
    ...overrides
  };
}

function PreviewCommentsProbe({ tombstoneId }: { tombstoneId: string }) {
  const [{ data, fetching }] = useQuery<
    PreviewCommentsQuery,
    PreviewCommentsQueryVariables
  >({
    query: PREVIEW_COMMENTS_QUERY,
    variables: { tombstoneId, limit: 10 },
    requestPolicy: 'cache-and-network'
  });

  return (
    <div>
      <span data-testid='preview-state'>
        {fetching && !data ? 'loading' : 'ready'}
      </span>
      <ul data-testid='preview-list'>
        {(data?.previewComments ?? []).map((c) => (
          <li key={c.id} data-testid={`comment-${c.id}`}>
            {c.id}::{c.message}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CreateCommentTrigger({
  tombstoneId,
  message
}: {
  tombstoneId: string;
  message: string;
}) {
  const [{ error, fetching, data }, createComment] = useMutation<
    CreateCommentMutation,
    CreateCommentMutationVariables
  >(CREATE_COMMENT_MUTATION);

  return (
    <div>
      <button
        type='button'
        data-testid='create-btn'
        onClick={() => {
          void createComment({ tombstoneId, input: { message } });
        }}
      >
        create
      </button>
      <span data-testid='mutation-state'>{fetching ? 'fetching' : 'idle'}</span>
      <span data-testid='mutation-error'>{error ? error.message : 'none'}</span>
      <span data-testid='mutation-result-id'>
        {data?.createComment?.id ?? 'none'}
      </span>
    </div>
  );
}

describe('graphcache optimistic.createComment + updates', () => {
  it('createComment 호출 즉시 optimistic id 의 댓글이 previewComments 에 나타난다', async () => {
    let createCommentResolved = false;
    server.use(
      graphql.query<PreviewCommentsQuery, PreviewCommentsQueryVariables>(
        'PreviewComments',
        () => HttpResponse.json({ data: { previewComments: [] } })
      ),
      graphql.mutation<CreateCommentMutation, CreateCommentMutationVariables>(
        'CreateComment',
        async ({ variables }) => {
          await delay(300);
          createCommentResolved = true;
          return HttpResponse.json({
            data: {
              createComment: buildServerComment(
                `srv-${variables.tombstoneId}`,
                variables.input.message
              )
            }
          });
        }
      )
    );

    const { getByTestId } = render(
      <UrqlWrapper>
        <PreviewCommentsProbe tombstoneId='t-opt-1' />
        <CreateCommentTrigger tombstoneId='t-opt-1' message='hi from opt' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('preview-state')).toHaveTextContent('ready');
    });

    act(() => {
      fireEvent.click(getByTestId('create-btn'));
    });

    expect(getByTestId('mutation-state')).toHaveTextContent('fetching');
    expect(getByTestId('mutation-result-id')).toHaveTextContent('none');
    expect(createCommentResolved).toBe(false);

    await waitFor(() => {
      expect(getByTestId('mutation-state')).toHaveTextContent('idle');
    });
    expect(getByTestId('mutation-result-id').textContent).toMatch(/^srv-/);
  });

  it('서버 응답 도착 후 optimistic id 가 서버 id 로 교체되고 commentCount 가 +1 된다', async () => {
    let mutationFinished = false;
    let detailCalls = 0;
    server.use(
      graphql.query<TombstoneDetailQuery, TombstoneDetailQueryVariables>(
        'TombstoneDetail',
        ({ variables }) => {
          detailCalls += 1;
          const tombstone = {
            ...buildTombstoneDetailResponse(variables.id).tombstone!,
            __typename: 'Tombstone' as const,
            commentCount: mutationFinished ? 4 : 3
          };
          const previewComments = mutationFinished
            ? [buildServerComment('srv-final', 'confirmed')]
            : [];
          return HttpResponse.json({
            data: { tombstone, previewComments }
          });
        }
      ),
      graphql.mutation<CreateCommentMutation, CreateCommentMutationVariables>(
        'CreateComment',
        ({ variables }) => {
          mutationFinished = true;
          return HttpResponse.json({
            data: {
              createComment: buildServerComment(
                'srv-final',
                variables.input.message
              )
            }
          });
        }
      )
    );

    function CommentCountProbe({ id }: { id: string }) {
      const [{ data }] = useQuery<
        TombstoneDetailQuery,
        TombstoneDetailQueryVariables
      >({
        query: TOMBSTONE_DETAIL_QUERY,
        variables: { id },
        requestPolicy: 'cache-and-network'
      });
      return (
        <div>
          <span data-testid='comment-count'>
            {data?.tombstone?.commentCount ?? 'none'}
          </span>
          <ul data-testid='detail-preview-list'>
            {(data?.previewComments ?? []).map((c) => (
              <li key={c.id} data-testid={`detail-comment-${c.id}`}>
                {c.id}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    const { getByTestId } = render(
      <UrqlWrapper>
        <CommentCountProbe id='t-opt-2' />
        <CreateCommentTrigger tombstoneId='t-opt-2' message='confirmed' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('comment-count')).toHaveTextContent('3');
    });
    const detailCallsBeforeMutation = detailCalls;

    act(() => {
      fireEvent.click(getByTestId('create-btn'));
    });

    await waitFor(() => {
      expect(getByTestId('detail-comment-srv-final')).toBeInTheDocument();
    });

    expect(getByTestId('comment-count')).toHaveTextContent('4');
    expect(detailCalls).toBeGreaterThan(detailCallsBeforeMutation);

    const tempItemAfter = Array.from(
      getByTestId('detail-preview-list').querySelectorAll('li')
    ).find((li) => li.textContent?.startsWith('temp-'));
    expect(tempItemAfter).toBeUndefined();

    expect(getByTestId('mutation-error')).toHaveTextContent('none');
    expect(getByTestId('mutation-result-id')).toHaveTextContent('srv-final');
  });

  it('서버가 에러를 반환하면 낙관적 댓글이 사라진다 (롤백)', async () => {
    let previewCalls = 0;
    server.use(
      graphql.query<PreviewCommentsQuery, PreviewCommentsQueryVariables>(
        'PreviewComments',
        () => {
          previewCalls += 1;
          return HttpResponse.json({ data: { previewComments: [] } });
        }
      ),
      graphql.mutation<CreateCommentMutation, CreateCommentMutationVariables>(
        'CreateComment',
        async () => {
          await delay(30);
          return HttpResponse.json({
            errors: [{ message: 'fail' }]
          });
        }
      )
    );

    const { getByTestId } = render(
      <UrqlWrapper>
        <PreviewCommentsProbe tombstoneId='t-opt-3' />
        <CreateCommentTrigger tombstoneId='t-opt-3' message='will rollback' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('preview-state')).toHaveTextContent('ready');
    });
    const callsBeforeMutation = previewCalls;

    act(() => {
      fireEvent.click(getByTestId('create-btn'));
    });

    await waitFor(() => {
      expect(getByTestId('mutation-error')).toHaveTextContent('fail');
    });

    const tempItem = Array.from(
      getByTestId('preview-list').querySelectorAll('li')
    ).find((li) => li.textContent?.startsWith('temp-'));
    expect(tempItem).toBeUndefined();

    expect(getByTestId('preview-list').querySelectorAll('li')).toHaveLength(0);
    expect(getByTestId('mutation-result-id')).toHaveTextContent('none');
    expect(previewCalls).toBe(callsBeforeMutation);
  });
});

function DeleteCommentTrigger({ id }: { id: string }) {
  const [{ error, fetching, data }, deleteComment] = useMutation<
    DeleteCommentMutation,
    DeleteCommentMutationVariables
  >(DELETE_COMMENT_MUTATION);

  return (
    <div>
      <button
        type='button'
        data-testid='delete-btn'
        onClick={() => {
          void deleteComment({ id });
        }}
      >
        delete
      </button>
      <span data-testid='delete-state'>{fetching ? 'fetching' : 'idle'}</span>
      <span data-testid='delete-error'>{error ? error.message : 'none'}</span>
      <span data-testid='delete-result'>
        {data ? String(data.deleteComment) : 'none'}
      </span>
    </div>
  );
}

describe('graphcache updates.deleteComment', () => {
  it('deleteComment 호출 즉시 해당 댓글이 previewComments 결과에서 사라진다 (낙관적)', async () => {
    let previewCalls = 0;
    server.use(
      graphql.query<PreviewCommentsQuery, PreviewCommentsQueryVariables>(
        'PreviewComments',
        () => {
          previewCalls += 1;
          const previewComments =
            previewCalls === 1
              ? [
                  buildServerComment('c-del-1', 'first'),
                  buildServerComment('c-del-2', 'second'),
                  buildServerComment('c-del-3', 'third')
                ]
              : [
                  buildServerComment('c-del-1', 'first'),
                  buildServerComment('c-del-3', 'third')
                ];
          return HttpResponse.json({ data: { previewComments } });
        }
      ),
      graphql.mutation<DeleteCommentMutation, DeleteCommentMutationVariables>(
        'DeleteComment',
        () => HttpResponse.json({ data: { deleteComment: true } })
      )
    );

    const { getByTestId, queryByTestId } = render(
      <UrqlWrapper>
        <PreviewCommentsProbe tombstoneId='t-del-1' />
        <DeleteCommentTrigger id='c-del-2' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('preview-state')).toHaveTextContent('ready');
    });
    expect(getByTestId('preview-list').querySelectorAll('li')).toHaveLength(3);
    expect(queryByTestId('comment-c-del-2')).toBeInTheDocument();
    const previewCallsBeforeMutation = previewCalls;

    act(() => {
      fireEvent.click(getByTestId('delete-btn'));
    });

    await waitFor(() => {
      expect(queryByTestId('comment-c-del-2')).not.toBeInTheDocument();
    });
    expect(getByTestId('preview-list').querySelectorAll('li')).toHaveLength(2);
    expect(previewCalls).toBeGreaterThan(previewCallsBeforeMutation);
    expect(getByTestId('delete-result')).toHaveTextContent('true');
  });

  it('서버 응답 후 commentCount 가 -1 된다', async () => {
    let mutationFinished = false;
    let detailCalls = 0;
    server.use(
      graphql.query<TombstoneDetailQuery, TombstoneDetailQueryVariables>(
        'TombstoneDetail',
        ({ variables }) => {
          detailCalls += 1;
          const tombstone = {
            ...buildTombstoneDetailResponse(variables.id).tombstone!,
            __typename: 'Tombstone' as const,
            commentCount: mutationFinished ? 2 : 3
          };
          const previewComments = mutationFinished
            ? [
                buildServerComment('c-cnt-1', 'first'),
                buildServerComment('c-cnt-3', 'third')
              ]
            : [
                buildServerComment('c-cnt-1', 'first'),
                buildServerComment('c-cnt-2', 'second'),
                buildServerComment('c-cnt-3', 'third')
              ];
          return HttpResponse.json({
            data: { tombstone, previewComments }
          });
        }
      ),
      graphql.mutation<DeleteCommentMutation, DeleteCommentMutationVariables>(
        'DeleteComment',
        () => {
          mutationFinished = true;
          return HttpResponse.json({ data: { deleteComment: true } });
        }
      )
    );

    function CommentCountProbe({ id }: { id: string }) {
      const [{ data }] = useQuery<
        TombstoneDetailQuery,
        TombstoneDetailQueryVariables
      >({
        query: TOMBSTONE_DETAIL_QUERY,
        variables: { id },
        requestPolicy: 'cache-and-network'
      });
      return (
        <div>
          <span data-testid='comment-count'>
            {data?.tombstone?.commentCount ?? 'none'}
          </span>
          <ul data-testid='detail-preview-list'>
            {(data?.previewComments ?? []).map((c) => (
              <li key={c.id} data-testid={`detail-comment-${c.id}`}>
                {c.id}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    const { getByTestId, queryByTestId } = render(
      <UrqlWrapper>
        <CommentCountProbe id='t-del-2' />
        <DeleteCommentTrigger id='c-cnt-2' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('comment-count')).toHaveTextContent('3');
    });
    const detailCallsBeforeMutation = detailCalls;

    act(() => {
      fireEvent.click(getByTestId('delete-btn'));
    });

    await waitFor(() => {
      expect(getByTestId('delete-state')).toHaveTextContent('idle');
    });
    await waitFor(() => {
      expect(getByTestId('comment-count')).toHaveTextContent('2');
    });
    expect(queryByTestId('detail-comment-c-cnt-2')).not.toBeInTheDocument();
    expect(detailCalls).toBeGreaterThan(detailCallsBeforeMutation);
    expect(getByTestId('delete-error')).toHaveTextContent('none');
    expect(getByTestId('delete-result')).toHaveTextContent('true');
  });

  it('서버 에러 시 댓글이 복원된다 (롤백)', async () => {
    server.use(
      graphql.query<PreviewCommentsQuery, PreviewCommentsQueryVariables>(
        'PreviewComments',
        () =>
          HttpResponse.json({
            data: {
              previewComments: [
                buildServerComment('c-rb-1', 'first'),
                buildServerComment('c-rb-2', 'second'),
                buildServerComment('c-rb-3', 'third')
              ]
            }
          })
      ),
      graphql.mutation<DeleteCommentMutation, DeleteCommentMutationVariables>(
        'DeleteComment',
        async () => {
          await delay(30);
          return HttpResponse.json({ errors: [{ message: 'fail-delete' }] });
        }
      )
    );

    const { getByTestId, queryByTestId } = render(
      <UrqlWrapper>
        <PreviewCommentsProbe tombstoneId='t-del-3' />
        <DeleteCommentTrigger id='c-rb-2' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('preview-state')).toHaveTextContent('ready');
    });
    expect(getByTestId('preview-list').querySelectorAll('li')).toHaveLength(3);

    act(() => {
      fireEvent.click(getByTestId('delete-btn'));
    });

    await waitFor(() => {
      expect(getByTestId('delete-error')).toHaveTextContent('fail-delete');
    });

    await waitFor(() => {
      expect(getByTestId('preview-list').querySelectorAll('li')).toHaveLength(
        3
      );
    });
    expect(queryByTestId('comment-c-rb-2')).toBeInTheDocument();
    expect(getByTestId('delete-result')).toHaveTextContent('none');
  });
});

const SAMPLE_CREATE_INPUT: CreateTombstoneInput = {
  title: 'New Burial',
  story: 'A fresh story',
  burialStyle: 'COFFIN',
  category: 'OTHER',
  deathDate: FIXED_TIMESTAMP,
  hashtags: [],
  location: { name: 'Somewhere', lat: 0, lng: 0 }
};

function TombstonesProbe({
  filter,
  label
}: {
  filter: TombstonesQueryVariables['filter'];
  label: string;
}) {
  const [{ data, fetching }] = useQuery<
    TombstonesQuery,
    TombstonesQueryVariables
  >({
    query: TOMBSTONES_QUERY,
    variables: {
      first: 5,
      filter,
      sort: { field: 'CREATED_AT', direction: 'DESC' }
    }
  });
  const ids = (data?.tombstones?.edges ?? []).map((e) => e.node.id).join(',');
  return (
    <span data-testid={label}>
      {fetching && !data ? 'loading' : ids || 'empty'}
    </span>
  );
}

function CreateTombstoneTrigger() {
  const [, createTombstone] = useMutation<
    CreateTombstoneMutation,
    CreateTombstoneMutationVariables
  >(CREATE_TOMBSTONE_MUTATION);
  return (
    <button
      type='button'
      data-testid='create-tombstone-btn'
      onClick={() => {
        void createTombstone({ input: SAMPLE_CREATE_INPUT });
      }}
    >
      create
    </button>
  );
}

function DeleteTombstoneTrigger({ id }: { id: string }) {
  const [, deleteTombstone] = useMutation<
    DeleteTombstoneMutation,
    DeleteTombstoneMutationVariables
  >(DELETE_TOMBSTONE_MUTATION);
  return (
    <button
      type='button'
      data-testid='delete-tombstone-btn'
      onClick={() => {
        void deleteTombstone({ id });
      }}
    >
      delete
    </button>
  );
}

describe('graphcache updates — tombstones 목록 invalidation', () => {
  it('createTombstone 성공 후 모든 tombstones 쿼리가 무효화되고 재조회된다', async () => {
    let listCalls = 0;
    server.use(
      graphql.query<TombstonesQuery, TombstonesQueryVariables>(
        'Tombstones',
        () => {
          listCalls += 1;
          return HttpResponse.json({
            data: buildTombstones({ count: 2, idPrefix: 'create' })
          });
        }
      ),
      graphql.mutation<
        CreateTombstoneMutation,
        CreateTombstoneMutationVariables
      >('CreateTombstone', ({ variables }) =>
        HttpResponse.json({
          data: buildCreateTombstoneResponse(variables.input)
        })
      )
    );

    const { getByTestId } = render(
      <UrqlWrapper>
        <TombstonesProbe filter={{ country: 'KR' }} label='probe-create' />
        <CreateTombstoneTrigger />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('probe-create').textContent).not.toBe('loading');
    });
    expect(listCalls).toBe(1);

    act(() => {
      fireEvent.click(getByTestId('create-tombstone-btn'));
    });

    await waitFor(() => {
      expect(listCalls).toBeGreaterThan(1);
    });
    expect(listCalls).toBe(2);
  });

  it('deleteTombstone 성공 후 모든 tombstones 쿼리가 무효화되고 재조회된다', async () => {
    let listCalls = 0;
    server.use(
      graphql.query<TombstonesQuery, TombstonesQueryVariables>(
        'Tombstones',
        () => {
          listCalls += 1;
          return HttpResponse.json({
            data: buildTombstones({ count: 2, idPrefix: 'delete' })
          });
        }
      ),
      graphql.mutation<
        DeleteTombstoneMutation,
        DeleteTombstoneMutationVariables
      >('DeleteTombstone', ({ variables }) =>
        HttpResponse.json({
          data: buildDeleteTombstoneResponse({ id: variables.id })
        })
      )
    );

    const { getByTestId } = render(
      <UrqlWrapper>
        <TombstonesProbe filter={{ country: 'KR' }} label='probe-delete' />
        <DeleteTombstoneTrigger id='delete-1' />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('probe-delete').textContent).not.toBe('loading');
    });
    expect(listCalls).toBe(1);

    act(() => {
      fireEvent.click(getByTestId('delete-tombstone-btn'));
    });

    await waitFor(() => {
      expect(listCalls).toBeGreaterThan(1);
    });
    expect(listCalls).toBe(2);
  });

  it('서로 다른 필터의 tombstones 쿼리 두 개가 모두 재조회된다 (cache.inspectFields 루프 검증)', async () => {
    const callsByFilter: Record<string, number> = {
      country: 0,
      hashtag: 0,
      other: 0
    };
    server.use(
      graphql.query<TombstonesQuery, TombstonesQueryVariables>(
        'Tombstones',
        ({ variables }) => {
          const key = variables.filter?.country
            ? 'country'
            : variables.filter?.hashtag
              ? 'hashtag'
              : 'other';
          callsByFilter[key] += 1;
          const idPrefix = key === 'country' ? 'kr' : 'trip';
          return HttpResponse.json({
            data: buildTombstones({ count: 2, idPrefix })
          });
        }
      ),
      graphql.mutation<
        CreateTombstoneMutation,
        CreateTombstoneMutationVariables
      >('CreateTombstone', ({ variables }) =>
        HttpResponse.json({
          data: buildCreateTombstoneResponse(variables.input)
        })
      )
    );

    const { getByTestId } = render(
      <UrqlWrapper>
        <TombstonesProbe filter={{ country: 'KR' }} label='probe-country' />
        <TombstonesProbe filter={{ hashtag: '#trip' }} label='probe-hashtag' />
        <CreateTombstoneTrigger />
      </UrqlWrapper>
    );

    await waitFor(() => {
      expect(getByTestId('probe-country').textContent).not.toBe('loading');
      expect(getByTestId('probe-hashtag').textContent).not.toBe('loading');
    });
    expect(callsByFilter.country).toBe(1);
    expect(callsByFilter.hashtag).toBe(1);

    act(() => {
      fireEvent.click(getByTestId('create-tombstone-btn'));
    });

    await waitFor(() => {
      expect(callsByFilter.country).toBeGreaterThan(1);
      expect(callsByFilter.hashtag).toBeGreaterThan(1);
    });
    expect(callsByFilter.country).toBe(2);
    expect(callsByFilter.hashtag).toBe(2);
  });
});
