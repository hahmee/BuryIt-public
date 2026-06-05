import type { TombstoneSortField } from '@/gql/graphql';
import type { SortOption, CountryFilter } from '../types';

/**
 * 프론트 정렬 옵션 → GraphQL enum 변환
 */
export const sortOptionToField: Record<SortOption, TombstoneSortField> = {
  new: 'CREATED_AT', // 최신순
  top: 'RESPECT_COUNT', // Respects 많은 순
  hot: 'HOT', // 화제순
  rising: 'RISING' // 급상승
};

/**
 * 정렬 옵션 라벨
 */
export const sortOptionLabels: Record<SortOption, string> = {
  new: 'Latest',
  top: 'Top',
  hot: 'Hot',
  rising: 'Rising'
};

/**
 * Country 필터 → GraphQL country 필터 값 변환
 * 'all'이면 undefined (필터 없음)
 */
export function countryFilterToValue(
  country: CountryFilter
): string | undefined {
  return country === 'all' ? undefined : country;
}

/**
 * Country 코드 → 표시용 라벨
 */
export function countryToLabel(country: CountryFilter): string {
  if (country === 'all') return 'All Countries';
  // ISO 코드를 국가명으로 변환 (필요시 확장)
  const countryNames: Record<string, string> = {
    KR: 'South Korea',
    US: 'United States',
    JP: 'Japan',
    CN: 'China',
    GB: 'United Kingdom',
    DE: 'Germany',
    FR: 'France'
  };
  return countryNames[country] || country;
}
