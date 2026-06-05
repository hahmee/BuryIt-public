import { Field, Int, ObjectType } from '@nestjs/graphql';

import { PageInfo } from '../../common/pagination/page-info.model';
import { Place } from './place.model';

@ObjectType()
export class PlaceEdge {
  @Field(() => Place)
  node: Place;

  @Field(() => String)
  cursor: string;
}

@ObjectType()
export class PlaceConnection {
  @Field(() => [PlaceEdge])
  edges: PlaceEdge[];

  @Field(() => PageInfo)
  pageInfo: PageInfo;

  @Field(() => Int)
  totalCount: number;
}
