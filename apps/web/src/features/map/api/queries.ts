/**
 * Star Map API Queries
 *
 * 별자리 맵 관련 GraphQL 쿼리
 */

import { gql } from '@urql/core';

// 사이드바 패널용 장소 상세 (pagination 지원)
export const PLACE_DETAIL_PANEL_QUERY = gql`
  query PlaceDetailForPanel(
    $slug: String!
    $first: Int
    $after: String
    $sort: TombstoneSortInput
  ) {
    placeBySlug(slug: $slug) {
      id
      name
      city
      country
      primaryType
      tombstoneCount
      totalRespects
      todayBuriedCount
      trendingHashtags {
        tag
        count
      }
      tombstones(first: $first, after: $after, sort: $sort) {
        edges {
          cursor
          node {
            id
            title
            story
            category
            hashtags
            respectCount
            createdAt
            isAscended
            anonymousName
            location {
              name
              city
              country
            }
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`;

/**
 * 별자리 목록 조회
 *
 * - 백엔드에서 constellationId로 그룹핑된 별자리 반환
 * - 각 별자리는 baseName (템플릿 매칭용)과 stars 배열 포함
 * - stars 배열은 starTheta, starPhi (구면 좌표) 포함
 */
export const CONSTELLATIONS_QUERY = gql`
  query Constellations {
    constellations {
      id
      name
      baseName
      totalRespects
      stars {
        id
        title
        category
        respectCount
        isOwner
        ascendedAt
        starTheta
        starPhi
        starSlot
        story
        ascensionStory
        anonymousName
        hashtags
        imageUrl
        locationName
        lat
        lng
      }
    }
  }
`;
