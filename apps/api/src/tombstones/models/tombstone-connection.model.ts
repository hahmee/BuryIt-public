import { Field, Int, ObjectType } from '@nestjs/graphql';

import { PageInfo } from '../../common/pagination/page-info.model';
import { Tombstone } from './tombstone.model';

@ObjectType()
export class TombstoneEdge {
  @Field(() => Tombstone)
  node: Tombstone;

  @Field(() => String)
  cursor: string;
}

@ObjectType()
export class TombstoneConnection {
  @Field(() => [TombstoneEdge])
  edges: TombstoneEdge[];

  @Field(() => PageInfo)
  pageInfo: PageInfo;

  @Field(() => Int)
  totalCount: number;
}
