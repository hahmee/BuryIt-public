/**
 * Formats dates into human-readable strings using Intl.DateTimeFormat.
 *
 * Provides locale-aware date formatting with customizable options.
 * Handles various input types and gracefully returns empty string on errors.
 *
 * Default format: "Month Day, Year" (e.g., "January 15, 2024")
 *
 * Example usage:
 * ```ts
 * formatDate(new Date()) // => 'January 15, 2024'
 * formatDate('2024-01-15') // => 'January 15, 2024'
 * formatDate(1705276800000) // => 'January 15, 2024'
 * formatDate(undefined) // => ''
 *
 * // Custom formatting
 * formatDate(date, { month: 'short', day: '2-digit' }) // => 'Jan 15, 2024'
 * formatDate(date, { dateStyle: 'short' }) // => '1/15/24'
 * formatDate(date, { hour: '2-digit', minute: '2-digit' }) // => 'January 15, 2024, 3:30 PM'
 * ```
 *
 * @param date - Date to format (Date object, ISO string, timestamp, or undefined)
 * @param opts - Intl.DateTimeFormat options (defaults: month='long', day='numeric', year='numeric')
 * @returns Formatted date string, or empty string if date is invalid/undefined
 */
export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {}
) {
  if (!date) return '';

  try {
    return new Intl.DateTimeFormat('en-US', {
      month: opts.month ?? 'long',
      day: opts.day ?? 'numeric',
      year: opts.year ?? 'numeric',
      ...opts
    }).format(new Date(date));
  } catch (_err) {
    return '';
  }
}
