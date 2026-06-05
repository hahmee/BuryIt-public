/**
 * Tombstone Categories - 중앙 집중 관리 (v5)
 *
 * 모든 페이지에서 이 파일에서 import해서 사용
 */

import type { TombstoneCategory } from '@/gql/graphql';

// ============================================
// Category 정의
// ============================================

export interface CategoryDefinition {
  /** Frontend ID (lowercase, kebab-case) */
  id: CategoryId;
  /** Backend GraphQL Enum value */
  enumValue: TombstoneCategory;
  /** Display label (English) */
  label: string;
  /** Phosphor icon name (PascalCase) */
  icon: string;
  /** Korean label */
  labelKo: string;
  /** Description/examples */
  description: string;
  /** Tone/vibe of this category */
  tone: string;
  /** Tailwind badge color classes (bg/text/border) */
  color: string;
}

// Frontend에서 사용하는 ID (URL, form value 등)
export const CATEGORY_IDS = [
  'relationships',
  'fails',
  'cringe',
  'regrets',
  'secrets',
  'dreams',
  'old-me',
  'loss',
  'other'
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

// ============================================
// Categories 정의 v5 (순서 = UI 표시 순서)
// ============================================

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'relationships',
    enumValue: 'RELATIONSHIPS',
    label: 'Relationships',
    icon: 'HeartBreak',
    labelKo: '관계',
    description: '이별, 거절, 우정, 가족',
    tone: '슬픔',
    color: 'bg-pink-500/20 text-pink-400 border-pink-500/30'
  },
  {
    id: 'fails',
    enumValue: 'FAILURES',
    label: 'Fails',
    icon: 'Skull',
    labelKo: '실패',
    description: '다이어트, 시험, 면접, 직장, 돈, 번아웃',
    tone: '자조',
    color: 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  },
  {
    id: 'cringe',
    enumValue: 'CRINGE',
    label: 'Cringe',
    icon: 'SmileyNervous',
    labelKo: '흑역사',
    description: '민망한 순간, 실수, 술자리 망언',
    tone: '유머',
    color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  },
  {
    id: 'regrets',
    enumValue: 'REGRETS',
    label: 'Regrets',
    icon: 'SmileySad',
    labelKo: '후회',
    description: '놓친 기회, 하지 말걸, 할걸',
    tone: '성찰',
    color: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  },
  {
    id: 'secrets',
    enumValue: 'SECRETS',
    label: 'Secrets',
    icon: 'Lock',
    labelKo: '비밀',
    description: '고백, 아무도 모르는 것, 거짓말',
    tone: '해방',
    color: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  },
  {
    id: 'dreams',
    enumValue: 'DREAMS',
    label: 'Dreams',
    icon: 'Star',
    labelKo: '꿈',
    description: '포기한 꿈, 바뀐 목표',
    tone: '성장',
    color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'old-me',
    enumValue: 'OLD_ME',
    label: 'Old Me',
    icon: 'Butterfly',
    labelKo: '과거의 나',
    description: '옛날 습관, 예전 정체성, 성장',
    tone: '변화',
    color: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  },
  {
    id: 'loss',
    enumValue: 'LOSS',
    label: 'Loss',
    icon: 'Flame',
    labelKo: '상실',
    description: '사별, 잃어버린 것, 이별',
    tone: '치유',
    color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
  },
  {
    id: 'other',
    enumValue: 'OTHER',
    label: 'Other',
    icon: 'DotsThree',
    labelKo: '기타',
    description: '나머지 전부',
    tone: '-',
    color: 'bg-teal-500/20 text-teal-400 border-teal-500/30'
  }
];

// ============================================
// Lookup Maps (빠른 접근용)
// ============================================

/** ID로 카테고리 찾기 */
export const CATEGORY_BY_ID: Record<CategoryId, CategoryDefinition> =
  CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    },
    {} as Record<CategoryId, CategoryDefinition>
  );

/** Enum으로 카테고리 찾기 */
export const CATEGORY_BY_ENUM: Partial<
  Record<TombstoneCategory, CategoryDefinition>
> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.enumValue] = cat;
    return acc;
  },
  {} as Partial<Record<TombstoneCategory, CategoryDefinition>>
);

// ============================================
// Converters (ID ↔ Enum)
// ============================================

/** Frontend ID → Backend Enum */
export const categoryIdToEnum: Record<CategoryId, TombstoneCategory> =
  CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat.enumValue;
      return acc;
    },
    {} as Record<CategoryId, TombstoneCategory>
  );

/** Backend Enum → Frontend ID */
export const enumToCategoryId: Partial<Record<TombstoneCategory, CategoryId>> =
  CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.enumValue] = cat.id;
      return acc;
    },
    {} as Partial<Record<TombstoneCategory, CategoryId>>
  );

// ============================================
// Enum → ID 매핑
// ============================================

/** Enum → 카테고리 ID 매핑 */
export const ENUM_TO_ID: Record<string, CategoryId> = {
  RELATIONSHIPS: 'relationships',
  FAILURES: 'fails',
  CRINGE: 'cringe',
  REGRETS: 'regrets',
  SECRETS: 'secrets',
  DREAMS: 'dreams',
  OLD_ME: 'old-me',
  LOSS: 'loss',
  OTHER: 'other'
};

// ============================================
// Helper Functions
// ============================================

/** Get category by ID, returns undefined if not found */
export function getCategoryById(id: string): CategoryDefinition | undefined {
  return CATEGORY_BY_ID[id as CategoryId];
}

/**
 * Get category by Enum
 */
export function getCategoryByEnum(
  enumValue: TombstoneCategory | string | null | undefined
): CategoryDefinition | undefined {
  if (!enumValue) return undefined;

  // 직접 매칭 시도
  if (enumValue in CATEGORY_BY_ENUM) {
    return CATEGORY_BY_ENUM[enumValue as TombstoneCategory];
  }

  // Enum → 카테고리 ID → 카테고리 정의
  const categoryId = ENUM_TO_ID[enumValue];
  if (categoryId) {
    return CATEGORY_BY_ID[categoryId];
  }

  return undefined;
}

/** Get icon name for category enum (fallback: Question) */
export function getCategoryIcon(
  enumValue: TombstoneCategory | string | null | undefined
): string {
  return getCategoryByEnum(enumValue)?.icon ?? 'Question';
}

/** Get label for category enum */
export function getCategoryLabel(
  enumValue: TombstoneCategory | string | null | undefined
): string {
  return getCategoryByEnum(enumValue)?.label ?? 'Other';
}

/** Normalize enum to valid enum value */
export function normalizeCategory(
  enumValue: TombstoneCategory | string | null | undefined
): TombstoneCategory | undefined {
  if (!enumValue) return undefined;
  const category = getCategoryByEnum(enumValue);
  return category?.enumValue;
}
