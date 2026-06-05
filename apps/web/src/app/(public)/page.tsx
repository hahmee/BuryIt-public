// ========================================
// 피드 페이지 - 묘비 목록을 보여주는 메인 페이지
//
// [흐름]
// 1. 사용자가 buryit.space/?sort=hot 접속
// 2. 서버에서 이 함수 실행 (SSR)
// 3. getClient()로 백엔드에 GraphQL 쿼리 전송
// 4. @urql/next가 자동으로 직렬화(dehydrate) → 클라이언트에서 UrqlProvider가 복원(hydrate)
// ========================================

// 서버: prefetch → registerUrql이 dehydrate(직렬화) → HTML에 데이터 심어서 전송
//        ↓
// 브라우저: UrqlProvider 마운트 → hydrate(역직렬화) → 캐시 복원 → 재요청 없이 바로 사용

import type { CountryFilter, SortOption } from '@/features/feed';
import {
  FeedView,
  HOT_TOMBSTONES_QUERY,
  TOMBSTONES_QUERY,
  TRENDING_HASHTAGS_QUERY,
  countryFilterToValue,
  sortOptionToField
} from '@/features/feed';
import type { TombstoneConnection } from '@/gql/graphql';
import { getClient } from '@/lib/urql/serverClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BuryIt - Bury Your Secrets, Failures & Regrets',
  description:
    'Everyone has something to bury. Secrets, failures, regrets, cringy moments — share anonymously and let it go. R.I.P.',
  openGraph: {
    title: 'BuryIt - Bury Your Secrets, Failures & Regrets',
    description:
      'Everyone has something to bury. Share anonymously and let it go. R.I.P.'
  }
};

// URL 파라미터 타입: ?country=kr&sort=hot&hashtag=다이어트
type SearchParams = {
  country?: string;
  hashtag?: string;
  tag?: string; // hashtag alias
  sort?: string;
  search?: string;
};

type PageProps = {
  searchParams?: Promise<SearchParams>;
};

interface TombstonesQueryResult {
  tombstones: TombstoneConnection;
}

// ========================================
// 메인 페이지 컴포넌트
// async = 서버에서 실행됨 (SSR)
// ========================================
export default async function FeedPage({ searchParams }: PageProps) {
  // 1. URL에서 파라미터 꺼내기
  const resolvedSearch = (await searchParams) ?? {};

  const country = (resolvedSearch.country ?? 'all') as CountryFilter;
  const hashtag = resolvedSearch.hashtag ?? resolvedSearch.tag ?? null;
  const sort = (resolvedSearch.sort ?? 'hot') as SortOption;
  const search = resolvedSearch.search ?? null;

  // 2. registerUrql의 getClient로 서버에서 prefetch
  // @urql/next가 자동으로 직렬화 → 클라이언트 UrqlProvider가 복원
  const client = getClient();

  // 3. 모든 쿼리 병렬 실행
  await Promise.all([
    // 메인 피드
    client
      .query<TombstonesQueryResult>(TOMBSTONES_QUERY, {
        first: 20,
        filter: {
          country: countryFilterToValue(country),
          hashtag: hashtag || undefined,
          search: search || undefined
        },
        sort: {
          field: sortOptionToField[sort],
          direction: 'DESC'
        }
      })
      .toPromise(),
    // Hot Right Now (사이드바 + 모바일)
    client.query(HOT_TOMBSTONES_QUERY, { limit: 3 }).toPromise(),
    // 트렌딩 해시태그 (사이드바)
    client.query(TRENDING_HASHTAGS_QUERY, { limit: 10 }).toPromise()
  ]);

  // 4. 클라이언트 컴포넌트 렌더링
  return (
    <FeedView
      basePath='/grave'
      initialCountry={country}
      initialHashtag={hashtag}
      initialSort={sort}
      initialSearch={search}
    />
  );
}
