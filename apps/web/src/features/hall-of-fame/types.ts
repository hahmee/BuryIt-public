export interface AscendedTombstone {
  id: string;
  title: string;
  story: string;
  deathDate: string;
  burialStyle: string;
  anonymousName: string;
  hashtags: string[];
  respectCount: number;
  commentCount: number;
  isAscended: boolean;
  ascensionStory?: string;
  ascendedAt?: string;
  imageUrl?: string;
  createdAt: string;
  category?: string;
  isOwner?: boolean;
  location?: {
    lat: number;
    lng: number;
  };
}

export interface AscendedTombstonesData {
  totalCount: number;
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
  edges: Array<{
    cursor: string;
    node: AscendedTombstone;
  }>;
}

export type SortType = 'recent' | 'popular';

export const sortFieldMap: Record<SortType, string> = {
  popular: 'RESPECT_COUNT',
  recent: 'ASCENDED_AT'
};
