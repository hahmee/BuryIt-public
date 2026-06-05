import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/mapbox';
import type { SelectedLandmark } from '@/features/map/components';
import type { MarkerData } from './useMarkersInViewport';
import { useMobileMapSelection } from './useMobileMapSelection';

const makeMarker = (id: string, lng: number, lat: number): MarkerData => ({
  id,
  title: id,
  story: '',
  anonymousName: 'A',
  lat,
  lng,
  locationName: '',
  respectCount: 0,
  category: undefined,
  isAscended: false,
  burialStyle: undefined,
  hashtags: [],
  createdAt: '2026-01-01T00:00:00Z',
  priority: 1
});

interface HarnessOverrides {
  markers?: MarkerData[];
  selectedId?: string | null;
  selectedLandmark?: SelectedLandmark | null;
  viewStateZoom?: number;
  mapRefValue?: Partial<MapRef> | null;
}

function setup(overrides: HarnessOverrides = {}) {
  const flyTo = vi.fn();
  const getZoom = vi.fn(() => 13);
  const mapRef = {
    current:
      overrides.mapRefValue === null
        ? null
        : ({ flyTo, getZoom, ...(overrides.mapRefValue ?? {}) } as MapRef)
  } as RefObject<MapRef | null>;

  const onSelectTombstone = vi.fn();
  const onSelectLandmark = vi.fn();

  const hook = renderHook(
    ({ selectedId, selectedLandmark }) =>
      useMobileMapSelection({
        mapRef,
        markers: overrides.markers ?? [],
        selectedId,
        selectedLandmark,
        viewStateZoom: overrides.viewStateZoom ?? 12,
        onSelectTombstone,
        onSelectLandmark
      }),
    {
      initialProps: {
        selectedId: overrides.selectedId ?? (null as string | null),
        selectedLandmark:
          overrides.selectedLandmark ?? (null as SelectedLandmark | null)
      }
    }
  );

  return { ...hook, flyTo, getZoom, onSelectTombstone, onSelectLandmark };
}

const landmark: SelectedLandmark = {
  name: 'L1',
  city: '',
  lat: 30,
  lng: 40,
  icon: '📍'
};

