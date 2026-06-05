/**
 * Google Places API 유틸리티
 *
 * 사용법:
 * const results = await searchPlaces("스타벅스 강남");
 */

// API key is only used server-side in /api/places/* routes
// Client-side code just calls the proxy API routes, no key needed here

// BFF 프록시 엔드포인트 (엔드포인트 변경 시 이 한 곳만 수정)
const PLACES_API = {
  autocomplete: '/api/places/autocomplete',
  details: '/api/places/details',
  nearby: '/api/places/nearby',
  reverseGeocode: '/api/places/reverse-geocode'
} as const;

export interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  types?: string[];
  primaryType?: string;
  distance?: number; // meters
  // Optional stats from our database
  tombstoneCount?: number;
  totalRespects?: number;
  slug?: string | null;
}

export interface PlacePrediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

// Google Places API autocomplete response type
interface GooglePlacePrediction {
  place_id: string;
  description: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
}

/**
 * Google Places Autocomplete API
 * 검색어 자동완성
 */
export async function searchPlaces(
  query: string,
  options?: {
    lat?: number;
    lng?: number;
    language?: string;
    radius?: number;
  }
): Promise<PlacePrediction[]> {
  if (!query || query.length < 2) {
    return [];
  }

  const language = options?.language || 'en'; // Default to English

  const params = new URLSearchParams({
    input: query,
    language
  });

  // 위치 기반 검색 (근처 결과 우선)
  if (options?.lat && options?.lng) {
    params.append('lat', String(options.lat));
    params.append('lng', String(options.lng));
  }

  try {
    // 프록시 API 라우트를 통해 호출
    const response = await fetch(`${PLACES_API.autocomplete}?${params}`);

    if (!response.ok) {
      throw new Error('Places API request failed');
    }

    const data = await response.json();

    return (data.predictions || []).map((p: GooglePlacePrediction) => ({
      placeId: p.place_id,
      description: p.description,
      mainText: p.structured_formatting?.main_text || p.description,
      secondaryText: p.structured_formatting?.secondary_text || ''
    }));
  } catch (error) {
    console.error('Google Places search error:', error);
    return [];
  }
}

/**
 * Google Places Details API
 * Place ID로 상세 정보 (좌표 포함) 가져오기
 */
export async function getPlaceDetails(
  placeId: string
): Promise<PlaceResult | null> {
  const language = 'en'; // Always use English

  const params = new URLSearchParams({
    place_id: placeId,
    language,
    fields: 'place_id,name,formatted_address,geometry,types'
  });

  try {
    const response = await fetch(`${PLACES_API.details}?${params}`);

    if (!response.ok) {
      throw new Error('Place Details API request failed');
    }

    const data = await response.json();
    const result = data.result;

    if (!result) return null;

    return {
      placeId: result.place_id,
      name: result.name,
      address: result.formatted_address,
      lat: result.geometry?.location?.lat,
      lng: result.geometry?.location?.lng,
      types: result.types
    };
  } catch (error) {
    console.error('Google Place Details error:', error);
    return null;
  }
}

/**
 * 영어 이름 가져오기 (slug 생성용)
 */
export async function getPlaceNameEn(placeId: string): Promise<string | null> {
  const params = new URLSearchParams({
    place_id: placeId,
    language: 'en',
    fields: 'name'
  });

  try {
    const response = await fetch(`${PLACES_API.details}?${params}`);

    if (!response.ok) {
      throw new Error('Place Details API request failed');
    }

    const data = await response.json();
    return data.result?.name || null;
  } catch (error) {
    console.error('Get English name error:', error);
    return null;
  }
}

/**
 * 거리 계산 (Haversine formula)
 */
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * 거리 포맷팅
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * 장소 타입에 맞는 Phosphor 아이콘
 */
import {
  Coffee,
  ForkKnife,
  Subway,
  Train,
  Storefront,
  Camera,
  Park,
  ShoppingCart,
  Bank,
  Hospital,
  Pill,
  Student,
  GraduationCap,
  MapPin,
  type Icon as PhosphorIcon
} from '@phosphor-icons/react';

