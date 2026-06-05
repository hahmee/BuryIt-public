import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { User } from '@prisma/client';

import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { UserEntity } from '../common/decorators/user.decorator';
import { UserStats } from './models/user-stats.model';
import { StatsService } from './stats.service';

@Resolver()
export class StatsResolver {
  constructor(private readonly statsService: StatsService) {}

  @Query(() => UserStats)
  @UseGuards(GqlAuthGuard)
  async myStats(@UserEntity() user: User) {
    return this.statsService.getUserStats(user.id);
  }
}
