import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class TrendingTombstone {
  @Field()
  id: string;

  @Field()
  title: string;

  @Field()
  story: string;

  @Field()
  anonymousName: string;

  @Field()
  burialStyle: string;

  @Field(() => Int)
  respectCount: number;

  @Field(() => [String])
  hashtags: string[];

  @Field()
  createdAt: Date;
}
