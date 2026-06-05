/**
 * Location Utilities
 *
 * 위치 관련 유틸리티 함수
 * Single Responsibility: 순수 함수만 담당
 */

import { COUNTRY_TO_CONTINENT } from '../constants/locationConstants';
import type {
  ExtractedLocation,
  MapboxGeocodingResponse,
  BuildLocationParams,
  LocationValue
} from '../types/locationTypes';

/**
 * Mapbox Geocoding 응답에서 위치 정보 추출
 */
export function extractLocationFromGeocodingResponse(
  data: MapboxGeocodingResponse
): ExtractedLocation {
  const features = data.features || [];
  const result: ExtractedLocation = {};

  // context에서 추출 (첫 번째 feature 사용)
  const firstFeature = features[0];
  if (!firstFeature) return result;

  const context = firstFeature.context || [];

  for (const ctx of context) {
    const id = ctx.id || '';
    const text = ctx.text_ko || ctx.text;

    if (id.startsWith('country.')) {
      result.country = ctx.short_code?.toUpperCase();
    } else if (id.startsWith('region.')) {
      result.state = text;
    } else if (id.startsWith('place.')) {
      // place가 region과 같으면 state로도 사용
      if (!result.state) result.state = text;
      result.city = text;
    } else if (id.startsWith('locality.')) {
      result.district = text;
    } else if (id.startsWith('neighborhood.')) {
      if (!result.district) result.district = text;
    } else if (id.startsWith('postcode.')) {
      result.postcode = text;
    }
  }

  // feature 자체에서도 추출 (place_type 기반)
  for (const feature of features) {
    const placeTypes = feature.place_type || [];
    const text = feature.text_ko || feature.text;

    if (placeTypes.includes('country')) {
      result.country = feature.properties?.short_code?.toUpperCase();
    }
    if (placeTypes.includes('region')) {
      result.state = text;
    }
    if (placeTypes.includes('place')) {
      result.city = text;
      // region이 없고 place_type에 region도 포함되면 state로도 사용
      if (!result.state && placeTypes.includes('region')) {
        result.state = text;
      }
    }
    if (placeTypes.includes('address')) {
      result.address = feature.place_name_ko || feature.place_name || text;
    }
  }

  // continent 추출
  if (result.country) {
    result.continent = COUNTRY_TO_CONTINENT[result.country];
  }

  return result;
}

/**
 * LocationValue 빌더 함수
 */
export function buildLocationValue(params: BuildLocationParams): LocationValue {
  // continent가 없으면 country에서 추출
  const continent =
    params.continent ||
    (params.country ? COUNTRY_TO_CONTINENT[params.country] : undefined);

  return {
    name: params.name,
    lat: params.lat,
    lng: params.lng,
    continent,
    country: params.country,
    state: params.state,
    city: params.city,
    district: params.district,
    postcode: params.postcode,
    address: params.address,
    googlePlaceId: params.googlePlaceId,
    placeName: params.placeName,
    placeNameEn: params.placeNameEn,
    placeTypes: params.placeTypes,
    placePrimaryType: params.placePrimaryType
  };
}

/**
 * 거리 계산 (Haversine formula) - km 단위
 */
export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // 지구 반지름 (km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
