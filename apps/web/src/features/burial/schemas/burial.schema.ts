import { z } from 'zod';
import { CATEGORY_IDS, type CategoryId } from '@/constants/categories';

export const burialStyleIds = [
  'tombstone',
  'mummy',
  'viking',
  'dia-de-muertos',
  'sky-lantern',
  'burial-mound',
  'coffin',
  'urn',
  'ghost'
] as const;

// 카테고리는 중앙 상수에서 가져옴
export const categoryIds = CATEGORY_IDS;
export type { CategoryId };

export const burialSchema = z.object({
  // Burial style (required)
  burialStyle: z.enum(burialStyleIds, {
    required_error: 'Please select a burial style'
  }),
  // Category (optional)
  category: z.enum(categoryIds).optional(),
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),
  birthDate: z.date().optional(), // When it was born (optional)
  deathDate: z.date({
    required_error: 'Please select when it died'
  }),
  story: z
    .string()
    .min(10, 'Story must be at least 10 characters')
    .max(500, 'Story must be less than 500 characters'),
  // 위치 정보 (필수)
  location: z.object(
    {
      name: z.string(),
      lat: z.number(),
      lng: z.number(),
      continent: z.string().optional(),
      country: z.string().optional(),
      state: z.string().optional(),
      city: z.string().optional(),
      district: z.string().optional(),
      postcode: z.string().optional(),
      address: z.string().optional(),
      // Place tagging
      googlePlaceId: z.string().optional(), // POI 선택 시 Google Place ID
      placeName: z.string().optional(), // 선택한 POI 이름
      placeNameEn: z.string().optional(), // POI 영어 이름 (slug 생성용)
      placeTypes: z.array(z.string()).optional(), // 장소 유형 배열
      placePrimaryType: z.string().optional() // 대표 장소 유형
    },
    { required_error: 'Please select a location' }
  ),
  // 선택 사항
  hashtags: z.array(z.string()).max(5, 'Maximum 5 hashtags allowed').optional(),
  anonymousName: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(30, 'Name must be less than 30 characters')
    .optional(),
  imageFile: z.instanceof(File).optional()
});

export type BurialFormValues = z.infer<typeof burialSchema>;
