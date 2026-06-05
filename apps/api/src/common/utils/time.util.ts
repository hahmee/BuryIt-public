/**
 * 시간 문자열을 초(seconds)로 변환
 * 지원 형식: '1h', '7d', '30m', '45s', 3600 (숫자)
 *
 * @param value - 변환할 값 ('1h', '30m', 3600 등)
 * @param fallback - 변환 실패 시 기본값 (초 단위)
 * @returns 초 단위 숫자
 */
export function toSeconds(value: unknown, fallback = 3600): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const m = value.trim().match(/^(\d+)\s*(s|m|h|d)?$/i);
    if (m) {
      const n = Number(m[1]);
      const unit = (m[2] || 's').toLowerCase();
      const mult =
        unit === 's' ? 1 : unit === 'm' ? 60 : unit === 'h' ? 3600 : 86400;
      return n * mult;
    }
    const asNum = Number(value);
    if (Number.isFinite(asNum)) return asNum;
  }
  return fallback;
}
