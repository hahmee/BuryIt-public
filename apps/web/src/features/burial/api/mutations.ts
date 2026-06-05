import { gql } from '@urql/core';

export const CREATE_TOMBSTONE_MUTATION = gql`
  mutation CreateTombstone($input: CreateTombstoneInput!) {
    createTombstone(input: $input) {
      id
      title
      story
      deathDate
      burialStyle
      anonymousName
      hashtags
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
        googlePlaceId
        placeName
      }
      isAscended
      respectCount
      commentCount
      createdAt
    }
  }
`;

export const UPDATE_TOMBSTONE_MUTATION = gql`
  mutation UpdateTombstone($id: String!, $input: UpdateTombstoneInput!) {
    updateTombstone(id: $id, input: $input) {
      id
      title
      story
      hashtags
      imageUrl
      updatedAt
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
        googlePlaceId
        placeName
      }
    }
  }
`;

export const DELETE_TOMBSTONE_MUTATION = gql`
  mutation DeleteTombstone($id: String!) {
    deleteTombstone(id: $id)
  }
`;

export const ASCEND_TOMBSTONE_MUTATION = gql`
  mutation AscendTombstone($id: String!, $input: AscendTombstoneInput!) {
    ascendTombstone(id: $id, input: $input) {
      id
      isAscended
      ascensionStory
      ascensionImageUrl
      ascendedAt
    }
  }
`;

export const SAVE_AI_DATA_MUTATION = gql`
  mutation SaveAiData(
    $tombstoneId: String!
    $aiComfortMessage: String!
    $similarCountSnapshot: Int
  ) {
    saveAiData(
      tombstoneId: $tombstoneId
      aiComfortMessage: $aiComfortMessage
      similarCountSnapshot: $similarCountSnapshot
    ) {
      id
      aiComfortMessage
      similarCountSnapshot
    }
  }
`;
