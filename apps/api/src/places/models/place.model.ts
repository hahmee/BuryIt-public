import {
  Field,
  Float,
  Int,
  ObjectType,
  registerEnumType,
} from '@nestjs/graphql';

import { BaseModel } from '../../common/models/base.model';

/**
 * Near Me 장소 소스
 */
export enum NearbyPlaceSource {
  NEARBY = 'nearby',
  COUNTRY = 'country',
  GLOBAL = 'global',
}

registerEnumType(NearbyPlaceSource, {
  name: 'NearbyPlaceSource',
  description: 'Near Me 장소 데이터 소스',
});

@ObjectType()
export class Place extends BaseModel {
  @Field(() => String, { description: 'Google Places place_id' })
  googlePlaceId: string;

  @Field(() => String, { description: '장소 이름' })
  name: string;

  @Field(() => String, { nullable: true, description: '영어 이름' })
  nameEn?: string;

  @Field(() => String, { description: 'URL-friendly slug (예: n-seoul-tower)' })
  slug: string;

  @Field(() => [String], { description: '장소 유형 배열' })
  types: string[];

  @Field(() => String, { nullable: true, description: '대표 유형' })
  primaryType?: string;

  @Field(() => Float)
  latitude: number;

  @Field(() => Float)
  longitude: number;

  @Field(() => String, { nullable: true, description: '전체 주소' })
  address?: string;

  @Field(() => String, { nullable: true, description: '국가' })
  country?: string;

  @Field(() => String, { nullable: true, description: '도/주' })
  state?: string;

  @Field(() => String, { nullable: true, description: '시/군' })
  city?: string;

  @Field(() => String, { nullable: true, description: '구/동' })
  district?: string;

  @Field(() => String, { nullable: true, description: '우편번호' })
  postcode?: string;

  @Field(() => Int, { description: '묘비 수' })
  tombstoneCount: number;

  @Field(() => Int, { description: '총 Respect 수' })
  totalRespects: number;

  // ResolveField로 제공되는 동적 필드들
  // todayBuriedCount: 오늘 추가된 묘비 수
}

/**
 * Near Me 인기 장소 결과
 */
@ObjectType()
export class NearbyPopularPlacesResult {
  @Field(() => [Place], { description: '인기 장소 목록' })
  places: Place[];

  @Field(() => NearbyPlaceSource, {
    description: '데이터 소스 (nearby/country/global)',
  })
  source: NearbyPlaceSource;
}
