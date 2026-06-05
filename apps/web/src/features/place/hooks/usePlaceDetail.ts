'use client';

import { useQuery } from '@urql/next';
import { PLACE_BY_SLUG_QUERY } from '@/features/place/api/queries';
import { NEARBY_POPULAR_PLACES_QUERY } from '@/features/feed/api/queries';
import type { Place, Tombstone, TombstoneSortField } from '@/gql/graphql';

export type PlaceDetailSort = 'hot' | 'new' | 'top';

// OCP: 새 정렬 옵션은 이 lookup에만 추가
const SORT_FIELD_MAP: Record<PlaceDetailSort, TombstoneSortField> = {
  hot: 'HOT',
  new: 'CREATED_AT',
  top: 'RESPECT_COUNT'
};

const NEARBY_LIMIT = 4;

interface UsePlaceDetailOptions {
  slug: string;
  sort: PlaceDetailSort;
}

interface TombstonesConnection {
  edges: Array<{ node: Tombstone }>;
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
}

type PlaceWithTombstones = Place & { tombstones?: TombstonesConnection };

interface UsePlaceDetailResult {
  place: PlaceWithTombstones | null;
  tombstones: Tombstone[];
  hasNextPage: boolean;
  fetching: boolean;
  isLoading: boolean;
  nearbyPlaces: Place[];
}

export function usePlaceDetail({
  slug,
  sort
}: UsePlaceDetailOptions): UsePlaceDetailResult {
  const sortField = SORT_FIELD_MAP[sort];

  const [{ data: placeData, fetching }] = useQuery<{
    placeBySlug: PlaceWithTombstones | null;
  }>({
    query: PLACE_BY_SLUG_QUERY,
    variables: { slug, sort: { field: sortField, direction: 'DESC' } }
  });

  const place = placeData?.placeBySlug ?? null;
  const tombstones = place?.tombstones?.edges?.map((e) => e.node) ?? [];
  const hasNextPage = place?.tombstones?.pageInfo?.hasNextPage ?? false;

  const [nearbyResult] = useQuery({
    query: NEARBY_POPULAR_PLACES_QUERY,
    variables: {
      lat: place?.latitude ?? 0,
      lng: place?.longitude ?? 0,
      country: place?.country ?? '',
      limit: NEARBY_LIMIT
    },
    pause: !place
  });

  const nearbyPlaces: Place[] =
    nearbyResult.data?.nearbyPopularPlaces?.places?.filter(
      (p: Place) => p.slug !== slug
    ) ?? [];

  return {
    place,
    tombstones,
    hasNextPage,
    fetching,
    isLoading: !place && fetching,
    nearbyPlaces
  };
}
