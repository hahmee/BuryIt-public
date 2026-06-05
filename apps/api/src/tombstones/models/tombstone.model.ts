import {
  Field,
  Float,
  Int,
  ObjectType,
  registerEnumType,
} from '@nestjs/graphql';
import { BurialStyle, TombstoneCategory } from '@prisma/client';

import { BaseModel } from '../../common/models/base.model';

// Enum 등록
registerEnumType(BurialStyle, {
  name: 'BurialStyle',
  description: '묘비 스타일',
});

registerEnumType(TombstoneCategory, {
  name: 'TombstoneCategory',
  description: '묘비 카테고리',
});

@ObjectType()
export class Location {
  @Field(() => String)
  name: string;

  @Field(() => Float, { nullable: true })
  lat?: number;

  @Field(() => Float, { nullable: true })
  lng?: number;

  @Field(() => String, { nullable: true })
  continent?: string; // AS, EU, NA, SA, AF, OC, AN

  @Field(() => String, { nullable: true })
  country?: string; // ISO country code

  @Field(() => String, { nullable: true })
  state?: string;

  @Field(() => String, { nullable: true })
  city?: string;

  @Field(() => String, { nullable: true })
  district?: string;

  @Field(() => String, { nullable: true })
  postcode?: string;

  @Field(() => String, { nullable: true })
  address?: string;

  @Field(() => String, {
    nullable: true,
    description: 'Google Places place_id',
  })
  googlePlaceId?: string;

  @Field(() => String, { nullable: true, description: 'POI 이름' })
  placeName?: string;
}

@ObjectType() // ← "응답 타입"
export class Tombstone extends BaseModel {
  @Field(() => String)
  title: string;

  @Field(() => String)
  story: string;

  @Field(() => Date)
  deathDate: Date;

  @Field(() => Date, { nullable: true })
  birthDate?: Date;

  @Field(() => BurialStyle)
  burialStyle: BurialStyle;

  @Field(() => TombstoneCategory, {
    nullable: true,
    description: '콘텐츠 카테고리',
  })
  category?: TombstoneCategory;

  @Field(() => String)
  anonymousName: string;

  @Field(() => String, { description: 'lucide icon name' })
  icon: string;

  @Field(() => String, { nullable: true })
  imageUrl?: string;

  @Field(() => [String])
  hashtags: string[];

  @Field(() => Location, { nullable: true })
  location?: Location;

  // Place 관련 필드 (POI 그룹화)
  @Field(() => String, {
    nullable: true,
    description: 'Google Places place_id',
  })
  googlePlaceId?: string;

  @Field(() => String, { nullable: true, description: 'POI 이름' })
  placeName?: string;

  @Field(() => [String], { description: '장소 유형 배열 (denormalized)' })
  placeTypes: string[];

  @Field(() => String, {
    nullable: true,
    description: '대표 장소 유형 (denormalized)',
  })
  placePrimaryType?: string;

  // place는 resolver에서 resolve됨

  @Field(() => Boolean)
  isAscended: boolean;

  @Field(() => String, {
    nullable: true,
    description: '극복 스토리 (최대 300자)',
  })
  ascensionStory?: string;

  @Field(() => String, { nullable: true, description: '극복 이미지 URL' })
  ascensionImageUrl?: string;

  @Field(() => Date, { nullable: true })
  ascendedAt?: Date;

  @Field(() => Int)
  respectCount: number;

  @Field(() => Int)
  commentCount: number;

  // Viewer context (resolver에서 계산)
  @Field(() => Boolean)
  hasRespected: boolean;

  @Field(() => Boolean)
  isOwner: boolean;

  @Field(() => String, {
    nullable: true,
    description: '작성자 프로필 이미지 URL',
  })
  avatarUrl?: string;

  // AI 생성 데이터
  @Field(() => String, {
    nullable: true,
    description: 'AI가 생성한 위로 메시지',
  })
  aiComfortMessage?: string;

  @Field(() => Int, {
    nullable: true,
    description: '매장 시점의 비슷한 묘비 수',
  })
  similarCountSnapshot?: number;
}
