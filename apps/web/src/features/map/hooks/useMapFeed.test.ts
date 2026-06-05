import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { Tombstone } from '@/gql/graphql';

const tombstonesMock = vi.hoisted(() => ({
  result: {
    tombstones: [] as Tombstone[],
    totalCount: 0,
    fetching: false,
    fetchingMore: false,
    error: undefined,
    hasNextPage: false,
    fetchMore: vi.fn(),
    refetch: vi.fn()
  },
  lastArgs: null as unknown
}));

vi.mock('./useTombstonesInViewport', () => ({
  useTombstonesInViewport: (args: unknown) => {
    tombstonesMock.lastArgs = args;
    return tombstonesMock.result;
  }
}));

const intersectionMock = vi.hoisted(() => ({
  ref: vi.fn(),
  isIntersecting: false
}));

vi.mock('@/hooks/use-intersection-observer', () => ({
  useIntersectionObserver: () => ({
    ref: intersectionMock.ref,
    isIntersecting: intersectionMock.isIntersecting,
    entry: null
  })
}));

import { useMapFeed } from './useMapFeed';

function setup(overrides: Partial<Parameters<typeof useMapFeed>[0]> = {}) {
  return renderHook(
    (props: Parameters<typeof useMapFeed>[0]) => useMapFeed(props),
    {
      initialProps: {
        bounds: null,
        ...overrides
      }
    }
  );
}

describe('useMapFeed', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tombstonesMock.result = {
      tombstones: [],
      totalCount: 0,
      fetching: false,
      fetchingMore: false,
      error: undefined,
      hasNextPage: false,
      fetchMore: vi.fn(),
      refetch: vi.fn()
    };
    tombstonesMock.lastArgs = null;
    intersectionMock.ref = vi.fn();
    intersectionMock.isIntersecting = false;
  });

  describe('초기 상태', () => {
    it('기본값은 sort=hot, mainTab=graves, category/hashtag=null 이다', () => {
      const { result } = setup();
      expect(result.current.sort).toBe('hot');
      expect(result.current.mainTab).toBe('graves');
      expect(result.current.category).toBeNull();
      expect(result.current.hashtag).toBeNull();
    });

    it('initialHashtag / initialCategory 로 초기화한다', () => {
      const { result } = setup({
        bounds: null,
        initialHashtag: '#cat',
        initialCategory: 'work'
      });
      expect(result.current.hashtag).toBe('#cat');
      expect(result.current.category).toBe('work');
    });

    it('filters 는 sort/category/hashtag 를 묶은 객체이다', () => {
      const { result } = setup({
        bounds: null,
        initialHashtag: '#x',
        initialCategory: 'love'
      });
      expect(result.current.filters).toEqual({
        sort: 'hot',
        category: 'love',
        hashtag: '#x'
      });
    });
  });

  describe('setters', () => {
    it('setSort/setCategory/setHashtag 가 상태를 변경한다', () => {
      const { result } = setup();
      act(() => result.current.setSort('new'));
      act(() => result.current.setCategory('career'));
      act(() => result.current.setHashtag('#a'));
      expect(result.current.sort).toBe('new');
      expect(result.current.category).toBe('career');
      expect(result.current.hashtag).toBe('#a');
    });

    it('clearFilters 는 sort=hot, category=null, hashtag=null 로 리셋한다', () => {
      const { result } = setup({
        bounds: null,
        initialHashtag: '#x',
        initialCategory: 'work'
      });
      act(() => result.current.setSort('respect'));
      act(() => result.current.clearFilters());
      expect(result.current.sort).toBe('hot');
      expect(result.current.category).toBeNull();
      expect(result.current.hashtag).toBeNull();
    });
  });

  describe('핸들러', () => {
    it('handleSortChange 는 setSort 와 동일하게 sort 를 변경한다', () => {
      const { result } = setup();
      act(() => result.current.handleSortChange('respect'));
      expect(result.current.sort).toBe('respect');
    });

    it('setMainTab 으로 mainTab 을 변경할 수 있다', () => {
      const { result } = setup();
      act(() => result.current.setMainTab('places'));
      expect(result.current.mainTab).toBe('places');
    });
  });

  describe('useTombstonesInViewport 연동', () => {
    it('bounds + filters + initialData 를 전달한다', () => {
      const bounds = {
        northEast: { lat: 1, lng: 1 },
        southWest: { lat: 0, lng: 0 }
      };
      const initialTombstones = [{ id: 't1' } as Tombstone];
      setup({
        bounds,
        initialHashtag: '#x',
        initialCategory: 'love',
        initialTombstones,
        initialTotalCount: 42
      });
      expect(tombstonesMock.lastArgs).toMatchObject({
        bounds,
        sort: 'hot',
        category: 'love',
        hashtag: '#x',
        first: 20,
        initialData: initialTombstones,
        initialTotalCount: 42
      });
    });

    it('tombstones/totalCount/fetching/fetchingMore/hasNextPage/fetchMore 를 그대로 노출한다', () => {
      const fetchMore = vi.fn();
      tombstonesMock.result = {
        tombstones: [{ id: 'a' } as Tombstone],
        totalCount: 7,
        fetching: true,
        fetchingMore: true,
        error: undefined,
        hasNextPage: true,
        fetchMore,
        refetch: vi.fn()
      };
      const { result } = setup();
      expect(result.current.tombstones).toEqual([{ id: 'a' }]);
      expect(result.current.totalCount).toBe(7);
      expect(result.current.fetching).toBe(true);
      expect(result.current.fetchingMore).toBe(true);
      expect(result.current.hasNextPage).toBe(true);
      expect(result.current.fetchMore).toBe(fetchMore);
    });
  });

  describe('infinite scroll', () => {
    it('isIntersecting + hasNextPage + !fetchingMore 일 때 fetchMore 호출', () => {
      const fetchMore = vi.fn();
      tombstonesMock.result = {
        ...tombstonesMock.result,
        hasNextPage: true,
        fetchingMore: false,
        fetchMore
      };
      intersectionMock.isIntersecting = true;
      setup();
      expect(fetchMore).toHaveBeenCalledTimes(1);
    });

    it('hasNextPage=false 면 fetchMore 호출하지 않는다', () => {
      const fetchMore = vi.fn();
      tombstonesMock.result = {
        ...tombstonesMock.result,
        hasNextPage: false,
        fetchingMore: false,
        fetchMore
      };
      intersectionMock.isIntersecting = true;
      setup();
      expect(fetchMore).not.toHaveBeenCalled();
    });

    it('fetchingMore=true 면 fetchMore 호출하지 않는다', () => {
      const fetchMore = vi.fn();
      tombstonesMock.result = {
        ...tombstonesMock.result,
        hasNextPage: true,
        fetchingMore: true,
        fetchMore
      };
      intersectionMock.isIntersecting = true;
      setup();
      expect(fetchMore).not.toHaveBeenCalled();
    });

    it('loadMoreRef 는 intersection observer 의 ref 를 그대로 노출한다', () => {
      const { result } = setup();
      expect(result.current.loadMoreRef).toBe(intersectionMock.ref);
    });
  });
});
