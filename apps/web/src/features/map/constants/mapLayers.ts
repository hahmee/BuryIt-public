/**
 * Map Layers
 *
 * Mapbox GL 레이어 정의
 */

import type { CircleLayer, SymbolLayer } from 'mapbox-gl';
import { COCO_COLORS, BURIAL_STYLE_COLORS } from './mapConstants';

// ============================================
// 클러스터 레이어
// ============================================

// 클러스터 글로우 (바깥쪽 blur) - 개수 기반 색상
export const clusterGlowLayer: CircleLayer = {
  id: 'cluster-glow',
  type: 'circle',
  source: 'tombstones-cluster',
  slot: 'top', // Standard 스타일용 - 최상단에 렌더링
  filter: ['has', 'point_count'],
  paint: {
    'circle-color': [
      'step',
      ['get', 'point_count'],
      COCO_COLORS.marigold, // 작은 클러스터: 오렌지
      10,
      COCO_COLORS.hotPink, // 중간: 핫핑크
      30,
      COCO_COLORS.purple // 큰 클러스터: 보라
    ],
    'circle-radius': [
      'interpolate',
      ['linear'],
      ['zoom'],
      5,
      ['step', ['get', 'point_count'], 6, 10, 10, 30, 14, 50, 18],
      10,
      ['step', ['get', 'point_count'], 12, 10, 18, 30, 24, 50, 30],
      14,
      ['step', ['get', 'point_count'], 18, 10, 24, 30, 32, 50, 40]
    ],
    'circle-blur': 1,
    // 클러스터→묘비 전환: 줌 11~12에서 부드럽게 fade out
    'circle-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0.6, 12, 0],
    'circle-emissive-strength': 1, // Standard 스타일 조명 무시 (자체 발광)
    'circle-opacity-transition': { duration: 400, delay: 0 },
    'circle-radius-transition': { duration: 300, delay: 0 }
  }
};

// 클러스터 레이어 (네온 스타일) - 개수 기반 색상
export const clusterLayer: CircleLayer = {
  id: 'clusters',
  type: 'circle',
  source: 'tombstones-cluster',
  slot: 'top', // Standard 스타일용 - 최상단에 렌더링
  filter: ['has', 'point_count'],
  paint: {
    'circle-color': [
      'step',
      ['get', 'point_count'],
      COCO_COLORS.marigoldBright, // 작은 클러스터: 오렌지
      10,
      COCO_COLORS.magenta, // 중간: 핫핑크
      30,
      COCO_COLORS.purpleBright // 큰 클러스터: 보라
    ],
    'circle-radius': [
      'interpolate',
      ['linear'],
      ['zoom'],
      5,
      ['step', ['get', 'point_count'], 2, 10, 3, 30, 4, 50, 5],
      10,
      ['step', ['get', 'point_count'], 4, 10, 6, 30, 8, 50, 10],
      14,
      ['step', ['get', 'point_count'], 6, 10, 8, 30, 11, 50, 14]
    ],
    // 클러스터→묘비 전환: 줌 11~12에서 부드럽게 fade out
    'circle-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0.7, 12, 0],
    'circle-emissive-strength': 1, // Standard 스타일 조명 무시 (자체 발광)
    'circle-opacity-transition': { duration: 400, delay: 0 },
    'circle-radius-transition': { duration: 300, delay: 0 }
  }
};

// ============================================
// 개별 포인트 레이어 (클러스터 모드)
// ============================================

// 개별 포인트 글로우 - burial style 기반 색상
export const unclusteredGlowLayer: CircleLayer = {
  id: 'unclustered-glow',
  type: 'circle',
  source: 'tombstones-cluster',
  slot: 'top', // Standard 스타일용 - 최상단에 렌더링
  filter: ['!', ['has', 'point_count']],
  paint: {
    'circle-color': [
      'match',
      ['get', 'burialStyle'],
      'tombstone',
      BURIAL_STYLE_COLORS.tombstone.glow,
      'mummy',
      BURIAL_STYLE_COLORS.mummy.glow,
      'viking',
      BURIAL_STYLE_COLORS.viking.glow,
      'dia-de-muertos',
      BURIAL_STYLE_COLORS['dia-de-muertos'].glow,
      'sky-lantern',
      BURIAL_STYLE_COLORS['sky-lantern'].glow,
      'burial-mound',
      BURIAL_STYLE_COLORS['burial-mound'].glow,
      'coffin',
      BURIAL_STYLE_COLORS.coffin.glow,
      'urn',
      BURIAL_STYLE_COLORS.urn.glow,
      'ghost',
      BURIAL_STYLE_COLORS.ghost.glow,
      COCO_COLORS.marigold // fallback
    ],
    'circle-radius': [
      'interpolate',
      ['linear'],
      ['zoom'],
      10,
      5,
      14,
      10,
      18,
      16
    ],
    'circle-blur': 1,
    // 클러스터→묘비 전환: 줌 11~12에서 부드럽게 fade out
    'circle-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0.6, 12, 0],
    'circle-emissive-strength': 1, // Standard 스타일 조명 무시 (자체 발광)
    'circle-opacity-transition': { duration: 400, delay: 0 },
    'circle-radius-transition': { duration: 300, delay: 0 }
  }
};

