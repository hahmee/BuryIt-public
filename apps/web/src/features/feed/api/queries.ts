import { gql } from '@urql/core';

// 트렌딩 해시태그 (급상승 알고리즘)
export const TRENDING_HASHTAGS_QUERY = gql`
  query TrendingHashtags($limit: Int) {
    trendingHashtags(limit: $limit) {
      tag
      count
    }
  }
`;

// 국가별 트렌딩 해시태그
export const TRENDING_HASHTAGS_BY_COUNTRY_QUERY = gql`
  query TrendingHashtagsByCountry($country: String!, $limit: Int) {
    trendingHashtagsByCountry(country: $country, limit: $limit) {
      tag
      count
    }
  }
`;

// 카테고리별 트렌딩 해시태그
export const TRENDING_HASHTAGS_BY_CATEGORY_QUERY = gql`
  query TrendingHashtagsByCategory($category: String!, $limit: Int) {
    trendingHashtagsByCategory(category: $category, limit: $limit) {
      tag
      count
    }
  }
`;

// 트렌딩 묘비
export const TRENDING_TOMBSTONES_QUERY = gql`
  query TrendingTombstones($limit: Int) {
    trendingTombstones(limit: $limit) {
      id
      title
      story
      anonymousName
      icon
      burialStyle
      respectCount
      hashtags
      createdAt
    }
  }
`;

// 해시태그 카테고리 목록
export const HASHTAG_CATEGORIES_QUERY = gql`
  query HashtagCategories {
    hashtagCategories
  }
`;

export const TOMBSTONES_BY_LOCATION_QUERY = gql`
  query TombstonesByLocation($bounds: BoundsInput!, $limit: Int!) {
    tombstonesByLocation(bounds: $bounds, limit: $limit) {
      id
      title
      story
      deathDate
      burialStyle
      anonymousName
      icon
      hashtags
      respectCount
      commentCount
      hasRespected
      isAscended
      imageUrl
      createdAt
      location {
        name
        continent
        country
        state
        city
        district
        postcode
        address
        lat
        lng
      }
    }
  }
`;

// 지도 마커 전용 경량 쿼리 - bounds 기반 (Airbnb 스타일)
export const TOMBSTONE_MARKERS_BY_BOUNDS_QUERY = gql`
  query TombstoneMarkersByBounds($bounds: BoundsInput!, $limit: Int!) {
    tombstonesByLocation(bounds: $bounds, limit: $limit) {
      id
      burialStyle
      respectCount
      isAscended
      location {
        lat
        lng
      }
      # 필터용 추가 필드
      hashtags
      createdAt
      category
    }
  }
`;

// ============================================
// 마커용 우선순위 쿼리 (Hot/New/Mourned 각각)
// ============================================

const MARKER_FIELDS = `
  id
  title
  story
  anonymousName
  icon
  respectCount
  isAscended
  burialStyle
  category
  hashtags
  createdAt
  location {
    name
    lat
    lng
  }
`;

// Hot 마커 (최근 인기)
export const HOT_MARKERS_QUERY = gql`
  query HotMarkers($first: Int!, $filter: TombstoneFilterInput) {
    tombstones(
      first: $first
      filter: $filter
      sort: { field: HOT, direction: DESC }
    ) {
      edges {
        node {
          ${MARKER_FIELDS}
        }
      }
    }
  }
`;

// New 마커 (최신)
export const NEW_MARKERS_QUERY = gql`
  query NewMarkers($first: Int!, $filter: TombstoneFilterInput) {
    tombstones(
      first: $first
      filter: $filter
      sort: { field: CREATED_AT, direction: DESC }
    ) {
      edges {
        node {
          ${MARKER_FIELDS}
        }
      }
    }
  }
`;

