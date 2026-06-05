import { graphql, HttpResponse } from 'msw';
import type {
  Tombstone,
  ToggleRespectMutation,
  ToggleRespectMutationVariables,
  TombstoneDetailQuery,
  TombstoneDetailQueryVariables
} from '@/gql/graphql';

const DEFAULT_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export function buildTombstone(overrides?: Partial<Tombstone>): Tombstone {
  return {
    id: 'tombstone-1',
    title: 'Untitled',
    story: '',
    anonymousName: 'Anonymous',
    icon: 'skull',
    burialStyle: 'COFFIN',
    hashtags: [],
    placeTypes: [],
    deathDate: DEFAULT_TIMESTAMP,
    createdAt: DEFAULT_TIMESTAMP,
    updatedAt: DEFAULT_TIMESTAMP,
    isAscended: false,
    isOwner: false,
    hasRespected: false,
    respectCount: 0,
    commentCount: 0,
    ...overrides
  };
}

export function buildToggleRespectResponse(input: {
  tombstoneId: string;
  respectCount: number;
  hasRespected: boolean;
}): ToggleRespectMutation {
  const toggleRespect = {
    __typename: 'RespectResult' as const,
    tombstoneId: input.tombstoneId,
    respectCount: input.respectCount,
    hasRespected: input.hasRespected
  };
  return { toggleRespect };
}

export const tombstoneDetailHandler = graphql.query<
  TombstoneDetailQuery,
  TombstoneDetailQueryVariables
>('TombstoneDetail', ({ variables }) => {
  const tombstoneNode = {
    ...buildTombstone({ id: variables.id }),
    __typename: 'Tombstone' as const
  };
  const data: TombstoneDetailQuery = {
    tombstone: tombstoneNode,
    previewComments: []
  };
  return HttpResponse.json({ data });
});

export const toggleRespectHandler = graphql.mutation<
  ToggleRespectMutation,
  ToggleRespectMutationVariables
>('ToggleRespect', ({ variables }) => {
  const data = buildToggleRespectResponse({
    tombstoneId: variables.tombstoneId,
    respectCount: 1,
    hasRespected: true
  });
  return HttpResponse.json({ data });
});
