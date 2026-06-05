import { PLACE_BY_SLUG_QUERY } from '@/features/place/api/queries';
import { PlaceDetailView } from '@/features/place/components/PlaceDetailView';
import type { Place } from '@/gql/graphql';
import { getClient } from '@/lib/urql/serverClient';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

// ============================================
// 타입
// ============================================

interface PlaceQueryResult {
  placeBySlug: Place | null;
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

// ============================================
// 메타데이터 (SSR)
// ============================================

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const client = getClient();

  const result = await client
    .query<PlaceQueryResult>(PLACE_BY_SLUG_QUERY, {
      slug,
      sort: { field: 'HOT', direction: 'DESC' }
    })
    .toPromise();

  const place = result.data?.placeBySlug;

  if (!place) {
    return {
      title: 'Place Not Found | BuryIt'
    };
  }

  const description = `${place.tombstoneCount} buried, ${place.totalRespects} respects at ${place.name}`;

  return {
    title: `${place.name} | BuryIt`,
    description,
    openGraph: {
      title: `${place.name} - The Graveyard`,
      description,
      type: 'website'
    }
  };
}

// ============================================
// 페이지 컴포넌트 (Server Component)
// ============================================

export default async function PlaceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const client = getClient();

  // SSR prefetch
  const result = await client
    .query<PlaceQueryResult>(PLACE_BY_SLUG_QUERY, {
      slug,
      sort: { field: 'HOT', direction: 'DESC' }
    })
    .toPromise();

  const place = result.data?.placeBySlug;

  if (!place) {
    notFound();
  }

  return <PlaceDetailView slug={slug} />;
}
