import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { RefObject } from 'react';
import type { MapRef, MapMouseEvent } from 'react-map-gl/mapbox';
import { useMapLayerHandlers } from './useMapLayerHandlers';

type ClickEvt = Pick<MapMouseEvent, 'features' | 'lngLat'>;

interface HarnessOptions {
  buryMode?: boolean;
  selectedId?: string | null;
  isMapStyleLoaded?: boolean;
  mapRefValue?: MapRef | null;
}

function setup(overrides: HarnessOptions = {}) {
  const onTombstoneSelect = vi.fn();
  const onBuryMapClick = vi.fn();
  const onLandmarkSelect = vi.fn();

  const mapRef = {
    current: overrides.mapRefValue ?? null
  } as RefObject<MapRef | null>;

  const { result } = renderHook(() =>
    useMapLayerHandlers({
      mapRef,
      isMapStyleLoaded: overrides.isMapStyleLoaded ?? false,
      buryMode: overrides.buryMode ?? false,
      selectedId: overrides.selectedId ?? null,
      viewZoom: 10,
      onTombstoneSelect,
      onBuryMapClick,
      onLandmarkSelect
    })
  );

  return {
    handleLayerClick: result.current.handleLayerClick,
    onTombstoneSelect,
    onBuryMapClick,
    onLandmarkSelect
  };
}

function makeEvent(partial: Partial<ClickEvt>): MapMouseEvent {
  return {
    features: partial.features,
    lngLat: partial.lngLat ?? { lng: 0, lat: 0 }
  } as unknown as MapMouseEvent;
}

