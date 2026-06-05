import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useMapViewState } from './useMapViewState';

describe('useMapViewState', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('초기 lat/lng/zoom 옵션이 viewState 초기값에 반영된다', () => {
    const { result } = renderHook(() =>
      useMapViewState({ initialLat: 37.5, initialLng: 127, initialZoom: 5 })
    );
    expect(result.current.viewState.latitude).toBe(37.5);
    expect(result.current.viewState.longitude).toBe(127);
    expect(result.current.viewState.zoom).toBe(5);
  });

  it('setViewState 호출 시 viewState 가 부분 갱신된다', () => {
    const { result } = renderHook(() =>
      useMapViewState({ initialLat: 37.5, initialLng: 127, initialZoom: 5 })
    );
    act(() => {
      result.current.setViewState((prev) => ({ ...prev, zoom: 10 }));
    });
    expect(result.current.viewState.zoom).toBe(10);
    expect(result.current.viewState.latitude).toBe(37.5);
    expect(result.current.viewState.longitude).toBe(127);
  });

  it('setViewState 호출 시 viewStateRef.current 가 동기 갱신된다 (다음 프레임 대기 X)', () => {
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false })
    );
    act(() => {
      result.current.setViewState({ latitude: 50, longitude: 100, zoom: 8 });
    });
    expect(result.current.viewStateRef.current.latitude).toBe(50);
    expect(result.current.viewStateRef.current.longitude).toBe(100);
    expect(result.current.viewStateRef.current.zoom).toBe(8);
  });

  it('setIsUserInteracting(true) 후 일정 시간 뒤 자동으로 false 로 복귀한다', () => {
    // initialZoom=5 > threshold=3 이므로 isAutoRotatingRef=false → handleMoveStart 가드 통과
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false, initialZoom: 5 })
    );

    act(() => {
      result.current.handleMoveStart();
    });
    expect(result.current.isUserInteracting).toBe(true);

    act(() => {
      result.current.handleMoveEnd();
    });
    expect(result.current.isUserInteracting).toBe(true);

    act(() => {
      vi.advanceTimersByTime(2999);
    });
    expect(result.current.isUserInteracting).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.isUserInteracting).toBe(false);
  });

  it('enableAutoRotation 이 true 이고 zoom < threshold 이면 isAutoRotating 이 true 가 된다', () => {
    const { result } = renderHook(() =>
      useMapViewState({
        enableAutoRotation: true,
        initialZoom: 1.5,
        autoRotationZoomThreshold: 3
      })
    );
    // ref 초기값: 1.5 <= 3 = true
    expect(result.current.isAutoRotating).toBe(true);
    // interval 이 발화한 뒤 재렌더 시에도 true 유지
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(result.current.isAutoRotating).toBe(true);
  });

  it('zoom >= threshold 면 자동 회전이 멈춘다', () => {
    const { result } = renderHook(() =>
      useMapViewState({
        enableAutoRotation: true,
        initialZoom: 1.5,
        autoRotationZoomThreshold: 3
      })
    );

    // 회전 중임을 확인 (longitude 변화)
    const lngInitial = result.current.viewState.longitude;
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(result.current.viewState.longitude).not.toBe(lngInitial);

    // zoom 을 threshold 이상으로 변경
    act(() => {
      result.current.setViewState((prev) => ({ ...prev, zoom: 4 }));
    });
    const lngAfterZoom = result.current.viewState.longitude;

    // interval 이 정리되었으므로 longitude 불변
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.viewState.longitude).toBe(lngAfterZoom);
  });

  it('사용자 인터랙션 중에는 자동 회전이 일시 정지된다', () => {
    const { result } = renderHook(() =>
      useMapViewState({
        enableAutoRotation: true,
        initialZoom: 1.5,
        autoRotationZoomThreshold: 3
      })
    );

    // 회전 중임을 확인
    act(() => {
      vi.advanceTimersByTime(50);
    });
    const lngDuringRotation = result.current.viewState.longitude;
    expect(lngDuringRotation).not.toBe(0);

    // handleMoveStart 는 isAutoRotatingRef=true 일 때 가드되므로 setIsUserInteracting 직접 호출
    act(() => {
      result.current.setIsUserInteracting(true);
    });
    const lngAtInteractionStart = result.current.viewState.longitude;

    // 회전 일시 정지 → longitude 불변
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.viewState.longitude).toBe(lngAtInteractionStart);
  });
});

