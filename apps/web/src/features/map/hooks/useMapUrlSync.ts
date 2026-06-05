'use client';

/**
 * useMapUrlSync Hook
 *
 * 지도 상태와 URL 파라미터 동기화
 * - 지도 이동 시 URL 업데이트 (shallow routing)
 * - 뒤로가기/앞으로가기 지원
 * - 공유 가능한 URL 생성
 */

import { useCallback, useEffect, useRef, useMemo } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

// ============================================
// 타입 정의
// ============================================

export interface MapUrlState {
  lat: number;
  lng: number;
  zoom: number;
  hashtag?: string | null;
  category?: string | null;
  id?: string | null;
}

export interface UseMapUrlSyncOptions {
  /** 디바운스 시간 (ms) - 기본 500ms */
  debounceMs?: number;
  /** URL 업데이트 활성화 여부 */
  enabled?: boolean;
}

export interface UseMapUrlSyncResult {
  /** URL 파라미터 업데이트 */
  updateUrl: (state: Partial<MapUrlState>) => void;
  /** 현재 URL 상태 */
  urlState: MapUrlState;
  /** 공유용 전체 URL 생성 */
  getShareUrl: (state?: Partial<MapUrlState>) => string;
}

// ============================================
// 기본값
// ============================================

const DEFAULT_STATE: MapUrlState = {
  lat: 37,
  lng: 127,
  zoom: 1.5,
  hashtag: null,
  category: null,
  id: null
};

// ============================================
// 훅 구현
// ============================================

export function useMapUrlSync({
  debounceMs = 500,
  enabled = true
}: UseMapUrlSyncOptions = {}): UseMapUrlSyncResult {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname(); // 현재 경로 (예: /map, /map-v1)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<string>('');

  // URL에서 현재 상태 읽기
  const urlState: MapUrlState = useMemo(
    () => ({
      lat: searchParams.get('lat')
        ? parseFloat(searchParams.get('lat')!)
        : DEFAULT_STATE.lat,
      lng: searchParams.get('lng')
        ? parseFloat(searchParams.get('lng')!)
        : DEFAULT_STATE.lng,
      zoom: searchParams.get('zoom')
        ? parseFloat(searchParams.get('zoom')!)
        : DEFAULT_STATE.zoom,
      hashtag: searchParams.get('hashtag') || null,
      category: searchParams.get('category') || null,
      id: searchParams.get('id') || null
    }),
    [searchParams]
  );

  // URL 업데이트 함수
  const updateUrl = useCallback(
    (state: Partial<MapUrlState>) => {
      if (!enabled) return;

      // 이전 타이머 취소
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        const newParams = new URLSearchParams();

        // 위치 파라미터 (소수점 4자리로 제한)
        const lat = state.lat ?? urlState.lat;
        const lng = state.lng ?? urlState.lng;
        const zoom = state.zoom ?? urlState.zoom;

        // 기본값과 다를 때만 URL에 포함
        if (lat !== DEFAULT_STATE.lat) {
          newParams.set('lat', lat.toFixed(4));
        }
        if (lng !== DEFAULT_STATE.lng) {
          newParams.set('lng', lng.toFixed(4));
        }
        if (zoom !== DEFAULT_STATE.zoom) {
          newParams.set('zoom', zoom.toFixed(1));
        }

        // 필터 파라미터
        const hashtag =
          state.hashtag !== undefined ? state.hashtag : urlState.hashtag;
        const category =
          state.category !== undefined ? state.category : urlState.category;
        const id = state.id !== undefined ? state.id : urlState.id;

        if (hashtag) {
          newParams.set('hashtag', hashtag);
        }
        if (category) {
          newParams.set('category', category);
        }
        if (id) {
          newParams.set('id', id);
        }

        const queryString = newParams.toString();
        const newUrl = queryString ? `${pathname}?${queryString}` : pathname;

        // 중복 업데이트 방지
        if (newUrl === lastUpdateRef.current) {
          return;
        }
        lastUpdateRef.current = newUrl;

        // Shallow routing (페이지 새로고침 없이 URL 변경)
        router.replace(newUrl, { scroll: false });
      }, debounceMs);
    },
    [enabled, urlState, router, debounceMs, pathname]
  );

  // 공유용 URL 생성
  const getShareUrl = useCallback(
    (state?: Partial<MapUrlState>) => {
      const params = new URLSearchParams();

      const lat = state?.lat ?? urlState.lat;
      const lng = state?.lng ?? urlState.lng;
      const zoom = state?.zoom ?? urlState.zoom;

      params.set('lat', lat.toFixed(4));
      params.set('lng', lng.toFixed(4));
      params.set('zoom', zoom.toFixed(1));

      const hashtag = state?.hashtag ?? urlState.hashtag;
      const category = state?.category ?? urlState.category;
      const id = state?.id ?? urlState.id;

      if (hashtag) params.set('hashtag', hashtag);
      if (category) params.set('category', category);
      if (id) params.set('id', id);

      if (typeof window !== 'undefined') {
        return `${window.location.origin}${pathname}?${params.toString()}`;
      }
      return `${pathname}?${params.toString()}`;
    },
    [urlState, pathname]
  );

  // 클린업
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    updateUrl,
    urlState,
    getShareUrl
  };
}
