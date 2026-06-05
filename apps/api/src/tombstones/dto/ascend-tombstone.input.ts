import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString, MaxLength } from 'class-validator';

@InputType()
export class AscendTombstoneInput {
  @Field(() => String, {
    nullable: true,
    description: '극복 스토리 (최대 500자, 선택)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: '극복 스토리는 최대 500자까지 가능합니다.' })
  story?: string;

  @Field(() => String, {
    nullable: true,
    description: '극복 이미지 URL (선택)',
  })
  @IsOptional()
  @IsString()
  imageUrl?: string;
}
