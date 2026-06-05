import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { BurialStyle } from '@prisma/client';

/**
 * 지도 마커 전용 경량 모델
 * Airbnb 스타일로 전역 데이터를 빠르게 로드하기 위한 최소 필드만 포함
 */
@ObjectType({ description: '지도 마커용 경량 묘비 데이터' })
export class TombstoneMarker {
  @Field(() => String)
  id: string;

  @Field(() => Float)
  lat: number;

  @Field(() => Float)
  lng: number;

  @Field(() => BurialStyle)
  burialStyle: BurialStyle;

  @Field(() => Int)
  respectCount: number;

  @Field(() => Boolean)
  isAscended: boolean;

  // 필터용 추가 필드
  @Field(() => [String], { description: '해시태그 (필터용)' })
  hashtags: string[];

  @Field(() => Date, { description: '생성일 (시간 필터용)' })
  createdAt: Date;

  @Field(() => [String], { description: '장소 유형 (카테고리 필터용)' })
  placeTypes: string[];

  @Field(() => String, { nullable: true, description: '대표 장소 유형' })
  placePrimaryType?: string;
}
