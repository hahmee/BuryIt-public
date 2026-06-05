import type { Tombstone } from '@/gql/graphql';

export type { Tombstone };

// Filter type for graveyard view
export type FilterType = 'all' | 'active' | 'ascended';

// Extended tombstone with optional fields
export interface GraveyardTombstone extends Omit<Tombstone, '__typename'> {
  imageUrl?: string | null;
}

// Stats for header display
export interface GraveyardStats {
  total: number;
  active: number;
  ascended: number;
  totalRespects: number;
}

// Grouped tombstones by year
export type TombstonesByYear = Record<number, GraveyardTombstone[]>;

// SSR initial data type
export interface MyTombstonesData {
  totalCount: number;
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
  edges: Array<{
    cursor: string;
    node: GraveyardTombstone;
  }>;
}
