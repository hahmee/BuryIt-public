import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useBuryPin } from './useBuryPin';
import type { PlaceResult } from '@/lib/googlePlaces';

vi.mock('@/lib/googlePlaces', () => ({
  searchNearbyPlaces: vi.fn()
}));

import { searchNearbyPlaces } from '@/lib/googlePlaces';

const mockGeocodeResponse = {
  features: [
    {
      place_name: 'Gangnam-gu, Seoul, South Korea',
      place_type: ['neighborhood'],
      text: 'Gangnam-gu',
      properties: {},
      context: [
        { id: 'place.12345', text: 'Seoul' },
        { id: 'country.67890', text: 'South Korea', short_code: 'kr' }
      ]
    }
  ]
};

const mockPois: PlaceResult[] = [
  {
    placeId: 'poi-1',
    name: 'Starbucks Gangnam',
    address: 'Seoul, South Korea',
    lat: 37.5,
    lng: 127.0
  },
  {
    placeId: 'poi-2',
    name: 'CGV Gangnam',
    address: 'Seoul, South Korea',
    lat: 37.501,
    lng: 127.001
  }
];

describe('useBuryPin', () => {
  let capturedHrefs: string[];

  beforeEach(() => {
    vi.resetAllMocks();

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockGeocodeResponse)
    }) as unknown as typeof fetch;

    vi.mocked(searchNearbyPlaces).mockResolvedValue([]);

    capturedHrefs = [];
    vi.stubGlobal('location', {
      get href() {
        return 'http://localhost/';
      },
      set href(v: string) {
        capturedHrefs.push(v);
      }
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('handleMapClick — 핀 드롭 + 역지오코딩', () => {
    it('지도 클릭 시 droppedPin.lat/lng 가 클릭 좌표로 설정된다', async () => {
      const { result } = renderHook(() => useBuryPin({ currentZoom: 12 }));

      await act(async () => {
        await result.current.handleMapClick({
          lngLat: { lat: 37.5, lng: 127.0 }
        });
      });

      expect(result.current.droppedPin?.lat).toBe(37.5);
      expect(result.current.droppedPin?.lng).toBe(127.0);
    });

    it('Mapbox reverse geocoding 결과의 locationName 이 droppedPin 에 반영된다', async () => {
      const { result } = renderHook(() => useBuryPin({ currentZoom: 12 }));

      await act(async () => {
        await result.current.handleMapClick({
          lngLat: { lat: 37.5, lng: 127.0 }
        });
      });

      // zoom=12 → neighborhood + city → 'Gangnam-gu, Seoul'
      expect(result.current.droppedPin?.locationName).toBe('Gangnam-gu, Seoul');
    });

    it('reverse geocoding 진행 중에는 droppedPin.isLoading === true 다', async () => {
      let resolveFetch!: (r: Response) => void;
      let resolveNearby!: (places: PlaceResult[]) => void;

      global.fetch = vi.fn().mockReturnValue(
        new Promise<Response>((r) => {
          resolveFetch = r;
        })
      ) as unknown as typeof fetch;

      vi.mocked(searchNearbyPlaces).mockReturnValue(
        new Promise<PlaceResult[]>((r) => {
          resolveNearby = r;
        })
      );

      const { result } = renderHook(() => useBuryPin({ currentZoom: 12 }));

      // 동기 setDroppedPin({ isLoading: true }) 가 act 안에서 플러시됨
      act(() => {
        result.current.handleMapClick({ lngLat: { lat: 37.5, lng: 127.0 } });
      });

      expect(result.current.droppedPin?.isLoading).toBe(true);

      // 클린업: 양쪽 프로미스 resolve 후 isLoading false 확인
      await act(async () => {
        resolveFetch({
          ok: true,
          json: () => Promise.resolve(mockGeocodeResponse)
        } as unknown as Response);
        resolveNearby([]);
        await Promise.resolve();
      });

      expect(result.current.droppedPin?.isLoading).toBe(false);
    });

    it('Google Places nearby 결과가 nearbyPois 배열에 채워진다', async () => {
      vi.mocked(searchNearbyPlaces).mockResolvedValue(mockPois);

      const { result } = renderHook(() => useBuryPin({ currentZoom: 12 }));

      await act(async () => {
        await result.current.handleMapClick({
          lngLat: { lat: 37.5, lng: 127.0 }
        });
      });

      expect(result.current.droppedPin?.nearbyPois).toHaveLength(2);
      expect(result.current.droppedPin?.nearbyPois[0].placeId).toBe('poi-1');
    });

    it('hasSelectedTombstone === true 면 클릭이 무시된다 (이미 선택된 묘비 우선)', async () => {
      const { result } = renderHook(() =>
        useBuryPin({ currentZoom: 12, hasSelectedTombstone: true })
      );

      await act(async () => {
        await result.current.handleMapClick({
          lngLat: { lat: 37.5, lng: 127.0 }
        });
      });

      expect(result.current.droppedPin).toBeNull();
    });
  });

  describe('selection 액션', () => {
    async function renderWithDroppedPin(options?: { withPois?: boolean }) {
      if (options?.withPois) {
        vi.mocked(searchNearbyPlaces).mockResolvedValue(mockPois);
      }
      const { result } = renderHook(() => useBuryPin({ currentZoom: 12 }));
      await act(async () => {
        await result.current.handleMapClick({
          lngLat: { lat: 37.5, lng: 127.0 }
        });
      });
      return result;
    }

    it('handleSelectPoi(poi) 호출 시 selectedPoi 가 설정된다', async () => {
      const result = await renderWithDroppedPin();

      act(() => {
        result.current.handleSelectPoi(mockPois[0]);
      });

      expect(result.current.droppedPin?.selectedPoi).toEqual(mockPois[0]);
      expect(result.current.droppedPin?.selectedArea).toBe(false);
    });

    it('handleSelectAreaOnly() 호출 시 selectedArea 만 설정되고 selectedPoi 는 null 이 된다', async () => {
      // POI 있는 상태로 시작 → selectedPoi=poi-1, selectedArea=false
      const result = await renderWithDroppedPin({ withPois: true });

      act(() => {
        result.current.handleSelectAreaOnly();
      });

      expect(result.current.droppedPin?.selectedArea).toBe(true);
      expect(result.current.droppedPin?.selectedPoi).toBeNull();
    });

    it('clearPin() 호출 시 droppedPin 이 null 로 reset 된다', async () => {
      const result = await renderWithDroppedPin();

      act(() => {
        result.current.clearPin();
      });

      expect(result.current.droppedPin).toBeNull();
    });
  });

  describe('handleBuryHereClick — /bury 로 navigate', () => {
    it('selectedPoi 가 있으면 /bury?lat=&lng=&placeId=... 로 navigate 한다', async () => {
      vi.mocked(searchNearbyPlaces).mockResolvedValue(mockPois);
      const { result } = renderHook(() => useBuryPin({ currentZoom: 12 }));

      await act(async () => {
        await result.current.handleMapClick({
          lngLat: { lat: 37.5, lng: 127.0 }
        });
      });
      // selectedPoi = poi-1 (자동 선택), selectedArea = false

      act(() => {
        result.current.handleBuryHereClick();
      });

      expect(capturedHrefs).toHaveLength(1);
      const url = capturedHrefs[0];
      expect(url).toContain('/bury?');
      expect(url).toContain('placeId=poi-1');
      expect(url).toContain('lat=');
      expect(url).toContain('lng=');
    });

    it('selectedArea 만 있으면 /bury?lat=&lng=&placeType=area 로 navigate 한다', async () => {
      // POI 없음 → selectedArea: true, selectedPoi: null
      const { result } = renderHook(() => useBuryPin({ currentZoom: 12 }));

      await act(async () => {
        await result.current.handleMapClick({
          lngLat: { lat: 37.5, lng: 127.0 }
        });
      });

      act(() => {
        result.current.handleBuryHereClick();
      });

      expect(capturedHrefs).toHaveLength(1);
      const url = capturedHrefs[0];
      expect(url).toContain('/bury?');
      expect(url).toContain('placeType=area');
    });

    it('navigate 중에는 isNavigating === true 다', async () => {
      vi.mocked(searchNearbyPlaces).mockResolvedValue(mockPois);
      const { result } = renderHook(() => useBuryPin({ currentZoom: 12 }));

      await act(async () => {
        await result.current.handleMapClick({
          lngLat: { lat: 37.5, lng: 127.0 }
        });
      });

      act(() => {
        result.current.handleBuryHereClick();
      });

      expect(result.current.isNavigating).toBe(true);
    });
  });
});
