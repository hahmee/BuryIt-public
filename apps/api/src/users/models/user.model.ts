import 'reflect-metadata';
import {
  ObjectType,
  registerEnumType,
  HideField,
  Field,
} from '@nestjs/graphql';
import { IsEmail } from 'class-validator';
import { BaseModel } from '../../common/models/base.model';
import { Role } from '@prisma/client';

registerEnumType(Role, {
  name: 'Role',
  description: 'User role',
});

@ObjectType()
export class User extends BaseModel {
  @Field(() => String, { nullable: true })
  @IsEmail()
  email?: string;

  @HideField()
  name?: string; // 실제 이름 (비공개)

  @Field(() => String)
  nickname: string; // 공개 닉네임

  @Field(() => String, { nullable: true })
  avatarUrl?: string;

  @Field(() => Role)
  role: Role;

  @Field(() => Boolean)
  onboardingCompleted: boolean;

  @HideField()
  password?: string;
}
