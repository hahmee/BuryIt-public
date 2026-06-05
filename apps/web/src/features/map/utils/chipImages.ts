/**
 * Mapbox Marker Layers
 *
 * death.png 아이콘 기반 마커
 * - 기본: death.png
 * - HOT (100+): death_gold.png
 * - 호버: 1.3배 크기
 * - 선택: 1.5배 크기
 */

import type { SymbolLayer, CircleLayer } from 'mapbox-gl';

// ============================================
// 색상 상수
// ============================================

const COLORS = {
  primary: '#8b5cf6', // 보라색
  primaryLight: '#a78bfa',
  white: '#ffffff'
};

// ============================================
// 마커 이미지 생성
// ============================================

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function createMarkerImage(
  img: HTMLImageElement,
  size: number = 64
): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // 고품질 리사이징
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 이미지 그리기
  ctx.drawImage(img, 0, 0, size, size);

  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

export async function addChipImagesToMap(map: mapboxgl.Map): Promise<void> {
  try {
    const [tombImg, tombGoldImg] = await Promise.all([
      loadImage('/assets/grave_icons/tomb.png'),
      loadImage('/assets/grave_icons/tomb_gold.png')
    ]);

    // 기존 이미지 제거 후 새로 추가 (이미지 변경 시 캐시 문제 방지)
    const imageIds = [
      'tomb-marker',
      'tomb-marker-hot',
      'tomb-marker-hover',
      'tomb-marker-hover-hot',
      'tomb-marker-selected',
      'tomb-marker-selected-hot'
    ];

    for (const id of imageIds) {
      if (map.hasImage(id)) {
        map.removeImage(id);
      }
    }

    // 기본 마커
    map.addImage('tomb-marker', createMarkerImage(tombImg));

    // HOT 마커 (골드)
    map.addImage('tomb-marker-hot', createMarkerImage(tombGoldImg));

    // 호버용
    map.addImage('tomb-marker-hover', createMarkerImage(tombImg));

    // 호버용 HOT (골드)
    map.addImage('tomb-marker-hover-hot', createMarkerImage(tombGoldImg));

    // 선택용
    map.addImage('tomb-marker-selected', createMarkerImage(tombImg));

    // 선택용 HOT (골드)
    map.addImage('tomb-marker-selected-hot', createMarkerImage(tombGoldImg));
  } catch (error) {
    console.error('Failed to load marker images:', error);
  }
}

// ============================================
// 클러스터 레이어
// ============================================

// 클러스터 원형 배경 (바이올렛 + 투명 테두리)
export const clusterCircleBgLayer: CircleLayer = {
  id: 'cluster-circle-bg',
  type: 'circle',
  source: 'tombstones',
  filter: ['has', 'point_count'],
  paint: {
    'circle-color': COLORS.primary,
    'circle-radius': [
      'interpolate',
      ['linear'],
      ['get', 'point_count'],
      2,
      10,
      10,
      13,
      50,
      16,
      100,
      20
    ],
    'circle-stroke-color': COLORS.primaryLight,
    'circle-stroke-width': 5,
    'circle-stroke-opacity': 0.5
  }
};

// 클러스터 숫자 (원 중앙)
export const clusterCircleTextLayer: SymbolLayer = {
  id: 'cluster-circle-text',
  type: 'symbol',
  source: 'tombstones',
  filter: ['has', 'point_count'],
  layout: {
    'text-field': [
      'case',
      ['>=', ['get', 'point_count'], 10000],
      [
        'concat',
        ['to-string', ['/', ['floor', ['/', ['get', 'point_count'], 100]], 10]],
        'k'
      ],
      ['>=', ['get', 'point_count'], 1000],
      [
        'concat',
        ['to-string', ['/', ['floor', ['/', ['get', 'point_count'], 100]], 10]],
        'k'
      ],
      ['to-string', ['get', 'point_count']]
    ],
    'text-font': ['DIN Pro Bold', 'Arial Unicode MS Bold'],
    'text-size': ['interpolate', ['linear'], ['zoom'], 8, 10, 12, 12, 16, 14],
    'text-anchor': 'center',
    'text-allow-overlap': true,
    'text-ignore-placement': true
  },
  paint: {
    'text-color': COLORS.white
  }
};

// ============================================
// 개별 마커 레이어
// ============================================

// 히트 영역 (투명 - 호버/클릭 감지용)
export const markerHitAreaLayer: CircleLayer = {
  id: 'marker-hit-area',
  type: 'circle',
  source: 'tombstones',
  filter: ['!', ['has', 'point_count']],
  paint: {
    'circle-color': 'transparent',
    'circle-radius': [
      'interpolate',
      ['linear'],
      ['zoom'],
      0,
      12,
      8,
      16,
      12,
      20,
      16,
      24
    ],
    'circle-opacity': 0
  }
};