describe('useMapLayerHandlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('handleLayerClick — Bury 모드', () => {
    it('Bury 모드에서 빈 공간 클릭 시 onBuryMapClick 을 호출한다', () => {
      const { handleLayerClick, onBuryMapClick, onTombstoneSelect } = setup({
        buryMode: true
      });

      handleLayerClick(
        makeEvent({ features: [], lngLat: { lng: 1, lat: 2 } as never })
      );

      expect(onBuryMapClick).toHaveBeenCalledWith({
        lngLat: { lng: 1, lat: 2 }
      });
      expect(onTombstoneSelect).not.toHaveBeenCalled();
    });

    it('Bury 모드에서 마커 클릭 시 어떤 콜백도 호출하지 않는다', () => {
      const { handleLayerClick, onBuryMapClick, onTombstoneSelect } = setup({
        buryMode: true
      });

      handleLayerClick(
        makeEvent({
          features: [
            {
              properties: { id: 't1' },
              geometry: { type: 'Point', coordinates: [1, 2] }
            } as never
          ]
        })
      );

      expect(onBuryMapClick).not.toHaveBeenCalled();
      expect(onTombstoneSelect).not.toHaveBeenCalled();
    });
  });

  describe('handleLayerClick — 일반 모드', () => {
    it('features 가 비어 있으면 아무 동작도 하지 않는다', () => {
      const { handleLayerClick, onTombstoneSelect, onLandmarkSelect } = setup();

      handleLayerClick(makeEvent({ features: [] }));

      expect(onTombstoneSelect).not.toHaveBeenCalled();
      expect(onLandmarkSelect).not.toHaveBeenCalled();
    });

    it('클러스터 클릭 시 expansion zoom 으로 easeTo 한다', () => {
      const easeTo = vi.fn();
      const getClusterExpansionZoom = vi.fn(
        (_id: number, cb: (err: unknown, zoom?: number) => void) => cb(null, 14)
      );
      const getSource = vi.fn(() => ({ getClusterExpansionZoom }));
      const mapMock = { easeTo, getSource } as unknown as ReturnType<
        MapRef['getMap']
      >;
      const mapRefValue = { getMap: () => mapMock } as unknown as MapRef;

      const { handleLayerClick, onTombstoneSelect } = setup({ mapRefValue });

      handleLayerClick(
        makeEvent({
          features: [
            {
              properties: { cluster: true, cluster_id: 42 },
              geometry: { type: 'Point', coordinates: [10, 20] }
            } as never
          ]
        })
      );

      expect(getSource).toHaveBeenCalledWith('tombstones');
      expect(getClusterExpansionZoom).toHaveBeenCalledWith(
        42,
        expect.any(Function)
      );
      expect(easeTo).toHaveBeenCalledWith({ center: [10, 20], zoom: 14 });
      expect(onTombstoneSelect).not.toHaveBeenCalled();
    });

    it('POI 랜드마크 클릭 시 onLandmarkSelect 와 flyTo 를 호출한다', () => {
      const flyTo = vi.fn();
      const mapRefValue = { flyTo } as unknown as MapRef;

      const { handleLayerClick, onLandmarkSelect } = setup({ mapRefValue });

      handleLayerClick(
        makeEvent({
          features: [
            {
              layer: { id: 'poi-label' },
              properties: { name: 'Eiffel Tower' },
              geometry: { type: 'Point', coordinates: [2.3, 48.8] }
            } as never
          ]
        })
      );

      expect(onLandmarkSelect).toHaveBeenCalledWith({
        name: 'Eiffel Tower',
        lng: 2.3,
        lat: 48.8
      });
      expect(flyTo).toHaveBeenCalledWith({
        center: [2.3, 48.8],
        zoom: 14,
        duration: 1000
      });
    });

    it('POI 클릭 시 name 누락이면 기본 라벨을 사용한다', () => {
      const flyTo = vi.fn();
      const mapRefValue = { flyTo } as unknown as MapRef;
      const { handleLayerClick, onLandmarkSelect } = setup({ mapRefValue });

      handleLayerClick(
        makeEvent({
          features: [
            {
              layer: { id: 'poi-label' },
              properties: {},
              geometry: { type: 'Point', coordinates: [0, 0] }
            } as never
          ]
        })
      );

      expect(onLandmarkSelect).toHaveBeenCalledWith({
        name: 'Unknown Place',
        lng: 0,
        lat: 0
      });
    });

    it('새 마커 클릭 시 해당 id 로 선택한다', () => {
      const { handleLayerClick, onTombstoneSelect } = setup({
        selectedId: null
      });

      handleLayerClick(
        makeEvent({
          features: [
            {
              properties: { id: 't1' },
              geometry: { type: 'Point', coordinates: [0, 0] }
            } as never
          ]
        })
      );

      expect(onTombstoneSelect).toHaveBeenCalledWith('t1');
    });

    it('같은 마커 재클릭 시 선택 해제(null) 한다', () => {
      const { handleLayerClick, onTombstoneSelect } = setup({
        selectedId: 't1'
      });

      handleLayerClick(
        makeEvent({
          features: [
            {
              properties: { id: 't1' },
              geometry: { type: 'Point', coordinates: [0, 0] }
            } as never
          ]
        })
      );

      expect(onTombstoneSelect).toHaveBeenCalledWith(null);
    });
  });

  describe('POI 스타일 effect', () => {
    it('isMapStyleLoaded=false 이면 mapRef 를 건드리지 않는다', () => {
      const getMap = vi.fn();
      const mapRefValue = { getMap } as unknown as MapRef;

      setup({ isMapStyleLoaded: false, mapRefValue });

      expect(getMap).not.toHaveBeenCalled();
    });

    it('poi-label 레이어가 없으면 setFilter 등 후속 호출 없이 종료한다', () => {
      const getLayer = vi.fn(() => undefined);
      const setFilter = vi.fn();
      const mapMock = { getLayer, setFilter } as unknown as ReturnType<
        MapRef['getMap']
      >;
      const mapRefValue = { getMap: () => mapMock } as unknown as MapRef;

      setup({ isMapStyleLoaded: true, mapRefValue });

      expect(getLayer).toHaveBeenCalledWith('poi-label');
      expect(setFilter).not.toHaveBeenCalled();
    });
  });
});
