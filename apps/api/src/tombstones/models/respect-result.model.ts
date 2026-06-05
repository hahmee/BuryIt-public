import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class RespectResult {
  @Field(() => String)
  tombstoneId: string;

  @Field(() => Boolean)
  hasRespected: boolean;

  @Field(() => Int)
  respectCount: number;
}
