/**
 * Location Types
 *
 * 위치 관련 타입 정의
 * Single Responsibility: 타입만 담당
 */

// Mapbox 응답에서 위치 정보 추출
export interface ExtractedLocation {
  continent?: string;
  country?: string;
  state?: string;
  city?: string;
  district?: string;
  postcode?: string;
  address?: string;
}

export interface MapboxGeocodingResponse {
  features?: Array<{
    context?: Array<{
      id?: string;
      text_ko?: string;
      text?: string;
      short_code?: string;
    }>;
    place_name?: string;
    place_name_ko?: string;
    place_type?: string[];
    text_ko?: string;
    text?: string;
    properties?: { short_code?: string };
  }>;
}

// 일관된 LocationValue 빌더용 파라미터
export interface BuildLocationParams {
  name: string;
  lat: number;
  lng: number;
  // 주소 정보 (선택)
  continent?: string;
  country?: string;
  state?: string;
  city?: string;
  district?: string;
  postcode?: string;
  address?: string;
  // POI 정보 (선택)
  googlePlaceId?: string;
  placeName?: string;
  placeNameEn?: string;
  placeTypes?: string[];
  placePrimaryType?: string;
}

export interface LocationValue {
  name: string;
  lat: number;
  lng: number;
  continent?: string;
  country?: string;
  state?: string;
  city?: string;
  district?: string;
  postcode?: string;
  address?: string;
  // Place tagging (Google Place ID)
  googlePlaceId?: string; // POI 선택 시 Google Place ID
  placeName?: string; // 선택한 POI 이름
  placeNameEn?: string; // POI 영어 이름 (slug 생성용)
  placeTypes?: string[]; // 장소 유형 배열
  placePrimaryType?: string; // 대표 장소 유형
}

export interface LocationPickerProps {
  value?: LocationValue;
  onChange: (location: LocationValue) => void;
  error?: string;
}
