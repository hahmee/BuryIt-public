export interface Location {
  country: string;
  state?: string;
  city?: string;
  district?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Comment {
  id: string;
  anonymousName: string;
  content: string;
  createdAt: string;
  timeAgo?: string;
}

export interface TombstoneWithLocation {
  id: string;
  title: string;
  deathDate: string;
  story: string;
  hashtags: string[];
  anonymousName: string;
  respectCount: number;
  commentCount: number;
  hasRespected?: boolean; // Current user's respect status
  isAscended: boolean;
  ascensionStory?: string;
  ascendedAt?: string;
  createdAt: string;
  location: Location;
  image?: string;
  previewComments?: Comment[]; // Top 1-2 comments for preview
  burialStyle?:
    | 'tombstone'
    | 'mummy'
    | 'viking'
    | 'dia-de-muertos'
    | 'sky-lantern'
    | 'burial-mound'
    | 'coffin'
    | 'urn'
    | 'ghost';
}

// Country filter - ISO 국가 코드 (KR, US, JP 등) 또는 'all'
export type CountryFilter = string | 'all';

// 이전 버전 호환용 (deprecated - CountryFilter 사용)
export type RegionFilter = CountryFilter;

// 정렬 옵션
// - new: 최신순 (CREATED_AT)
// - top: Respects 많은 순 (RESPECT_COUNT)
// - hot: 화제순 - 최근 참여 + 시간 감쇠 (HOT)
// - rising: 급상승 - velocity 기반 (RISING)
export type SortOption = 'new' | 'top' | 'hot' | 'rising';

// Re-export from map/types (canonical location)
export type { NearbyTombstone } from '@/features/map/types';

// 지도 마커용 경량 타입 (Airbnb 스타일)
export interface TombstoneMarker {
  id: string;
  lat: number;
  lng: number;
  burialStyle?: string;
  respectCount: number;
  isAscended: boolean;
  // 필터용 추가 필드 (optional - 집계 마커에는 없음)
  hashtags?: string[];
  createdAt?: string;
  category?: string; // 콘텐츠 카테고리
  // 집계 마커용 (국가/도시별)
  isAggregation?: boolean;
  label?: string;
  count?: number;
}

// SSR initialData 타입
export interface TombstonesData {
  totalCount: number;
  pageInfo: {
    hasNextPage: boolean;
    endCursor?: string | null;
  };
  edges: Array<{
    cursor: string;
    node: import('@/gql/graphql').Tombstone;
  }>;
}

// ============================================
// GraphQL Query Types (codegen 미생성 - 수동 정의)
// @urql/core의 gql 태그를 codegen이 인식 못 함
// ============================================

import type {
  Tombstone,
  BoundsInput,
  Place,
  TrendingHashtag,
  HotCity,
  HotCountry,
  CountryAggregation,
  CityAggregation,
  HotPlace
} from '@/gql/graphql';

// Bounds Input
export type { BoundsInput };

// TombstoneMarkersByBounds
export type TombstoneMarkersByBoundsQuery = {
  tombstonesByLocation: Tombstone[];
};
export type TombstoneMarkersByBoundsQueryVariables = {
  bounds: BoundsInput;
  limit: number;
};

// HotTombstonesByBounds
export type HotTombstonesByBoundsQuery = {
  hotTombstonesByBounds: Tombstone[];
};
export type HotTombstonesByBoundsQueryVariables = {
  bounds: BoundsInput;
  limit?: number;
};

// HotPlacesByBounds
export type HotPlacesByBoundsQuery = {
  hotPlacesByBounds: HotPlace[];
};
export type HotPlacesByBoundsQueryVariables = {
  bounds: BoundsInput;
  limit?: number;
};

// TombstoneCountByCountry
export type TombstoneCountByCountryQuery = {
  tombstoneCountByCountry: CountryAggregation[];
};
export type TombstoneCountByCountryQueryVariables = {
  bounds?: BoundsInput;
};

// TombstoneCountByCity
export type TombstoneCountByCityQuery = {
  tombstoneCountByCity: CityAggregation[];
};
export type TombstoneCountByCityQueryVariables = {
  bounds?: BoundsInput;
  country?: string;
};

// HotCountries
export type HotCountriesQuery = {
  hotCountries: HotCountry[];
};
export type HotCountriesQueryVariables = {
  limit?: number;
};

// HotCities
export type HotCitiesQuery = {
  hotCities: HotCity[];
};
export type HotCitiesQueryVariables = {
  limit?: number;
  country?: string;
};

// PopularPlaces
export type PopularPlacesQuery = {
  popularPlaces: Place[];
};
export type PopularPlacesQueryVariables = {
  limit?: number;
  filter?: {
    types?: string[];
  };
};

// TrendingHashtags
export type TrendingHashtagsQuery = {
  trendingHashtags: TrendingHashtag[];
};
export type TrendingHashtagsQueryVariables = {
  limit?: number;
};