describe('calculateBoundsFromViewState helper', () => {
  it('정상적인 viewState 에서 north > south, east > west 인 bounds 를 반환한다', () => {
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false })
    );
    const vs = { latitude: 37.5, longitude: 127, zoom: 5 };
    const bounds = result.current.calculateBoundsFromViewState(vs);
    expect(bounds.northEast.lat).toBeGreaterThan(bounds.southWest.lat);
    expect(bounds.northEast.lng).toBeGreaterThan(bounds.southWest.lng);
  });

  it('컨테이너 크기를 받으면 그에 맞춘 bounds 를 반환한다', () => {
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false })
    );
    const vs = { latitude: 0, longitude: 0, zoom: 5 };
    const boundsDefault = result.current.calculateBoundsFromViewState(vs);
    // aspectRatio=4 (2000/500) > 기본값 1.78 → 더 넓은 범위
    const boundsWide = result.current.calculateBoundsFromViewState(
      vs,
      2000,
      500
    );

    const lngRangeDefault =
      boundsDefault.northEast.lng - boundsDefault.southWest.lng;
    const lngRangeWide = boundsWide.northEast.lng - boundsWide.southWest.lng;
    expect(lngRangeWide).toBeGreaterThan(lngRangeDefault);
  });
});

// ============================================
// 신규 책임: 인터랙션 플래그 + drag/zoom 핸들러
// ============================================

describe('useMapViewState — interaction flags', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('initiallyInteracted=true 면 hasUserInteractedRef 가 true 로 시작한다', () => {
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false, initiallyInteracted: true })
    );
    expect(result.current.hasUserInteractedRef.current).toBe(true);
  });

  it('initiallyInteracted 기본값은 false 다', () => {
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false })
    );
    expect(result.current.hasUserInteractedRef.current).toBe(false);
  });

  it('handleMoveStart 는 hasUserInteractedRef 를 true 로 만든다', () => {
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false, initialZoom: 5 })
    );
    act(() => {
      result.current.handleMoveStart();
    });
    expect(result.current.hasUserInteractedRef.current).toBe(true);
  });

  it('handleDragStart 는 isAutoRotatingRef=false · isUserInteracting=true · hasUserInteractedRef=true 로 만든다', () => {
    const { result } = renderHook(() =>
      useMapViewState({
        enableAutoRotation: true,
        initialZoom: 1.5,
        autoRotationZoomThreshold: 3
      })
    );
    // 초기: 회전 중
    expect(result.current.isAutoRotatingRef.current).toBe(true);

    act(() => {
      result.current.handleDragStart();
    });

    expect(result.current.isAutoRotatingRef.current).toBe(false);
    expect(result.current.isUserInteracting).toBe(true);
    expect(result.current.hasUserInteractedRef.current).toBe(true);
  });

  it('handleZoomStart 는 isAutoRotatingRef=false · isUserInteracting=true · hasUserInteractedRef=true 로 만든다', () => {
    const { result } = renderHook(() =>
      useMapViewState({
        enableAutoRotation: true,
        initialZoom: 1.5,
        autoRotationZoomThreshold: 3
      })
    );
    expect(result.current.isAutoRotatingRef.current).toBe(true);

    act(() => {
      result.current.handleZoomStart();
    });

    expect(result.current.isAutoRotatingRef.current).toBe(false);
    expect(result.current.isUserInteracting).toBe(true);
    expect(result.current.hasUserInteractedRef.current).toBe(true);
  });

  it('handleDragEnd 는 isProgrammaticMoveRef=true 면 onUserMoveEnd 를 호출하지 않는다', () => {
    const onUserMoveEnd = vi.fn();
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false, onUserMoveEnd })
    );
    act(() => {
      result.current.isProgrammaticMoveRef.current = true;
      result.current.handleDragEnd();
    });
    expect(onUserMoveEnd).not.toHaveBeenCalled();
  });

  it('handleDragEnd 는 사용자 드래그 종료 시 onUserMoveEnd 를 호출한다', () => {
    const onUserMoveEnd = vi.fn();
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false, onUserMoveEnd })
    );
    act(() => {
      result.current.handleDragEnd();
    });
    expect(onUserMoveEnd).toHaveBeenCalledOnce();
  });

  it('handleZoomEnd 도 isProgrammaticMoveRef 가드 후 onUserMoveEnd 를 호출한다', () => {
    const onUserMoveEnd = vi.fn();
    const { result } = renderHook(() =>
      useMapViewState({ enableAutoRotation: false, onUserMoveEnd })
    );
    act(() => {
      result.current.isProgrammaticMoveRef.current = true;
      result.current.handleZoomEnd();
    });
    expect(onUserMoveEnd).not.toHaveBeenCalled();

    act(() => {
      result.current.isProgrammaticMoveRef.current = false;
      result.current.handleZoomEnd();
    });
    expect(onUserMoveEnd).toHaveBeenCalledOnce();
  });
});

