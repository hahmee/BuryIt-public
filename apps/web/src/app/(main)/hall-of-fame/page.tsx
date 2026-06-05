import {
  ASCENDED_TOMBSTONES_QUERY,
  HallOfFameView,
  sortFieldMap
} from '@/features/hall-of-fame';
import { getClient } from '@/lib/urql/serverClient';
import { Metadata } from 'next';

// ISR: 5분마다 재생성
export const revalidate = 300;

// 정적 metadata (고정된 페이지)
export const metadata: Metadata = {
  title: 'Hall of Fame',
  description:
    'Celebrate those who let go and rose to shine. Stories of overcoming failures, regrets, and moving on. R.I.P. → Rise in Peace.'
};

export default async function HallOfFamePage() {
  const client = getClient();

  // SSR에서 미리 fetch
  await client
    .query(ASCENDED_TOMBSTONES_QUERY, {
      first: 20,
      sort: { field: sortFieldMap.popular }
    })
    .toPromise();

  return <HallOfFameView />;
}
