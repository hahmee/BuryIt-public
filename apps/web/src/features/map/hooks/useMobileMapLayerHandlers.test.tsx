import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { RefObject } from 'react';
import type { MapMouseEvent, MapRef } from 'react-map-gl/mapbox';
import type { MarkerData } from './useMarkersInViewport';
import { useMobileMapLayerHandlers } from './useMobileMapLayerHandlers';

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

interface SetupOptions {
  buryMode?: boolean;
  selectedId?: string | null;
  markers?: MarkerData[];
  viewStateZoom?: number;
  mapRefValue?: 'with-map' | 'no-map' | 'null';
}

function setup(overrides: SetupOptions = {}) {
  const flyTo = vi.fn();
  const easeTo = vi.fn();
  const getClusterExpansionZoom = vi.fn();
  const canvas = { style: { cursor: '' } };
  const getCanvas = vi.fn(() => canvas as unknown as HTMLCanvasElement);
  const getSource = vi.fn(() => ({ getClusterExpansionZoom }));
  const map = { getCanvas, getSource, easeTo };
  const getMap = vi.fn(() => map);

  let current: MapRef | null;
  if (overrides.mapRefValue === 'no-map') {
    current = { flyTo, getMap: () => null } as unknown as MapRef;
  } else if (overrides.mapRefValue === 'null') {
    current = null;
  } else {
    current = { flyTo, getMap } as unknown as MapRef;
  }

  const mapRef = { current } as RefObject<MapRef | null>;

  const onBuryMapClick = vi.fn();
  const onSelectTombstone = vi.fn();
  const onSelectLandmark = vi.fn();
  const onHoverTombstone = vi.fn();
  const onRequestCollapseDrawer = vi.fn();

  const { result } = renderHook(() =>
    useMobileMapLayerHandlers({
      mapRef,
      markers: overrides.markers ?? [],
      selectedId: overrides.selectedId ?? null,
      buryMode: overrides.buryMode ?? false,
      viewStateZoom: overrides.viewStateZoom ?? 10,
      onBuryMapClick,
      onSelectTombstone,
      onSelectLandmark,
      onHoverTombstone,
      onRequestCollapseDrawer
    })
  );

  return {
    result,
    flyTo,
    easeTo,
    getClusterExpansionZoom,
    canvas,
    onBuryMapClick,
    onSelectTombstone,
    onSelectLandmark,
    onHoverTombstone,
    onRequestCollapseDrawer
  };
}

function evt(partial: {
  features?: Array<Record<string, unknown>>;
  lngLat?: { lng: number; lat: number };
}): MapMouseEvent {
  return {
    features: partial.features,
    lngLat: partial.lngLat ?? { lng: 0, lat: 0 }
  } as unknown as MapMouseEvent;
}

