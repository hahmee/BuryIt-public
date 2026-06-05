import type { Tombstone } from '@/gql/graphql';
import type { BurialFormValues } from '../schemas/burial.schema';
import { burialStyleToEnum, categoryIdToEnum } from './converters';

/**
 * 매장 create mutation 입력값 빌더.
 */
export function buildCreateTombstoneInput(
  data: BurialFormValues,
  imagePreview: string | null
) {
  return {
    title: data.title,
    story: data.story,
    deathDate: data.deathDate.toISOString(),
    birthDate: data.birthDate?.toISOString(),
    burialStyle: burialStyleToEnum[data.burialStyle],
    category: data.category ? categoryIdToEnum[data.category] : undefined,
    anonymousName: data.anonymousName || undefined,
    hashtags: data.hashtags || [],
    imageUrl: imagePreview || undefined,
    location: data.location
      ? {
          name: data.location.name,
          lat: data.location.lat,
          lng: data.location.lng,
          continent: data.location.continent,
          country: data.location.country,
          state: data.location.state,
          city: data.location.city,
          district: data.location.district,
          postcode: data.location.postcode,
          address: data.location.address,
          googlePlaceId: data.location.googlePlaceId,
          placeName: data.location.placeName,
          placeNameEn: data.location.placeNameEn,
          placeTypes: data.location.placeTypes,
          placePrimaryType: data.location.placePrimaryType
        }
      : undefined
  };
}

/**
 * 매장 update mutation 입력값 빌더.
 * 변경된 필드만 포함하는 diff 방식 — 서버에 불필요한 덮어쓰기를 방지한다.
 * 변경 없으면 빈 객체를 반환하므로 호출자가 조기 반환할 수 있다.
 */
export function buildUpdateTombstoneInput(
  data: BurialFormValues,
  initialData: Tombstone,
  imagePreview: string | null
): Record<string, unknown> {
  const input: Record<string, unknown> = {};

  if (data.title !== initialData.title) input.title = data.title;
  if (data.story !== initialData.story) input.story = data.story;

  if (JSON.stringify(data.hashtags) !== JSON.stringify(initialData.hashtags)) {
    input.hashtags = data.hashtags || [];
  }

  if (imagePreview !== initialData.imageUrl) {
    input.imageUrl = imagePreview || null;
  }

  const newBurialStyle = burialStyleToEnum[data.burialStyle];
  if (newBurialStyle !== initialData.burialStyle) {
    input.burialStyle = newBurialStyle;
  }

  if (data.deathDate.toISOString() !== initialData.deathDate) {
    input.deathDate = data.deathDate.toISOString();
  }

  if (data.birthDate?.toISOString() !== initialData.birthDate) {
    input.birthDate = data.birthDate?.toISOString() || null;
  }

  const newCategory = data.category ? categoryIdToEnum[data.category] : null;
  const oldCategory = initialData.category || null;
  if (newCategory !== oldCategory) {
    input.category = newCategory;
  }

  const oldLat = initialData.location?.lat;
  const oldLng = initialData.location?.lng;
  const newLat = data.location?.lat;
  const newLng = data.location?.lng;
  if (oldLat !== newLat || oldLng !== newLng) {
    input.location = data.location
      ? {
          name: data.location.name,
          lat: data.location.lat,
          lng: data.location.lng,
          continent: data.location.continent,
          country: data.location.country,
          state: data.location.state,
          city: data.location.city,
          district: data.location.district,
          postcode: data.location.postcode,
          address: data.location.address,
          googlePlaceId: data.location.googlePlaceId,
          placeName: data.location.placeName
        }
      : null;
  }

  return input;
}

/**
 * 인증 관련 에러 메시지 판별 — 401/JWT 관련 문구를 포함하면 true.
 */
export function isAuthError(message: string): boolean {
  return (
    message.includes('Unauthorized') ||
    message.includes('jwt') ||
    message.includes('token')
  );
}
