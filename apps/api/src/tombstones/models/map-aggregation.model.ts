import {
  Field,
  Float,
  Int,
  ObjectType,
  registerEnumType,
} from '@nestjs/graphql';

/**
 * Hot Spots 기간 필터
 */
export enum HotPeriod {
  DAY = 'DAY', // 24시간
  THREE_DAYS = 'THREE_DAYS', // 3일
  WEEK = 'WEEK', // 7일
}

registerEnumType(HotPeriod, {
  name: 'HotPeriod',
  description: 'Hot Spots 기간 필터',
});

@ObjectType({ description: '국가별 Hot Spot (최근 헌화 기준)' })
export class HotCountry {
  @Field(() => String, { description: '국가명' })
  country: string;

  @Field(() => String, {
    nullable: true,
    description: 'ISO 국가 코드 (KR, US 등)',
  })
  countryCode?: string;

  @Field(() => Int, { description: '기간 내 헌화 수' })
  recentRespects: number;

  @Field(() => Int, { description: '총 묘비 수' })
  tombstoneCount: number;

  @Field(() => Float, { description: '대표 위도' })
  lat: number;

  @Field(() => Float, { description: '대표 경도' })
  lng: number;
}

@ObjectType({ description: '도시별 Hot Spot (최근 헌화 기준)' })
export class HotCity {
  @Field(() => String, { description: '도시명' })
  city: string;

  @Field(() => String, { nullable: true, description: '국가명' })
  country?: string;

  @Field(() => Int, { description: '기간 내 헌화 수' })
  recentRespects: number;

  @Field(() => Int, { description: '총 묘비 수' })
  tombstoneCount: number;

  @Field(() => Float, { description: '대표 위도' })
  lat: number;

  @Field(() => Float, { description: '대표 경도' })
  lng: number;
}

@ObjectType({ description: '장소별 Hot Spot (최근 헌화 기준)' })
export class HotPlace {
  @Field(() => String, { description: 'Place ID' })
  id: string;

  @Field(() => String, { description: '장소명' })
  name: string;

  @Field(() => String, { nullable: true, description: '도시명' })
  city?: string;

  @Field(() => String, { nullable: true, description: '국가명' })
  country?: string;

  @Field(() => Int, { description: '기간 내 헌화 수' })
  recentRespects: number;

  @Field(() => Int, { description: '총 묘비 수' })
  tombstoneCount: number;

  @Field(() => Float, { description: '위도' })
  lat: number;

  @Field(() => Float, { description: '경도' })
  lng: number;
}

@ObjectType({ description: '국가별 묘비 집계' })
export class CountryAggregation {
  @Field(() => String)
  country: string;

  @Field(() => Int)
  count: number;

  @Field(() => Float)
  lat: number;

  @Field(() => Float)
  lng: number;
}

@ObjectType({ description: '도시별 묘비 집계' })
export class CityAggregation {
  @Field(() => String)
  city: string;

  @Field(() => String, { nullable: true })
  country?: string;

  @Field(() => Int)
  count: number;

  @Field(() => Float)
  lat: number;

  @Field(() => Float)
  lng: number;
}

@ObjectType({ description: '구/읍/면/동 별 묘비 집계' })
export class DistrictAggregation {
  @Field(() => String)
  district: string;

  @Field(() => String, { nullable: true })
  city?: string;

  @Field(() => String, { nullable: true })
  country?: string;

  @Field(() => Int)
  count: number;

  @Field(() => Float)
  lat: number;

  @Field(() => Float)
  lng: number;
}
