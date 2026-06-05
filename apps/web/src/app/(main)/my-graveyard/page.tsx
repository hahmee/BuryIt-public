import type { GraveyardTombstone } from '@/features/graveyard';
import { GraveyardView, MY_TOMBSTONES_QUERY } from '@/features/graveyard';
import { getAuthenticatedClient } from '@/lib/urql/serverClient';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'My Graveyard | BuryIt',
  description: 'Everything you have buried. R.I.P.'
};

interface MyTombstonesResult {
  myTombstones: {
    totalCount: number;
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
    edges: Array<{
      cursor: string;
      node: GraveyardTombstone;
    }>;
  } | null;
}

export default async function MyGraveyardPage() {
  // 인증된 클라이언트 (쿠키 포함)
  const client = await getAuthenticatedClient();

  // SSR에서 미리 fetch
  const result = await client
    .query<MyTombstonesResult>(MY_TOMBSTONES_QUERY, {
      first: 100,
      filter: null
    })
    .toPromise();

  // 인증 실패 시 로그인 페이지로 리다이렉트
  if (
    result.error?.message?.includes('Unauthorized') ||
    result.error?.message?.includes('401')
  ) {
    redirect('/sign-in?returnTo=/my-graveyard');
  }

  // SSR 데이터를 initialData로 전달 → 클라이언트에서 중복 요청 방지
  return <GraveyardView initialData={result.data?.myTombstones} />;
}
