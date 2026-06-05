import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class UserStats {
  @Field(() => Int)
  buriedCount: number;

  @Field(() => Int)
  ascendedCount: number;

  @Field(() => Int)
  totalRespects: number;
}
