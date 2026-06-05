import { Module } from '@nestjs/common';

import { RedisModule } from '../redis';
import { PlacesResolver } from './places.resolver';
import { PlacesService } from './places.service';

@Module({
  imports: [RedisModule],
  providers: [PlacesResolver, PlacesService],
  exports: [PlacesService],
})
export class PlacesModule {}