// 개별 포인트 레이어 (네온 스타일) - burial style 기반 색상
export const unclusteredPointLayer: CircleLayer = {
  id: 'unclustered-point',
  type: 'circle',
  source: 'tombstones-cluster',
  slot: 'top', // Standard 스타일용 - 최상단에 렌더링
  filter: ['!', ['has', 'point_count']],
  paint: {
    'circle-color': [
      'match',
      ['get', 'burialStyle'],
      'tombstone',
      BURIAL_STYLE_COLORS.tombstone.core,
      'mummy',
      BURIAL_STYLE_COLORS.mummy.core,
      'viking',
      BURIAL_STYLE_COLORS.viking.core,
      'dia-de-muertos',
      BURIAL_STYLE_COLORS['dia-de-muertos'].core,
      'sky-lantern',
      BURIAL_STYLE_COLORS['sky-lantern'].core,
      'burial-mound',
      BURIAL_STYLE_COLORS['burial-mound'].core,
      'coffin',
      BURIAL_STYLE_COLORS.coffin.core,
      'urn',
      BURIAL_STYLE_COLORS.urn.core,
      'ghost',
      BURIAL_STYLE_COLORS.ghost.core,
      COCO_COLORS.marigoldBright // fallback
    ],
    'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 2, 14, 4, 18, 6],
    // 클러스터→묘비 전환: 줌 11~12에서 부드럽게 fade out
    'circle-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0.7, 12, 0],
    'circle-emissive-strength': 1, // Standard 스타일 조명 무시 (자체 발광)
    'circle-opacity-transition': { duration: 400, delay: 0 },
    'circle-radius-transition': { duration: 300, delay: 0 }
  }
};

// ============================================
// Symbol 레이어
// ============================================

// Symbol Layer 정의 (cluster 모드 줌 11+용, 11~12 전환)
export const clusterSymbolLayer: SymbolLayer = {
  id: 'cluster-tombstones-symbol',
  type: 'symbol',
  source: 'cluster-tombstones-data',
  slot: 'top', // Standard 스타일용 - 최상단에 렌더링
  layout: {
    'icon-image': ['get', 'iconId'],
    // 클러스터→묘비 전환: 줌 11~12에서 작게→크게 성장
    'icon-size': [
      'interpolate',
      ['linear'],
      ['zoom'],
      11,
      0.2, // 전환 시작: 아주 작게
      12,
      0.5, // 전환 끝: 보통 크기
      14,
      0.7,
      16,
      0.9
    ],
    'icon-anchor': 'bottom',
    'icon-allow-overlap': true
  },
  paint: {
    // 클러스터→묘비 전환: 줌 11~12에서 부드럽게 fade in
    'icon-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0, 12, 0.95],
    'icon-opacity-transition': { duration: 400, delay: 0 }
  }
};

// Symbol Layer 정의 (markers 모드용) - 줌 기반 fade in
export const markersSymbolLayer: SymbolLayer = {
  id: 'markers-symbol',
  type: 'symbol',
  source: 'markers-data',
  slot: 'top', // Standard 스타일용 - 최상단에 렌더링
  layout: {
    'icon-image': ['get', 'iconId'],
    'icon-size': [
      'interpolate',
      ['linear'],
      ['zoom'],
      8,
      0.3, // 작게 시작
      9,
      0.45,
      12,
      0.6,
      14,
      0.8,
      16,
      1.0
    ],
    'icon-anchor': 'center',
    'icon-allow-overlap': true
  },
  paint: {
    // 줌 8-9에서 부드럽게 fade in
    'icon-opacity': ['interpolate', ['linear'], ['zoom'], 8, 0, 9, 0.95],
    'icon-opacity-transition': { duration: 400, delay: 0 }
  }
};
