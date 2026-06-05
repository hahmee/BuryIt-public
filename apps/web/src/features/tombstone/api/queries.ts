import { gql } from '@urql/core';

export const TOMBSTONE_DETAIL_QUERY = gql`
  query TombstoneDetail($id: String!) {
    tombstone(id: $id) {
      id
      title
      story
      deathDate
      birthDate
      burialStyle
      anonymousName
      icon
      hashtags
      imageUrl
      location {
        name
        lat
        lng
        continent
        country
        state
        city
        district
        postcode
        address
      }
      isAscended
      ascensionStory
      ascensionImageUrl
      ascendedAt
      respectCount
      commentCount
      hasRespected
      isOwner
      createdAt
    }
    previewComments(tombstoneId: $id, limit: 10) {
      id
      message
      nickname
      icon
      isAuthor
      isOwner
      createdAt
    }
  }
`;

export const PREVIEW_COMMENTS_QUERY = gql`
  query PreviewComments($tombstoneId: String!, $limit: Int! = 10) {
    previewComments(tombstoneId: $tombstoneId, limit: $limit) {
      id
      message
      nickname
      icon
      isAuthor
      isOwner
      createdAt
    }
  }
`;

export const COMMENTS_QUERY = gql`
  query Comments($tombstoneId: String!, $first: Int!, $after: String) {
    comments(tombstoneId: $tombstoneId, first: $first, after: $after) {
      edges {
        node {
          id
          message
          nickname
          icon
          isAuthor
          isOwner
          createdAt
        }
        cursor
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;
