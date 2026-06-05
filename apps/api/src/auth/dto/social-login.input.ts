import { Field, InputType, registerEnumType } from '@nestjs/graphql';

export enum SocialProvider {
  GITHUB = 'GITHUB',
  GOOGLE = 'GOOGLE',
  APPLE = 'APPLE',
}

registerEnumType(SocialProvider, { name: 'SocialProvider' });

@InputType()
export class SocialLoginInput {
  @Field(() => SocialProvider)
  provider: SocialProvider;

  @Field()
  accessToken: string; // GitHub에서 받은 사용자용 access_token
}
