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
export class UpdateLocationInput {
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
  continent?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  country?: string;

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
}

@InputType()
export class UpdateTombstoneInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  story?: string;

  @Field(() => Date, { nullable: true })
  @IsOptional()
  deathDate?: Date;

  @Field(() => Date, { nullable: true })
  @IsOptional()
  birthDate?: Date;

  @Field(() => BurialStyle, { nullable: true })
  @IsOptional()
  @IsEnum(BurialStyle)
  burialStyle?: BurialStyle;

  @Field(() => TombstoneCategory, {
    nullable: true,
    description: '콘텐츠 카테고리',
  })
  @IsOptional()
  @IsEnum(TombstoneCategory)
  category?: TombstoneCategory;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  hashtags?: string[];

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @Field(() => UpdateLocationInput, { nullable: true })
  @IsOptional()
  location?: UpdateLocationInput;
}
