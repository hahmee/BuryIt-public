import { gql } from '@urql/core';

// 해시태그 자동완성용 검색
export const SEARCH_HASHTAGS_QUERY = gql`
  query SearchHashtags($query: String!, $limit: Int) {
    searchHashtags(query: $query, limit: $limit)
  }
`;

export const TOMBSTONE_QUERY = gql`
  query Tombstone($id: String!) {
    tombstone(id: $id) {
      id
      title
      story
      deathDate
      birthDate
      burialStyle
      category
      anonymousName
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
      ascendedAt
      respectCount
      commentCount
      createdAt
      isOwner
      aiComfortMessage
      similarCountSnapshot
    }
  }
`;
