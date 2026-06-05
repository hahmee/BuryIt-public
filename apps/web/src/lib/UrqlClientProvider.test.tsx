import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { useQuery, gql } from '@urql/next';
import { graphql, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { TOMBSTONE_DETAIL_QUERY } from '@/features/tombstone/api/queries';
import UrqlClientProvider from '@/lib/UrqlClientProvider';

const { replaceMock, pushMock } = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  pushMock: vi.fn()
}));

vi.mock('next/navigation', async () => {
  const actual =
    await vi.importActual<typeof import('next/navigation')>('next/navigation');
  return {
    ...actual,
    useRouter: () => ({
      replace: replaceMock,
      push: pushMock,
      prefetch: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn()
    })
  };
});

const ORIGINAL_GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL;

beforeAll(() => {
  process.env.NEXT_PUBLIC_GRAPHQL_URL = 'http://localhost:3001/api/graphql';
});

afterAll(() => {
  process.env.NEXT_PUBLIC_GRAPHQL_URL = ORIGINAL_GRAPHQL_URL;
});

beforeEach(() => {
  replaceMock.mockClear();
  pushMock.mockClear();
});

const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      nickname
      role
    }
  }
`;

function TombstoneProbe({ id, label }: { id: string; label: string }) {
  const [{ fetching, error, data }] = useQuery({
    query: TOMBSTONE_DETAIL_QUERY,
    variables: { id },
    requestPolicy: 'network-only'
  });
  const text = fetching
    ? 'loading'
    : error
      ? 'error'
      : data
        ? 'data'
        : 'no-data';
  return <span data-testid={label}>{text}</span>;
}

function MeProbe({ label }: { label: string }) {
  const [{ fetching, error, data }] = useQuery({
    query: ME_QUERY,
    requestPolicy: 'network-only'
  });
  const text = fetching
    ? 'loading'
    : error
      ? 'error'
      : data
        ? 'data'
        : 'no-data';
  return <span data-testid={label}>{text}</span>;
}

describe('UrqlClientProvider — 401/SESSION_EXPIRED 핸들링', () => {
  it("백엔드가 401 status 응답 시 router.replace('/sign-in') 호출된다", async () => {
    server.use(
      graphql.query('TombstoneDetail', () =>
        HttpResponse.json({}, { status: 401 })
      )
    );

    render(
      <UrqlClientProvider>
        <TombstoneProbe id='t-401' label='probe-401' />
      </UrqlClientProvider>
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/sign-in');
    });
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("GraphQL errors 의 data.code === 'SESSION_EXPIRED' 시에도 router.replace 호출된다", async () => {
    server.use(
      graphql.query('TombstoneDetail', () =>
        HttpResponse.json({
          data: {
            tombstone: null,
            previewComments: [],
            code: 'SESSION_EXPIRED'
          }
        })
      )
    );

    render(
      <UrqlClientProvider>
        <TombstoneProbe id='t-expired' label='probe-expired' />
      </UrqlClientProvider>
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/sign-in');
    });
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('Me 쿼리의 401 은 redirect 하지 않는다 (비로그인 정상 응답)', async () => {
    server.use(
      graphql.query('Me', () => HttpResponse.json({}, { status: 401 }))
    );

    const { getByTestId } = render(
      <UrqlClientProvider>
        <MeProbe label='probe-me-401' />
      </UrqlClientProvider>
    );

    await waitFor(() => {
      expect(getByTestId('probe-me-401')).toHaveTextContent('error');
    });
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it('403 응답은 redirect 하지 않는다', async () => {
    server.use(
      graphql.query('TombstoneDetail', () =>
        HttpResponse.json({}, { status: 403 })
      )
    );

    const { getByTestId } = render(
      <UrqlClientProvider>
        <TombstoneProbe id='t-403' label='probe-403' />
      </UrqlClientProvider>
    );

    await waitFor(
      () => {
        expect(getByTestId('probe-403')).toHaveTextContent('error');
      },
      { timeout: 8000 }
    );
    expect(replaceMock).not.toHaveBeenCalled();
  }, 10000);
});
