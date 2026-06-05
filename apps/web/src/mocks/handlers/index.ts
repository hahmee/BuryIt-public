import type { RequestHandler } from 'msw';
import {
  createTombstoneHandler,
  deleteTombstoneHandler,
  tombstonesQueryHandler,
  updateTombstoneHandler
} from './burial';
import {
  createCommentHandler,
  deleteCommentHandler,
  previewCommentsHandler
} from './comment';
import { tombstoneDetailHandler, toggleRespectHandler } from './tombstone';

export const handlers: RequestHandler[] = [
  tombstoneDetailHandler,
  toggleRespectHandler,
  createCommentHandler,
  previewCommentsHandler,
  deleteCommentHandler,
  tombstonesQueryHandler,
  createTombstoneHandler,
  updateTombstoneHandler,
  deleteTombstoneHandler
];
