/**
 * Layout Store
 *
 * 레이아웃 전역 상태 관리
 * - 사이드바 접힘 상태
 * - 모바일 메뉴 상태
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// ============================================
// Types
// ============================================

interface LayoutStore {
  // State
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  isStarMode: boolean;

  // Actions
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  closeMobileMenu: () => void;
  setStarMode: (isStarMode: boolean) => void;
}

// ============================================
// Store
// ============================================

export const useLayoutStore = create<LayoutStore>()(
  devtools(
    (set) => ({
      // State
      sidebarCollapsed: false,
      mobileMenuOpen: false,
      isStarMode: false,

      // Actions
      setSidebarCollapsed: (collapsed) =>
        set({ sidebarCollapsed: collapsed }, false, 'setSidebarCollapsed'),

      toggleSidebar: () =>
        set(
          (state) => ({ sidebarCollapsed: !state.sidebarCollapsed }),
          false,
          'toggleSidebar'
        ),

      setMobileMenuOpen: (open) =>
        set({ mobileMenuOpen: open }, false, 'setMobileMenuOpen'),

      closeMobileMenu: () =>
        set({ mobileMenuOpen: false }, false, 'closeMobileMenu'),

      setStarMode: (isStarMode) => set({ isStarMode }, false, 'setStarMode')
    }),
    { name: 'LayoutStore' }
  )
);

// ============================================
// Selector Hooks (성능 최적화)
// ============================================

export const useSidebarCollapsed = () =>
  useLayoutStore((s) => s.sidebarCollapsed);
export const useMobileMenuOpen = () => useLayoutStore((s) => s.mobileMenuOpen);
export const useIsStarMode = () => useLayoutStore((s) => s.isStarMode);
