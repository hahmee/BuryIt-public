'use client';

/**
 * useImageUpload - Presigned URL 기반 이미지 업로드 훅
 *
 * 흐름: 검증 → 압축 → presigned URL 요청 → R2에 직접 PUT
 * 서버 대역폭을 경유하지 않고 클라이언트가 Cloudflare R2에 직접 업로드
 */

import { useState, useCallback } from 'react';
import { useMutation, gql } from '@urql/next';
import { COMPRESSION_OPTIONS, validateImageFile } from '@/constants/upload';

// 아바타 업로드용 presigned URL 발급 mutation
const GET_AVATAR_UPLOAD_URL = gql`
  mutation GetAvatarUploadUrl(
    $contentType: String!
    $fileExtension: String!
    $fileSize: Int
  ) {
    getAvatarUploadUrl(
      contentType: $contentType
      fileExtension: $fileExtension
      fileSize: $fileSize
    ) {
      uploadUrl
      publicUrl
      key
    }
  }
`;

// 묘비 이미지 업로드용 presigned URL 발급 mutation
const GET_TOMBSTONE_UPLOAD_URL = gql`
  mutation GetTombstoneUploadUrl(
    $contentType: String!
    $fileExtension: String!
    $fileSize: Int
  ) {
    getTombstoneUploadUrl(
      contentType: $contentType
      fileExtension: $fileExtension
      fileSize: $fileSize
    ) {
      uploadUrl
      publicUrl
      key
    }
  }
`;

interface UseImageUploadOptions {
  type: 'avatar' | 'tombstone';
  onSuccess?: (publicUrl: string) => void;
  onError?: (error: Error) => void;
}

interface UseImageUploadReturn {
  upload: (file: File) => Promise<string | null>;
  isUploading: boolean;
  progress: number;
  error: Error | null;
}

export function useImageUpload({
  type,
  onSuccess,
  onError
}: UseImageUploadOptions): UseImageUploadReturn {
  // 업로드 진행 상태 (버튼 비활성화, 프로그레스 바용)
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  // 타입별 presigned URL 발급 mutation 준비
  const [, getAvatarUrl] = useMutation(GET_AVATAR_UPLOAD_URL);
  const [, getTombstoneUrl] = useMutation(GET_TOMBSTONE_UPLOAD_URL);

  const upload = useCallback(
    async (file: File): Promise<string | null> => {
      setIsUploading(true);
      setProgress(0);
      setError(null);

      try {
        // 0. 파일 검증 — MIME 타입, 확장자, 크기 (UX용 1차 방어, 백엔드에서 재검증)
        const validation = validateImageFile(file, type);
        if (!validation.valid) {
          throw new Error(validation.error);
        }

        // 1. 이미지 압축 — 10MB → 2MB 수준
        //    dynamic import로 업로드 페이지에서만 번들 로드 (초기 번들 경량화)
        //    useWebWorker: true로 메인 스레드 블록 방지
        const compressionOptions = COMPRESSION_OPTIONS[type];
        const { default: imageCompression } = await import(
          'browser-image-compression'
        );
        const compressedFile = await imageCompression(file, compressionOptions);
        setProgress(20);

        // 2. 압축 후 파일 메타 추출 (서명 요청 시 필요)
        const contentType = compressedFile.type;
        const fileExtension = file.name.split('.').pop() || 'jpg';
        const fileSize = compressedFile.size;

        // 3. presigned URL 요청 — 백엔드가 MIME/확장자/크기 재검증 후
        //    5분 유효한 R2 PUT URL + public URL 반환
        const getMutation = type === 'avatar' ? getAvatarUrl : getTombstoneUrl;
        const result = await getMutation({
          contentType,
          fileExtension,
          fileSize
        });

        if (result.error) {
          throw new Error(result.error.message);
        }

        const data =
          type === 'avatar'
            ? result.data?.getAvatarUploadUrl
            : result.data?.getTombstoneUploadUrl;

        if (!data?.uploadUrl) {
          throw new Error('Failed to get upload URL');
        }

        setProgress(50);

        // 4. R2에 직접 PUT — 서버 경유 없음, 서명 URL로 바로 업로드
        //    contentType 헤더는 서명 시 고정된 값과 일치해야 R2가 수락
        const uploadResponse = await fetch(data.uploadUrl, {
          method: 'PUT',
          body: compressedFile,
          headers: {
            'Content-Type': contentType
          }
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload file');
        }

        // 5. 업로드 성공 → publicUrl 반환 (이후 createTombstone mutation 등에 사용)
        setProgress(100);
        onSuccess?.(data.publicUrl);
        return data.publicUrl;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Upload failed');
        setError(error);
        onError?.(error);
        return null;
      } finally {
        setIsUploading(false);
      }
    },
    [type, getAvatarUrl, getTombstoneUrl, onSuccess, onError]
  );

  return { upload, isUploading, progress, error };
}
