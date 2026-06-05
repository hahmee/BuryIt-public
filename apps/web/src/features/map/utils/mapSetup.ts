/**
 * Map Setup Utilities
 *
 * Mapbox Map 공통 설정 및 초기화 유틸리티
 */

import type { Map as MapboxMap } from 'mapbox-gl';

// ============================================
// Fog Configuration
// ============================================

/**
 * 지도 안개(Fog) 설정
 * - 우주 테마의 다크 스타일
 */
export const MAP_FOG_CONFIG = {
  range: [0.2, 8] as [number, number], // 더 가까이서 fog 시작
  color: '#2a4a6a', // 더 밝은 틸 블루 fog
  'high-color': '#1a3a5c', // space-color와 연결
  'space-color': '#1a3a5c', // 밝은 틸 블루 우주 배경
  'horizon-blend': 0.3, // 더 강한 블렌딩
  'star-intensity': 0.9
} as const;

// ============================================
// 3D Buildings Layer
// ============================================

/**
 * 3D 건물 레이어 추가
 * - 줌 레벨 14 이상에서 건물 표시
 * - 다크 테마 색상 (#1a1a2e)
 */
export function setup3DBuildings(map: MapboxMap): void {
  if (map.getLayer('3d-buildings')) return;

  const layers = map.getStyle().layers;
  let labelLayerId: string | undefined;

  // symbol 레이어 찾기 (라벨 위에 건물이 오도록)
  for (const layer of layers) {
    if (layer.type === 'symbol' && layer.layout?.['text-field']) {
      labelLayerId = layer.id;
      break;
    }
  }

  map.addLayer(
    {
      id: '3d-buildings',
      source: 'composite',
      'source-layer': 'building',
      filter: ['==', 'extrude', 'true'],
      type: 'fill-extrusion',
      minzoom: 14,
      paint: {
        'fill-extrusion-color': '#1a1a2e',
        'fill-extrusion-height': ['get', 'height'],
        'fill-extrusion-base': ['get', 'min_height'],
        'fill-extrusion-opacity': 0.7
      }
    },
    labelLayerId
  );
}

// ============================================
// Sky Layer
// ============================================

/**
 * Sky 레이어 추가
 * - atmosphere 타입의 하늘 효과
 */
export function setupSkyLayer(map: MapboxMap): void {
  if (map.getLayer('sky')) return;

  map.addLayer({
    id: 'sky',
    type: 'sky',
    paint: {
      'sky-type': 'atmosphere',
      'sky-atmosphere-sun': [0.0, 0.0],
      'sky-atmosphere-sun-intensity': 5
    }
  });
}

// ============================================
// Combined Map Initialization
// ============================================

export interface MapInitOptions {
  /** 칩 이미지 로딩 콜백 */
  onChipImagesLoaded?: () => void;
  /** 스타일 로드 완료 콜백 */
  onStyleLoaded?: () => void;
  /** 칩 이미지 로더 함수 */
  addChipImages?: (map: MapboxMap) => Promise<void>;
}

/**
 * Map onLoad 핸들러에서 호출할 초기화 함수
 *
 * @example
 * onLoad={async () => {
 *   const map = mapRef.current?.getMap();
 *   if (!map) return;
 *   await initializeMapLayers(map, {
 *     onChipImagesLoaded: () => setChipImagesLoaded(true),
 *     onStyleLoaded: () => setIsMapStyleLoaded(true),
 *     addChipImages: addChipImagesToMap
 *   });
 * }}
 */
export async function initializeMapLayers(
  map: MapboxMap,
  options: MapInitOptions = {}
): Promise<void> {
  const { onChipImagesLoaded, onStyleLoaded, addChipImages } = options;

  // 3D Buildings 설정
  setup3DBuildings(map);

  // Sky Layer 설정
  setupSkyLayer(map);

  // 칩 이미지 로딩 (있으면)
  if (addChipImages) {
    await addChipImages(map);
    onChipImagesLoaded?.();
  }

  // 스타일 로드 완료
  onStyleLoaded?.();
}
