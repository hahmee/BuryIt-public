import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { UserEntity } from '../common/decorators/user.decorator';
import { User } from '@prisma/client';
import { ReportsService } from './reports.service';
import { CreateReportInput } from './dto/create-report.input';
import { ReportResult } from './models/report.model';

@Resolver()
export class ReportsResolver {
  constructor(private readonly reportsService: ReportsService) {}

  @Mutation(() => ReportResult, {
    description: 'Report a tombstone for violating community guidelines',
  })
  @UseGuards(GqlAuthGuard)
  async reportTombstone(
    @UserEntity() user: User,
    @Args('input') input: CreateReportInput,
  ): Promise<ReportResult> {
    return this.reportsService.createReport(user.id, input);
  }
}