// Mourned 마커 (헌화 많은)
export const MOURNED_MARKERS_QUERY = gql`
  query MournedMarkers($first: Int!, $filter: TombstoneFilterInput) {
    tombstones(
      first: $first
      filter: $filter
      sort: { field: RESPECT_COUNT, direction: DESC }
    ) {
      edges {
        node {
          ${MARKER_FIELDS}
        }
      }
    }
  }
`;

// 지도 집계 쿼리 (줌 레벨별)
export const TOMBSTONE_COUNT_BY_COUNTRY_QUERY = gql`
  query TombstoneCountByCountry {
    tombstoneCountByCountry {
      country
      count
      lat
      lng
    }
  }
`;

export const TOMBSTONE_COUNT_BY_CITY_QUERY = gql`
  query TombstoneCountByCity($bounds: BoundsInput) {
    tombstoneCountByCity(bounds: $bounds) {
      city
      country
      count
      lat
      lng
    }
  }
`;

export const TOMBSTONE_COUNT_BY_DISTRICT_QUERY = gql`
  query TombstoneCountByDistrict($bounds: BoundsInput) {
    tombstoneCountByDistrict(bounds: $bounds) {
      district
      city
      country
      count
      lat
      lng
    }
  }
`;

// Hot in View - 뷰포트 내 인기 장소
export const HOT_PLACES_BY_BOUNDS_QUERY = gql`
  query HotPlacesByBounds($bounds: BoundsInput!, $limit: Int) {
    hotPlacesByBounds(bounds: $bounds, limit: $limit) {
      id
      googlePlaceId
      name
      slug
      city
      country
      latitude
      longitude
      tombstoneCount
      ascendedCount
      totalRespects
      todayBuriedCount
      primaryType
      trendingHashtags(limit: 5) {
        tag
        count
      }
    }
  }
`;

// Global Hot Places - 전세계 인기 장소 (뷰포트가 넓을 때 사용)
export const GLOBAL_HOT_PLACES_QUERY = gql`
  query GlobalHotPlaces($limit: Int) {
    popularPlaces(limit: $limit) {
      id
      googlePlaceId
      name
      slug
      city
      country
      latitude
      longitude
      tombstoneCount
      ascendedCount
      totalRespects
      todayBuriedCount
      primaryType
      trendingHashtags(limit: 5) {
        tag
        count
      }
    }
  }
`;

// Hot in View - 뷰포트 내 인기 묘비
export const HOT_TOMBSTONES_BY_BOUNDS_QUERY = gql`
  query HotTombstonesByBounds($bounds: BoundsInput!, $limit: Int) {
    hotTombstonesByBounds(bounds: $bounds, limit: $limit) {
      id
      title
      story
      burialStyle
      anonymousName
      icon
      respectCount
      isAscended
      createdAt
      location {
        name
        city
        country
        lat
        lng
      }
    }
  }
`;

// 실시간 Subscription
export const TOMBSTONE_CREATED_SUBSCRIPTION = gql`
  subscription TombstoneCreated {
    tombstoneCreated {
      id
      title
      story
      deathDate
      burialStyle
      anonymousName
      icon
      hashtags
      respectCount
      commentCount
      isAscended
      imageUrl
      createdAt
      location {
        name
        city
        country
        lat
        lng
      }
    }
  }
`;

// 묘비 승천 실시간 Subscription
export const TOMBSTONE_ASCENDED_SUBSCRIPTION = gql`
  subscription TombstoneAscended {
    tombstoneAscended {
      id
      title
      location {
        lat
        lng
      }
    }
  }
`;

export const TOMBSTONES_QUERY = gql`
  query Tombstones(
    $first: Int!
    $after: String
    $filter: TombstoneFilterInput
    $sort: TombstoneSortInput
  ) {
    tombstones(first: $first, after: $after, filter: $filter, sort: $sort) {
      totalCount
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        cursor
        node {
          id
          title
          story
          deathDate
          burialStyle
          category
          anonymousName
          icon
          hashtags
          respectCount
          commentCount
          isAscended
          ascensionStory
          ascensionImageUrl
          ascendedAt
          imageUrl
          createdAt
          hasRespected
          location {
            name
            continent
            country
            state
            city
            district
            postcode
            address
            lat
            lng
          }
        }
      }
    }
  }
`;

