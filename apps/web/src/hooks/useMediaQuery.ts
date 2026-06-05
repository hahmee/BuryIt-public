'use client';

import { useEffect, useState } from 'react';

/**
 * useMediaQuery Hook
 *
 * @param query - CSS 미디어 쿼리 (예: "(min-width: 768px)")
 * @param defaultValue - SSR/hydration 초기값 (기본: true = 데스크톱 우선)
 * @returns 쿼리 매치 여부
 */
export function useMediaQuery(query: string, defaultValue = true): boolean {
  const [matches, setMatches] = useState(defaultValue);

  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);

    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    // 화면 크기 바뀔 때마다 호출됨
    media.addEventListener('change', listener);

    return () => media.removeEventListener('change', listener);
  }, [query]);

  return matches;
}
