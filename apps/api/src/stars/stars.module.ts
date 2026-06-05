import { Module } from '@nestjs/common';

import { StarsResolver } from './stars.resolver';
import { StarsService } from './stars.service';

@Module({
  providers: [StarsService, StarsResolver],
  exports: [StarsService],
})
export class StarsModule {}