// 개별 마커 아이콘
export const markerCircleBgLayer: SymbolLayer = {
  id: 'marker-circle-bg',
  type: 'symbol',
  source: 'tombstones',
  filter: ['!', ['has', 'point_count']],
  layout: {
    'icon-image': [
      'case',
      ['>=', ['coalesce', ['get', 'respectCount'], 0], 100],
      'tomb-marker-hot',
      'tomb-marker'
    ],
    'icon-size': [
      'interpolate',
      ['linear'],
      ['zoom'],
      0,
      0.3,
      8,
      0.4,
      12,
      0.5,
      16,
      0.6
    ],
    'icon-allow-overlap': true,
    'icon-anchor': 'center',
    'symbol-sort-key': ['coalesce', ['get', 'respectCount'], 0]
  },
  paint: {
    'icon-opacity': 1
  }
};

// 사용 안 함 (하위 호환성)
export const markerTextLayer: SymbolLayer = {
  id: 'marker-text',
  type: 'symbol',
  source: 'tombstones',
  layout: { visibility: 'none' },
  paint: {}
};

// ============================================
// 호버 마커 레이어 (1.1배 - 미세한 확대)
// ============================================

export const hoveredCircleBgLayer: SymbolLayer = {
  id: 'hovered-circle-bg',
  type: 'symbol',
  source: 'hovered-tombstone',
  layout: {
    'icon-image': [
      'case',
      ['>=', ['coalesce', ['get', 'respectCount'], 0], 100],
      'tomb-marker-hover-hot',
      'tomb-marker-hover'
    ],
    'icon-size': [
      'interpolate',
      ['linear'],
      ['zoom'],
      0,
      0.33,
      8,
      0.44,
      12,
      0.55,
      16,
      0.66
    ],
    'icon-allow-overlap': true,
    'icon-anchor': 'center'
  },
  paint: {
    'icon-opacity': 1,
    'icon-opacity-transition': {
      duration: 150,
      delay: 0
    }
  }
};

// 사용 안 함 (하위 호환성)
export const hoveredTextLayer: SymbolLayer = {
  id: 'hovered-text',
  type: 'symbol',
  source: 'hovered-tombstone',
  layout: { visibility: 'none' },
  paint: {}
};

// ============================================
// 선택된 마커 레이어 (1.15배 - 약간의 강조)
// ============================================

// 선택된 마커 배경 (부드러운 흰색 하이라이트)
export const selectedBackgroundLayer: CircleLayer = {
  id: 'selected-background',
  type: 'circle',
  source: 'selected-tombstone',
  paint: {
    'circle-color': '#ffffff',
    'circle-radius': [
      'interpolate',
      ['linear'],
      ['zoom'],
      0,
      14,
      8,
      18,
      12,
      24,
      16,
      30
    ],
    'circle-blur': 0.5,
    'circle-opacity': 0.35,
    'circle-opacity-transition': {
      duration: 200,
      delay: 0
    }
  }
};

export const selectedCircleBgLayer: SymbolLayer = {
  id: 'selected-circle-bg',
  type: 'symbol',
  source: 'selected-tombstone',
  layout: {
    'icon-image': [
      'case',
      ['>=', ['coalesce', ['get', 'respectCount'], 0], 100],
      'tomb-marker-selected-hot',
      'tomb-marker-selected'
    ],
    'icon-size': [
      'interpolate',
      ['linear'],
      ['zoom'],
      0,
      0.345,
      8,
      0.46,
      12,
      0.575,
      16,
      0.69
    ],
    'icon-allow-overlap': true,
    'icon-anchor': 'center'
  },
  paint: {
    'icon-opacity': 1,
    'icon-opacity-transition': {
      duration: 150,
      delay: 0
    }
  }
};

// 사용 안 함 (하위 호환성)
export const selectedTextLayer: SymbolLayer = {
  id: 'selected-text',
  type: 'symbol',
  source: 'selected-tombstone',
  layout: { visibility: 'none' },
  paint: {}
};

// ============================================
// 레이어 배열
// ============================================

export const ALL_MARKER_LAYERS = [
  clusterCircleBgLayer,
  clusterCircleTextLayer,
  markerHitAreaLayer,
  markerCircleBgLayer,
  markerTextLayer
];

export const CHIP_HIGHLIGHT_LAYERS = [
  hoveredCircleBgLayer,
  hoveredTextLayer,
  selectedBackgroundLayer,
  selectedCircleBgLayer,
  selectedTextLayer
];
