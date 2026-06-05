import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class UpdateUserInput {
  @Field({ nullable: true })
  nickname?: string;

  @Field({ nullable: true })
  avatarUrl?: string;

  @Field(() => Boolean, { nullable: true })
  onboardingCompleted?: boolean;
}
