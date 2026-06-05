'use client';

import { useState, useEffect } from 'react';

/**
 * A custom hook that debounces a value.
 *
 * Returns a debounced version of the input value that only updates
 * after the specified delay has elapsed without any changes.
 *
 * @template T - The type of the value to debounce
 * @param value - The value to debounce
 * @param delay - The debounce delay in milliseconds (default: 300)
 * @returns The debounced value
 *
 * @example
 * ```tsx
 * function MapView() {
 *   const [bounds, setBounds] = useState<Bounds | null>(null);
 *   const debouncedBounds = useDebouncedValue(bounds, 300);
 *
 *   // Query only runs when debouncedBounds changes (after 300ms of no changes)
 *   const { data } = useQuery({
 *     query: MARKERS_QUERY,
 *     variables: { bounds: debouncedBounds },
 *     pause: !debouncedBounds
 *   });
 * }
 * ```
 */
export function useDebouncedValue<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
