import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '오늘 통계' })
export class TodayStats {
  @Field(() => Int, { description: '오늘 생성된 묘비 수' })
  burialCount: number;

  @Field(() => Int, { description: '오늘 Respect 수' })
  respectCount: number;
}
