import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Formats tombstone title with ", R.I.P." suffix.
 * Prevents duplicate R.I.P. if already present.
 *
 * @param title - The tombstone title
 * @returns Formatted title with ", R.I.P." suffix
 */
export function formatTitle(title: string): string {
  if (title.toLowerCase().includes('r.i.p')) return title;
  return `${title}, R.I.P.`;
}

/**
 * Merges Tailwind CSS class names intelligently.
 *
 * This utility combines clsx (conditional class names) with tailwind-merge
 * (resolves Tailwind class conflicts). It's the recommended way to compose
 * class names in Tailwind projects.
 *
 * Features:
 * - Handles conditional classes (via clsx)
 * - Resolves Tailwind class conflicts (via tailwind-merge)
 * - Later classes override earlier ones
 *
 * Example usage:
 * ```ts
 * cn('px-2 py-1', 'px-4') // => 'py-1 px-4' (px-2 removed)
 * cn('text-red-500', isActive && 'text-blue-500') // => 'text-blue-500' if active
 * cn({ 'bg-blue-500': isPrimary, 'bg-gray-500': !isPrimary })
 * ```
 *
 * @param inputs - Variable number of class name values (strings, objects, arrays, etc.)
 * @returns Merged and deduplicated class name string
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats byte values into human-readable file size strings.
 *
 * Converts raw byte counts into appropriate units (Bytes, KB, MB, GB, TB)
 * with customizable decimal precision and size notation.
 *
 * Options:
 * - decimals: Number of decimal places (default: 0)
 * - sizeType: 'normal' (KB, MB) or 'accurate' (KiB, MiB) notation
 *
 * Example usage:
 * ```ts
 * formatBytes(1024) // => '1 KB'
 * formatBytes(1536, { decimals: 2 }) // => '1.50 KB'
 * formatBytes(1024, { sizeType: 'accurate' }) // => '1 KiB'
 * formatBytes(0) // => '0 Byte'
 * ```
 *
 * @param bytes - Number of bytes to format
 * @param opts - Formatting options
 * @param opts.decimals - Number of decimal places (default: 0)
 * @param opts.sizeType - Size notation: 'normal' (1000-based) or 'accurate' (1024-based) (default: 'normal')
 * @returns Formatted size string (e.g., '1.5 MB')
 */
export function formatBytes(
  bytes: number,
  opts: {
    decimals?: number;
    sizeType?: 'accurate' | 'normal';
  } = {}
) {
  const { decimals = 0, sizeType = 'normal' } = opts;

  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const accurateSizes = ['Bytes', 'KiB', 'MiB', 'GiB', 'TiB'];
  if (bytes === 0) return '0 Byte';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(decimals)} ${
    sizeType === 'accurate'
      ? (accurateSizes[i] ?? 'Bytest')
      : (sizes[i] ?? 'Bytes')
  }`;
}