// Hot Right Now (사이드바용 + 맵 패널용)
export const HOT_TOMBSTONES_QUERY = gql`
  query HotTombstones($limit: Int) {
    hotTombstones(limit: $limit) {
      id
      title
      story
      burialStyle
      anonymousName
      icon
      respectCount
      createdAt
      location {
        name
        city
        country
        lat
        lng
      }
    }
  }
`;

export const TODAY_STATS_QUERY = gql`
  query TodayStats {
    todayStats {
      burialCount
      respectCount
    }
  }
`;

// 관련 게시물 추천 (무한스크롤 지원)
export const RELATED_TOMBSTONES_QUERY = gql`
  query RelatedTombstones($tombstoneId: String!, $limit: Int, $offset: Int) {
    relatedTombstones(
      tombstoneId: $tombstoneId
      limit: $limit
      offset: $offset
    ) {
      id
      title
      story
      burialStyle
      anonymousName
      icon
      respectCount
      hashtags
      imageUrl
      createdAt
    }
  }
`;

// 통합 검색
export const SEARCH_QUERY = gql`
  query Search($query: String!, $hashtagLimit: Int, $tombstoneLimit: Int) {
    search(
      query: $query
      hashtagLimit: $hashtagLimit
      tombstoneLimit: $tombstoneLimit
    ) {
      hashtags {
        tag
        usageCount
      }
      tombstones {
        id
        title
        story
        burialStyle
        anonymousName
        respectCount
        hashtags
      }
    }
  }
`;

// =============================
// Hot Spots (지도용, 줌 레벨별)
// =============================

// 국가별 Hot Spots (줌 1-5)
export const HOT_COUNTRIES_QUERY = gql`
  query HotCountries($limit: Int, $period: HotPeriod) {
    hotCountries(limit: $limit, period: $period) {
      country
      countryCode
      recentRespects
      tombstoneCount
      lat
      lng
    }
  }
`;

// 도시별 Hot Spots (줌 6-9)
export const HOT_CITIES_QUERY = gql`
  query HotCities($limit: Int, $period: HotPeriod) {
    hotCities(limit: $limit, period: $period) {
      city
      country
      recentRespects
      tombstoneCount
      lat
      lng
    }
  }
`;

// 장소별 Hot Spots (줌 10+)
export const HOT_PLACES_QUERY = gql`
  query HotPlaces($limit: Int, $period: HotPeriod) {
    hotPlaces(limit: $limit, period: $period) {
      id
      name
      city
      country
      recentRespects
      tombstoneCount
      lat
      lng
    }
  }
`;

// 유사 매장 (pgvector 기반)
export const SIMILAR_TOMBSTONES_QUERY = gql`
  query SimilarTombstones($tombstoneId: String!, $limit: Int) {
    similarTombstones(tombstoneId: $tombstoneId, limit: $limit) {
      similarCount
      tombstones {
        id
        title
        story
        similarity
        respectCount
      }
    }
  }
`;

// Near Me 인기 장소 (5km 내 → 같은 나라 → 전체 fallback)
export const NEARBY_POPULAR_PLACES_QUERY = gql`
  query NearbyPopularPlaces(
    $lat: Float!
    $lng: Float!
    $country: String
    $limit: Int
  ) {
    nearbyPopularPlaces(
      lat: $lat
      lng: $lng
      country: $country
      limit: $limit
    ) {
      places {
        id
        googlePlaceId
        name
        slug
        primaryType
        latitude
        longitude
        city
        country
        tombstoneCount
        ascendedCount
        totalRespects
        todayBuriedCount
        trendingHashtags(limit: 5) {
          tag
          count
        }
      }
      source
    }
  }
`;
