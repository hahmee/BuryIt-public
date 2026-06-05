/**
 * 캐시 TTL 상수 (초 단위)
 */
export const CACHE_TTL = {
  /** 트렌딩 해시태그 캐시 (5분) */
  TRENDING: 5 * 60,
  /** Hot Spots 캐시 (5분) */
  HOT_SPOTS: 5 * 60,
  /** Hot Places 뷰포트 캐시 (1분) */
  HOT_PLACES_BOUNDS: 60,
  /** 오늘 통계 캐시 (5분) */
  TODAY_STATS: 5 * 60,
  /** Hot Right Now 캐시 (5분) */
  HOT_RIGHT_NOW: 5 * 60,
  /** 인기 장소 캐시 (5분) */
  POPULAR_PLACES: 5 * 60,
} as const;

/**
 * Rate Limiting 설정
 */
export const RATE_LIMITS = {
  /** 일반 API 요청 제한 */
  GENERAL: {
    windowMs: 1 * 60 * 1000, // 1분
    max: 100, // IP당 100 요청
  },
  /** 인증 관련 요청 제한 (더 엄격) */
  AUTH: {
    windowMs: 15 * 60 * 1000, // 15분
    max: 10, // 로그인/회원가입 시도 10회
  },
  /** GraphQL 요청 제한 */
  GRAPHQL: {
    windowMs: 1 * 60 * 1000, // 1분
    max: 60, // IP당 60 요청
  },
} as const;

/**
 * 페이지네이션 제한 (기존 pagination.util.ts와 일치)
 */
export const PAGINATION = {
  DEFAULT_FIRST: 20,
  MAX_FIRST: 100,
  MAX_MAP_LIMIT: 500,
  MAX_HOT_LIMIT: 50,
  MAX_RELATED_LIMIT: 20,
  MAX_OFFSET: 1000,
} as const;
