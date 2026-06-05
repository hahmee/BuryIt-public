import { gql } from '@urql/core';

export const ASCENDED_TOMBSTONES_QUERY = gql`
  query AscendedTombstones(
    $first: Int!
    $after: String
    $sort: AscendedSortInput
    $filter: AscendedFilterInput
  ) {
    ascendedTombstones(
      first: $first
      after: $after
      sort: $sort
      filter: $filter
    ) {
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
          isAscended
          ascensionStory
          ascensionImageUrl
          ascendedAt
          imageUrl
          createdAt
          category
          isOwner
          location {
            lat
            lng
          }
        }
      }
    }
  }
`;
