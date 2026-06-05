import { Field, InputType, registerEnumType } from '@nestjs/graphql';
import { IsArray, IsEnum, IsOptional, IsString } from 'class-validator';

export enum PlaceSortField {
  TOMBSTONE_COUNT = 'TOMBSTONE_COUNT', // 묘비 많은 순
  TOTAL_RESPECTS = 'TOTAL_RESPECTS', // Respect 많은 순
  CREATED_AT = 'CREATED_AT', // 최신순
}

export enum PlaceSortDirection {
  ASC = 'ASC',
  DESC = 'DESC',
}

registerEnumType(PlaceSortField, {
  name: 'PlaceSortField',
  description: 'Place 정렬 필드',
});

registerEnumType(PlaceSortDirection, {
  name: 'PlaceSortDirection',
  description: '정렬 방향',
});

@InputType()
export class PlaceFilterInput {
  @Field(() => String, { nullable: true, description: '국가 필터' })
  @IsOptional()
  @IsString()
  country?: string;

  @Field(() => String, { nullable: true, description: '도시 필터' })
  @IsOptional()
  @IsString()
  city?: string;

  @Field(() => String, { nullable: true, description: '검색어 (장소 이름)' })
  @IsOptional()
  @IsString()
  search?: string;

  @Field(() => [String], {
    nullable: true,
    description: '장소 유형 필터 (types 배열에 하나라도 포함되면 매칭)',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  types?: string[];

  @Field(() => String, { nullable: true, description: '대표 유형 필터' })
  @IsOptional()
  @IsString()
  primaryType?: string;
}

@InputType()
export class PlaceSortInput {
  @Field(() => PlaceSortField, {
    defaultValue: PlaceSortField.TOMBSTONE_COUNT,
  })
  @IsOptional()
  @IsEnum(PlaceSortField)
  field: PlaceSortField = PlaceSortField.TOMBSTONE_COUNT;

  @Field(() => PlaceSortDirection, { defaultValue: PlaceSortDirection.DESC })
  @IsOptional()
  @IsEnum(PlaceSortDirection)
  direction: PlaceSortDirection = PlaceSortDirection.DESC;
}
