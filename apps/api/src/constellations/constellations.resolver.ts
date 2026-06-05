import { ForbiddenException, UseGuards } from '@nestjs/common';
import { Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '@prisma/client';

import { GqlAuthGuard, GqlOptionalAuthGuard } from '../auth/gql-auth.guard';
import { UserEntity } from '../common/decorators/user.decorator';
import { ConstellationsService } from './constellations.service';
import { Constellation } from './models/constellation.model';

@Resolver(() => Constellation)
export class ConstellationsResolver {
  constructor(private readonly constellationsService: ConstellationsService) {}

  @Query(() => [Constellation], {
    description: '별자리 목록 조회 - 승천한 묘비들을 계절별로 그룹화하여 반환',
  })
  @UseGuards(GqlOptionalAuthGuard)
  async constellations(@UserEntity() user?: User): Promise<Constellation[]> {
    return this.constellationsService.findAll(user?.id);
  }

  @Mutation(() => Int, {
    description:
      '기존 ascended 묘비들을 별자리에 배정 (마이그레이션용, Admin only)',
  })
  @UseGuards(GqlAuthGuard)
  async migrateAscendedToConstellations(
    @UserEntity() user: User,
  ): Promise<number> {
    this.assertAdmin(user);
    return this.constellationsService.migrateExistingAscended();
  }

  @Mutation(() => Int, {
    description:
      '미완성 별자리(3개 미만)의 별들을 완성된 별자리에 합치기 (마이그레이션용, Admin only)',
  })
  @UseGuards(GqlAuthGuard)
  async mergeIncompleteConstellations(
    @UserEntity() user: User,
  ): Promise<number> {
    this.assertAdmin(user);
    return this.constellationsService.mergeIncompleteConstellations();
  }

  @Mutation(() => Int, {
    description:
      '별자리 baseName 마이그레이션 - 프론트엔드 템플릿과 일치하도록 업데이트 (Admin only)',
  })
  @UseGuards(GqlAuthGuard)
  async migrateConstellationBaseNames(
    @UserEntity() user: User,
  ): Promise<number> {
    this.assertAdmin(user);
    return this.constellationsService.migrateConstellationBaseNames();
  }

  @Mutation(() => Int, {
    description:
      '별 슬롯 마이그레이션 - 기존 별들에 슬롯 인덱스 부여 및 위치 재계산 (Admin only)',
  })
  @UseGuards(GqlAuthGuard)
  async migrateStarSlots(@UserEntity() user: User): Promise<number> {
    this.assertAdmin(user);
    return this.constellationsService.migrateStarSlots();
  }

  private assertAdmin(user: User): void {
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Admin permission required');
    }
  }
}
