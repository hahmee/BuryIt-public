import type { BurialStyle } from '@/gql/graphql';
import type { burialStyleIds } from '../schemas/burial.schema';

// Re-export category converters from centralized constants
export {
  categoryIdToEnum,
  enumToCategoryId,
  getCategoryByEnum,
  getCategoryIcon,
  getCategoryLabel,
  normalizeCategory
} from '@/constants/categories';

type BurialStyleId = (typeof burialStyleIds)[number];

// 프론트엔드 ID → 백엔드 Enum 변환
export const burialStyleToEnum: Record<BurialStyleId, BurialStyle> = {
  tombstone: 'TOMBSTONE',
  mummy: 'MUMMY',
  viking: 'VIKING',
  'dia-de-muertos': 'DIA_DE_MUERTOS',
  'sky-lantern': 'SKY_LANTERN',
  'burial-mound': 'BURIAL_MOUND',
  coffin: 'COFFIN',
  urn: 'URN',
  ghost: 'GHOST'
};

// 백엔드 Enum → 프론트엔드 ID 변환
export const enumToBurialStyle: Record<BurialStyle, BurialStyleId> = {
  TOMBSTONE: 'tombstone',
  MUMMY: 'mummy',
  VIKING: 'viking',
  DIA_DE_MUERTOS: 'dia-de-muertos',
  SKY_LANTERN: 'sky-lantern',
  BURIAL_MOUND: 'burial-mound',
  COFFIN: 'coffin',
  URN: 'urn',
  GHOST: 'ghost'
};

// 헬퍼 함수: 백엔드 스타일 문자열 → 프론트엔드 ID (fallback: tombstone)
export function getBurialStyleId(backendStyle: string): BurialStyleId {
  return (
    (enumToBurialStyle as Record<string, BurialStyleId>)[backendStyle] ||
    'tombstone'
  );
}
