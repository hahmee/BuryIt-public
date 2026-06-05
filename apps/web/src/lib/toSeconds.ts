/**
 * Converts various time representations into seconds.
 *
 * Handles multiple input formats:
 * - Numbers: Treated as seconds (if finite)
 * - Strings with units: "30s", "5m", "2h", "1d" (case-insensitive)
 * - Strings without units: Parsed as seconds
 * - Invalid values: Returns fallback (default: 3600 seconds = 1 hour)
 *
 * Supported units:
 * - s: seconds (×1)
 * - m: minutes (×60)
 * - h: hours (×3600)
 * - d: days (×86400)
 *
 * Example usage:
 * ```ts
 * toSeconds(60) // => 60
 * toSeconds('30s') // => 30
 * toSeconds('5m') // => 300
 * toSeconds('2h') // => 7200
 * toSeconds('1d') // => 86400
 * toSeconds('120') // => 120 (string parsed as number)
 * toSeconds('invalid') // => 3600 (fallback)
 * toSeconds(null, 0) // => 0 (custom fallback)
 * ```
 *
 * @param value - Value to convert (number, string with/without unit, or other)
 * @param fallback - Value to return if conversion fails (default: 3600)
 * @returns Number of seconds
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
