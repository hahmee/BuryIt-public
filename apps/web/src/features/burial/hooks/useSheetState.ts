'use client';

import { useCallback, useState } from 'react';

export type BurialSheet = 'date' | 'location' | 'category' | 'tag';

interface UseSheetStateResult {
  openSheet: BurialSheet | null;
  open: (sheet: BurialSheet) => void;
  close: () => void;
  isOpen: (sheet: BurialSheet) => boolean;
}

/**
 * 매장 폼의 4개 Sheet(날짜/위치/카테고리/태그) 중 한 번에 하나만
 * 열리도록 관리하는 상태 훅. 한 책임 = "현재 열린 Sheet의 식별자".
 */
export function useSheetState(): UseSheetStateResult {
  const [openSheet, setOpenSheet] = useState<BurialSheet | null>(null);

  const open = useCallback((sheet: BurialSheet) => setOpenSheet(sheet), []);
  const close = useCallback(() => setOpenSheet(null), []);
  const isOpen = useCallback(
    (sheet: BurialSheet) => openSheet === sheet,
    [openSheet]
  );

  return { openSheet, open, close, isOpen };
}
