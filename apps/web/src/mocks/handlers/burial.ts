import { graphql, HttpResponse } from 'msw';
import type {
  CreateTombstoneInput,
  CreateTombstoneMutation,
  CreateTombstoneMutationVariables,
  DeleteTombstoneMutation,
  DeleteTombstoneMutationVariables,
  TombstoneConnection,
  TombstoneFilterInput,
  TombstoneSortInput,
  UpdateTombstoneMutation,
  UpdateTombstoneMutationVariables
} from '@/gql/graphql';
import { buildTombstone } from './tombstone';

const DEFAULT_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export type TombstonesQuery = { tombstones: TombstoneConnection };

export type TombstonesQueryVariables = {
  first: number;
  after?: string | null;
  filter?: TombstoneFilterInput | null;
  sort?: TombstoneSortInput | null;
};

export function buildTombstones({
  count,
  idPrefix = 'list'
}: {
  count: number;
  idPrefix?: string;
}): TombstonesQuery {
  const edges = Array.from({ length: count }, (_, idx) => {
    const node = {
      ...buildTombstone({
        id: `${idPrefix}-${idx + 1}`,
        category: 'OTHER',
        ascensionStory: null,
        ascensionImageUrl: null,
        ascendedAt: null,
        imageUrl: null
      }),
      __typename: 'Tombstone' as const,
      location: null
    };
    return {
      __typename: 'TombstoneEdge' as const,
      cursor: `cursor-${idx + 1}`,
      node
    };
  });
  return {
    tombstones: {
      __typename: 'TombstoneConnection' as const,
      totalCount: count,
      pageInfo: {
        __typename: 'PageInfo' as const,
        hasNextPage: false,
        endCursor: edges.at(-1)?.cursor ?? null
      },
      edges
    } as unknown as TombstoneConnection
  };
}

export function buildCreateTombstoneResponse(
  input: CreateTombstoneInput,
  overrides?: { id?: string }
): CreateTombstoneMutation {
  return {
    createTombstone: {
      __typename: 'Tombstone',
      id: overrides?.id ?? 'srv-created-1',
      title: input.title,
      story: input.story,
      deathDate: input.deathDate,
      burialStyle: input.burialStyle,
      anonymousName: input.anonymousName ?? 'Anonymous',
      hashtags: input.hashtags ?? [],
      isAscended: false,
      respectCount: 0,
      commentCount: 0,
      createdAt: DEFAULT_TIMESTAMP,
      location: null
    } as CreateTombstoneMutation['createTombstone']
  };
}

export function buildDeleteTombstoneResponse({
  id
}: {
  id: string;
}): DeleteTombstoneMutation {
  return { deleteTombstone: Boolean(id) };
}

export const tombstonesQueryHandler = graphql.query<
  TombstonesQuery,
  TombstonesQueryVariables
>('Tombstones', ({ variables }) => {
  const data = buildTombstones({
    count: variables.first ?? 0,
    idPrefix: variables.filter?.country ?? variables.filter?.hashtag ?? 'list'
  });
  return HttpResponse.json({ data });
});

export const createTombstoneHandler = graphql.mutation<
  CreateTombstoneMutation,
  CreateTombstoneMutationVariables
>('CreateTombstone', ({ variables }) => {
  const data = buildCreateTombstoneResponse(variables.input);
  return HttpResponse.json({ data });
});

export const deleteTombstoneHandler = graphql.mutation<
  DeleteTombstoneMutation,
  DeleteTombstoneMutationVariables
>('DeleteTombstone', ({ variables }) => {
  const data = buildDeleteTombstoneResponse({ id: variables.id });
  return HttpResponse.json({ data });
});

export function buildUpdateTombstoneResponse(
  id: string,
  input: UpdateTombstoneMutationVariables['input']
): UpdateTombstoneMutation {
  return {
    updateTombstone: {
      __typename: 'Tombstone',
      id,
      title: (input.title as string | undefined) ?? 'Updated Title',
      story: (input.story as string | undefined) ?? 'Updated story',
      hashtags: (input.hashtags as string[] | undefined) ?? [],
      imageUrl: (input.imageUrl as string | null | undefined) ?? null,
      updatedAt: DEFAULT_TIMESTAMP,
      location: null
    } as UpdateTombstoneMutation['updateTombstone']
  };
}

export const updateTombstoneHandler = graphql.mutation<
  UpdateTombstoneMutation,
  UpdateTombstoneMutationVariables
>('UpdateTombstone', ({ variables }) => {
  const data = buildUpdateTombstoneResponse(variables.id, variables.input);
  return HttpResponse.json({ data });
});
