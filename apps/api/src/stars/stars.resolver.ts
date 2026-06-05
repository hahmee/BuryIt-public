import { ForbiddenException, UseGuards } from '@nestjs/common';
import { Args, ID, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '@prisma/client';

import { GqlAuthGuard, GqlOptionalAuthGuard } from '../auth/gql-auth.guard';
import { UserEntity } from '../common/decorators/user.decorator';
import { Star } from '../constellations/models/star.model';
import { StarsService } from './stars.service';

@Resolver(() => Star)
export class StarsResolver {
  constructor(private readonly starsService: StarsService) {}

  @Query(() => [Star], {
    description: '모든 별 조회 (승천한 묘비들) - 개별 별 목록',
  })
  @UseGuards(GqlOptionalAuthGuard)
  async stars(@UserEntity() user?: User): Promise<Star[]> {
    return this.starsService.findAll(user?.id);
  }

  @Query(() => Star, {
    nullable: true,
    description: '단일 별 조회',
  })
  @UseGuards(GqlOptionalAuthGuard)
  async star(
    @Args('id', { type: () => ID }) id: string,
    @UserEntity() user?: User,
  ): Promise<Star | null> {
    return this.starsService.findOne(id, user?.id);
  }

  @Mutation(() => Int, {
    description: '모든 별 위치 재배치 (마이그레이션용)',
  })
  @UseGuards(GqlAuthGuard)
  async migrateStarPositions(@UserEntity() user: User): Promise<number> {
    this.assertAdmin(user);
    return this.starsService.migrateStarPositions();
  }

  private assertAdmin(user: User): void {
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Admin permission required');
    }
  }
}
