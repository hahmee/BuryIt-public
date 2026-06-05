import { gql } from '@urql/core';

// Place 상세 (slug로 조회) - 메인 쿼리
export const PLACE_BY_SLUG_QUERY = gql`
  query PlaceBySlug($slug: String!, $sort: TombstoneSortInput) {
    placeBySlug(slug: $slug) {
      id
      googlePlaceId
      name
      slug
      address
      city
      country
      latitude
      longitude
      tombstoneCount
      totalRespects
      todayBuriedCount
      primaryType
      trendingHashtags(limit: 10) {
        tag
        count
      }
      tombstones(first: 20, sort: $sort) {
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
            hashtags
            respectCount
            commentCount
            hasRespected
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
      }
    }
  }
`;

// Place 통계만 (googlePlaceId로 조회 - 가벼운 버전)
export const PLACE_STATS_BY_GOOGLE_ID_QUERY = gql`
  query PlaceStatsByGoogleId($googlePlaceId: String!) {
    placeByGoogleId(googlePlaceId: $googlePlaceId) {
      id
      googlePlaceId
      name
      slug
      city
      primaryType
      tombstoneCount
      totalRespects
      todayBuriedCount
      trendingHashtags(limit: 5) {
        tag
        count
      }
    }
  }
`;

// Place 상세 (googlePlaceId로 조회)
export const PLACE_BY_GOOGLE_ID_QUERY = gql`
  query PlaceByGoogleId($googlePlaceId: String!) {
    placeByGoogleId(googlePlaceId: $googlePlaceId) {
      id
      googlePlaceId
      name
      slug
      address
      city
      country
      latitude
      longitude
      primaryType
      tombstoneCount
      totalRespects
      todayBuriedCount
      trendingHashtags(limit: 10) {
        tag
        count
      }
      tombstones(first: 20) {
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
            anonymousName
            hashtags
            respectCount
            commentCount
            hasRespected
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
      }
    }
  }
`;

// Place 상세 (내부 ID로 조회)
export const PLACE_QUERY = gql`
  query Place($id: String!) {
    place(id: $id) {
      id
      googlePlaceId
      name
      address
      city
      country
      latitude
      longitude
      tombstoneCount
      totalRespects
      trendingHashtags(limit: 10) {
        tag
        count
      }
      tombstones(first: 20) {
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
            anonymousName
            hashtags
            respectCount
            commentCount
            hasRespected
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
      }
    }
  }
`;

// 인기 장소 목록
export const POPULAR_PLACES_QUERY = gql`
  query PopularPlaces($limit: Int, $filter: PlaceFilterInput) {
    popularPlaces(limit: $limit, filter: $filter) {
      id
      googlePlaceId
      name
      slug
      address
      city
      country
      latitude
      longitude
      tombstoneCount
      totalRespects
      primaryType
      types
    }
  }
`;

// 인기 POI 목록 (지역/행정구역 제외) - Place 페이지용
export const POPULAR_POIS_QUERY = gql`
  query PopularPOIs($limit: Int, $filter: PlaceFilterInput) {
    popularPOIs(limit: $limit, filter: $filter) {
      id
      googlePlaceId
      name
      slug
      city
      country
      latitude
      longitude
      tombstoneCount
      totalRespects
      primaryType
      trendingHashtags(limit: 3) {
        tag
        count
      }
      tombstones(first: 3) {
        edges {
          node {
            id
            title
            story
            category
          }
        }
      }
    }
  }
`;

// Place 목록 (페이지네이션 + 필터)
export const PLACES_QUERY = gql`
  query Places(
    $first: Int!
    $after: String
    $filter: PlaceFilterInput
    $sort: PlaceSortInput
  ) {
    places(first: $first, after: $after, filter: $filter, sort: $sort) {
      totalCount
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        cursor
        node {
          id
          googlePlaceId
          name
          slug
          address
          city
          country
          latitude
          longitude
          tombstoneCount
          totalRespects
        }
      }
    }
  }
`;

// Place 상세 (slug로 조회) - 페이지네이션 지원
export const PLACE_BY_SLUG_PAGINATED_QUERY = gql`
  query PlaceBySlugPaginated(
    $slug: String!
    $first: Int
    $after: String
    $sort: TombstoneSortInput
  ) {
    placeBySlug(slug: $slug) {
      id
      name
      slug
      city
      country
      primaryType
      tombstoneCount
      totalRespects
      todayBuriedCount
      trendingHashtags(limit: 10) {
        tag
        count
      }
      tombstones(first: $first, after: $after, sort: $sort) {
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
            category
            anonymousName
            hashtags
            respectCount
            createdAt
            isAscended
            location {
              name
              city
              country
            }
          }
        }
      }
    }
  }
`;

// Place의 Tombstones 추가 로드 (페이지네이션)
export const PLACE_TOMBSTONES_QUERY = gql`
  query PlaceTombstones(
    $googlePlaceId: String!
    $first: Int!
    $after: String
    $sort: TombstoneSortInput
  ) {
    placeByGoogleId(googlePlaceId: $googlePlaceId) {
      tombstones(first: $first, after: $after, sort: $sort) {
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
            hashtags
            respectCount
            commentCount
            hasRespected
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
      }
    }
  }
`;
