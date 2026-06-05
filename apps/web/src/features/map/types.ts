/**
 * Map Feature Types
 *
 * 지도 기능에서 사용하는 타입 정의
 */

import type { BurialStyleId } from '@/features/burial/types/burial-styles';
import type { TombstoneMarker } from '@/features/feed/types';

// Re-export TombstoneMarker for backward compatibility
export type { TombstoneMarker } from '@/features/feed/types';

// ============================================
// 기본 지리 타입
// ============================================

export interface MapBounds {
  northEast: { lat: number; lng: number };
  southWest: { lat: number; lng: number };
}

export interface MapCenter {
  lat: number;
  lng: number;
}

export interface MapViewState {
  latitude: number;
  longitude: number;
  zoom: number;
  pitch?: number;
  bearing?: number;
}

// ============================================
// 마커 타입
// ============================================

/**
 * MapMarker is an alias for TombstoneMarker
 * Canonical type is defined in feed/types.ts
 */
export type MapMarker = TombstoneMarker;

// ============================================
// 필터 타입
// ============================================

export type TimePeriod = 'all' | 'week' | 'month' | 'year';

export interface MapFilters {
  hashtags?: string[];
  category?: string | null;
  timePeriod?: TimePeriod;
  ascendedOnly?: boolean;
}

// ============================================
// 뷰 모드
// ============================================

export type MapViewMode = 'cluster' | 'markers';

// 줌 레벨에 따른 데이터 표시 수준
export type ZoomLevel = 'world' | 'country' | 'city' | 'detail';

// 줌 레벨 임계값
export const ZOOM_THRESHOLDS = {
  COUNTRY: 4, // 0-4: 국가별 집계
  CITY: 8, // 5-8: 도시별 집계
  CLUSTER: 12, // 9-12: 클러스터
  DETAIL: 12 // 12+: 개별 마커
} as const;

// ============================================
// 테마
// ============================================

export type MapTheme = 'night' | 'dawn' | 'day' | 'dusk';

// ============================================
// 핫스팟
// ============================================

export interface HotSpot {
  id: string;
  name: string;
  country?: string | null;
  lat: number;
  lng: number;
  burialCount: number;
}

export type HotSpotLevel = 'countries' | 'cities' | 'places';

// ============================================
// 랜드마크
// ============================================

export interface LandmarkInfo {
  totalBuried: number;
  todayCount: number;
  tags: string[];
  tombstones: Array<{
    id: string;
    title: string;
    respectCount: number;
    timeAgo: string;
  }>;
}

export interface LandmarkCategory {
  id: string;
  label: string;
  icon: string;
  types: string[];
}

// ============================================
// 라이브 피드
// ============================================

export interface LiveBurial {
  id: string;
  title: string;
  city: string;
  country: string;
  timeAgo: string;
  coordinates: { lat: number; lng: number };
  burialStyle?: BurialStyleId;
}

// ============================================
// 합장묘 (Collective Grave) - Phase 2
// ============================================

export type CollectiveGraveType = 'seasonal' | 'location' | 'hashtag';

export interface CollectiveGrave {
  id: string;
  name: string;
  description: string;
  type: CollectiveGraveType;
  lat: number;
  lng: number;
  icon: string;
  participantCount: number;
  respectCount: number;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  topFailures: string[];
  recentTombstones: Array<{ id: string; title: string; timeAgo: string }>;
}

// ============================================
// 검색 결과
// ============================================

export interface PlacePrediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText?: string;
}

export interface PlaceResult {
  id: string;
  name: string;
  lat: number;
  lng: number;
  types?: string[];
  address?: string;
}

// ============================================
// 근처 묘비
// ============================================

export interface NearbyTombstone {
  id: string;
  title: string;
  respectCount: number;
  burialStyle: string;
  isAscended?: boolean;
  distance: number; // meters
  location?: {
    lat?: number | null;
    lng?: number | null;
    city?: string | null;
  } | null;
}

// ============================================
// 핀 드롭 (Bury 모드)
// ============================================

export interface DroppedPin {
  lat: number;
  lng: number;
  address?: string;
  placeName?: string;
}

export interface NearbyPoi {
  id: string;
  name: string;
  types: string[];
  lat: number;
  lng: number;
  distance: number;
}

// ============================================
// 공유
// ============================================

export interface MapShareState {
  lat: number;
  lng: number;
  zoom: number;
  hashtag?: string;
  category?: string;
}

// ============================================
// 국가/도시 통계
// ============================================

export interface CountryStats {
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  count: number;
}

export interface CityStats {
  city: string;
  country: string;
  lat: number;
  lng: number;
  count: number;
}
