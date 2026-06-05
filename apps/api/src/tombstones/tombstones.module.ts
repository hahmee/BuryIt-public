import { forwardRef, Module } from '@nestjs/common';

import { ConstellationsModule } from '../constellations/constellations.module';
import { StarsModule } from '../stars/stars.module';
import { HashtagsModule } from '../hashtags/hashtags.module';
import { PlacesModule } from '../places/places.module';
import { RedisModule } from '../redis';
import { EmbeddingModule } from '../embedding';
import { PlaceLoader } from './loaders/place.loader';
import { RespectLoader } from './loaders/respect.loader';
import { TombstonesResolver } from './tombstones.resolver';
import { TombstonesScheduler } from './tombstones.scheduler';
import { TombstonesSubscriptionResolver } from './tombstones-subscription.resolver';
import { TombstonesService } from './tombstones.service';

@Module({
  imports: [
    HashtagsModule,
    PlacesModule,
    RedisModule,
    EmbeddingModule,
    forwardRef(() => ConstellationsModule),
    forwardRef(() => StarsModule),
  ],
  providers: [
    TombstonesResolver,
    TombstonesSubscriptionResolver,
    TombstonesService,
    TombstonesScheduler,
    RespectLoader,
    PlaceLoader,
  ],
  exports: [TombstonesService],
})
export class TombstonesModule {}
