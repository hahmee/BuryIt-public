import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { MarkerData } from './useMarkersInViewport';
import { useMobileMapGeoJson } from './useMobileMapGeoJson';

const makeMarker = (id: string, lng: number, lat: number): MarkerData => ({
  id,
  title: `t-${id}`,
  story: '',
  anonymousName: 'A',
  lat,
  lng,
  locationName: 'loc',
  respectCount: 0,
  category: undefined,
  isAscended: false,
  burialStyle: undefined,
  hashtags: [],
  createdAt: '2026-01-01T00:00:00Z',
  priority: 1
});

describe('useMobileMapGeoJson', () => {
  describe('markersGeoJson', () => {
    it('빈 markers 배열이면 features 가 비어 있는 FeatureCollection 을 반환한다', () => {
      const { result } = renderHook(() =>
        useMobileMapGeoJson({ markers: [], selectedId: null, hoveredId: null })
      );

      expect(result.current.markersGeoJson.type).toBe('FeatureCollection');
      expect(result.current.markersGeoJson.features).toHaveLength(0);
    });

    it('markers 의 각 항목을 GeoJSON Feature 로 변환한다', () => {
      const markers = [makeMarker('m1', 1, 2), makeMarker('m2', 3, 4)];
      const { result } = renderHook(() =>
        useMobileMapGeoJson({ markers, selectedId: null, hoveredId: null })
      );

      expect(result.current.markersGeoJson.features).toHaveLength(2);
      expect(result.current.markersGeoJson.features[0]?.geometry.coordinates).toEqual([
        1, 2
      ]);
      expect(result.current.markersGeoJson.features[1]?.properties.id).toBe('m2');
    });

    it('markers 참조가 동일하면 markersGeoJson 도 참조 동일성을 유지한다 (memo)', () => {
      const markers = [makeMarker('m1', 1, 2)];
      const { result, rerender } = renderHook(
        ({ selectedId }: { selectedId: string | null }) =>
          useMobileMapGeoJson({ markers, selectedId, hoveredId: null }),
        { initialProps: { selectedId: null as string | null } }
      );

      const first = result.current.markersGeoJson;
      rerender({ selectedId: 'm1' });
      expect(result.current.markersGeoJson).toBe(first);
    });
  });

  describe('selectedMarkerGeoJson', () => {
    it('selectedId 가 null 이면 빈 FeatureCollection 을 반환한다', () => {
      const markers = [makeMarker('m1', 1, 2)];
      const { result } = renderHook(() =>
        useMobileMapGeoJson({ markers, selectedId: null, hoveredId: null })
      );

      expect(result.current.selectedMarkerGeoJson.features).toHaveLength(0);
    });

    it('selectedId 에 해당하는 마커만 단건 Feature 로 반환한다', () => {
      const markers = [makeMarker('m1', 1, 2), makeMarker('m2', 3, 4)];
      const { result } = renderHook(() =>
        useMobileMapGeoJson({ markers, selectedId: 'm2', hoveredId: null })
      );

      expect(result.current.selectedMarkerGeoJson.features).toHaveLength(1);
      expect(result.current.selectedMarkerGeoJson.features[0]?.properties.id).toBe(
        'm2'
      );
    });

    it('selectedId 가 markers 에 없으면 빈 FeatureCollection 을 반환한다', () => {
      const markers = [makeMarker('m1', 1, 2)];
      const { result } = renderHook(() =>
        useMobileMapGeoJson({
          markers,
          selectedId: 'missing',
          hoveredId: null
        })
      );

      expect(result.current.selectedMarkerGeoJson.features).toHaveLength(0);
    });
  });

  describe('hoveredMarkerGeoJson', () => {
    it('hoveredId 에 해당하는 마커만 단건 Feature 로 반환한다', () => {
      const markers = [makeMarker('m1', 1, 2), makeMarker('m2', 3, 4)];
      const { result } = renderHook(() =>
        useMobileMapGeoJson({ markers, selectedId: null, hoveredId: 'm1' })
      );

      expect(result.current.hoveredMarkerGeoJson.features).toHaveLength(1);
      expect(result.current.hoveredMarkerGeoJson.features[0]?.properties.id).toBe(
        'm1'
      );
    });

    it('hoveredId 가 null 이면 빈 FeatureCollection 을 반환한다', () => {
      const markers = [makeMarker('m1', 1, 2)];
      const { result } = renderHook(() =>
        useMobileMapGeoJson({ markers, selectedId: null, hoveredId: null })
      );

      expect(result.current.hoveredMarkerGeoJson.features).toHaveLength(0);
    });
  });
});
