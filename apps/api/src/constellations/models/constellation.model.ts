import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { Star } from './star.model';

@ObjectType({ description: '별자리 (승천한 묘비 그룹)' })
export class Constellation {
  @Field(() => ID)
  id: string;

  @Field(() => String, { description: '표시 이름 (예: "Orion II")' })
  name: string;

  @Field(() => String, { description: '템플릿 이름 (예: "Orion")' })
  baseName: string;

  @Field(() => [Star])
  stars: Star[];

  @Field(() => Int, { description: '별자리 내 모든 별의 respectCount 합' })
  totalRespects: number;
}
