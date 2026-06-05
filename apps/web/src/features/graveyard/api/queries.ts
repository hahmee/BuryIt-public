import { gql } from '@urql/core';

export const MY_TOMBSTONES_QUERY = gql`
  query MyTombstones($first: Int!, $filter: MyTombstoneFilterInput) {
    myTombstones(first: $first, filter: $filter) {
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
          hashtags
          imageUrl
          isAscended
          ascensionStory
          ascensionImageUrl
          ascendedAt
          respectCount
          commentCount
          createdAt
          category
          location {
            lat
            lng
          }
        }
      }
    }
  }
`;

// Re-export from burial mutations for backwards compatibility
export { ASCEND_TOMBSTONE_MUTATION } from '@/features/burial/api/mutations';
