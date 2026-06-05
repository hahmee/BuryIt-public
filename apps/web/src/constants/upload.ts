/**
 * Image Upload Constants
 *
 * 프론트엔드/백엔드 공통 이미지 업로드 제한 설정
 */

// ============================================
// 허용 파일 타입
// ============================================

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = [
  'jpg',
  'jpeg',
  'jfif',
  'png',
  'webp',
  'gif'
] as const;

export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];
export type AllowedImageExtension = (typeof ALLOWED_IMAGE_EXTENSIONS)[number];

// ============================================
// 파일 크기 제한 (bytes)
// ============================================

export const FILE_SIZE_LIMITS = {
  /** Tombstone 이미지 최대 업로드 크기: 10MB */
  TOMBSTONE_MAX_UPLOAD: 10 * 1024 * 1024,
  /** Tombstone 이미지 압축 후 크기: 2MB */
  TOMBSTONE_COMPRESSED: 2 * 1024 * 1024,

  /** Avatar 이미지 최대 업로드 크기: 5MB */
  AVATAR_MAX_UPLOAD: 5 * 1024 * 1024,
  /** Avatar 이미지 압축 후 크기: 500KB */
  AVATAR_COMPRESSED: 0.5 * 1024 * 1024,

  /** Ascension 이미지 최대 업로드 크기: 10MB */
  ASCENSION_MAX_UPLOAD: 10 * 1024 * 1024,
  /** Ascension 이미지 압축 후 크기: 2MB */
  ASCENSION_COMPRESSED: 2 * 1024 * 1024
} as const;

// MB 단위로 변환된 값 (UI 표시용)
export const FILE_SIZE_LIMITS_MB = {
  TOMBSTONE_MAX_UPLOAD: 10,
  TOMBSTONE_COMPRESSED: 2,
  AVATAR_MAX_UPLOAD: 5,
  AVATAR_COMPRESSED: 0.5,
  ASCENSION_MAX_UPLOAD: 10,
  ASCENSION_COMPRESSED: 2
} as const;

// ============================================
// 이미지 해상도 제한
// ============================================

export const IMAGE_DIMENSIONS = {
  /** Tombstone 이미지 최대 해상도 */
  TOMBSTONE_MAX_WIDTH: 1920,
  TOMBSTONE_MAX_HEIGHT: 1920,

  /** Avatar 이미지 최대 해상도 */
  AVATAR_MAX_WIDTH: 512,
  AVATAR_MAX_HEIGHT: 512,

  /** Ascension 이미지 최대 해상도 */
  ASCENSION_MAX_WIDTH: 1920,
  ASCENSION_MAX_HEIGHT: 1920
} as const;

// ============================================
// 압축 설정
// ============================================

export const COMPRESSION_OPTIONS = {
  tombstone: {
    maxSizeMB: FILE_SIZE_LIMITS_MB.TOMBSTONE_COMPRESSED,
    maxWidthOrHeight: IMAGE_DIMENSIONS.TOMBSTONE_MAX_WIDTH,
    initialQuality: 0.85,
    useWebWorker: true
  },
  avatar: {
    maxSizeMB: FILE_SIZE_LIMITS_MB.AVATAR_COMPRESSED,
    maxWidthOrHeight: IMAGE_DIMENSIONS.AVATAR_MAX_WIDTH,
    initialQuality: 0.85,
    useWebWorker: true
  },
  ascension: {
    maxSizeMB: FILE_SIZE_LIMITS_MB.ASCENSION_COMPRESSED,
    maxWidthOrHeight: IMAGE_DIMENSIONS.ASCENSION_MAX_WIDTH,
    initialQuality: 0.85,
    useWebWorker: true
  }
} as const;

// ============================================
// 검증 유틸리티 함수
// ============================================

/**
 * 파일 타입(MIME) 검증
 */
export function isAllowedImageType(mimeType: string): boolean {
  return ALLOWED_IMAGE_TYPES.includes(mimeType as AllowedImageType);
}

/**
 * 파일 확장자 검증
 */
export function isAllowedImageExtension(extension: string): boolean {
  const normalized = extension.toLowerCase().replace(/^\./, '');
  return ALLOWED_IMAGE_EXTENSIONS.includes(normalized as AllowedImageExtension);
}

/**
 * 파일 크기 검증
 */
export function isFileSizeAllowed(
  fileSize: number,
  type: 'tombstone' | 'avatar' | 'ascension'
): boolean {
  const limits: Record<string, number> = {
    tombstone: FILE_SIZE_LIMITS.TOMBSTONE_MAX_UPLOAD,
    avatar: FILE_SIZE_LIMITS.AVATAR_MAX_UPLOAD,
    ascension: FILE_SIZE_LIMITS.ASCENSION_MAX_UPLOAD
  };
  return fileSize <= limits[type];
}

/**
 * 파일 전체 검증 (타입 + 확장자 + 크기)
 */
export function validateImageFile(
  file: File,
  type: 'tombstone' | 'avatar' | 'ascension'
): { valid: boolean; error?: string } {
  // 1. MIME 타입 검증
  if (!isAllowedImageType(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type. Allowed: ${ALLOWED_IMAGE_EXTENSIONS.join(', ')}`
    };
  }

  // 2. 확장자 검증
  const extension = file.name.split('.').pop() || '';
  if (!isAllowedImageExtension(extension)) {
    return {
      valid: false,
      error: `Invalid file extension. Allowed: ${ALLOWED_IMAGE_EXTENSIONS.join(', ')}`
    };
  }

  // 3. 파일 크기 검증
  if (!isFileSizeAllowed(file.size, type)) {
    const maxMB =
      FILE_SIZE_LIMITS_MB[
        `${type.toUpperCase()}_MAX_UPLOAD` as keyof typeof FILE_SIZE_LIMITS_MB
      ];
    return {
      valid: false,
      error: `File size exceeds ${maxMB}MB limit`
    };
  }

  return { valid: true };
}

/**
 * 파일 크기를 사람이 읽을 수 있는 형식으로 변환
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
