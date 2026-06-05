import { Field, Float, InputType, registerEnumType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export enum TombstoneSortField {
  CREATED_AT = 'CREATED_AT', // 최신순
  RESPECT_COUNT = 'RESPECT_COUNT', // Respects 많은 순
  HOT = 'HOT', // 화제순 (최근 참여 + 시간 감쇠)
  RISING = 'RISING', // 급상승 (velocity 기반)
  RANDOM = 'RANDOM',
}

export enum SortDirection {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum AscendedSortField {
  ASCENDED_AT = 'ASCENDED_AT',
  RESPECT_COUNT = 'RESPECT_COUNT',
}

registerEnumType(TombstoneSortField, {
  name: 'TombstoneSortField',
  description: '묘비 정렬 필드',
});

registerEnumType(SortDirection, {
  name: 'SortDirection',
  description: '정렬 방향',
});

registerEnumType(AscendedSortField, {
  name: 'AscendedSortField',
  description: '극복 묘비 정렬 필드',
});

// NOTE: CoordinatesInput과 BoundsInput은 TombstoneFilterInput에서 참조하므로
// 반드시 TombstoneFilterInput보다 먼저 정의되어야 함 (초기화 순서 이슈)
@InputType()
export class CoordinatesInput {
  @Field(() => Float, { description: '위도 (-90 ~ 90)' })
  @IsNumber()
  @Min(-90, { message: '위도는 -90 이상이어야 합니다.' })
  @Max(90, { message: '위도는 90 이하여야 합니다.' })
  lat: number;

  @Field(() => Float, { description: '경도 (-180 ~ 180)' })
  @IsNumber()
  @Min(-180, { message: '경도는 -180 이상이어야 합니다.' })
  @Max(180, { message: '경도는 180 이하여야 합니다.' })
  lng: number;
}

@InputType()
export class BoundsInput {
  @Field(() => CoordinatesInput, { description: '북동쪽 좌표' })
  @ValidateNested()
  @Type(() => CoordinatesInput)
  northEast: CoordinatesInput;

  @Field(() => CoordinatesInput, { description: '남서쪽 좌표' })
  @ValidateNested()
  @Type(() => CoordinatesInput)
  southWest: CoordinatesInput;
}

@InputType() // 요청 타입
export class TombstoneFilterInput {
  @Field(() => String, { nullable: true, description: '해시태그 필터' })
  @IsOptional()
  @IsString()
  hashtag?: string;

  @Field(() => String, { nullable: true, description: '국가 필터' })
  @IsOptional()
  @IsString()
  country?: string;

  @Field(() => Boolean, { nullable: true, description: '극복 여부 필터' })
  @IsOptional()
  isAscended?: boolean;

  @Field(() => String, {
    nullable: true,
    description: '검색어 (제목, 스토리에서 검색)',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @Field(() => String, { nullable: true, description: '카테고리 필터' })
  @IsOptional()
  @IsString()
  category?: string;

  @Field(() => BoundsInput, {
    nullable: true,
    description: '지도 뷰포트 bounds 필터 (Airbnb 스타일)',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BoundsInput)
  bounds?: BoundsInput;

  @Field(() => String, {
    nullable: true,
    description: '장소 ID 필터 (특정 장소에 묻힌 묘비만)',
  })
  @IsOptional()
  @IsString()
  placeId?: string;
}

@InputType()
export class TombstoneSortInput {
  @Field(() => TombstoneSortField, {
    defaultValue: TombstoneSortField.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(TombstoneSortField)
  field: TombstoneSortField = TombstoneSortField.CREATED_AT;

  @Field(() => SortDirection, { defaultValue: SortDirection.DESC })
  @IsOptional()
  @IsEnum(SortDirection)
  direction: SortDirection = SortDirection.DESC;
}

@InputType()
export class MyTombstoneFilterInput {
  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  isAscended?: boolean;
}

@InputType()
export class AscendedSortInput {
  @Field(() => AscendedSortField, {
    defaultValue: AscendedSortField.ASCENDED_AT,
  })
  @IsEnum(AscendedSortField)
  field: AscendedSortField = AscendedSortField.ASCENDED_AT;
}

@InputType()
export class AscendedFilterInput {
  @Field(() => Number, {
    nullable: true,
    description: '최소 Respect 수 (줌 레벨 필터용)',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minRespectCount?: number;
}
