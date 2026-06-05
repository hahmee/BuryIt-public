/**
 * Image Upload Constants
 *
 * 이미지 업로드 제한 설정
 * 프론트엔드의 src/constants/upload.ts와 동기화 필요
 */

// ============================================
// 허용 파일 타입
// ============================================

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const ALLOWED_EXTENSIONS = [
  'jpg',
  'jpeg',
  'jfif',
  'png',
  'webp',
  'gif',
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];
export type AllowedExtension = (typeof ALLOWED_EXTENSIONS)[number];

// ============================================
// 파일 크기 제한 (bytes)
// ============================================

export const FILE_SIZE_LIMITS = {
  /** Tombstone 이미지 최대 업로드 크기: 10MB */
  TOMBSTONE_MAX_UPLOAD: 10 * 1024 * 1024,

  /** Avatar 이미지 최대 업로드 크기: 5MB */
  AVATAR_MAX_UPLOAD: 5 * 1024 * 1024,

  /** Ascension 이미지 최대 업로드 크기: 10MB */
  ASCENSION_MAX_UPLOAD: 10 * 1024 * 1024,
} as const;

// MB 단위 (에러 메시지용)
export const FILE_SIZE_LIMITS_MB = {
  TOMBSTONE_MAX_UPLOAD: 10,
  AVATAR_MAX_UPLOAD: 5,
  ASCENSION_MAX_UPLOAD: 10,
} as const;

// ============================================
// MIME-확장자 매핑
// ============================================

export const MIME_EXTENSION_MAP: Record<string, string[]> = {
  'image/jpeg': ['jpg', 'jpeg', 'jfif'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'image/gif': ['gif'],
};

// ============================================
// Presigned URL 설정
// ============================================

export const PRESIGNED_URL_EXPIRY_SECONDS = 300; // 5분
