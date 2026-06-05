/**
 * Icon Utilities
 *
 * Mapbox 마커용 아이콘 생성 함수
 */

import { COCO_COLORS, TOMBSTONE_COLORS } from '../constants/mapConstants';

// ============================================
// 묘비 아이콘 (Canvas 기반)
// ============================================

export const TOMBSTONE_PIXEL_RATIO = 2; // 해상도 배율

/**
 * 묘비 아이콘 생성 (cluster 모드용)
 * @param color 묘비 색상
 * @param isAscended 성불 여부
 * @returns Data URL (PNG)
 */
export const createTombstoneIcon = (
  color: string,
  isAscended: boolean = false
): string => {
  // SSR 환경 체크
  if (typeof document === 'undefined') return '';

  const scale = TOMBSTONE_PIXEL_RATIO;
  const padding = 16 * scale; // 글로우가 잘리지 않도록 패딩 추가
  const baseWidth = 28 * scale;
  const baseHeight = 36 * scale;
  const width = baseWidth + padding * 2;
  const height = baseHeight + padding * 2;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const actualColor = isAscended ? '#fbbf24' : color;

  // 오프셋 (패딩만큼 이동)
  ctx.translate(padding, padding);

  // 글로우 효과
  ctx.shadowColor = actualColor;
  ctx.shadowBlur = 15 * scale;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // 묘비 본체 - 둥근 상단
  ctx.beginPath();
  ctx.moveTo(4 * scale, 32 * scale);
  ctx.lineTo(4 * scale, 10 * scale);
  ctx.quadraticCurveTo(4 * scale, 2 * scale, 14 * scale, 2 * scale);
  ctx.quadraticCurveTo(24 * scale, 2 * scale, 24 * scale, 10 * scale);
  ctx.lineTo(24 * scale, 32 * scale);
  ctx.closePath();
  ctx.fillStyle = '#1f1f1f';
  ctx.fill();
  ctx.strokeStyle = actualColor;
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();

  // 십자가 - 글로우 끄고
  ctx.shadowBlur = 0;
  ctx.fillStyle = actualColor;

  // 십자가 세로
  ctx.beginPath();
  ctx.roundRect(12 * scale, 8 * scale, 4 * scale, 12 * scale, 1);
  ctx.fill();

  // 십자가 가로
  ctx.beginPath();
  ctx.roundRect(9 * scale, 11 * scale, 10 * scale, 4 * scale, 1);
  ctx.fill();

  // R.I.P 텍스트
  ctx.font = `bold ${5 * scale}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('R.I.P', 14 * scale, 27 * scale);

  // 땅
  ctx.beginPath();
  ctx.ellipse(14 * scale, 34 * scale, 12 * scale, 2 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2d2d1a';
  ctx.fill();

  return canvas.toDataURL();
};

// ============================================
// 이모지 아이콘 (Canvas 기반)
// ============================================

/**
 * 이모지 아이콘 생성 (markers 모드용)
 * @param emoji 이모지 문자
 * @param color 배경 색상
 * @param isAscended 성불 여부
 * @returns Data URL (PNG)
 */
export const createEmojiIcon = (
  emoji: string,
  color: string,
  isAscended: boolean = false
): string => {
  // SSR 환경 체크
  if (typeof document === 'undefined') return '';

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 글로우 효과
  const glowColor = isAscended ? 'rgba(251,191,36,0.5)' : color;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 15;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // 배경 원
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  if (isAscended) {
    gradient.addColorStop(0, 'rgba(252,211,77,0.3)');
    gradient.addColorStop(1, 'rgba(245,158,11,0.1)');
  } else {
    gradient.addColorStop(
      0,
      color.replace(')', ',0.3)').replace('rgb', 'rgba')
    );
    gradient.addColorStop(
      1,
      color.replace(')', ',0.1)').replace('rgb', 'rgba')
    );
  }
  ctx.fillStyle = gradient;
  ctx.fill();

  // 테두리
  ctx.strokeStyle = isAscended
    ? 'rgba(251,191,36,0.5)'
    : color.replace(')', ',0.4)').replace('rgb', 'rgba');
  ctx.lineWidth = 2;
  ctx.stroke();

  // 이모지
  ctx.shadowBlur = 0;
  ctx.font = '28px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, size / 2, size / 2);

  return canvas.toDataURL();
};

// ============================================
// 색상 유틸리티
// ============================================

/**
 * respectCount에 따른 묘비 색상 키 반환
 * @param respectCount 헌화 수
 * @param isAscended 성불 여부
 * @returns 색상 키
 */
export const getTombstoneColorKey = (
  respectCount: number,
  isAscended: boolean
): string => {
  if (isAscended) return 'ascended';
  if (respectCount >= 600) return 'purple';
  if (respectCount >= 400) return 'hotPink';
  if (respectCount >= 200) return 'marigold';
  return 'teal';
};

/**
 * 묘비 색상 키로 실제 색상 값 반환
 * @param colorKey 색상 키
 * @returns 색상 값 (hex)
 */
export const getTombstoneColor = (colorKey: string): string => {
  return TOMBSTONE_COLORS[colorKey] || COCO_COLORS.teal;
};

/**
 * respectCount에 따른 묘비 색상 반환
 * @param respectCount 헌화 수
 * @param isAscended 성불 여부
 * @returns 색상 값 (hex)
 */
export const getTombstoneColorByRespect = (
  respectCount: number,
  isAscended: boolean
): string => {
  const key = getTombstoneColorKey(respectCount, isAscended);
  return getTombstoneColor(key);
};
