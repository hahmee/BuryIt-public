import { forwardRef, Module } from '@nestjs/common';

import { TombstonesModule } from '../tombstones/tombstones.module';
import { CommentsResolver } from './comments.resolver';
import { CommentsService } from './comments.service';

@Module({
  imports: [forwardRef(() => TombstonesModule)],
  providers: [CommentsResolver, CommentsService],
  exports: [CommentsService],
})
export class CommentsModule {}
