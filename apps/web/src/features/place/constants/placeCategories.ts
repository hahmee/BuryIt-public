/**
 * Google Places API types를 UI 카테고리로 그룹핑
 * https://developers.google.com/maps/documentation/places/web-service/supported_types
 */

// 랜드마크 카테고리별 Google Place types 매핑
export const LANDMARK_CATEGORIES = {
  attractions: [
    'tourist_attraction',
    'landmark',
    'monument',
    'amusement_park',
    'stadium',
    'theme_park'
  ],
  culture: [
    'museum',
    'art_gallery',
    'library',
    'performing_arts_theater',
    'cultural_center',
    'movie_theater'
  ],
  nature: [
    'park',
    'zoo',
    'aquarium',
    'botanical_garden',
    'national_park',
    'campground'
  ],
  religious: [
    'church',
    'mosque',
    'synagogue',
    'hindu_temple',
    'buddhist_temple',
    'place_of_worship'
  ]
} as const;

// 카테고리 메타데이터 (UI용)
export const LANDMARK_CATEGORY_META = {
  all: { label: 'All', icon: 'Globe' },
  attractions: { label: 'Attractions', icon: 'Landmark' },
  culture: { label: 'Culture', icon: 'Building' },
  nature: { label: 'Nature', icon: 'Trees' },
  religious: { label: 'Religious', icon: 'Church' }
} as const;

// 전체 랜드마크 타입 (모든 카테고리 합친 것)
export const ALL_LANDMARK_TYPES = [
  ...LANDMARK_CATEGORIES.attractions,
  ...LANDMARK_CATEGORIES.culture,
  ...LANDMARK_CATEGORIES.nature,
  ...LANDMARK_CATEGORIES.religious
] as const;

// 타입 정의
export type LandmarkCategoryKey = keyof typeof LANDMARK_CATEGORIES;
export type LandmarkType = (typeof ALL_LANDMARK_TYPES)[number];

// 카테고리별 types 가져오기
export function getTypesByCategory(
  category: LandmarkCategoryKey | 'all'
): string[] {
  if (category === 'all') {
    return [...ALL_LANDMARK_TYPES];
  }
  return [...LANDMARK_CATEGORIES[category]];
}

// 특정 type이 어느 카테고리에 속하는지 찾기
export function getCategoryByType(
  type: string
): LandmarkCategoryKey | undefined {
  for (const [category, types] of Object.entries(LANDMARK_CATEGORIES)) {
    if ((types as readonly string[]).includes(type)) {
      return category as LandmarkCategoryKey;
    }
  }
  return undefined;
}
