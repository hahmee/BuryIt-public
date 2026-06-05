import { describe, it, expect, beforeEach } from 'vitest';
import { useExploreStore } from './exploreStore';

const initialSnapshot = useExploreStore.getState();

describe('exploreStore', () => {
  beforeEach(() => {
    useExploreStore.setState(initialSnapshot, true);
  });

  describe('탭 전환', () => {
    it("초기 activeTab 은 'hot' 이다", () => {
      // GIVEN - 초기 상태
      // WHEN - 아무 액션도 없음
      // THEN
      expect(useExploreStore.getState().filters.activeTab).toBe('hot');
    });

    it("setActiveTab('trending') 호출 시 activeTab 만 변한다", () => {
      // GIVEN
      const { setActiveTab } = useExploreStore.getState();
      // WHEN
      setActiveTab('trending');
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.activeTab).toBe('trending');
      expect(filters.searchQuery).toBe('');
      expect(filters.debouncedQuery).toBe('');
      expect(filters.selectedCountry).toBe('South Korea');
      expect(filters.selectedCategory).toBeNull();
    });

    it('setActiveTab 호출 시 searchQuery · debouncedQuery 는 reset 되지 않는다 (탭 전환은 검색어를 보존한다)', () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: {
          ...state.filters,
          searchQuery: 'keyword',
          debouncedQuery: 'keyword'
        }
      }));
      const { setActiveTab } = useExploreStore.getState();
      // WHEN
      setActiveTab('category');
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.searchQuery).toBe('keyword');
      expect(filters.debouncedQuery).toBe('keyword');
    });
  });

  describe('검색어 이원화', () => {
    it("setSearchQuery('foo') 호출 시 searchQuery 가 'foo' 가 되고 debouncedQuery 는 여전히 '' 이다", () => {
      // GIVEN
      const { setSearchQuery } = useExploreStore.getState();
      // WHEN
      setSearchQuery('foo');
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.searchQuery).toBe('foo');
      expect(filters.debouncedQuery).toBe('');
    });

    it("setDebouncedQuery('foo') 호출 시 debouncedQuery 만 변하고 searchQuery 는 그대로다", () => {
      // GIVEN
      const { setDebouncedQuery } = useExploreStore.getState();
      // WHEN
      setDebouncedQuery('foo');
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.debouncedQuery).toBe('foo');
      expect(filters.searchQuery).toBe('');
    });

    it("clearSearch() 호출 시 searchQuery 와 debouncedQuery 가 동시에 '' 로 reset 된다", () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: {
          ...state.filters,
          searchQuery: 'keyword',
          debouncedQuery: 'keyword'
        }
      }));
      const { clearSearch } = useExploreStore.getState();
      // WHEN
      clearSearch();
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.searchQuery).toBe('');
      expect(filters.debouncedQuery).toBe('');
    });

    it('clearSearch() 호출 시 activeTab · selectedCountry · selectedCategory 는 영향 없다', () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: {
          ...state.filters,
          activeTab: 'trending',
          selectedCountry: 'US',
          selectedCategory: 'Travel',
          searchQuery: 'keyword',
          debouncedQuery: 'keyword'
        }
      }));
      const { clearSearch } = useExploreStore.getState();
      // WHEN
      clearSearch();
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.activeTab).toBe('trending');
      expect(filters.selectedCountry).toBe('US');
      expect(filters.selectedCategory).toBe('Travel');
    });
  });

  describe('국가/카테고리 필터', () => {
    it("setSelectedCountry('US') 호출 시 selectedCountry 만 변한다", () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: {
          ...state.filters,
          activeTab: 'trending',
          searchQuery: 'keyword',
          selectedCategory: 'Travel'
        }
      }));
      const { setSelectedCountry } = useExploreStore.getState();
      // WHEN
      setSelectedCountry('US');
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.selectedCountry).toBe('US');
      expect(filters.activeTab).toBe('trending');
      expect(filters.searchQuery).toBe('keyword');
      expect(filters.selectedCategory).toBe('Travel');
    });

    it("setSelectedCategory('Travel') 호출 시 selectedCategory 만 변한다", () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: {
          ...state.filters,
          activeTab: 'category',
          searchQuery: 'keyword',
          selectedCountry: 'US'
        }
      }));
      const { setSelectedCategory } = useExploreStore.getState();
      // WHEN
      setSelectedCategory('Travel');
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.selectedCategory).toBe('Travel');
      expect(filters.activeTab).toBe('category');
      expect(filters.searchQuery).toBe('keyword');
      expect(filters.selectedCountry).toBe('US');
    });

    it('setSelectedCategory(null) 호출 시 카테고리 선택이 해제된다', () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: { ...state.filters, selectedCategory: 'Travel' }
      }));
      const { setSelectedCategory } = useExploreStore.getState();
      // WHEN
      setSelectedCategory(null);
      // THEN
      expect(useExploreStore.getState().filters.selectedCategory).toBeNull();
    });
  });

  describe('bulk 갱신과 reset', () => {
    it("setFilters({ activeTab: 'category', selectedCategory: 'Food' }) 호출 시 두 필드만 변한다", () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: {
          ...state.filters,
          searchQuery: 'keyword',
          debouncedQuery: 'keyword',
          selectedCountry: 'US'
        }
      }));
      const { setFilters } = useExploreStore.getState();
      // WHEN
      setFilters({ activeTab: 'category', selectedCategory: 'Food' });
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.activeTab).toBe('category');
      expect(filters.selectedCategory).toBe('Food');
      expect(filters.searchQuery).toBe('keyword');
      expect(filters.debouncedQuery).toBe('keyword');
      expect(filters.selectedCountry).toBe('US');
    });

    it("clearFilters() 호출 시 모든 필드가 초기값으로 reset 된다 (selectedCountry 도 'South Korea' 로)", () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: {
          ...state.filters,
          activeTab: 'trending',
          searchQuery: 'keyword',
          debouncedQuery: 'keyword',
          selectedCountry: 'US',
          selectedCategory: 'Travel'
        }
      }));
      const { clearFilters } = useExploreStore.getState();
      // WHEN
      clearFilters();
      // THEN
      const { filters } = useExploreStore.getState();
      expect(filters.activeTab).toBe('hot');
      expect(filters.searchQuery).toBe('');
      expect(filters.debouncedQuery).toBe('');
      expect(filters.selectedCountry).toBe('South Korea');
      expect(filters.selectedCategory).toBeNull();
    });
  });

  describe('isSearching computed', () => {
    it('isSearching() 는 searchQuery 길이가 0 이면 false 다', () => {
      // GIVEN - 초기 searchQuery: ''
      // WHEN
      const result = useExploreStore.getState().isSearching();
      // THEN
      expect(result).toBe(false);
    });

    it('isSearching() 는 searchQuery 길이가 1 이면 false 다 (임계값 미만)', () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: { ...state.filters, searchQuery: 'a' }
      }));
      // WHEN
      const result = useExploreStore.getState().isSearching();
      // THEN
      expect(result).toBe(false);
    });

    it('isSearching() 는 searchQuery 길이가 2 이상이면 true 다', () => {
      // GIVEN
      useExploreStore.setState((state) => ({
        filters: { ...state.filters, searchQuery: 'ab' }
      }));
      // WHEN
      const result = useExploreStore.getState().isSearching();
      // THEN
      expect(result).toBe(true);
    });

    it('isSearching() 는 debouncedQuery 가 아닌 searchQuery 기준이다', () => {
      // GIVEN - searchQuery 가 짧고 debouncedQuery 가 길 때
      useExploreStore.setState((state) => ({
        filters: {
          ...state.filters,
          searchQuery: 'a',
          debouncedQuery: 'long query'
        }
      }));
      // WHEN
      const result = useExploreStore.getState().isSearching();
      // THEN - searchQuery 기준이므로 false
      expect(result).toBe(false);
    });
  });
});
