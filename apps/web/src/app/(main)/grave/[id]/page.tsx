import { FeedDetailView } from '@/features/feed';
import { TOMBSTONE_DETAIL_QUERY } from '@/features/tombstone/api/queries';
import type { Comment as GqlComment, Tombstone } from '@/gql/graphql';
import { getAuthenticatedClient, getClient } from '@/lib/urql/serverClient';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface TombstoneQueryResult {
  tombstone: Tombstone | null;
  previewComments: GqlComment[];
}

type PageProps = {
  params: Promise<{ id: string }>;
};

// 동적 generateMetadata (데이터 기반)
export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const client = getClient();

  const result = await client
    .query<TombstoneQueryResult>(TOMBSTONE_DETAIL_QUERY, { id })
    .toPromise();

  const tombstone = result.data?.tombstone;

  if (!tombstone) {
    return {
      title: 'Not Found | BuryIt'
    };
  }

  return {
    title: `${tombstone.title} | BuryIt`,
    description: tombstone.story.slice(0, 160),
    openGraph: {
      title: tombstone.title,
      description: tombstone.story.slice(0, 160),
      images: tombstone.imageUrl ? [tombstone.imageUrl] : undefined
    }
  };
}

export default async function FeedDetailPage({ params }: PageProps) {
  const { id } = await params;

  // 인증된 클라이언트로 유저별 데이터(hasRespected 등) 포함 조회
  const client = await getAuthenticatedClient();

  const result = await client
    .query<TombstoneQueryResult>(TOMBSTONE_DETAIL_QUERY, { id })
    .toPromise();

  const tombstone = result.data?.tombstone;

  if (!tombstone) {
    notFound();
  }

  // SSR 데이터를 initialData로 전달
  // → 클라이언트에서 ssrExchange에 시딩 후 useQuery → 캐시 히트 (재요청 없음)
  // → GraphCache에 데이터가 들어가야 optimistic update 동작
  const initialData = {
    tombstone,
    comments:
      result.data?.previewComments?.map((c) => ({
        id: c.id,
        nickname: c.nickname,
        icon: c.icon ?? undefined,
        message: c.message,
        createdAt: c.createdAt,
        isAuthor: c.isAuthor ?? false,
        isOwner: c.isOwner
      })) ?? []
  };

  return <FeedDetailView tombstoneId={id} initialData={initialData} />;
}
