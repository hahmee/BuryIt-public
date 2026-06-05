import { TOMBSTONE_QUERY } from '@/features/burial/api/queries';
import { BuryComposer } from '@/features/burial/components';
import { getAuthenticatedClient } from '@/lib/urql/serverClient';
import type { Tombstone } from '@/gql/graphql';
import { notFound } from 'next/navigation';

interface TombstoneData {
  tombstone: Tombstone | null;
}

interface EditTombstonePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditTombstonePage({
  params
}: EditTombstonePageProps) {
  const { id } = await params;
  const client = await getAuthenticatedClient();

  const result = await client.query<TombstoneData>(TOMBSTONE_QUERY, { id });

  if (result.error || !result.data?.tombstone) {
    notFound();
  }

  if (!result.data.tombstone.isOwner) {
    notFound();
  }

  return <BuryComposer mode='edit' initialData={result.data.tombstone} />;
}
