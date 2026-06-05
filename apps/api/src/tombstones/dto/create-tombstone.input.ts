import { Field, Float, InputType } from '@nestjs/graphql';
import { BurialStyle, TombstoneCategory } from '@prisma/client';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

@InputType()
export class LocationInput {
  @Field(() => String)
  @IsString()
  name: string;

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

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  continent?: string; // AS, EU, NA, SA, AF, OC, AN

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  country?: string; // ISO country code

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  state?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  city?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  district?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  postcode?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  address?: string;

  @Field(() => String, {
    nullable: true,
    description: 'Google Places place_id',
  })
  @IsOptional()
  @IsString()
  googlePlaceId?: string;

  @Field(() => String, {
    nullable: true,
    description: 'POI 이름 (스타벅스 강남점)',
  })
  @IsOptional()
  @IsString()
  placeName?: string;

  @Field(() => String, {
    nullable: true,
    description: 'POI 영어 이름 (slug 생성용)',
  })
  @IsOptional()
  @IsString()
  placeNameEn?: string;

  @Field(() => [String], { nullable: true, description: '장소 유형 배열' })
  @IsOptional()
  @IsArray()
  placeTypes?: string[];

  @Field(() => String, { nullable: true, description: '대표 장소 유형' })
  @IsOptional()
  @IsString()
  placePrimaryType?: string;
}

@InputType()
export class CreateTombstoneInput {
  @Field(() => String)
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title: string;

  @Field(() => String)
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  story: string;

  @Field(() => Date)
  deathDate: Date;

  @Field(() => Date, { nullable: true })
  @IsOptional()
  birthDate?: Date;

  @Field(() => BurialStyle)
  @IsEnum(BurialStyle)
  burialStyle: BurialStyle;

  @Field(() => TombstoneCategory, { description: '콘텐츠 카테고리' })
  @IsEnum(TombstoneCategory)
  category: TombstoneCategory;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(30)
  anonymousName?: string;

  @Field(() => String, { nullable: true, description: 'lucide icon name' })
  @IsOptional()
  @IsString()
  icon?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  hashtags?: string[];

  @Field(() => LocationInput, { description: '매장 위치' })
  location: LocationInput;
}