describe('useMobileMapLayerHandlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800
    });
  });

  describe('handleLayerClick - bury 모드', () => {
    it('빈 영역 클릭 시 onBuryMapClick 호출 후 종료', () => {
      const { result, onBuryMapClick, onRequestCollapseDrawer } = setup({
        buryMode: true
      });
      result.current.handleLayerClick(
        evt({ features: [], lngLat: { lng: 5, lat: 6 } })
      );
      expect(onBuryMapClick).toHaveBeenCalledWith({
        lngLat: { lng: 5, lat: 6 }
      });
      expect(onRequestCollapseDrawer).not.toHaveBeenCalled();
    });

    it('마커가 있는 클릭은 어떤 콜백도 호출하지 않는다', () => {
      const { result, onBuryMapClick, onSelectTombstone } = setup({
        buryMode: true
      });
      result.current.handleLayerClick(
        evt({ features: [{ properties: { id: 'm1' } }] })
      );
      expect(onBuryMapClick).not.toHaveBeenCalled();
      expect(onSelectTombstone).not.toHaveBeenCalled();
    });
  });

  describe('handleLayerClick - 빈 영역', () => {
    it('일반 모드에서 빈 영역 클릭 시 drawer 접기 요청만 한다', () => {
      const { result, onRequestCollapseDrawer, onSelectTombstone } = setup();
      result.current.handleLayerClick(evt({ features: [] }));
      expect(onRequestCollapseDrawer).toHaveBeenCalledTimes(1);
      expect(onSelectTombstone).not.toHaveBeenCalled();
    });
  });

  describe('handleLayerClick - 클러스터', () => {
    it('클러스터 클릭 시 getClusterExpansionZoom + easeTo 를 호출한다', () => {
      const { result, getClusterExpansionZoom, easeTo } = setup();
      const cluster = {
        properties: { cluster: true, cluster_id: 7 },
        geometry: { type: 'Point', coordinates: [10, 20] }
      };

      result.current.handleLayerClick(evt({ features: [cluster] }));

      expect(getClusterExpansionZoom).toHaveBeenCalledWith(7, expect.any(Function));
      const cb = getClusterExpansionZoom.mock.calls[0]?.[1] as (
        err: unknown,
        zoom: number
      ) => void;
      cb(null, 14);
      expect(easeTo).toHaveBeenCalledWith({ center: [10, 20], zoom: 14 });
    });

    it('expansion 에러면 easeTo 를 호출하지 않는다', () => {
      const { result, getClusterExpansionZoom, easeTo } = setup();
      const cluster = {
        properties: { cluster: true, cluster_id: 1 },
        geometry: { type: 'Point', coordinates: [0, 0] }
      };
      result.current.handleLayerClick(evt({ features: [cluster] }));
      const cb = getClusterExpansionZoom.mock.calls[0]?.[1] as (
        err: unknown,
        zoom: number | undefined
      ) => void;
      cb(new Error('boom'), undefined);
      expect(easeTo).not.toHaveBeenCalled();
    });
  });

  describe('handleLayerClick - POI', () => {
    it('POI 클릭 시 landmark 설정 + flyTo + drawer 접기 요청', () => {
      const {
        result,
        flyTo,
        onSelectTombstone,
        onSelectLandmark,
        onRequestCollapseDrawer
      } = setup({ viewStateZoom: 10 });

      const poi = {
        layer: { id: 'poi-label' },
        properties: { name: 'Cafe' },
        geometry: { type: 'Point', coordinates: [100, 50] }
      };

      result.current.handleLayerClick(evt({ features: [poi] }));

      expect(onSelectTombstone).toHaveBeenCalledWith(null);
      expect(onSelectLandmark).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Cafe', lat: 50, lng: 100 })
      );
      expect(onRequestCollapseDrawer).toHaveBeenCalled();
      expect(flyTo).toHaveBeenCalledWith(
        expect.objectContaining({ center: [100, 50], zoom: 14 })
      );
    });

    it('POI properties.name 이 없으면 name_en 또는 Unknown Place 를 사용한다', () => {
      const { result, onSelectLandmark } = setup();
      result.current.handleLayerClick(
        evt({
          features: [
            {
              layer: { id: 'poi-label' },
              properties: { name_en: 'Park' },
              geometry: { type: 'Point', coordinates: [1, 2] }
            }
          ]
        })
      );
      expect(onSelectLandmark).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Park' })
      );
    });
  });

  describe('handleLayerClick - 개별 마커', () => {
    it('이미 선택된 마커를 다시 클릭하면 선택 해제만 한다', () => {
      const { result, onSelectTombstone, flyTo } = setup({ selectedId: 'm1' });
      result.current.handleLayerClick(
        evt({ features: [{ properties: { id: 'm1' } }] })
      );
      expect(onSelectTombstone).toHaveBeenCalledWith(null);
      expect(flyTo).not.toHaveBeenCalled();
    });

    it('새 마커 클릭 시 onSelectTombstone(id) + flyTo 한다', () => {
      const markers = [makeMarker('m2', 100, 200)];
      const { result, onSelectTombstone, flyTo } = setup({
        markers,
        viewStateZoom: 10
      });

      result.current.handleLayerClick(
        evt({ features: [{ properties: { id: 'm2' } }] })
      );

      expect(onSelectTombstone).toHaveBeenCalledWith('m2');
      expect(flyTo).toHaveBeenCalledWith(
        expect.objectContaining({ center: [100, 200], zoom: 14 })
      );
    });

    it('새 마커지만 markers 에 없으면 flyTo 하지 않는다', () => {
      const { result, onSelectTombstone, flyTo } = setup({ markers: [] });
      result.current.handleLayerClick(
        evt({ features: [{ properties: { id: 'm-unknown' } }] })
      );
      expect(onSelectTombstone).toHaveBeenCalledWith('m-unknown');
      expect(flyTo).not.toHaveBeenCalled();
    });
  });

  describe('handleLayerMouseEnter / Leave', () => {
    it('mouseEnter 는 cursor 를 pointer 로 변경한다', () => {
      const { result, canvas } = setup();
      result.current.handleLayerMouseEnter();
      expect(canvas.style.cursor).toBe('pointer');
    });

    it('mouseLeave 는 cursor 를 초기화하고 hover 를 null 로 만든다', () => {
      const { result, canvas, onHoverTombstone } = setup();
      canvas.style.cursor = 'pointer';
      result.current.handleLayerMouseLeave();
      expect(canvas.style.cursor).toBe('');
      expect(onHoverTombstone).toHaveBeenCalledWith(null);
    });
  });

  describe('interactiveLayerIds', () => {
    it('mobile 전용 클릭 가능한 레이어 9 종을 노출한다', () => {
      const { result } = setup();
      expect(result.current.interactiveLayerIds).toEqual([
        'cluster-circle-bg',
        'cluster-circle-text',
        'marker-hit-area',
        'marker-circle-bg',
        'marker-text',
        'hovered-circle-bg',
        'selected-circle-bg',
        'selected-text',
        'poi-label'
      ]);
    });
  });
});
