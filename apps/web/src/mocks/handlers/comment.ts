import { graphql, HttpResponse } from 'msw';
import type {
  Comment,
  CreateCommentMutation,
  CreateCommentMutationVariables,
  DeleteCommentMutation,
  DeleteCommentMutationVariables,
  PreviewCommentsQuery,
  PreviewCommentsQueryVariables
} from '@/gql/graphql';

const DEFAULT_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export function buildComment(overrides?: Partial<Comment>): Comment {
  return {
    id: 'comment-1',
    message: 'Hello',
    nickname: 'SilentStar',
    icon: 'ghost',
    isAuthor: false,
    isOwner: true,
    anonymousName: 'SilentStar',
    createdAt: DEFAULT_TIMESTAMP,
    updatedAt: DEFAULT_TIMESTAMP,
    ...overrides
  };
}

export function buildCreateCommentResponse(input: {
  id?: string;
  tombstoneId: string;
  message: string;
}): CreateCommentMutation {
  return {
    createComment: {
      id: input.id ?? `srv-${input.tombstoneId}-1`,
      message: input.message,
      nickname: 'SilentStar',
      icon: 'ghost',
      isAuthor: false,
      isOwner: true,
      createdAt: DEFAULT_TIMESTAMP
    }
  };
}

export const createCommentHandler = graphql.mutation<
  CreateCommentMutation,
  CreateCommentMutationVariables
>('CreateComment', ({ variables }) => {
  const data = buildCreateCommentResponse({
    tombstoneId: variables.tombstoneId,
    message: variables.input.message
  });
  return HttpResponse.json({ data });
});

export const previewCommentsHandler = graphql.query<
  PreviewCommentsQuery,
  PreviewCommentsQueryVariables
>('PreviewComments', () => {
  const data: PreviewCommentsQuery = { previewComments: [] };
  return HttpResponse.json({ data });
});

export function buildDeleteCommentResponse({
  id
}: {
  id: string;
}): DeleteCommentMutation {
  return {
    deleteComment: Boolean(id)
  };
}

export const deleteCommentHandler = graphql.mutation<
  DeleteCommentMutation,
  DeleteCommentMutationVariables
>('DeleteComment', ({ variables }) => {
  const data = buildDeleteCommentResponse({ id: variables.id });
  return HttpResponse.json({ data });
});
