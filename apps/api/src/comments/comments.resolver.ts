import { UseGuards } from '@nestjs/common';
import {
  Args,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { User } from '@prisma/client';

import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { UserEntity } from '../common/decorators/user.decorator';
import { CommentsService } from './comments.service';
import { CreateCommentInput } from './dto/create-comment.input';
import { CommentConnection } from './models/comment-connection.model';
import { Comment } from './models/comment.model';

@Resolver(() => Comment)
export class CommentsResolver {
  constructor(private readonly commentsService: CommentsService) {}

  @Query(() => CommentConnection)
  async comments(
    @Args('tombstoneId') tombstoneId: string,
    @Args('first', { type: () => Int, defaultValue: 20 }) first: number,
    @Args('after', { nullable: true }) after?: string,
    @UserEntity() user?: User,
  ) {
    return this.commentsService.findByTombstone(
      tombstoneId,
      first,
      after,
      user?.id,
    );
  }

  @Query(() => [Comment])
  async previewComments(
    @Args('tombstoneId') tombstoneId: string,
    @Args('limit', { type: () => Int, defaultValue: 2 }) limit: number,
    @UserEntity() user?: User,
  ) {
    return this.commentsService.findPreviewComments(
      tombstoneId,
      limit,
      user?.id,
    );
  }

  @Mutation(() => Comment)
  @UseGuards(GqlAuthGuard)
  async createComment(
    @UserEntity() user: User,
    @Args('tombstoneId') tombstoneId: string,
    @Args('input') input: CreateCommentInput,
  ) {
    return this.commentsService.create(tombstoneId, user.id, input);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async deleteComment(@UserEntity() user: User, @Args('id') id: string) {
    return this.commentsService.delete(id, user.id);
  }

  @ResolveField(() => Boolean)
  async isOwner(
    @Parent() comment: any,
    @UserEntity() user?: User,
  ): Promise<boolean> {
    if (!user) return false;
    return comment.userId === user.id;
  }
}
