import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class SendMagicLinkResult {
  @Field(() => Boolean)
  success: boolean;
}
