import { gql } from '@urql/core';

export const TOGGLE_RESPECT_MUTATION = gql`
  mutation ToggleRespect($tombstoneId: String!) {
    toggleRespect(tombstoneId: $tombstoneId) {
      tombstoneId
      respectCount
      hasRespected
    }
  }
`;

export const CREATE_COMMENT_MUTATION = gql`
  mutation CreateComment($tombstoneId: String!, $input: CreateCommentInput!) {
    createComment(tombstoneId: $tombstoneId, input: $input) {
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

export const DELETE_COMMENT_MUTATION = gql`
  mutation DeleteComment($id: String!) {
    deleteComment(id: $id)
  }
`;

export const REPORT_TOMBSTONE_MUTATION = gql`
  mutation ReportTombstone($input: CreateReportInput!) {
    reportTombstone(input: $input) {
      success
      message
    }
  }
`;
