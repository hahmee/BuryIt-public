import { Metadata } from 'next';
import { getClient } from '@/lib/urql/serverClient';
import { PlaceView } from '@/features/place/components/PlaceView';
import { POPULAR_POIS_QUERY } from '@/features/place/api/queries';

export const metadata: Metadata = {
  title: 'Hot Places | BuryIt',
  description: 'Discover the most haunted places around the world. R.I.P.'
};

export default async function PlacePage() {
  const client = getClient();

  // SSR에서 미리 fetch하여 캐시에 저장
  const result = await client
    .query(POPULAR_POIS_QUERY, {
      limit: 10
    })
    .toPromise();

  const initialPlaces = result.data?.popularPOIs ?? [];

  return <PlaceView initialPlaces={initialPlaces} />;
}
