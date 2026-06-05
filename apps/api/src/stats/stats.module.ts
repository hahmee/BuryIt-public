import { Module } from '@nestjs/common';

import { StatsResolver } from './stats.resolver';
import { StatsService } from './stats.service';

@Module({
  providers: [StatsResolver, StatsService],
  exports: [StatsService],
})
export class StatsModule {}
