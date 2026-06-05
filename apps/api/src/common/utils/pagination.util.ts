/**
 * Pagination 유틸리티
 * 클라이언트에서 보내는 값을 안전한 범위로 제한
 */

export const PAGINATION_LIMITS = {
  DEFAULT_FIRST: 20,
  MAX_FIRST: 100,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  DEFAULT_HOT_LIMIT: 5,
  MAX_HOT_LIMIT: 20,
  DEFAULT_RELATED_LIMIT: 5,
  MAX_RELATED_LIMIT: 20,
  DEFAULT_MAP_LIMIT: 100,
  MAX_MAP_LIMIT: 500,
} as const;

/**
 * first 값을 안전한 범위로 제한
 */
export function clampFirst(
  first: number,
  max = PAGINATION_LIMITS.MAX_FIRST,
): number {
  return Math.min(Math.max(1, first), max);
}

/**
 * limit 값을 안전한 범위로 제한
 */
export function clampLimit(limit: number, max: number): number {
  return Math.min(Math.max(1, limit), max);
}

/**
 * offset 값을 0 이상으로 제한
 */
export function clampOffset(offset: number): number {
  return Math.max(0, offset);
}

// ============================================
// Cursor-based Pagination Response Builder
// ============================================

/**
 * 페이지네이션 응답 빌더 옵션
 */
export interface PaginatedResponseOptions<T> {
  /** 조회된 아이템 목록 */
  items: T[];
  /** 요청한 first 값 */
  first: number;
  /** 커서 (이전 페이지 마지막 ID) */
  after?: string;
  /** 전체 아이템 수 */
  totalCount: number;
  /** 아이템에서 커서 추출 함수 */
  getCursor: (item: T) => string;
}

/**
 * 페이지네이션 응답 타입
 */
export interface PaginatedResponse<T> {
  edges: Array<{ node: T; cursor: string }>;
  pageInfo: {
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    startCursor: string | null;
    endCursor: string | null;
  };
  totalCount: number;
}

/**
 * Relay-style 커서 기반 페이지네이션 응답 빌더
 *
 * @example
 * const tombstones = await prisma.tombstone.findMany({ ... });
 * return buildPaginatedResponse({
 *   items: tombstones,
 *   first,
 *   after,
 *   totalCount,
 *   getCursor: (t) => t.id,
 * });
 */
export function buildPaginatedResponse<T>(
  options: PaginatedResponseOptions<T>,
): PaginatedResponse<T> {
  const { items, first, after, totalCount, getCursor } = options;

  const edges = items.map((item) => ({
    node: item,
    cursor: getCursor(item),
  }));

  return {
    edges,
    pageInfo: {
      hasNextPage: items.length === first,
      hasPreviousPage: !!after,
      startCursor: edges[0]?.cursor ?? null,
      endCursor: edges[edges.length - 1]?.cursor ?? null,
    },
    totalCount,
  };
}
