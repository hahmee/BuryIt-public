import { Resolver, Mutation, Args, ObjectType, Field } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { UploadService } from './upload.service';

@ObjectType()
export class PresignedUploadUrl {
  @Field(() => String, { description: '파일 업로드용 presigned URL' })
  uploadUrl: string;

  @Field(() => String, { description: '업로드 완료 후 공개 URL' })
  publicUrl: string;

  @Field(() => String, { description: '파일 키 (삭제 시 사용)' })
  key: string;
}

@Resolver()
export class UploadResolver {
  constructor(private uploadService: UploadService) {}

  @Mutation(() => PresignedUploadUrl, {
    description: '아바타 이미지 업로드용 presigned URL 발급',
  })
  @UseGuards(GqlAuthGuard)
  async getAvatarUploadUrl(
    @Args('contentType', {
      description: 'MIME 타입 (image/jpeg, image/png 등)',
    })
    contentType: string,
    @Args('fileExtension', { description: '파일 확장자 (jpg, png 등)' })
    fileExtension: string,
    @Args('fileSize', {
      nullable: true,
      description: '파일 크기 (bytes) - 제공 시 서버에서 검증',
    })
    fileSize?: number,
  ): Promise<PresignedUploadUrl> {
    return this.uploadService.getPresignedUploadUrl(
      'avatars',
      contentType,
      fileExtension,
      fileSize,
    );
  }

  @Mutation(() => PresignedUploadUrl, {
    description: '묘비 이미지 업로드용 presigned URL 발급',
  })
  @UseGuards(GqlAuthGuard)
  async getTombstoneUploadUrl(
    @Args('contentType', {
      description: 'MIME 타입 (image/jpeg, image/png 등)',
    })
    contentType: string,
    @Args('fileExtension', { description: '파일 확장자 (jpg, png 등)' })
    fileExtension: string,
    @Args('fileSize', {
      nullable: true,
      description: '파일 크기 (bytes) - 제공 시 서버에서 검증',
    })
    fileSize?: number,
  ): Promise<PresignedUploadUrl> {
    return this.uploadService.getPresignedUploadUrl(
      'tombstones',
      contentType,
      fileExtension,
      fileSize,
    );
  }

  @Mutation(() => PresignedUploadUrl, {
    description: 'Ascension 이미지 업로드용 presigned URL 발급',
  })
  @UseGuards(GqlAuthGuard)
  async getAscensionUploadUrl(
    @Args('contentType', {
      description: 'MIME 타입 (image/jpeg, image/png 등)',
    })
    contentType: string,
    @Args('fileExtension', { description: '파일 확장자 (jpg, png 등)' })
    fileExtension: string,
    @Args('fileSize', {
      nullable: true,
      description: '파일 크기 (bytes) - 제공 시 서버에서 검증',
    })
    fileSize?: number,
  ): Promise<PresignedUploadUrl> {
    return this.uploadService.getPresignedUploadUrl(
      'ascensions',
      contentType,
      fileExtension,
      fileSize,
    );
  }
}
