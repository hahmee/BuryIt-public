import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/mapbox';
import type { Tombstone } from '@/gql/graphql';
import type { MarkerData } from './useMarkersInViewport';

const markersMock = vi.hoisted(() => ({ value: [] as MarkerData[] }));

vi.mock('./useMarkersInViewport', () => ({
  useMarkersInViewport: () => ({
    markers: markersMock.value,
    fetching: false,
    error: undefined,
    refetch: vi.fn()
  })
}));

import { useMapMarkerSelection } from './useMapMarkerSelection';

const baseMarker: MarkerData = {
  id: 'm1',
  title: 'marker-title',
  story: 'marker-story',
  anonymousName: 'Anon',
  lat: 1,
  lng: 2,
  locationName: 'place',
  respectCount: 10,
  category: undefined,
  isAscended: false,
  burialStyle: undefined,
  hashtags: ['#foo'],
  createdAt: '2026-01-01T00:00:00Z',
  priority: 1
};

const baseTombstone = {
  id: 't1',
  title: 'tomb-title',
  location: { name: 'tomb-place', lat: 10, lng: 20 }
} as unknown as Tombstone;

interface HarnessOptions {
  apiTombstones?: Tombstone[];
  initialSelectedId?: string | null;
  onSelectSideEffect?: (id: string | null) => void;
  mapRefValue?: MapRef | null;
  markers?: MarkerData[];
}

function setup(overrides: HarnessOptions = {}) {
  markersMock.value = overrides.markers ?? [];

  const mapRef = {
    current: overrides.mapRefValue ?? null
  } as RefObject<MapRef | null>;
  const isProgrammaticMove = { current: false } as RefObject<boolean>;
  const skipBoundsUpdate = { current: false } as RefObject<boolean>;
  const hasUserInteracted = { current: false } as RefObject<boolean>;

  const { result } = renderHook(() =>
    useMapMarkerSelection({
      bounds: null,
      hashtag: null,
      initialMarkers: [],
      apiTombstones: overrides.apiTombstones ?? [],
      mapRef,
      isProgrammaticMove,
      skipBoundsUpdate,
      hasUserInteracted,
      initialSelectedId: overrides.initialSelectedId ?? null,
      onSelectSideEffect: overrides.onSelectSideEffect
    })
  );

  return {
    result,
    mapRef,
    isProgrammaticMove,
    skipBoundsUpdate,
    hasUserInteracted
  };
}

describe('useMapMarkerSelection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    markersMock.value = [];
  });

  describe('초기 상태', () => {
    it('initialSelectedId 로 selectedId 를 초기화한다', () => {
      const { result } = setup({ initialSelectedId: 'init-id' });
      expect(result.current.selectedId).toBe('init-id');
      expect(result.current.hoveredId).toBeNull();
    });
  });

  describe('selectTombstone / hoverTombstone', () => {
    it('selectTombstone 호출 시 selectedId 가 갱신된다', () => {
      const { result } = setup();
      act(() => result.current.selectTombstone('x1'));
      expect(result.current.selectedId).toBe('x1');
    });

    it('hoverTombstone 호출 시 hoveredId 가 갱신된다', () => {
      const { result } = setup();
      act(() => result.current.hoverTombstone('h1'));
      expect(result.current.hoveredId).toBe('h1');
    });
  });

  describe('selectedTombstone derive', () => {
    it('selectedId 가 apiTombstones 에 있으면 그 객체를 반환한다', () => {
      const { result } = setup({
        apiTombstones: [baseTombstone],
        initialSelectedId: 't1'
      });
      expect(result.current.selectedTombstone).toBe(baseTombstone);
    });

    it('apiTombstones 에 없고 markers 에 있으면 Tombstone 형태로 변환해 반환한다', () => {
      const { result } = setup({
        markers: [baseMarker],
        initialSelectedId: 'm1'
      });
      expect(result.current.selectedTombstone?.id).toBe('m1');
      expect(result.current.selectedTombstone?.title).toBe('marker-title');
      expect(result.current.selectedTombstone?.location?.lat).toBe(1);
      expect(result.current.selectedTombstone?.location?.lng).toBe(2);
    });

    it('selectedId 가 null 이면 undefined 를 반환한다', () => {
      const { result } = setup();
      expect(result.current.selectedTombstone).toBeUndefined();
    });
  });

  describe('handleTombstoneSelect', () => {
    it('id 가 truthy 면 hasUserInteracted 를 true 로 설정한다', () => {
      const { result, hasUserInteracted } = setup();
      act(() => result.current.handleTombstoneSelect('x1'));
      expect(hasUserInteracted.current).toBe(true);
      expect(result.current.selectedId).toBe('x1');
    });

    it('onSelectSideEffect 를 호출 id 인자로 호출한다', () => {
      const onSelectSideEffect = vi.fn();
      const { result } = setup({ onSelectSideEffect });

      act(() => result.current.handleTombstoneSelect('x1'));
      expect(onSelectSideEffect).toHaveBeenCalledWith('x1');

      act(() => result.current.handleTombstoneSelect(null));
      expect(onSelectSideEffect).toHaveBeenCalledWith(null);
    });

    it('flyTo=true + apiTombstones 매치 + mapRef 가 있으면 flyTo 와 ref 플래그를 설정한다', () => {
      const flyTo = vi.fn();
      const mapRefValue = { flyTo } as unknown as MapRef;
      const { result, isProgrammaticMove, skipBoundsUpdate } = setup({
        apiTombstones: [baseTombstone],
        mapRefValue
      });

      act(() => result.current.handleTombstoneSelect('t1', true));

      expect(flyTo).toHaveBeenCalledWith({
        center: [20, 10],
        zoom: 15,
        duration: 1000
      });
      expect(isProgrammaticMove.current).toBe(true);
      expect(skipBoundsUpdate.current).toBe(true);
    });

    it('flyTo=true 라도 mapRef 가 null 이면 flyTo 를 호출하지 않는다', () => {
      const flyTo = vi.fn();
      const { result, isProgrammaticMove } = setup({
        apiTombstones: [baseTombstone],
        mapRefValue: null
      });

      act(() => result.current.handleTombstoneSelect('t1', true));

      expect(flyTo).not.toHaveBeenCalled();
      expect(isProgrammaticMove.current).toBe(false);
    });
  });

  describe('handleTombstoneHover', () => {
    it('hoveredId 를 갱신한다', () => {
      const { result } = setup();
      act(() => result.current.handleTombstoneHover('h2'));
      expect(result.current.hoveredId).toBe('h2');
    });
  });
});
