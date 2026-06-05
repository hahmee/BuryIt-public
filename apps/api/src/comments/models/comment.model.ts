import { Field, ObjectType } from '@nestjs/graphql';

import { BaseModel } from '../../common/models/base.model';

@ObjectType()
export class Comment extends BaseModel {
  @Field(() => String)
  message: string;

  @Field(() => String, { deprecationReason: 'Use nickname instead' })
  anonymousName: string;

  @Field(() => String, { description: '익명 닉네임 (예: SilentStar)' })
  nickname: string;

  @Field(() => String, { description: '익명 아이콘 (lucide icon name)' })
  icon: string;

  @Field(() => Boolean, { description: '글쓴이 여부' })
  isAuthor: boolean;

  @Field(() => Boolean, { description: '내가 쓴 댓글인지' })
  isOwner: boolean;
}