// ============================================
// idle 이벤트 → bounds 업데이트
// ============================================

type MapEventListener = () => void;

function createMapMock() {
  const listeners = new Map<string, MapEventListener[]>();
  const map = {
    on: (event: string, fn: MapEventListener) => {
      if (!listeners.has(event)) listeners.set(event, []);
      listeners.get(event)!.push(fn);
    },
    off: (event: string, fn: MapEventListener) => {
      const arr = listeners.get(event);
      if (!arr) return;
      const idx = arr.indexOf(fn);
      if (idx >= 0) arr.splice(idx, 1);
    }
  };
  const trigger = (event: string) => {
    listeners.get(event)?.forEach((fn) => fn());
  };
  return {
    map,
    trigger,
    mapRef: {
      current: { getMap: () => map } as unknown as never
    } as React.RefObject<never>,
    listenerCount: (event: string) => listeners.get(event)?.length ?? 0
  };
}

describe('useMapViewState — idle bounds', () => {
  it('isMapStyleLoaded=false 면 idle 리스너를 등록하지 않는다', () => {
    const { map, listenerCount } = createMapMock();
    renderHook(() =>
      useMapViewState({
        enableAutoRotation: false,
        mapRef: { current: { getMap: () => map } } as never,
        isMapStyleLoaded: false
      })
    );
    expect(listenerCount('idle')).toBe(0);
  });

  it('isMapStyleLoaded=true 면 idle 리스너 등록 + 초기 한 번 실행으로 전역 bounds 셋팅 (zoom <= threshold)', () => {
    const { mapRef, listenerCount } = createMapMock();
    const { result } = renderHook(() =>
      useMapViewState({
        enableAutoRotation: false,
        initialZoom: 1.5,
        autoRotationZoomThreshold: 3,
        mapRef,
        isMapStyleLoaded: true
      })
    );
    expect(listenerCount('idle')).toBe(1);
    expect(result.current.bounds).toEqual({
      northEast: { lat: 85, lng: 180 },
      southWest: { lat: -85, lng: -180 }
    });
  });

  it('zoom > threshold 면 idle 시 화면 비율 기반 bounds 를 계산해 설정한다', () => {
    const { mapRef, trigger } = createMapMock();
    const containerRef = {
      current: { clientWidth: 1600, clientHeight: 900 }
    } as React.RefObject<HTMLElement>;
    const { result } = renderHook(() =>
      useMapViewState({
        enableAutoRotation: false,
        initialLat: 37.5,
        initialLng: 127,
        initialZoom: 8,
        autoRotationZoomThreshold: 3,
        mapRef,
        containerRef,
        isMapStyleLoaded: true
      })
    );
    // 초기 idle 1 회 실행 후 계산 bounds 가 setting 됐는지
    expect(result.current.bounds).not.toBeNull();
    expect(result.current.bounds?.northEast.lat).toBeGreaterThan(
      result.current.bounds?.southWest.lat ?? 0
    );

    // idle 재발화 시 동일 정책으로 갱신
    act(() => {
      trigger('idle');
    });
    expect(result.current.bounds).not.toBeNull();
  });

  it('skipBoundsUpdateRef=true 면 idle 한 번 스킵 후 자동으로 false 로 돌아간다', () => {
    const { mapRef, trigger } = createMapMock();
    const { result } = renderHook(() =>
      useMapViewState({
        enableAutoRotation: false,
        initialZoom: 1.5,
        autoRotationZoomThreshold: 3,
        mapRef,
        isMapStyleLoaded: true
      })
    );
    // 초기 idle 로 전역 bounds 셋팅됨
    expect(result.current.bounds).not.toBeNull();
    const prevBounds = result.current.bounds;

    // skip=true 후 idle 재발화 → bounds 변경 X, skip 도 false 로 복귀
    act(() => {
      result.current.skipBoundsUpdateRef.current = true;
      trigger('idle');
    });
    expect(result.current.bounds).toBe(prevBounds);
    expect(result.current.skipBoundsUpdateRef.current).toBe(false);
  });
});
