import { ENUM_TO_ID } from '@/constants/categories';
import type { CategoryKey } from '@/components/ui/category-stack';
import type { TombstoneCategory } from '@/gql/graphql';

const TOP_N = 2;

export function categoryToKey(category: TombstoneCategory): CategoryKey {
  return (ENUM_TO_ID[category] || 'other') as CategoryKey;
}

/**
 * 묘비 목록의 카테고리 분포를 집계해 상위 N개를 반환한다.
 * 장소 상세 페이지의 카테고리 뱃지 스택 등에서 사용.
 */
export function aggregateCategories(
  tombstones: Array<{ category?: TombstoneCategory | null }>
): Array<{ key: CategoryKey; count: number }> {
  const counts: Partial<Record<CategoryKey, number>> = {};

  for (const t of tombstones) {
    if (!t.category) continue;
    const key = categoryToKey(t.category);
    counts[key] = (counts[key] || 0) + 1;
  }

  return Object.entries(counts)
    .map(([key, count]) => ({ key: key as CategoryKey, count: count! }))
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_N);
}
