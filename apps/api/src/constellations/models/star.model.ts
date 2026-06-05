import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '별 (승천한 묘비)' })
export class Star {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  title: string;

  @Field(() => String, { nullable: true })
  category?: string;

  @Field(() => Int)
  respectCount: number;

  @Field(() => Boolean, {
    nullable: true,
    description: '요청자 본인 소유 여부',
  })
  isOwner?: boolean;

  @Field(() => Date)
  ascendedAt: Date;

  @Field(() => Float, { description: '경도 방향 좌표 (0 ~ 2π)' })
  starTheta: number;

  @Field(() => Float, { description: '위도 방향 좌표 (0 ~ π)' })
  starPhi: number;

  @Field(() => Int, {
    nullable: true,
    description: '별자리 내 슬롯 인덱스 (0~6)',
  })
  starSlot?: number;

  @Field(() => String, { nullable: true })
  story?: string;

  @Field(() => String, { nullable: true })
  ascensionStory?: string;

  @Field(() => String, { nullable: true })
  anonymousName?: string;

  @Field(() => [String], { nullable: true })
  hashtags?: string[];

  @Field(() => String, { nullable: true })
  imageUrl?: string;

  @Field(() => Float, { nullable: true, description: '묘비 위치 위도' })
  lat?: number;

  @Field(() => Float, { nullable: true, description: '묘비 위치 경도' })
  lng?: number;

  @Field(() => String, { nullable: true, description: '위치 이름' })
  locationName?: string;
}
