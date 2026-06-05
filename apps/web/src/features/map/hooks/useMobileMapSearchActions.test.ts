import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { RefObject } from 'react';
import type { MapRef } from 'react-map-gl/mapbox';
import type { PlacePrediction } from './useMapSearch';
import {
  useMobileMapSearchActions,
  type ResolvedSearchLocation
} from './useMobileMapSearchActions';

interface SetupOptions {
  resolved?: ResolvedSearchLocation | null;
  mapRefNull?: boolean;
}

function setup(overrides: SetupOptions = {}) {
  const flyTo = vi.fn();
  const mapRef = {
    current: overrides.mapRefNull
      ? null
      : ({ flyTo } as unknown as MapRef)
  } as RefObject<MapRef | null>;

  const resolveSearchResult = vi.fn(async () =>
    overrides.resolved === undefined
      ? ({
          lat: 10,
          lng: 20,
          name: 'Place',
          googlePlaceId: 'gid'
        } as ResolvedSearchLocation)
      : overrides.resolved
  );
  const applyHashtagSearch = vi.fn();
  const onSelectTombstone = vi.fn();
  const onSelectLandmark = vi.fn();
  const onHashtagChange = vi.fn();
  const onCloseSearch = vi.fn();
  const onSwitchToGravesTab = vi.fn();
  const onRequestCollapseDrawer = vi.fn();
  const onRequestExpandDrawer = vi.fn();

  const { result } = renderHook(() =>
    useMobileMapSearchActions({
      mapRef,
      resolveSearchResult,
      applyHashtagSearch,
      onSelectTombstone,
      onSelectLandmark,
      onHashtagChange,
      onCloseSearch,
      onSwitchToGravesTab,
      onRequestCollapseDrawer,
      onRequestExpandDrawer
    })
  );

  return {
    result,
    flyTo,
    resolveSearchResult,
    applyHashtagSearch,
    onSelectTombstone,
    onSelectLandmark,
    onHashtagChange,
    onCloseSearch,
    onSwitchToGravesTab,
    onRequestCollapseDrawer,
    onRequestExpandDrawer
  };
}

const prediction = { place_id: 'p1', description: 'P' } as unknown as PlacePrediction;

describe('useMobileMapSearchActions', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('onSearchResultClick', () => {
    it('resolve 가 location 을 반환하면 선택 해제 + drawer 접기 + landmark 설정 + 100ms 후 flyTo', async () => {
      const harness = setup();

      await harness.result.current.onSearchResultClick(prediction);

      expect(harness.onSelectTombstone).toHaveBeenCalledWith(null);
      expect(harness.onRequestCollapseDrawer).toHaveBeenCalledTimes(1);
      expect(harness.onSelectLandmark).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Place', lat: 10, lng: 20 })
      );

      // flyTo 는 100ms 후
      expect(harness.flyTo).not.toHaveBeenCalled();
      vi.advanceTimersByTime(110);
      expect(harness.flyTo).toHaveBeenCalledWith(
        expect.objectContaining({ center: [20, 10], zoom: 14 })
      );
    });

    it('resolve 가 null 을 반환하면 어떤 사이드이펙트도 일어나지 않는다', async () => {
      const harness = setup({ resolved: null });
      await harness.result.current.onSearchResultClick(prediction);
      vi.advanceTimersByTime(200);

      expect(harness.onSelectTombstone).not.toHaveBeenCalled();
      expect(harness.onSelectLandmark).not.toHaveBeenCalled();
      expect(harness.flyTo).not.toHaveBeenCalled();
    });

    it('mapRef.current 가 null 이면 사이드이펙트 없이 종료한다', async () => {
      const harness = setup({ mapRefNull: true });
      await harness.result.current.onSearchResultClick(prediction);
      vi.advanceTimersByTime(200);

      expect(harness.onSelectTombstone).not.toHaveBeenCalled();
      expect(harness.flyTo).not.toHaveBeenCalled();
    });
  });

  describe('onHashtagClick', () => {
    it('검색 적용 + 외부 hashtag 갱신 + 선택해제 + 검색 닫기 + Graves 전환 + drawer 펼침', () => {
      const harness = setup();
      harness.result.current.onHashtagClick('foo');

      expect(harness.applyHashtagSearch).toHaveBeenCalledWith('foo');
      expect(harness.onHashtagChange).toHaveBeenCalledWith('foo');
      expect(harness.onSelectTombstone).toHaveBeenCalledWith(null);
      expect(harness.onSelectLandmark).toHaveBeenCalledWith(null);
      expect(harness.onCloseSearch).toHaveBeenCalledTimes(1);
      expect(harness.onSwitchToGravesTab).toHaveBeenCalledTimes(1);
      expect(harness.onRequestExpandDrawer).toHaveBeenCalledTimes(1);
    });
  });
});
