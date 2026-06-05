import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class CheckEmailResult {
  @Field(() => Boolean, {
    description: 'Whether an account exists for this email',
  })
  exists: boolean;
}
