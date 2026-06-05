/**
 * useMapViewState Hook
 *
 * 지도 뷰포트 상태 + 인터랙션 플래그 단일 소스
 * - viewState · bounds · isUserInteracting · 자동 회전
 * - hasUserInteracted · isProgrammaticMove · skipBoundsUpdate ref (flyTo 추적)
 * - drag/zoom/move 핸들러
 * - map idle 이벤트 → bounds 업데이트
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import type { MapRef } from 'react-map-gl/mapbox';

// ============================================
// Types
// ============================================

export interface ViewState {
  latitude: number;
  longitude: number;
  zoom: number;
}

export interface Bounds {
  northEast: { lat: number; lng: number };
  southWest: { lat: number; lng: number };
}

export interface UseMapViewStateOptions {
  initialLat?: number;
  initialLng?: number;
  initialZoom?: number;
  enableAutoRotation?: boolean;
  autoRotationZoomThreshold?: number;
  // ----- 신규: idle bounds handler 용 -----
  mapRef?: React.RefObject<MapRef | null>;
  containerRef?: React.RefObject<HTMLElement | null>;
  isMapStyleLoaded?: boolean;
  // hasUserInteractedRef 초기값 (focusTombstoneId 등으로 SSR 시 이미 상호작용 간주)
  initiallyInteracted?: boolean;
  // 사용자가 직접 drag/zoom 으로 이동 종료 시 호출 (검색 칩 리셋 등 외부 책임)
  onUserMoveEnd?: () => void;
}

export interface UseMapViewStateResult {
  viewState: ViewState;
  setViewState: React.Dispatch<React.SetStateAction<ViewState>>;
  bounds: Bounds | null;
  setBounds: React.Dispatch<React.SetStateAction<Bounds | null>>;
  isUserInteracting: boolean;
  setIsUserInteracting: React.Dispatch<React.SetStateAction<boolean>>;
  // 기존 호환: ref.current 한 번 읽음 (재렌더 시점 기준)
  isAutoRotating: boolean;
  viewStateRef: React.MutableRefObject<ViewState>;
  // 신규: 외부에서 직접 조작 가능 (초기 flyTo 시 false 강제 등)
  isAutoRotatingRef: React.MutableRefObject<boolean>;
  hasUserInteractedRef: React.MutableRefObject<boolean>;
  isProgrammaticMoveRef: React.MutableRefObject<boolean>;
  skipBoundsUpdateRef: React.MutableRefObject<boolean>;
  calculateBoundsFromViewState: (
    vs: ViewState,
    containerWidth?: number,
    containerHeight?: number
  ) => Bounds;
  handleMoveStart: () => void;
  handleMoveEnd: () => void;
  handleMove: (evt: { viewState: ViewState }) => void;
  handleDragStart: () => void;
  handleDragEnd: () => void;
  handleZoomStart: () => void;
  handleZoomEnd: () => void;
}

// ============================================
// Hook
// ============================================

export function useMapViewState({
  initialLat = 20,
  initialLng = 0,
  initialZoom = 1.5,
  enableAutoRotation = true,
  autoRotationZoomThreshold = 3,
  mapRef,
  containerRef,
  isMapStyleLoaded = false,
  initiallyInteracted = false,
  onUserMoveEnd
}: UseMapViewStateOptions = {}): UseMapViewStateResult {
  // View state
  const [viewState, setViewState] = useState<ViewState>({
    latitude: initialLat,
    longitude: initialLng,
    zoom: initialZoom
  });

  // Bounds for API queries
  const [bounds, setBounds] = useState<Bounds | null>(null);

  // User interaction tracking
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const isAutoRotatingRef = useRef(initialZoom <= autoRotationZoomThreshold);
  const userInteractionTimeout = useRef<NodeJS.Timeout | null>(null);

  // 인터랙션 플래그 (flyTo 추적)
  const hasUserInteractedRef = useRef(initiallyInteracted);
  const isProgrammaticMoveRef = useRef(false);
  const skipBoundsUpdateRef = useRef(false);

  // 외부 콜백을 ref 로 감싸 핸들러 deps 안정화
  const onUserMoveEndRef = useRef(onUserMoveEnd);
  useEffect(() => {
    onUserMoveEndRef.current = onUserMoveEnd;
  }, [onUserMoveEnd]);

  // viewState ref (idle handler 등 최신 값 접근용)
  const viewStateRef = useRef(viewState);
  useEffect(() => {
    viewStateRef.current = viewState;
  }, [viewState]);

  // ============================================
  // Bounds calculation
  // ============================================
  const calculateBoundsFromViewState = useCallback(
    (
      vs: ViewState,
      containerWidth?: number,
      containerHeight?: number
    ): Bounds => {
      const aspectRatio =
        containerWidth && containerHeight
          ? containerWidth / containerHeight
          : 1.78;

      const SCALE = 2.0;
      const baseLatRange = (180 / Math.pow(2, vs.zoom)) * SCALE;
      const baseLngRange = (360 / Math.pow(2, vs.zoom)) * SCALE;

      const latRange = baseLatRange * (aspectRatio > 1 ? aspectRatio * 0.7 : 1);
      const lngRange = baseLngRange * aspectRatio;

      return {
        northEast: {
          lat: Math.min(85, vs.latitude + latRange / 2),
          lng: Math.min(180, vs.longitude + lngRange / 2)
        },
        southWest: {
          lat: Math.max(-85, vs.latitude - latRange / 2),
          lng: Math.max(-180, vs.longitude - lngRange / 2)
        }
      };
    },
    []
  );

  // ============================================
  // Globe auto-rotation
  // ============================================
  useEffect(() => {
    if (!enableAutoRotation) return;

    if (isUserInteracting || viewState.zoom > autoRotationZoomThreshold) {
      isAutoRotatingRef.current = false;
      return;
    }

    isAutoRotatingRef.current = true;

    const spinGlobe = () => {
      setViewState((prev) => ({
        ...prev,
        longitude: prev.longitude - 0.1
      }));
    };

    const intervalId = setInterval(spinGlobe, 50);
    return () => {
      clearInterval(intervalId);
      isAutoRotatingRef.current = false;
    };
  }, [
    isUserInteracting,
    viewState.zoom,
    enableAutoRotation,
    autoRotationZoomThreshold
  ]);

  // ============================================
  // Map idle → bounds 업데이트
  // - skipBoundsUpdate 면 한 번 스킵 (리스트 선택 시 리로드 방지)
  // - zoom <= threshold (지구본 뷰) 면 전역 bounds 고정
  // - 그 외 화면 비율 고려한 계산 bounds
  // ============================================
  useEffect(() => {
    if (!isMapStyleLoaded || !mapRef?.current) return;

    const map = mapRef.current.getMap();
    if (!map) return;

    const handleIdle = () => {
      if (skipBoundsUpdateRef.current) {
        skipBoundsUpdateRef.current = false;
        return;
      }

      const currentZoom = viewStateRef.current.zoom;
      if (currentZoom <= autoRotationZoomThreshold) {
        setBounds((prev) => {
          if (prev?.northEast.lat === 85 && prev?.southWest.lat === -85) {
            return prev;
          }
          return {
            northEast: { lat: 85, lng: 180 },
            southWest: { lat: -85, lng: -180 }
          };
        });
        return;
      }

      const container = containerRef?.current;
      const containerWidth = container?.clientWidth || window.innerWidth;
      const containerHeight = container?.clientHeight || window.innerHeight;

      const calcBounds = calculateBoundsFromViewState(
        viewStateRef.current,
        containerWidth,
        containerHeight
      );
      setBounds(calcBounds);
    };

    handleIdle();

    map.on('idle', handleIdle);
    return () => {
      map.off('idle', handleIdle);
    };
  }, [
    isMapStyleLoaded,
    mapRef,
    containerRef,
    calculateBoundsFromViewState,
    autoRotationZoomThreshold
  ]);

  // ============================================
  // Event handlers
  // ============================================
  const handleMoveStart = useCallback(() => {
    if (isAutoRotatingRef.current) return;
    setIsUserInteracting(true);
    hasUserInteractedRef.current = true;
    if (userInteractionTimeout.current) {
      clearTimeout(userInteractionTimeout.current);
    }
  }, []);

  const handleMoveEnd = useCallback(() => {
    userInteractionTimeout.current = setTimeout(() => {
      setIsUserInteracting(false);
    }, 3000);
  }, []);

  const handleMove = useCallback((evt: { viewState: ViewState }) => {
    if (isAutoRotatingRef.current) return;
    setViewState(evt.viewState);
  }, []);

  // drag/zoom start: 자동 회전 강제 종료 + 인터랙션 플래그
  const handleDragStart = useCallback(() => {
    isAutoRotatingRef.current = false;
    setIsUserInteracting(true);
    hasUserInteractedRef.current = true;
    if (userInteractionTimeout.current) {
      clearTimeout(userInteractionTimeout.current);
    }
  }, []);

  const handleZoomStart = useCallback(() => {
    isAutoRotatingRef.current = false;
    setIsUserInteracting(true);
    hasUserInteractedRef.current = true;
    if (userInteractionTimeout.current) {
      clearTimeout(userInteractionTimeout.current);
    }
  }, []);

  // drag/zoom end: 프로그래밍 이동 중이면 무시, 아니면 외부 콜백
  const handleDragEnd = useCallback(() => {
    if (isProgrammaticMoveRef.current) return;
    onUserMoveEndRef.current?.();
  }, []);

  const handleZoomEnd = useCallback(() => {
    if (isProgrammaticMoveRef.current) return;
    onUserMoveEndRef.current?.();
  }, []);

  return {
    viewState,
    setViewState,
    bounds,
    setBounds,
    isUserInteracting,
    setIsUserInteracting,
    isAutoRotating: isAutoRotatingRef.current,
    viewStateRef,
    isAutoRotatingRef,
    hasUserInteractedRef,
    isProgrammaticMoveRef,
    skipBoundsUpdateRef,
    calculateBoundsFromViewState,
    handleMoveStart,
    handleMoveEnd,
    handleMove,
    handleDragStart,
    handleDragEnd,
    handleZoomStart,
    handleZoomEnd
  };
}
