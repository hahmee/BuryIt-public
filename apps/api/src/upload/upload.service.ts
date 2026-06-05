import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import {
  ALLOWED_MIME_TYPES,
  ALLOWED_EXTENSIONS,
  MIME_EXTENSION_MAP,
  FILE_SIZE_LIMITS,
  FILE_SIZE_LIMITS_MB,
  PRESIGNED_URL_EXPIRY_SECONDS,
} from './upload.constants';

export interface PresignedUrlResponse {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}

export type UploadFolder = 'avatars' | 'tombstones' | 'ascensions';

@Injectable()
export class UploadService {
  private s3Client: S3Client;
  private bucket: string;
  private publicUrl: string;

  constructor(private configService: ConfigService) {
    const accountId = this.configService.get<string>('R2_ACCOUNT_ID');
    const accessKeyId = this.configService.get<string>('R2_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>(
      'R2_SECRET_ACCESS_KEY',
    );
    this.bucket = this.configService.get<string>('R2_BUCKET_NAME') || 'buryit';
    this.publicUrl =
      this.configService.get<string>('R2_PUBLIC_URL') ||
      `https://${this.bucket}.${accountId}.r2.cloudflarestorage.com`;

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: accessKeyId || '',
        secretAccessKey: secretAccessKey || '',
      },
    });
  }

  /**
   * 파일 타입 검증
   */
  private validateFileType(contentType: string, fileExtension: string): void {
    const normalizedExt = fileExtension.toLowerCase().replace(/^\./, '');
    const normalizedMime = contentType.toLowerCase();

    if (!ALLOWED_MIME_TYPES.includes(normalizedMime as any)) {
      throw new BadRequestException(
        `Unsupported MIME type: ${contentType}. Allowed: ${ALLOWED_MIME_TYPES.join(
          ', ',
        )}`,
      );
    }

    if (!ALLOWED_EXTENSIONS.includes(normalizedExt as any)) {
      throw new BadRequestException(
        `Invalid file extension: ${fileExtension}. Allowed: ${ALLOWED_EXTENSIONS.join(
          ', ',
        )}`,
      );
    }

    // MIME 타입과 확장자 일치 검증
    const allowedExts = MIME_EXTENSION_MAP[normalizedMime];
    if (allowedExts && !allowedExts.includes(normalizedExt)) {
      throw new BadRequestException(
        `MIME type (${contentType}) does not match extension (${fileExtension}).`,
      );
    }
  }

  /**
   * 파일 크기 검증
   */
  private validateFileSize(fileSize: number, folder: UploadFolder): void {
    const limits: Record<UploadFolder, number> = {
      tombstones: FILE_SIZE_LIMITS.TOMBSTONE_MAX_UPLOAD,
      avatars: FILE_SIZE_LIMITS.AVATAR_MAX_UPLOAD,
      ascensions: FILE_SIZE_LIMITS.ASCENSION_MAX_UPLOAD,
    };

    const limitsInMB: Record<UploadFolder, number> = {
      tombstones: FILE_SIZE_LIMITS_MB.TOMBSTONE_MAX_UPLOAD,
      avatars: FILE_SIZE_LIMITS_MB.AVATAR_MAX_UPLOAD,
      ascensions: FILE_SIZE_LIMITS_MB.ASCENSION_MAX_UPLOAD,
    };

    const maxSize = limits[folder];
    if (fileSize > maxSize) {
      throw new BadRequestException(
        `File size exceeds ${limitsInMB[folder]}MB limit`,
      );
    }
  }

  /**
   * 이미지 업로드용 presigned URL 발급
   * @param folder - 저장 폴더 (avatars, tombstones, ascensions)
   * @param contentType - 파일 MIME 타입
   * @param fileExtension - 파일 확장자
   * @param fileSize - 파일 크기 (bytes, optional - 제공 시 검증)
   */
  async getPresignedUploadUrl(
    folder: UploadFolder,
    contentType: string,
    fileExtension: string,
    fileSize?: number,
  ): Promise<PresignedUrlResponse> {
    // 파일 타입 검증
    this.validateFileType(contentType, fileExtension);

    // 파일 크기 검증 (제공된 경우)
    if (fileSize !== undefined) {
      this.validateFileSize(fileSize, folder);
    }

    const normalizedExt = fileExtension.toLowerCase().replace(/^\./, '');
    const key = `${folder}/${uuidv4()}.${normalizedExt}`;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: PRESIGNED_URL_EXPIRY_SECONDS,
    });

    return {
      uploadUrl,
      publicUrl: `${this.publicUrl}/${key}`,
      key,
    };
  }

  /**
   * 파일 삭제
   */
  async deleteFile(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  /**
   * URL에서 key 추출
   */
  extractKeyFromUrl(url: string): string | null {
    if (!url.includes(this.publicUrl)) {
      return null;
    }
    return url.replace(`${this.publicUrl}/`, '');
  }
}
