import { describe, it, expect, beforeEach } from 'vitest';
import { useFeedStore } from './feedStore';

const initialSnapshot = useFeedStore.getState();

describe('feedStore', () => {
  beforeEach(() => {
    useFeedStore.setState(initialSnapshot, true);
  });

  describe('필터 setter — 독립성', () => {
    it("초기 country 는 'all' 이다", () => {
      // GIVEN - 초기 상태
      // WHEN - 아무 액션도 없음
      // THEN
      expect(useFeedStore.getState().filters.country).toBe('all');
    });

    it("setCountry('US') 호출 시 country 가 'US' 로 바뀐다", () => {
      // GIVEN
      const { setCountry } = useFeedStore.getState();
      // WHEN
      setCountry('US');
      // THEN
      expect(useFeedStore.getState().filters.country).toBe('US');
    });

    it('setCountry 호출 시 hashtag · sortBy · searchQuery 는 변하지 않는다', () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: {
          ...state.filters,
          hashtag: '#trip',
          sortBy: 'new',
          searchQuery: 'keyword'
        }
      }));
      const { setCountry } = useFeedStore.getState();
      // WHEN
      setCountry('KR');
      // THEN
      const { filters } = useFeedStore.getState();
      expect(filters.hashtag).toBe('#trip');
      expect(filters.sortBy).toBe('new');
      expect(filters.searchQuery).toBe('keyword');
    });

    it("setHashtag('#trip') 호출 시 hashtag 만 변하고 다른 필드는 그대로다", () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: {
          ...state.filters,
          country: 'US',
          sortBy: 'top',
          searchQuery: 'keyword'
        }
      }));
      const { setHashtag } = useFeedStore.getState();
      // WHEN
      setHashtag('#trip');
      // THEN
      const { filters } = useFeedStore.getState();
      expect(filters.hashtag).toBe('#trip');
      expect(filters.country).toBe('US');
      expect(filters.sortBy).toBe('top');
      expect(filters.searchQuery).toBe('keyword');
    });

    it("setSortBy('top') 호출 시 sortBy 만 변한다", () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: {
          ...state.filters,
          country: 'US',
          hashtag: '#trip',
          searchQuery: 'keyword'
        }
      }));
      const { setSortBy } = useFeedStore.getState();
      // WHEN
      setSortBy('top');
      // THEN
      const { filters } = useFeedStore.getState();
      expect(filters.sortBy).toBe('top');
      expect(filters.country).toBe('US');
      expect(filters.hashtag).toBe('#trip');
      expect(filters.searchQuery).toBe('keyword');
    });

    it("setSearchQuery('keyword') 호출 시 searchQuery 만 변한다", () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: {
          ...state.filters,
          country: 'US',
          hashtag: '#trip',
          sortBy: 'top'
        }
      }));
      const { setSearchQuery } = useFeedStore.getState();
      // WHEN
      setSearchQuery('keyword');
      // THEN
      const { filters } = useFeedStore.getState();
      expect(filters.searchQuery).toBe('keyword');
      expect(filters.country).toBe('US');
      expect(filters.hashtag).toBe('#trip');
      expect(filters.sortBy).toBe('top');
    });
  });

  describe('bulk 갱신', () => {
    it("setFilters({ country: 'KR', sortBy: 'new' }) 호출 시 두 필드만 변하고 나머지는 그대로다", () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: { ...state.filters, hashtag: '#test', searchQuery: 'query' }
      }));
      const { setFilters } = useFeedStore.getState();
      // WHEN
      setFilters({ country: 'KR', sortBy: 'new' });
      // THEN
      const { filters } = useFeedStore.getState();
      expect(filters.country).toBe('KR');
      expect(filters.sortBy).toBe('new');
      expect(filters.hashtag).toBe('#test');
      expect(filters.searchQuery).toBe('query');
    });

    it('setFilters({}) 호출 시 어떤 필드도 변하지 않는다', () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: {
          ...state.filters,
          country: 'US',
          hashtag: '#trip',
          sortBy: 'top',
          searchQuery: 'keyword'
        }
      }));
      const before = useFeedStore.getState().filters;
      const { setFilters } = useFeedStore.getState();
      // WHEN
      setFilters({});
      // THEN
      expect(useFeedStore.getState().filters).toEqual(before);
    });
  });

  describe('reset 과 computed', () => {
    it('clearFilters() 호출 시 모든 필드가 초기값으로 reset 된다', () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: {
          ...state.filters,
          country: 'US',
          hashtag: '#trip',
          sortBy: 'top',
          searchQuery: 'keyword'
        }
      }));
      const { clearFilters } = useFeedStore.getState();
      // WHEN
      clearFilters();
      // THEN
      const { filters } = useFeedStore.getState();
      expect(filters.country).toBe('all');
      expect(filters.hashtag).toBeNull();
      expect(filters.sortBy).toBe('hot');
      expect(filters.searchQuery).toBeNull();
    });

    it('hasActiveFilters() 는 모든 필드가 초기값이면 false 를 반환한다', () => {
      // GIVEN - 초기 상태 (country: 'all', hashtag: null, sortBy: 'hot', searchQuery: null)
      // WHEN
      const result = useFeedStore.getState().hasActiveFilters();
      // THEN
      expect(result).toBe(false);
    });

    it("hasActiveFilters() 는 country !== 'all' 이면 true 를 반환한다", () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: { ...state.filters, country: 'US' }
      }));
      // WHEN
      const result = useFeedStore.getState().hasActiveFilters();
      // THEN
      expect(result).toBe(true);
    });

    it('hasActiveFilters() 는 hashtag 가 null 이 아니면 true 를 반환한다', () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: { ...state.filters, hashtag: '#trip' }
      }));
      // WHEN
      const result = useFeedStore.getState().hasActiveFilters();
      // THEN
      expect(result).toBe(true);
    });

    it('hasActiveFilters() 는 searchQuery 가 null 이 아니면 true 를 반환한다', () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: { ...state.filters, searchQuery: 'keyword' }
      }));
      // WHEN
      const result = useFeedStore.getState().hasActiveFilters();
      // THEN
      expect(result).toBe(true);
    });

    it('hasActiveFilters() 는 sortBy 변경만 있으면 false 를 반환한다 (sortBy 는 항상 값이 있으므로)', () => {
      // GIVEN
      useFeedStore.setState((state) => ({
        filters: { ...state.filters, sortBy: 'top' }
      }));
      // WHEN
      const result = useFeedStore.getState().hasActiveFilters();
      // THEN
      expect(result).toBe(false);
    });
  });
});
