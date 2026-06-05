import { Module } from '@nestjs/common';

import { ConstellationsResolver } from './constellations.resolver';
import { ConstellationsService } from './constellations.service';

@Module({
  providers: [ConstellationsResolver, ConstellationsService],
  exports: [ConstellationsService],
})
export class ConstellationsModule {}
