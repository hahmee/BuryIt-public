/**
 * Bounds Utilities
 *
 * 지도 경계(bounds) 및 거리 계산 유틸리티
 */

import type { MapBounds, MapCenter, ZoomLevel } from '../types';
import { ZOOM_THRESHOLDS } from '../types';

// ============================================
// 거리 계산
// ============================================

/**
 * 두 좌표 간 거리 계산 (미터 단위, Haversine 공식)
 * @param lat1 시작 위도
 * @param lng1 시작 경도
 * @param lat2 끝 위도
 * @param lng2 끝 경도
 * @returns 거리 (미터)
 */
export const getDistanceInMeters = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number => {
  const R = 6371000; // 지구 반경 (미터)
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
};

/**
 * 거리를 사람이 읽기 쉬운 형식으로 변환
 * @param meters 미터 단위 거리
 * @returns 포맷된 거리 문자열
 */
export const formatDistanceString = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
};

// ============================================
// Bounds 계산
// ============================================

/**
 * 중심점과 줌 레벨로 bounds 계산
 * @param center 중심 좌표
 * @param zoom 줌 레벨
 * @returns MapBounds 객체
 */
export const calculateBoundsFromCenter = (
  center: MapCenter,
  zoom: number
): MapBounds => {
  // 줌 레벨에 따른 대략적인 뷰포트 크기 (도 단위)
  // 줌 0 = 전 세계 (~360도), 줌 20 = 건물 수준 (~0.001도)
  const latSpan = 180 / Math.pow(2, zoom);
  const lngSpan = 360 / Math.pow(2, zoom);

  return {
    northEast: {
      lat: Math.min(85, center.lat + latSpan / 2),
      lng: Math.min(180, center.lng + lngSpan / 2)
    },
    southWest: {
      lat: Math.max(-85, center.lat - latSpan / 2),
      lng: Math.max(-180, center.lng - lngSpan / 2)
    }
  };
};

/**
 * Bounds의 중심점 계산
 * @param bounds MapBounds 객체
 * @returns 중심 좌표
 */
export const getBoundsCenter = (bounds: MapBounds): MapCenter => {
  return {
    lat: (bounds.northEast.lat + bounds.southWest.lat) / 2,
    lng: (bounds.northEast.lng + bounds.southWest.lng) / 2
  };
};

/**
 * Bounds 확장 (마진 추가)
 * @param bounds 원본 bounds
 * @param marginPercent 확장 비율 (0.1 = 10%)
 * @returns 확장된 bounds
 */
export const expandBounds = (
  bounds: MapBounds,
  marginPercent: number = 0.1
): MapBounds => {
  const latDiff = bounds.northEast.lat - bounds.southWest.lat;
  const lngDiff = bounds.northEast.lng - bounds.southWest.lng;
  const latMargin = latDiff * marginPercent;
  const lngMargin = lngDiff * marginPercent;

  return {
    northEast: {
      lat: Math.min(85, bounds.northEast.lat + latMargin),
      lng: Math.min(180, bounds.northEast.lng + lngMargin)
    },
    southWest: {
      lat: Math.max(-85, bounds.southWest.lat - latMargin),
      lng: Math.max(-180, bounds.southWest.lng - lngMargin)
    }
  };
};

/**
 * 좌표가 bounds 안에 있는지 확인
 * @param lat 위도
 * @param lng 경도
 * @param bounds MapBounds 객체
 * @returns bounds 내부 여부
 */
export const isWithinBounds = (
  lat: number,
  lng: number,
  bounds: MapBounds
): boolean => {
  return (
    lat >= bounds.southWest.lat &&
    lat <= bounds.northEast.lat &&
    lng >= bounds.southWest.lng &&
    lng <= bounds.northEast.lng
  );
};

// ============================================
// 줌 레벨 유틸리티
// ============================================

/**
 * 줌 레벨에 따른 데이터 표시 수준 반환
 * @param zoom 줌 레벨
 * @returns ZoomLevel
 */
export const getZoomLevel = (zoom: number): ZoomLevel => {
  if (zoom < ZOOM_THRESHOLDS.COUNTRY) return 'world';
  if (zoom < ZOOM_THRESHOLDS.CITY) return 'country';
  if (zoom < ZOOM_THRESHOLDS.DETAIL) return 'city';
  return 'detail';
};

/**
 * 현재 줌 레벨이 클러스터 모드인지 확인
 * @param zoom 줌 레벨
 * @returns 클러스터 모드 여부
 */
export const isClusterZoom = (zoom: number): boolean => {
  return zoom < ZOOM_THRESHOLDS.DETAIL;
};

/**
 * 현재 줌 레벨이 상세 모드인지 확인
 * @param zoom 줌 레벨
 * @returns 상세 모드 여부
 */
export const isDetailZoom = (zoom: number): boolean => {
  return zoom >= ZOOM_THRESHOLDS.DETAIL;
};

// ============================================
// World Bounds (전체 지구)
// ============================================

export const WORLD_BOUNDS: MapBounds = {
  northEast: { lat: 85, lng: 180 },
  southWest: { lat: -85, lng: -180 }
};

// 초기 뷰 설정
export const DEFAULT_VIEW = {
  latitude: 20,
  longitude: 0,
  zoom: 0.8, // globe 전체 보이게
  pitch: 0,
  bearing: 0
} as const;