describe('useMobileMapSelection', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('drawerView', () => {
    it('selectedId 가 null 이면 list 다', () => {
      const { result } = setup();
      expect(result.current.drawerView).toBe('list');
    });

    it('selectedId 가 truthy 면 detail 로 전환된다', () => {
      const { result, rerender } = setup();
      rerender({ selectedId: 'm1', selectedLandmark: null });
      expect(result.current.drawerView).toBe('detail');
    });

    it('selectedId 가 다시 null 이면 list 로 돌아온다', () => {
      const { result, rerender } = setup({ selectedId: 'm1' });
      expect(result.current.drawerView).toBe('detail');
      rerender({ selectedId: null, selectedLandmark: null });
      expect(result.current.drawerView).toBe('list');
    });
  });

  describe('handleDrawerExpandedChange', () => {
    it('펼침 -> 접힘 + selectedId 마커 존재 시 flyTo 를 호출한다', () => {
      const markers = [makeMarker('m1', 10, 20)];
      const { result, flyTo } = setup({
        markers,
        selectedId: 'm1'
      });

      // 펼치기
      act(() => result.current.handleDrawerExpandedChange(true));
      expect(result.current.isDrawerExpanded).toBe(true);
      expect(flyTo).not.toHaveBeenCalled();

      // 접기
      act(() => result.current.handleDrawerExpandedChange(false));
      expect(result.current.isDrawerExpanded).toBe(false);
      act(() => {
        vi.advanceTimersByTime(60);
      });
      expect(flyTo).toHaveBeenCalledTimes(1);
      expect(flyTo).toHaveBeenCalledWith(
        expect.objectContaining({
          center: [10, 20],
          duration: 400
        })
      );
    });

    it('펼침 -> 접힘 + selectedLandmark 있고 selectedId 없으면 landmark 로 flyTo 한다', () => {
      const { result, flyTo } = setup({ selectedLandmark: landmark });

      act(() => result.current.handleDrawerExpandedChange(true));
      act(() => result.current.handleDrawerExpandedChange(false));
      act(() => {
        vi.advanceTimersByTime(60);
      });

      expect(flyTo).toHaveBeenCalledWith(
        expect.objectContaining({ center: [40, 30] })
      );
    });

    it('접힘 -> 펼침 전환은 flyTo 를 호출하지 않는다', () => {
      const { result, flyTo } = setup({
        markers: [makeMarker('m1', 10, 20)],
        selectedId: 'm1'
      });

      act(() => result.current.handleDrawerExpandedChange(true));
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(flyTo).not.toHaveBeenCalled();
    });
  });

  describe('handleSelectFromList', () => {
    it('id 가 null 이면 onSelectTombstone(null) 만 호출하고 flyTo 하지 않는다', () => {
      const { result, flyTo, onSelectTombstone } = setup();
      act(() => result.current.handleSelectFromList(null));
      expect(onSelectTombstone).toHaveBeenCalledWith(null);
      expect(flyTo).not.toHaveBeenCalled();
    });

    it('id 가 있고 마커 매치 시 flyTo + onSelectTombstone(id) 를 호출한다', () => {
      const markers = [makeMarker('m1', 100, 50)];
      const { result, flyTo, onSelectTombstone } = setup({
        markers,
        viewStateZoom: 10
      });

      act(() => result.current.handleSelectFromList('m1'));

      expect(flyTo).toHaveBeenCalledWith(
        expect.objectContaining({
          center: [100, 50],
          // Math.max(viewStateZoom=10, 15) = 15
          zoom: 15
        })
      );
      expect(onSelectTombstone).toHaveBeenCalledWith('m1');
    });

    it('mapRef.current 가 null 이면 flyTo 없이 onSelectTombstone 만 호출한다', () => {
      const { result, flyTo, onSelectTombstone } = setup({
        markers: [makeMarker('m1', 1, 2)],
        mapRefValue: null
      });

      act(() => result.current.handleSelectFromList('m1'));
      expect(flyTo).not.toHaveBeenCalled();
      expect(onSelectTombstone).toHaveBeenCalledWith('m1');
    });
  });

  describe('handleSelectPlace', () => {
    it('onSelectTombstone(null) 호출 후 landmark 설정 + flyTo 한다', () => {
      const { result, flyTo, onSelectLandmark, onSelectTombstone } = setup({
        viewStateZoom: 10
      });

      act(() =>
        result.current.handleSelectPlace({
          placeId: 'p1',
          lat: 30,
          lng: 40,
          name: 'P',
          city: 'C',
          tombstoneCount: 5
        })
      );

      expect(onSelectTombstone).toHaveBeenCalledWith(null);
      expect(onSelectLandmark).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'P',
          city: 'C',
          lat: 30,
          lng: 40,
          tombstoneCount: 5
        })
      );
      expect(flyTo).toHaveBeenCalledWith(
        expect.objectContaining({
          center: [40, 30],
          zoom: 14
        })
      );
    });

    it('city 가 없으면 빈 문자열로 landmark 를 설정한다', () => {
      const { result, onSelectLandmark } = setup();
      act(() =>
        result.current.handleSelectPlace({
          placeId: 'p1',
          lat: 1,
          lng: 2,
          name: 'P'
        })
      );
      expect(onSelectLandmark).toHaveBeenCalledWith(
        expect.objectContaining({ city: '' })
      );
    });
  });

  describe('shouldCollapse / shouldExpand 플래그', () => {
    it('set 핸들러로 플래그를 토글할 수 있다', () => {
      const { result } = setup();
      expect(result.current.shouldCollapseDrawer).toBe(false);
      expect(result.current.shouldExpandDrawer).toBe(false);

      act(() => result.current.setShouldCollapseDrawer(true));
      expect(result.current.shouldCollapseDrawer).toBe(true);

      act(() => result.current.setShouldExpandDrawer(true));
      expect(result.current.shouldExpandDrawer).toBe(true);
    });
  });
});
