/**
 * POI (Point of Interest) Utilities
 *
 * Mapbox POI 레이어 관련 유틸리티
 */

import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

/**
 * 이모지를 Canvas ImageData로 변환
 * Mapbox 커스텀 이미지 아이콘용
 *
 * @param emoji 이모지 문자
 * @param size 이미지 크기 (픽셀)
 * @returns ImageData
 */
export function createEmojiImage(emoji: string, size = 40): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.font = `${size * 0.75}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, size / 2, size / 2);
  return ctx.getImageData(0, 0, size, size);
}

/**
 * Phosphor 아이콘을 Canvas ImageData로 변환
 * Mapbox 커스텀 이미지 아이콘용
 *
 * @param IconComponent Phosphor 아이콘 컴포넌트
 * @param color 아이콘 색상 (기본: 흰색)
 * @param size 이미지 크기 (픽셀)
 * @returns Promise<ImageData>
 */
export function createPhosphorIconImage(
  IconComponent: PhosphorIcon,
  color = '#ffffff',
  size = 40
): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    // Phosphor 아이콘을 SVG 문자열로 변환
    const svgString = renderToStaticMarkup(
      createElement(IconComponent, {
        size,
        color,
        weight: 'light' // thin, light, regular, bold, fill, duotone
      })
    );

    // SVG를 이미지로 변환
    const img = new Image();
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(ctx.getImageData(0, 0, size, size));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load icon image'));
    };

    img.src = url;
  });
}

/**
 * 화면 비율을 고려한 bounds 계산
 * Mapbox getBounds()가 부정확하여 직접 계산
 *
 * @param viewState 지도 뷰 상태 (latitude, longitude, zoom)
 * @param containerWidth 컨테이너 너비 (픽셀)
 * @param containerHeight 컨테이너 높이 (픽셀)
 * @returns bounds 객체
 */
export function calculateBoundsFromViewState(
  viewState: { latitude: number; longitude: number; zoom: number },
  containerWidth?: number,
  containerHeight?: number
): {
  northEast: { lat: number; lng: number };
  southWest: { lat: number; lng: number };
} {
  // 화면 비율 계산 (기본값: 16:9 = 1.78)
  const aspectRatio =
    containerWidth && containerHeight ? containerWidth / containerHeight : 1.78;

  // 기본 범위 계산 (Mercator projection 기준)
  // Mapbox getBounds 부정확 → 직접 계산, 넉넉하게
  const SCALE = 2.0;
  const baseLatRange = (180 / Math.pow(2, viewState.zoom)) * SCALE;
  const baseLngRange = (360 / Math.pow(2, viewState.zoom)) * SCALE;

  // 화면 비율 적용
  // 높이 추가 보정 (aspectRatio가 1.78이면 높이가 좁으니까 lat 범위 확장)
  const latRange = baseLatRange * (aspectRatio > 1 ? aspectRatio * 0.7 : 1);
  const lngRange = baseLngRange * aspectRatio;

  return {
    northEast: {
      lat: Math.min(85, viewState.latitude + latRange / 2),
      lng: Math.min(180, viewState.longitude + lngRange / 2)
    },
    southWest: {
      lat: Math.max(-85, viewState.latitude - latRange / 2),
      lng: Math.max(-180, viewState.longitude - lngRange / 2)
    }
  };
}
