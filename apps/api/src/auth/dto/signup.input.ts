import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsUrl,
  MinLength,
  Matches,
} from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class SignupInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsNotEmpty()
  @MinLength(8, { message: '비밀번호는 최소 8자 이상이어야 합니다.' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message:
      '비밀번호는 영문 소문자, 대문자, 숫자를 각각 1개 이상 포함해야 합니다.',
  })
  password: string;

  @Field({ nullable: true, description: '공개 닉네임 (비우면 랜덤 생성)' })
  nickname?: string;

  @Field({
    nullable: true,
    description: '프로필 이미지 URL (비우면 랜덤 생성)',
  })
  @IsOptional()
  @IsUrl()
  avatarUrl?: string;
}
