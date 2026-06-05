import { faker } from '@faker-js/faker';
import { GraphQLScalarType, Kind } from 'graphql';
import { pubsub } from './pubsub';
import {
  paginateByCursor,
  withinBounds,
  type Bounds,
  type SeedComment,
  type SeedStore,
  type SeedTombstone
} from './data';

type SortField = 'CREATED_AT' | 'HOT' | 'RANDOM' | 'RESPECT_COUNT' | 'RISING';
type SortDirection = 'ASC' | 'DESC';

type TombstoneFilter = {
  bounds?: Bounds | null;
  category?: string | null;
  country?: string | null;
  hashtag?: string | null;
  isAscended?: boolean | null;
  placeId?: string | null;
  search?: string | null;
};

function applyFilter(
  items: SeedTombstone[],
  filter: TombstoneFilter | null | undefined
): SeedTombstone[] {
  if (!filter) return items;
  const search = filter.search?.toLowerCase() ?? null;
  return items.filter((t) => {
    if (filter.bounds && !withinBounds(t, filter.bounds)) return false;
    if (filter.category && t.category !== filter.category) return false;
    if (filter.country && t.location.country !== filter.country) return false;
    if (filter.hashtag && !t.hashtags.includes(filter.hashtag)) return false;
    if (filter.isAscended != null && t.isAscended !== filter.isAscended)
      return false;
    if (search) {
      const hay = `${t.title} ${t.story}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });
}

function applySort(
  items: SeedTombstone[],
  sort?: { field?: SortField | null; direction?: SortDirection | null } | null
): SeedTombstone[] {
  const field = sort?.field ?? 'CREATED_AT';
  const direction = sort?.direction ?? 'DESC';
  const mul = direction === 'ASC' ? 1 : -1;
  const sorted = [...items];
  switch (field) {
    case 'CREATED_AT':
      sorted.sort((a, b) =>
        a.createdAt < b.createdAt ? -mul : a.createdAt > b.createdAt ? mul : 0
      );
      break;
    case 'RESPECT_COUNT':
    case 'HOT':
    case 'RISING':
      sorted.sort((a, b) => (a.respectCount - b.respectCount) * mul);
      break;
    case 'RANDOM':
      for (let i = sorted.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
      }
      break;
  }
  return sorted;
}

function buildTrendingHashtags(items: SeedTombstone[]) {
  const counts = new Map<string, number>();
  for (const t of items) {
    for (const tag of t.hashtags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(counts, ([tag, count]) => ({ tag, count })).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.tag.localeCompare(b.tag);
  });
}

export function createResolvers(store: SeedStore) {
  const hotTombstones = applySort(store.tombstones, {
    field: 'HOT',
    direction: 'DESC'
  });
  const trendingHashtags = buildTrendingHashtags(store.tombstones);

  return {
    DateTime: new GraphQLScalarType({
      name: 'DateTime',
      serialize: (v: unknown) =>
        v instanceof Date ? v.toISOString() : String(v),
      parseValue: (v: unknown) => (typeof v === 'string' ? v : ''),
      parseLiteral: (ast) => (ast.kind === Kind.STRING ? ast.value : '')
    }),

    Query: {
      me: () => null,

      tombstone: (_: unknown, args: { id: string }) =>
        store.tombstoneById.get(args.id) ?? null,

      hotTombstones: (_: unknown, args: { limit?: number | null }) =>
        hotTombstones.slice(0, Math.min(args.limit ?? 3, 100)),

      trendingHashtags: (_: unknown, args: { limit?: number | null }) =>
        trendingHashtags.slice(0, Math.min(args.limit ?? 10, 100)),

      relatedTombstones: (
        _: unknown,
        args: {
          tombstoneId: string;
          limit?: number | null;
          offset?: number | null;
        }
      ) => {
        const limit = args.limit ?? 5;
        const offset = args.offset ?? 0;
        const pool = store.tombstones.filter((t) => t.id !== args.tombstoneId);
        return pool.slice(offset, offset + limit);
      },

      tombstones: (
        _: unknown,
        args: {
          first: number;
          after?: string | null;
          filter?: TombstoneFilter | null;
          sort?: {
            field?: SortField | null;
            direction?: SortDirection | null;
          } | null;
        }
      ) => {
        const filtered = applyFilter(store.tombstones, args.filter);
        const sorted = applySort(filtered, args.sort);
        const { edges, hasNextPage, endCursor } = paginateByCursor(
          sorted,
          Math.min(args.first, 100),
          args.after ?? null
        );
        return {
          totalCount: filtered.length,
          pageInfo: { hasNextPage, endCursor },
          edges: edges.map((node) => ({
            cursor: node.id,
            node
          }))
        };
      },

      tombstonesByLocation: (
        _: unknown,
        args: { bounds: Bounds; limit: number }
      ) => {
        const limit = Math.min(args.limit, 500);
        const out: SeedTombstone[] = [];
        for (const t of store.tombstones) {
          if (withinBounds(t, args.bounds)) {
            out.push(t);
            if (out.length >= limit) break;
          }
        }
        return out;
      },

      comments: (
        _: unknown,
        args: { tombstoneId: string; first: number; after?: string | null }
      ) => {
        const list = store.commentsByTombstone.get(args.tombstoneId) ?? [];
        const { edges, hasNextPage, endCursor } = paginateByCursor(
          list,
          Math.min(args.first, 100),
          args.after ?? null
        );
        return {
          edges: edges.map((node) => ({
            cursor: node.id,
            node
          })),
          pageInfo: { hasNextPage, endCursor }
        };
      },

      previewComments: (
        _: unknown,
        args: { tombstoneId: string; limit?: number | null }
      ) => {
        const list = store.commentsByTombstone.get(args.tombstoneId) ?? [];
        return list.slice(0, args.limit ?? 10);
      }
    },

    Mutation: {
      toggleRespect: (_: unknown, args: { tombstoneId: string }) => {
        const t = store.tombstoneById.get(args.tombstoneId);
        if (!t) throw new Error('Tombstone not found');
        t.hasRespected = !t.hasRespected;
        t.respectCount += t.hasRespected ? 1 : -1;
        return {
          tombstoneId: t.id,
          respectCount: t.respectCount,
          hasRespected: t.hasRespected
        };
      },

      createComment: (
        _: unknown,
        args: {
          tombstoneId: string;
          message: string;
          nickname?: string | null;
          icon?: string | null;
        }
      ) => {
        const now = new Date().toISOString();
        const c: SeedComment = {
          id: `c-${faker.string.uuid()}`,
          tombstoneId: args.tombstoneId,
          message: args.message,
          nickname: args.nickname ?? 'Anonymous',
          icon: args.icon ?? 'ghost',
          isAuthor: true,
          isOwner: false,
          createdAt: now
        };
        const list = store.commentsByTombstone.get(args.tombstoneId);
        if (list) list.unshift(c);
        else store.commentsByTombstone.set(args.tombstoneId, [c]);
        const t = store.tombstoneById.get(args.tombstoneId);
        if (t) t.commentCount += 1;
        return c;
      }
    },

    Subscription: {
      tombstoneCreated: {
        subscribe: () => pubsub.asyncIterator('tombstoneCreated'),
        resolve: (payload: SeedTombstone) => payload
      },
      tombstoneAscended: {
        subscribe: () => pubsub.asyncIterator('tombstoneAscended'),
        resolve: (payload: {
          id: string;
          title: string;
          location: SeedTombstone['location'];
        }) => payload
      }
    }
  };
}
