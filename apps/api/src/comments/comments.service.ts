import {
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';

import { generateUniqueAnonymousIdentity } from '../common/utils/anonymous-name.util';
import { TombstonesService } from '../tombstones/tombstones.service';
import { CreateCommentInput } from './dto/create-comment.input';

@Injectable()
export class CommentsService {
  private readonly logger = new Logger(CommentsService.name);

  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => TombstonesService))
    private tombstonesService: TombstonesService,
  ) {}

  /**
   * Get or create a participant identity for a user in a tombstone
   * - Same user always gets the same identity within a tombstone
   * - Different tombstones = different identities
   */
  private async getOrCreateParticipant(
    tombstoneId: string,
    userId: string,
    isAuthor = false,
  ) {
    // Check if user already has a participant record for this tombstone
    const existing = await this.prisma.tombstoneParticipant.findUnique({
      where: {
        userId_tombstoneId: { userId, tombstoneId },
      },
    });

    if (existing) {
      return existing;
    }

    // Get existing participants to avoid name/icon collision
    const existingParticipants =
      await this.prisma.tombstoneParticipant.findMany({
        where: { tombstoneId },
        select: { nickname: true, icon: true },
      });

    const existingNames = existingParticipants.map((p) => p.nickname);
    const existingIcons = existingParticipants.map((p) => p.icon);

    // Generate unique identity
    const { nickname, icon } = generateUniqueAnonymousIdentity(
      existingNames,
      existingIcons,
    );

    // Create new participant
    return this.prisma.tombstoneParticipant.create({
      data: {
        userId,
        tombstoneId,
        nickname,
        icon,
        isAuthor,
      },
    });
  }

  async create(tombstoneId: string, userId: string, input: CreateCommentInput) {
    // Check tombstone exists
    const tombstone = await this.prisma.tombstone.findUnique({
      where: { id: tombstoneId },
    });

    if (!tombstone) {
      throw new NotFoundException('Tombstone not found');
    }

    // Check if this user is the author
    const isAuthor = tombstone.authorId === userId;

    // Get or create participant identity
    const participant = await this.getOrCreateParticipant(
      tombstoneId,
      userId,
      isAuthor,
    );

    // Create comment with participant's identity
    const comment = await this.prisma.$transaction(async (tx) => {
      const newComment = await tx.comment.create({
        data: {
          message: input.message,
          anonymousName: participant.nickname,
          icon: participant.icon,
          userId,
          tombstoneId,
        },
      });

      await tx.tombstone.update({
        where: { id: tombstoneId },
        data: { commentCount: { increment: 1 } },
      });

      return newComment;
    });

    // Update hotScore asynchronously
    this.tombstonesService
      .updateHotScore(tombstoneId)
      .catch((err) =>
        this.logger.error(`Failed to update hotScore: ${err.message}`),
      );

    return {
      ...comment,
      nickname: participant.nickname,
      icon: participant.icon,
      isAuthor: participant.isAuthor,
    };
  }

  async findByTombstone(
    tombstoneId: string,
    first: number,
    after?: string,
    currentUserId?: string,
  ) {
    const cursor = after ? { id: after } : undefined;
    const skip = after ? 1 : 0;

    const comments = await this.prisma.comment.findMany({
      where: { tombstoneId },
      orderBy: { createdAt: 'desc' },
      take: first,
      skip,
      cursor,
    });

    // Get author's participant to identify author comments
    const authorParticipant = await this.prisma.tombstoneParticipant.findFirst({
      where: { tombstoneId, isAuthor: true },
      select: { nickname: true },
    });

    const edges = comments.map((comment) => ({
      node: {
        ...comment,
        nickname: comment.anonymousName,
        icon: comment.icon,
        isAuthor: authorParticipant?.nickname === comment.anonymousName,
        isOwner: currentUserId ? comment.userId === currentUserId : false,
      },
      cursor: comment.id,
    }));

    return {
      edges,
      pageInfo: {
        hasNextPage: comments.length === first,
        hasPreviousPage: !!after,
        startCursor: edges[0]?.cursor,
        endCursor: edges[edges.length - 1]?.cursor,
      },
    };
  }

  async findPreviewComments(
    tombstoneId: string,
    limit = 2,
    currentUserId?: string,
  ) {
    const comments = await this.prisma.comment.findMany({
      where: { tombstoneId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    // Get author's participant to identify author comments
    const authorParticipant = await this.prisma.tombstoneParticipant.findFirst({
      where: { tombstoneId, isAuthor: true },
      select: { nickname: true },
    });

    return comments.map((comment) => ({
      ...comment,
      nickname: comment.anonymousName,
      icon: comment.icon,
      isAuthor: authorParticipant?.nickname === comment.anonymousName,
      isOwner: currentUserId ? comment.userId === currentUserId : false,
    }));
  }

  async delete(id: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    // Transaction: delete comment and decrement count
    await this.prisma.$transaction(async (tx) => {
      await tx.comment.delete({ where: { id } });

      await tx.tombstone.update({
        where: { id: comment.tombstoneId },
        data: { commentCount: { decrement: 1 } },
      });
    });

    return true;
  }

  async isOwner(commentId: string, userId: string): Promise<boolean> {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
      select: { userId: true },
    });
    return comment?.userId === userId;
  }
}
