import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useMapUrlSync } from './useMapUrlSync';

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
  usePathname: vi.fn()
}));

const mockReplace = vi.fn();

function setupMocks(searchParamsStr = '') {
  vi.mocked(useRouter).mockReturnValue({
    replace: mockReplace
  } as unknown as ReturnType<typeof useRouter>);
  vi.mocked(usePathname).mockReturnValue('/map');
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams(searchParamsStr) as unknown as ReturnType<
      typeof useSearchParams
    >
  );
}

describe('useMapUrlSync', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('urlState 파싱', () => {
    it('searchParams 의 lat/lng/zoom 을 숫자로 변환해 urlState 에 노출한다', () => {
      setupMocks('lat=35.1234&lng=128.5678&zoom=12');
      const { result } = renderHook(() => useMapUrlSync());

      expect(result.current.urlState.lat).toBe(35.1234);
      expect(result.current.urlState.lng).toBe(128.5678);
      expect(result.current.urlState.zoom).toBe(12);
    });

    it('searchParams 에 hashtag/category/id 가 있으면 urlState 에 포함한다', () => {
      setupMocks('hashtag=grief&category=loss&id=abc123');
      const { result } = renderHook(() => useMapUrlSync());

      expect(result.current.urlState.hashtag).toBe('grief');
      expect(result.current.urlState.category).toBe('loss');
      expect(result.current.urlState.id).toBe('abc123');
    });

    it('lat 이 number 로 파싱 불가하면 urlState 의 lat 은 NaN 이다', () => {
      setupMocks('lat=not-a-number');
      const { result } = renderHook(() => useMapUrlSync());

      expect(Number.isNaN(result.current.urlState.lat)).toBe(true);
    });

    it('searchParams 에 lat/lng/zoom 이 없으면 기본값(lat=37, lng=127, zoom=1.5)을 반환한다', () => {
      setupMocks('');
      const { result } = renderHook(() => useMapUrlSync());

      expect(result.current.urlState.lat).toBe(37);
      expect(result.current.urlState.lng).toBe(127);
      expect(result.current.urlState.zoom).toBe(1.5);
    });
  });

  describe('updateUrl 호출 시 router.replace', () => {
    it('debounceMs 만큼 기다린 뒤 router.replace 가 호출된다', () => {
      setupMocks('');
      const { result } = renderHook(() => useMapUrlSync({ debounceMs: 500 }));

      act(() => {
        result.current.updateUrl({ lat: 35, lng: 128, zoom: 10 });
      });
      expect(mockReplace).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(499);
      });
      expect(mockReplace).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(mockReplace).toHaveBeenCalledTimes(1);
    });

    it('연속 호출 시 마지막 값으로 한 번만 replace 한다 (debounce)', () => {
      setupMocks('');
      const { result } = renderHook(() => useMapUrlSync({ debounceMs: 300 }));

      act(() => {
        result.current.updateUrl({ lat: 35, lng: 128, zoom: 10 });
      });
      act(() => {
        vi.advanceTimersByTime(200);
      });
      act(() => {
        result.current.updateUrl({ lat: 36, lng: 129, zoom: 11 });
      });
      act(() => {
        vi.advanceTimersByTime(300);
      });

      expect(mockReplace).toHaveBeenCalledTimes(1);
      expect(mockReplace).toHaveBeenCalledWith(
        expect.stringContaining('lat=36.0000'),
        expect.anything()
      );
    });

    it('shallow + scroll: false 옵션으로 호출한다', () => {
      setupMocks('');
      const { result } = renderHook(() => useMapUrlSync({ debounceMs: 300 }));

      act(() => {
        result.current.updateUrl({ lat: 35, lng: 128, zoom: 10 });
      });
      act(() => {
        vi.advanceTimersByTime(300);
      });

      expect(mockReplace).toHaveBeenCalledWith(expect.any(String), {
        scroll: false
      });
    });

    it('enabled: false 면 updateUrl 호출해도 router.replace 안 한다', () => {
      setupMocks('');
      const { result } = renderHook(() =>
        useMapUrlSync({ enabled: false, debounceMs: 300 })
      );

      act(() => {
        result.current.updateUrl({ lat: 35, lng: 128, zoom: 10 });
      });
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(mockReplace).not.toHaveBeenCalled();
    });
  });

  describe('getShareUrl', () => {
    it('현재 urlState 를 query string 으로 직렬화한 URL 을 반환한다', () => {
      setupMocks('lat=35.1234&lng=128.5678&zoom=12');
      const { result } = renderHook(() => useMapUrlSync());

      const url = result.current.getShareUrl();

      expect(url).toContain('lat=35.1234');
      expect(url).toContain('lng=128.5678');
      expect(url).toContain('zoom=12.0');
      expect(url).toContain('/map');
    });

    it('인자로 state 를 주면 그 state 로 직렬화한다', () => {
      setupMocks('lat=35.1234&lng=128.5678&zoom=12');
      const { result } = renderHook(() => useMapUrlSync());

      const url = result.current.getShareUrl({
        lat: 51.5074,
        lng: -0.1278,
        zoom: 10
      });

      expect(url).toContain('lat=51.5074');
      expect(url).toContain('lng=-0.1278');
      expect(url).toContain('zoom=10.0');
    });
  });
});
