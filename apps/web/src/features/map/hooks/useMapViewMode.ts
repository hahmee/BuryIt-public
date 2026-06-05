'use client';

/**
 * useMapViewMode Hook
 *
 * 지도 뷰 모드 상태 관리 훅
 */

import { useState, useCallback, useMemo } from 'react';
import type { MapViewMode, MapTheme } from '../types';

// ============================================
// 훅 옵션 타입
// ============================================

export interface UseMapViewModeOptions {
  initialViewMode?: MapViewMode;
  initialTheme?: MapTheme;
}

export interface UseMapViewModeResult {
  // 뷰 모드
  viewMode: MapViewMode;
  setViewMode: (mode: MapViewMode) => void;
  isClusterMode: boolean;
  isMarkersMode: boolean;
  // 테마
  theme: MapTheme;
  setTheme: (theme: MapTheme) => void;
  // 레이어 가시성
  showClusters: boolean;
  showMarkers: boolean;
  // 토글 액션
  toggleClusterMode: () => void;
}

// ============================================
// 훅 구현
// ============================================

export function useMapViewMode({
  initialViewMode = 'cluster',
  initialTheme = 'night'
}: UseMapViewModeOptions = {}): UseMapViewModeResult {
  const [viewMode, setViewMode] = useState<MapViewMode>(initialViewMode);
  const [theme, setTheme] = useState<MapTheme>(initialTheme);

  // 뷰 모드 확인
  const isClusterMode = viewMode === 'cluster';
  const isMarkersMode = viewMode === 'markers';

  // 레이어 가시성 계산
  const layerVisibility = useMemo(
    () => ({
      showClusters: isClusterMode,
      showMarkers: isMarkersMode || isClusterMode // 클러스터 모드에서도 줌인 시 마커 표시
    }),
    [isClusterMode, isMarkersMode]
  );

  // 클러스터 모드 토글 (cluster ↔ markers)
  const toggleClusterMode = useCallback(() => {
    setViewMode((prev) => (prev === 'cluster' ? 'markers' : 'cluster'));
  }, []);

  return {
    viewMode,
    setViewMode,
    isClusterMode,
    isMarkersMode,
    theme,
    setTheme,
    showClusters: layerVisibility.showClusters,
    showMarkers: layerVisibility.showMarkers,
    toggleClusterMode
  };
}