const PLACE_TYPE_ICONS: Record<string, PhosphorIcon> = {
  cafe: Coffee,
  restaurant: ForkKnife,
  subway_station: Subway,
  transit_station: Train,
  shopping_mall: Storefront,
  tourist_attraction: Camera,
  park: Park,
  convenience_store: ShoppingCart,
  bank: Bank,
  hospital: Hospital,
  pharmacy: Pill,
  school: Student,
  university: GraduationCap
};

export function getPlaceIcon(primaryType?: string): PhosphorIcon {
  return PLACE_TYPE_ICONS[primaryType || ''] || MapPin;
}

/**
 * Google Places Nearby Search API
 * 현재 위치 주변 장소 검색
 */
export async function searchNearbyPlaces(
  lat: number,
  lng: number,
  options?: {
    radius?: number;
    language?: string;
  }
): Promise<PlaceResult[]> {
  const language = options?.language || 'en'; // Default to English
  const radius = options?.radius || 1000;

  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    radius: String(radius),
    language
  });

  try {
    const response = await fetch(`${PLACES_API.nearby}?${params}`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Nearby Search API error:', response.status, errorData);
      // API 에러 시 빈 배열 반환 (UI가 깨지지 않도록)
      return [];
    }

    const data = await response.json();

    // 거리 계산 및 정렬
    const placesWithDistance = (data.places || []).map((p: PlaceResult) => ({
      ...p,
      distance: calculateDistance(lat, lng, p.lat, p.lng)
    }));

    // 거리순 정렬
    placesWithDistance.sort(
      (a: PlaceResult, b: PlaceResult) => (a.distance || 0) - (b.distance || 0)
    );

    return placesWithDistance;
  } catch (error) {
    console.error('Google Places Nearby search error:', error);
    return [];
  }
}

/**
 * 역지오코딩 결과 타입
 */
export interface ReverseGeocodeResult {
  address: string;
  shortAddress: string;
  placeId: string; // 주소 기반 ID (addr:country-city-district)
  addressComponents: {
    neighborhood: string | null;
    district: string | null;
    city: string | null;
    country: string | null;
  };
  location: { lat: number; lng: number };
}

/**
 * 역지오코딩 - 좌표를 주소로 변환
 * Bury Here 기능에서 사용
 */
export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<ReverseGeocodeResult | null> {
  const language = 'en'; // Always use English for place names

  try {
    const response = await fetch(
      `${PLACES_API.reverseGeocode}?lat=${lat}&lng=${lng}&language=${language}`
    );

    if (!response.ok) {
      throw new Error('Reverse geocode failed');
    }

    const data = await response.json();

    if (!data.address) {
      return null;
    }

    return {
      address: data.address,
      shortAddress: data.shortAddress,
      placeId: data.placeId,
      addressComponents: data.addressComponents,
      location: data.location || { lat, lng }
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
}

/**
 * 외부 장소 API 실패 시 사용하는 기본 인기 장소 목록.
 */
export function getPopularPlaces(): PlaceResult[] {
  return [
    {
      placeId: 'mock-1',
      name: 'N Seoul Tower',
      address: 'Seoul, South Korea',
      lat: 37.5512,
      lng: 126.9882,
      types: ['landmark']
    },
    {
      placeId: 'mock-2',
      name: 'Lotte World',
      address: 'Seoul, South Korea',
      lat: 37.5111,
      lng: 127.098,
      types: ['amusement_park']
    },
    {
      placeId: 'mock-3',
      name: 'Gangnam Station',
      address: 'Seoul, South Korea',
      lat: 37.498,
      lng: 127.0276,
      types: ['subway_station']
    },
    {
      placeId: 'mock-4',
      name: 'Eiffel Tower',
      address: 'Paris, France',
      lat: 48.8584,
      lng: 2.2945,
      types: ['landmark']
    },
    {
      placeId: 'mock-5',
      name: 'Shibuya Crossing',
      address: 'Tokyo, Japan',
      lat: 35.6595,
      lng: 139.7004,
      types: ['landmark']
    }
  ];
}
